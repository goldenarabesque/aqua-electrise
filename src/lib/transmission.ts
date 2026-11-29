import { libellesNature, type DemandeDevis } from './devis-schema';
import type { FichierValide } from './fichiers';
import { envoyerSmtp } from './smtp';

/**
 * Transmission d'une demande de devis à l'entreprise.
 * Canaux (tous optionnels, cumulables) selon les variables d'environnement :
 *  - Supabase : enregistrement sécurisé + pièces jointes dans un stockage privé
 *  - Gmail (SMTP) : e-mail à l'entreprise avec les pièces jointes, envoyé depuis son propre compte Gmail
 *  - Resend : e-mail à l'entreprise avec les pièces jointes
 *  - Webhook : notification (Discord, Make, Zapier, n8n…)
 *  - Stockage local (.data/demandes) : en développement, ou si DEVIS_STOCKAGE_LOCAL=1
 */
type Env = Record<string, string | undefined>;

export class ErreurTransmission extends Error {
  constructor(
    message: string,
    public readonly code: 'non-configure' | 'echec',
  ) {
    super(message);
  }
}

export function creerReference(date = new Date()): string {
  const j = date.toISOString().slice(0, 10).replace(/-/g, '');
  const alea = crypto.randomUUID().replace(/-/g, '').slice(0, 6).toUpperCase();
  return `AE-${j}-${alea}`;
}

const libelleMetier = { plomberie: 'Plomberie', electricite: 'Électricité', 'les-deux': 'Plomberie + électricité' } as const;

export function resumeTexte(d: DemandeDevis, reference: string, fichiers: FichierValide[]): string {
  return [
    `Nouvelle demande de devis ${reference}${d.urgence === 'oui' ? ' — URGENT' : ''}`,
    '',
    `Métier : ${libelleMetier[d.metier]}`,
    `Nature : ${libellesNature[d.nature]}`,
    `Lieu : ${d.codePostal} ${d.ville}`,
    d.surface ? `Surface : ${d.surface} m²` : null,
    '',
    'Description :',
    d.description,
    '',
    `Nom : ${d.nom}`,
    `Téléphone : ${d.telephone}`,
    d.email ? `E-mail : ${d.email}` : null,
    `Préfère être contacté par : ${d.contact === 'email' ? 'e-mail' : 'téléphone'}`,
    `Pièces jointes : ${fichiers.length ? fichiers.map((f) => f.nom).join(', ') : 'aucune'}`,
  ]
    .filter((l) => l !== null)
    .join('\n');
}

async function envoyerSupabase(d: DemandeDevis, reference: string, fichiers: FichierValide[], env: Env) {
  const url = env.SUPABASE_URL!.replace(/\/$/, '');
  const cle = env.SUPABASE_SERVICE_ROLE_KEY!;
  const bucket = env.SUPABASE_BUCKET || 'devis';
  const auth = { Authorization: `Bearer ${cle}`, apikey: cle };
  const chemins: string[] = [];
  for (const [i, f] of fichiers.entries()) {
    const chemin = `${reference}/${i + 1}-${f.nom}`;
    const r = await fetch(`${url}/storage/v1/object/${bucket}/${chemin}`, {
      method: 'POST',
      headers: { ...auth, 'Content-Type': f.mime, 'x-upsert': 'false' },
      body: f.octets.buffer.slice(f.octets.byteOffset, f.octets.byteOffset + f.octets.byteLength) as ArrayBuffer,
    });
    if (!r.ok) throw new Error(`Supabase stockage ${r.status}`);
    chemins.push(chemin);
  }
  const r = await fetch(`${url}/rest/v1/demandes_devis`, {
    method: 'POST',
    headers: { ...auth, 'Content-Type': 'application/json', Prefer: 'return=minimal' },
    body: JSON.stringify({
      reference,
      metier: d.metier,
      nature: d.nature,
      urgence: d.urgence === 'oui',
      description: d.description,
      code_postal: d.codePostal,
      ville: d.ville,
      surface: d.surface ?? null,
      nom: d.nom,
      telephone: d.telephone,
      email: d.email ?? null,
      contact: d.contact,
      fichiers: chemins,
    }),
  });
  if (!r.ok) throw new Error(`Supabase base ${r.status}`);
}

async function envoyerEmail(d: DemandeDevis, reference: string, fichiers: FichierValide[], env: Env) {
  const r = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { Authorization: `Bearer ${env.RESEND_API_KEY}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      from: env.DEVIS_EMAIL_FROM || 'Site Aqua Electrise <onboarding@resend.dev>',
      to: env.DEVIS_EMAIL_TO!.split(',').map((s) => s.trim()),
      reply_to: d.email || undefined,
      subject: sujetDemande(d, reference),
      text: resumeTexte(d, reference, fichiers),
      attachments: fichiers.map((f) => ({ filename: f.nom, content: Buffer.from(f.octets).toString('base64') })),
    }),
  });
  if (!r.ok) throw new Error(`Resend ${r.status}`);
}

function sujetDemande(d: DemandeDevis, reference: string): string {
  return `${d.urgence === 'oui' ? '[URGENT] ' : ''}Demande de devis ${reference} — ${d.ville}`;
}

/** Envoi par Gmail : de l'adresse Gmail de l'entreprise vers elle-même (ou DEVIS_EMAIL_TO). */
async function envoyerGmail(d: DemandeDevis, reference: string, fichiers: FichierValide[], env: Env) {
  const utilisateur = env.SMTP_UTILISATEUR!.trim();
  await envoyerSmtp(
    {
      hote: env.SMTP_HOTE || 'smtp.gmail.com',
      port: Number(env.SMTP_PORT) || 465,
      utilisateur,
      // Google affiche le mot de passe d'application par groupes de 4 lettres : les espaces sont retirées
      motDePasse: env.SMTP_MOT_DE_PASSE!.replace(/\s+/g, ''),
      tls: env.SMTP_TLS !== '0',
    },
    {
      de: utilisateur,
      nomExpediteur: 'Site Aqua Electrise',
      a: (env.DEVIS_EMAIL_TO || utilisateur).split(',').map((x) => x.trim()).filter(Boolean),
      repondreA: d.email || undefined,
      sujet: sujetDemande(d, reference),
      texte: resumeTexte(d, reference, fichiers),
      piecesJointes: fichiers.map((f) => ({ nom: f.nom, type: f.mime, octets: f.octets })),
    },
  );
}

async function envoyerWebhook(d: DemandeDevis, reference: string, fichiers: FichierValide[], env: Env) {
  const url = env.DEVIS_WEBHOOK_URL!;
  const texte = resumeTexte(d, reference, fichiers);
  const estDiscord = /discord(app)?\.com\/api\/webhooks/.test(url);
  const r = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(
      estDiscord
        ? { content: texte.slice(0, 1900) }
        : { type: 'demande_devis', reference, demande: d, fichiers: fichiers.map((f) => f.nom), texte },
    ),
  });
  if (!r.ok) throw new Error(`Webhook ${r.status}`);
}

async function enregistrerLocalement(d: DemandeDevis, reference: string, fichiers: FichierValide[], env: Env) {
  const { mkdir, writeFile } = await import('node:fs/promises');
  const path = await import('node:path');
  const dossier = path.join(env.DEVIS_DOSSIER_LOCAL || path.join(process.cwd(), '.data', 'demandes'), reference);
  await mkdir(dossier, { recursive: true });
  await writeFile(
    path.join(dossier, 'demande.json'),
    JSON.stringify({ reference, recueLe: new Date().toISOString(), ...d, fichiers: fichiers.map((f) => f.nom) }, null, 2),
  );
  for (const [i, f] of fichiers.entries()) {
    await writeFile(path.join(dossier, `${i + 1}-${f.nom}`), f.octets);
  }
}

export function canauxConfigures(env: Env = process.env): string[] {
  const canaux: string[] = [];
  if (env.SUPABASE_URL && env.SUPABASE_SERVICE_ROLE_KEY) canaux.push('supabase');
  if (env.SMTP_UTILISATEUR && env.SMTP_MOT_DE_PASSE) canaux.push('gmail');
  if (env.RESEND_API_KEY && env.DEVIS_EMAIL_TO) canaux.push('email');
  if (env.DEVIS_WEBHOOK_URL) canaux.push('webhook');
  if (env.DEVIS_STOCKAGE_LOCAL === '1' || (canaux.length === 0 && env.NODE_ENV !== 'production')) canaux.push('local');
  return canaux;
}

export async function transmettreDemande(
  d: DemandeDevis,
  fichiers: FichierValide[],
  env: Env = process.env,
): Promise<{ reference: string; canaux: string[] }> {
  const canaux = canauxConfigures(env);
  if (canaux.length === 0) {
    throw new ErreurTransmission('Aucun canal de transmission n’est configuré.', 'non-configure');
  }
  const reference = creerReference();
  const envois: Record<string, () => Promise<void>> = {
    supabase: () => envoyerSupabase(d, reference, fichiers, env),
    gmail: () => envoyerGmail(d, reference, fichiers, env),
    email: () => envoyerEmail(d, reference, fichiers, env),
    webhook: () => envoyerWebhook(d, reference, fichiers, env),
    local: () => enregistrerLocalement(d, reference, fichiers, env),
  };
  const resultats = await Promise.allSettled(canaux.map((c) => envois[c]()));
  const reussis = canaux.filter((_, i) => resultats[i].status === 'fulfilled');
  resultats.forEach((r, i) => {
    if (r.status === 'rejected') console.error(`[devis ${reference}] échec du canal ${canaux[i]} :`, r.reason);
  });
  if (reussis.length === 0) {
    throw new ErreurTransmission('La demande n’a pu être transmise par aucun canal.', 'echec');
  }
  return { reference, canaux: reussis };
}
