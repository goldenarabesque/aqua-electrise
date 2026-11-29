import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createServer, type AddressInfo } from 'node:net';
import { construireMessage, encoderEntete, envoyerSmtp } from '../src/lib/smtp';
import { transmettreDemande } from '../src/lib/transmission';
import type { DemandeDevis } from '../src/lib/devis-schema';

/** Faux serveur SMTP : rejoue le protocole et garde la trace de la session. */
function fauxServeur(options: { refuserAuth?: boolean } = {}) {
  const session = { commandes: [] as string[], donnees: '' };
  const serveur = createServer((s) => {
    s.setEncoding('utf8');
    let tampon = '';
    let enDonnees = false;
    s.write('220 faux.smtp ESMTP\r\n');
    s.on('data', (morceau: string) => {
      tampon += morceau;
      for (;;) {
        if (enDonnees) {
          const fin = tampon.indexOf('\r\n.\r\n');
          if (fin === -1) return;
          session.donnees = tampon.slice(0, fin);
          tampon = tampon.slice(fin + 5);
          enDonnees = false;
          s.write('250 2.0.0 OK accepté\r\n');
          continue;
        }
        const i = tampon.indexOf('\r\n');
        if (i === -1) return;
        const ligne = tampon.slice(0, i);
        tampon = tampon.slice(i + 2);
        session.commandes.push(ligne);
        if (ligne.startsWith('EHLO')) s.write('250-faux.smtp\r\n250-AUTH PLAIN LOGIN\r\n250 SIZE 35882577\r\n');
        else if (ligne.startsWith('AUTH')) s.write(options.refuserAuth ? '535 5.7.8 Identifiants refusés\r\n' : '235 2.7.0 Accepted\r\n');
        else if (ligne.startsWith('MAIL') || ligne.startsWith('RCPT')) s.write('250 OK\r\n');
        else if (ligne === 'DATA') {
          s.write('354 Go ahead\r\n');
          enDonnees = true;
        } else if (ligne === 'QUIT') {
          s.write('221 Bye\r\n');
          s.end();
        }
      }
    });
  });
  return new Promise<{ port: number; session: typeof session; fermer: () => void }>((ok) =>
    serveur.listen(0, '127.0.0.1', () => ok({ port: (serveur.address() as AddressInfo).port, session, fermer: () => serveur.close() })),
  );
}

const demande: DemandeDevis = {
  metier: 'plomberie',
  nature: 'depannage',
  urgence: 'oui',
  description: 'Fuite sous l’évier de la cuisine.\n.Ligne qui commence par un point.',
  codePostal: '74940',
  ville: 'Annecy-le-Vieux',
  nom: 'Client Test',
  telephone: '0611223344',
  email: 'client@example.com',
  contact: 'telephone',
  consentement: 'on',
} as DemandeDevis;

test('SMTP : en-têtes accentués encodés (RFC 2047)', () => {
  assert.equal(encoderEntete('Demande simple'), 'Demande simple');
  const e = encoderEntete('Demande de devis — Annecy-le-Vieux, électricité');
  assert.match(e, /^=\?UTF-8\?B\?/);
  const decode = e.split('\r\n ').map((m) => Buffer.from(m.slice(10, -2), 'base64').toString('utf8')).join('');
  assert.equal(decode, 'Demande de devis — Annecy-le-Vieux, électricité');
});

test('SMTP : message MIME avec texte et pièce jointe', () => {
  const m = construireMessage({
    de: 'kocak.electrique@gmail.com',
    nomExpediteur: 'Site Aqua Electrise',
    a: ['kocak.electrique@gmail.com'],
    repondreA: 'client@example.com',
    sujet: 'Essai',
    texte: 'Bonjour, voici la demande.',
    piecesJointes: [{ nom: '1-photo.jpg', type: 'image/jpeg', octets: new Uint8Array([0xff, 0xd8, 0xff, 1, 2, 3]) }],
  });
  assert.match(m, /^From: Site Aqua Electrise <kocak\.electrique@gmail\.com>\r\n/);
  assert.match(m, /\r\nReply-To: client@example\.com\r\n/);
  assert.match(m, /Content-Disposition: attachment; filename="1-photo\.jpg"/);
  assert.ok(m.split('\r\n').every((l) => l.length <= 998), 'aucune ligne trop longue');
  assert.ok(m.includes(Buffer.from('Bonjour, voici la demande.').toString('base64')));
});

test('SMTP : session complète avec un faux serveur (identifiants, destinataires, données)', async () => {
  const srv = await fauxServeur();
  try {
    await envoyerSmtp(
      { hote: '127.0.0.1', port: srv.port, utilisateur: 'kocak.electrique@gmail.com', motDePasse: 'abcdefghijklmnop', tls: false },
      { de: 'kocak.electrique@gmail.com', a: ['kocak.electrique@gmail.com', 'copie@example.com'], sujet: 'Test', texte: 'Corps' },
    );
    const auth = srv.session.commandes.find((c) => c.startsWith('AUTH PLAIN '))!;
    assert.equal(Buffer.from(auth.slice(11), 'base64').toString(), '\0kocak.electrique@gmail.com\0abcdefghijklmnop');
    assert.deepEqual(srv.session.commandes.filter((c) => c.startsWith('RCPT')), ['RCPT TO:<kocak.electrique@gmail.com>', 'RCPT TO:<copie@example.com>']);
    assert.match(srv.session.donnees, /Subject: Test/);
    assert.equal(srv.session.commandes.at(-1), 'QUIT');
  } finally {
    srv.fermer();
  }
});

test('SMTP : identifiants refusés → erreur claire, sans le mot de passe', async () => {
  const srv = await fauxServeur({ refuserAuth: true });
  try {
    await assert.rejects(
      envoyerSmtp({ hote: '127.0.0.1', port: srv.port, utilisateur: 'a@gmail.com', motDePasse: 'secret-tres-prive', tls: false }, { de: 'a@gmail.com', a: ['a@gmail.com'], sujet: 'x', texte: 'y' }),
      (e: Error) => /authentification : 535/.test(e.message) && !e.message.includes('secret-tres-prive'),
    );
  } finally {
    srv.fermer();
  }
});

test('devis : canal Gmail (destinataire par défaut = l’adresse Gmail, réponse au client, photo jointe)', async () => {
  const srv = await fauxServeur();
  try {
    const r = await transmettreDemande(
      demande,
      [{ nom: '1-fuite.jpg', type: 'jpeg', mime: 'image/jpeg', octets: new Uint8Array([0xff, 0xd8, 0xff, 9]), taille: 4 }],
      { NODE_ENV: 'production', SMTP_UTILISATEUR: 'kocak.electrique@gmail.com', SMTP_MOT_DE_PASSE: 'abcd efgh ijkl mnop', SMTP_HOTE: '127.0.0.1', SMTP_PORT: String(srv.port), SMTP_TLS: '0' },
    );
    assert.deepEqual(r.canaux, ['gmail']);
    const auth = srv.session.commandes.find((c) => c.startsWith('AUTH PLAIN '))!;
    assert.ok(Buffer.from(auth.slice(11), 'base64').toString().endsWith('\0abcdefghijklmnop'), 'espaces du mot de passe retirées');
    assert.ok(srv.session.commandes.includes('RCPT TO:<kocak.electrique@gmail.com>'));
    assert.match(srv.session.donnees, /Reply-To: client@example\.com/);
    assert.match(srv.session.donnees, /filename="1-fuite\.jpg"/);
    assert.match(srv.session.donnees, /Subject: =\?UTF-8\?B\?/);
    // Le point en début de ligne est doublé dans le flux (les parties sont en base64, donc aucune ligne ne commence par un point)
    assert.ok(!/\r\n\.[^.]/.test(srv.session.donnees));
  } finally {
    srv.fermer();
  }
});
