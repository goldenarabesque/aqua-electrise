import { test } from 'node:test';
import assert from 'node:assert/strict';
import { erreursParChamp, schemaDevis } from '../src/lib/devis-schema';
import { limiterDebit, reinitialiserLimiteur, verifierPiege } from '../src/lib/anti-spam';
import { detecterType, nettoyerNomFichier, validerFichiers } from '../src/lib/fichiers';

const valide = {
  metier: 'plomberie',
  nature: 'depannage',
  urgence: 'oui',
  description: 'Fuite sous l’évier de la cuisine depuis ce matin.',
  codePostal: '74940',
  ville: 'Annecy',
  surface: '12,5',
  nom: 'Client Démo',
  telephone: '06 12 34 56 78',
  email: '',
  contact: 'telephone',
  consentement: 'on',
};

test('une demande complète est acceptée', () => {
  const r = schemaDevis.safeParse(valide);
  assert.ok(r.success);
  assert.equal(r.data.surface, 12.5);
  assert.equal(r.data.email, undefined);
});

test('erreurs en français, champ par champ', () => {
  const r = schemaDevis.safeParse({ ...valide, telephone: '123', description: 'court', consentement: undefined });
  assert.ok(!r.success);
  const e = erreursParChamp(r.error);
  assert.match(e.telephone, /téléphone/);
  assert.match(e.description, /20 caractères/);
  assert.match(e.consentement, /accord/);
});

test('l’e-mail devient obligatoire si on choisit d’être recontacté par e-mail', () => {
  const r = schemaDevis.safeParse({ ...valide, contact: 'email' });
  assert.ok(!r.success);
  assert.ok(erreursParChamp(r.error).email);
  assert.ok(schemaDevis.safeParse({ ...valide, contact: 'email', email: 'client@exemple.fr' }).success);
});

test('numéros français acceptés', () => {
  for (const tel of ['0612345678', '+33 6 12 34 56 78', '04.50.00.00.00']) {
    assert.ok(schemaDevis.safeParse({ ...valide, telephone: tel }).success, tel);
  }
});

test('champ piège et délai minimal', () => {
  const t = 1_000_000;
  assert.deepEqual(verifierPiege({ piege: 'http://spam', horodatage: t - 10_000 }, t), { ok: false, raison: 'piege' });
  assert.deepEqual(verifierPiege({ piege: '', horodatage: t - 1000 }, t), { ok: false, raison: 'trop-rapide' });
  assert.deepEqual(verifierPiege({ piege: '', horodatage: 'abc' }, t), { ok: false, raison: 'horodatage' });
  assert.deepEqual(verifierPiege({ piege: '', horodatage: t - 10_000 }, t), { ok: true });
});

test('limitation à 5 envois par IP et par fenêtre', () => {
  reinitialiserLimiteur();
  for (let i = 0; i < 5; i++) assert.ok(limiterDebit('1.2.3.4', 1000 + i));
  assert.equal(limiterDebit('1.2.3.4', 2000), false);
  assert.ok(limiterDebit('5.6.7.8', 2000));
  assert.ok(limiterDebit('1.2.3.4', 1000 + 11 * 60 * 1000));
});

test('détection du vrai type de fichier', () => {
  assert.equal(detecterType(new Uint8Array([0xff, 0xd8, 0xff, 0xe0])), 'jpeg');
  assert.equal(detecterType(new TextEncoder().encode('%PDF-1.7 …')), 'pdf');
  assert.equal(detecterType(new TextEncoder().encode('MZ exécutable')), null);
  assert.equal(nettoyerNomFichier('Photo évier (1).JPG'), 'Photo-evier-1-.JPG');
});

test('fichiers refusés : faux type, trop nombreux', async () => {
  const faux = new File([new TextEncoder().encode('MZ')], 'virus.jpg');
  const r = await validerFichiers([faux]);
  assert.ok(!r.ok);
  const pdf = () => new File([new TextEncoder().encode('%PDF-1.4')], 'plan.pdf');
  const r2 = await validerFichiers([pdf(), pdf(), pdf(), pdf(), pdf(), pdf()]);
  assert.ok(!r2.ok);
  const r3 = await validerFichiers([pdf()]);
  assert.ok(r3.ok && r3.fichiers[0].mime === 'application/pdf');
});

test('boutons d’avis : fenêtre « Écrire un avis » et onglet « Avis » de la fiche Google Maps', async () => {
  const { lienAvisGoogle } = await import('../src/content/entreprise');
  assert.equal(lienAvisGoogle('laisser'), 'https://search.google.com/local/writereview?placeid=ChIJUQn0OUaFi0cRiQd_Xd5aDoY');
  assert.match(lienAvisGoogle('voir'), /^https:\/\/www\.google\.com\/maps\/place\/Aqua\+Electrise\/.*0x860e5ade5d7f0789.*!9m1!1b1/);
});
