import { test, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, readdir, readFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { POST } from '../src/app/api/devis/route';
import { reinitialiserLimiteur } from '../src/lib/anti-spam';

function formulaire(surcharges: Record<string, string> = {}, fichiers: File[] = []) {
  const f = new FormData();
  const champs: Record<string, string> = {
    metier: 'electricite',
    nature: 'renovation',
    urgence: 'non',
    description: 'Remplacer le tableau électrique d’un appartement ancien.',
    codePostal: '74940',
    ville: 'Annecy',
    surface: '65',
    nom: 'Client Démo',
    telephone: '0612345678',
    email: 'client@exemple.fr',
    contact: 'email',
    consentement: 'on',
    site_web: '',
    affiche_a: String(Date.now() - 60_000),
    ...surcharges,
  };
  for (const [k, v] of Object.entries(champs)) f.set(k, v);
  for (const fi of fichiers) f.append('fichiers', fi);
  return f;
}

function requete(corps: FormData, ip = '10.0.0.1') {
  return new Request('http://localhost/api/devis', { method: 'POST', body: corps, headers: { 'x-forwarded-for': ip } });
}

beforeEach(() => reinitialiserLimiteur());

test('demande valide : enregistrée avec sa pièce jointe (stockage local)', async () => {
  const dossier = await mkdtemp(path.join(tmpdir(), 'devis-'));
  process.env.DEVIS_DOSSIER_LOCAL = dossier;
  const photo = new File([new Uint8Array([0xff, 0xd8, 0xff, 0xe0, 1, 2, 3])], 'tableau actuel.jpg', { type: 'image/jpeg' });
  const r = await POST(requete(formulaire({}, [photo])));
  const corps = await r.json();
  assert.equal(r.status, 200, JSON.stringify(corps));
  assert.match(corps.reference, /^AE-\d{8}-[A-Z0-9]{6}$/);
  const contenu = await readdir(path.join(dossier, corps.reference));
  assert.deepEqual(contenu.sort(), ['1-tableau-actuel.jpg', 'demande.json']);
  const json = JSON.parse(await readFile(path.join(dossier, corps.reference, 'demande.json'), 'utf8'));
  assert.equal(json.ville, 'Annecy');
});

test('champs invalides : 422 avec les erreurs par champ', async () => {
  const r = await POST(requete(formulaire({ telephone: 'abc', codePostal: '7494' })));
  assert.equal(r.status, 422);
  const corps = await r.json();
  assert.ok(corps.erreurs.telephone);
  assert.ok(corps.erreurs.codePostal);
});

test('robot (champ piège rempli) : refusé', async () => {
  const r = await POST(requete(formulaire({ site_web: 'https://spam.example' })));
  assert.equal(r.status, 400);
});

test('fichier déguisé : refusé', async () => {
  const faux = new File([new TextEncoder().encode('MZ')], 'photo.jpg', { type: 'image/jpeg' });
  const r = await POST(requete(formulaire({}, [faux])));
  assert.equal(r.status, 422);
});

test('trop d’envois depuis la même IP : 429', async () => {
  let dernier = 0;
  for (let i = 0; i < 6; i++) dernier = (await POST(requete(formulaire({ telephone: 'abc' }), '10.9.9.9'))).status;
  assert.equal(dernier, 429);
});

test('en production sans canal configuré : 503 (rien n’est perdu en silence)', async () => {
  const avant = process.env.NODE_ENV;
  (process.env as Record<string, string>).NODE_ENV = 'production';
  try {
    const r = await POST(requete(formulaire()));
    assert.equal(r.status, 503);
  } finally {
    (process.env as Record<string, string | undefined>).NODE_ENV = avant;
  }
});
