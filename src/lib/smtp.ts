import { connect as connecterTcp } from 'node:net';
import { connect as connecterTls } from 'node:tls';
import type { Socket } from 'node:net';

/**
 * Envoi d'e-mails en SMTP, sans dépendance (Node 22).
 * Utilisé avec Gmail : smtp.gmail.com, port 465 (TLS), identifiant = l'adresse Gmail,
 * mot de passe = un « mot de passe d'application » Google (16 lettres), jamais le mot de passe du compte.
 */
export type PieceJointe = { nom: string; type: string; octets: Uint8Array };

export type MessageSmtp = {
  de: string;
  nomExpediteur?: string;
  a: string[];
  repondreA?: string;
  sujet: string;
  texte: string;
  piecesJointes?: PieceJointe[];
};

export type ConfigSmtp = {
  hote: string;
  port: number;
  utilisateur: string;
  motDePasse: string;
  /** TLS dès la connexion (port 465). Faux uniquement pour les tests locaux. */
  tls?: boolean;
  delaiMs?: number;
};

/** Encode un en-tête non ASCII (RFC 2047), en morceaux courts pour respecter la longueur des lignes. */
export function encoderEntete(valeur: string): string {
  if (/^[\x20-\x7e]*$/.test(valeur)) return valeur;
  const morceaux: string[] = [];
  let courant = '';
  for (const caractere of valeur) {
    if (Buffer.byteLength(courant + caractere) > 42) {
      morceaux.push(courant);
      courant = '';
    }
    courant += caractere;
  }
  if (courant) morceaux.push(courant);
  return morceaux.map((m) => `=?UTF-8?B?${Buffer.from(m).toString('base64')}?=`).join('\r\n ');
}

function base64EnLignes(octets: Uint8Array | string): string {
  const b64 = Buffer.from(octets).toString('base64');
  return (b64.match(/.{1,76}/g) ?? ['']).join('\r\n');
}

function adresse(courriel: string, nom?: string): string {
  return nom ? `${encoderEntete(nom)} <${courriel}>` : courriel;
}

/** Construit le message complet (en-têtes + corps MIME), prêt pour la commande DATA. */
export function construireMessage(m: MessageSmtp, date = new Date()): string {
  const frontiere = `ae-${crypto.randomUUID()}`;
  const domaine = m.de.split('@')[1] || 'localhost';
  const entetes = [
    `From: ${adresse(m.de, m.nomExpediteur)}`,
    `To: ${m.a.join(', ')}`,
    m.repondreA ? `Reply-To: ${m.repondreA}` : null,
    `Subject: ${encoderEntete(m.sujet)}`,
    `Date: ${date.toUTCString()}`,
    `Message-ID: <${crypto.randomUUID()}@${domaine}>`,
    'MIME-Version: 1.0',
    `Content-Type: multipart/mixed; boundary="${frontiere}"`,
  ].filter((l): l is string => l !== null);
  const parties = [
    ['Content-Type: text/plain; charset=UTF-8', 'Content-Transfer-Encoding: base64', '', base64EnLignes(m.texte)].join('\r\n'),
    ...(m.piecesJointes ?? []).map((p) => {
      const nom = p.nom.replace(/["\\\r\n]/g, '_');
      return [
        `Content-Type: ${p.type}; name="${nom}"`,
        `Content-Disposition: attachment; filename="${nom}"`,
        'Content-Transfer-Encoding: base64',
        '',
        base64EnLignes(p.octets),
      ].join('\r\n');
    }),
  ];
  return `${entetes.join('\r\n')}\r\n\r\n${parties.map((p) => `--${frontiere}\r\n${p}`).join('\r\n')}\r\n--${frontiere}--\r\n`;
}

/** Point en début de ligne doublé (RFC 5321) et fin de données. */
function preparerDonnees(message: string): string {
  return `${message.replace(/\r\n\./g, '\r\n..').replace(/^\./, '..')}\r\n.\r\n`;
}

type Reponse = { code: number; texte: string };

export async function envoyerSmtp(config: ConfigSmtp, m: MessageSmtp): Promise<void> {
  const tls = config.tls ?? true;
  const socket: Socket = tls
    ? connecterTls({ host: config.hote, port: config.port, servername: config.hote })
    : connecterTcp({ host: config.hote, port: config.port });
  socket.setTimeout(config.delaiMs ?? 15000);

  let tampon = '';
  let enAttente: ((r: Reponse) => void) | null = null;
  let echec: ((e: Error) => void) | null = null;
  const reponses: Reponse[] = [];
  let erreurSocket: Error | null = null;

  const distribuer = () => {
    // Une réponse se termine par une ligne « 250 texte » (les lignes « 250-texte » annoncent une suite)
    for (;;) {
      const lignes = tampon.split('\r\n');
      const fin = lignes.findIndex((l, i) => i < lignes.length - 1 && /^\d{3}(?: |$)/.test(l));
      if (fin === -1) return;
      const bloc = lignes.slice(0, fin + 1);
      tampon = lignes.slice(fin + 1).join('\r\n');
      const r = { code: Number(bloc[fin].slice(0, 3)), texte: bloc.map((l) => l.slice(4)).join(' ') };
      if (enAttente) {
        const suite = enAttente;
        enAttente = null;
        echec = null;
        suite(r);
      } else reponses.push(r);
    }
  };
  const arreter = (e: Error) => {
    erreurSocket = e;
    if (echec) echec(e);
  };
  socket.setEncoding('utf8');
  socket.on('data', (morceau: string) => {
    tampon += morceau;
    distribuer();
  });
  socket.on('timeout', () => socket.destroy(new Error('SMTP : délai dépassé')));
  socket.on('error', arreter);
  socket.on('close', () => arreter(erreurSocket ?? new Error('SMTP : connexion fermée')));

  const lire = () =>
    new Promise<Reponse>((ok, ko) => {
      const deja = reponses.shift();
      if (deja) return ok(deja);
      if (erreurSocket) return ko(erreurSocket);
      enAttente = ok;
      echec = ko;
    });
  const attendre = async (etape: string, codes: number[]) => {
    const r = await lire();
    if (!codes.includes(r.code)) throw new Error(`SMTP ${etape} : ${r.code} ${r.texte}`.slice(0, 300));
    return r;
  };
  const envoyer = (ligne: string) => socket.write(`${ligne}\r\n`);

  try {
    await attendre('accueil', [220]);
    envoyer(`EHLO ${m.de.split('@')[1] || 'localhost'}`);
    await attendre('EHLO', [250]);
    envoyer(`AUTH PLAIN ${Buffer.from(`\0${config.utilisateur}\0${config.motDePasse}`).toString('base64')}`);
    await attendre('authentification', [235]);
    envoyer(`MAIL FROM:<${m.de}>`);
    await attendre('MAIL FROM', [250]);
    for (const destinataire of m.a) {
      envoyer(`RCPT TO:<${destinataire}>`);
      await attendre('RCPT TO', [250, 251]);
    }
    envoyer('DATA');
    await attendre('DATA', [354]);
    socket.write(preparerDonnees(construireMessage(m)));
    await attendre('envoi', [250]);
    envoyer('QUIT');
    await attendre('QUIT', [221]).catch(() => undefined);
  } finally {
    socket.destroy();
  }
}
