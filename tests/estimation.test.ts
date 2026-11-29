import { test } from 'node:test';
import assert from 'node:assert/strict';
import { estimer, type EntreeEstimation } from '../src/lib/estimation';
import { grilleDemo, grilleEntreprise } from '../src/content/tarifs';

const base: EntreeEstimation = { metier: 'plomberie', surface: 10, etat: 'neuf', finition: 'standard', delai: 'un-mois' };

test('sans grille validée, aucun prix n’est affiché', () => {
  assert.deepEqual(estimer(base, grilleEntreprise), { statut: 'grille-non-validee' });
});

test('calcul de la fourchette avec la grille de démonstration', () => {
  const r = estimer(base, grilleDemo);
  assert.equal(r.statut, 'ok');
  if (r.statut !== 'ok') return;
  // 100 €/m² × 10 m² = 1 000 € → ±15 % = 850 / 1 150
  assert.equal(r.min, 850);
  assert.equal(r.max, 1150);
  assert.equal(r.demo, true);
});

test('les coefficients se multiplient', () => {
  const r = estimer({ ...base, etat: 'ancien', finition: 'confort', delai: 'urgent' }, grilleDemo);
  assert.equal(r.statut, 'ok');
  if (r.statut !== 'ok') return;
  // 1000 × 1.4 × 1.2 × 1.3 = 2184 → 1856.4 → 1860 ; 2511.6 → 2510
  assert.equal(r.min, 1860);
  assert.equal(r.max, 2510);
});

test('le forfait minimum s’applique sur les petites surfaces', () => {
  const r = estimer({ ...base, surface: 1 }, grilleDemo);
  assert.equal(r.statut, 'ok');
  if (r.statut !== 'ok') return;
  assert.equal(r.min, 90);
  assert.equal(r.max, 120);
});

test('surface et code postal invalides', () => {
  const r = estimer({ ...base, surface: 0, codePostal: '74' }, grilleDemo);
  assert.equal(r.statut, 'entree-invalide');
  if (r.statut !== 'entree-invalide') return;
  assert.equal(r.erreurs.length, 2);
});

test('tarif manquant dans une grille validée mais incomplète', () => {
  const r = estimer(base, { ...grilleEntreprise, validee: true });
  assert.equal(r.statut, 'tarif-manquant');
});

test('hors zone et position du budget', () => {
  const r = estimer({ ...base, codePostal: '75001', budget: 2000 }, grilleDemo, { codesPostauxZone: ['74940'] });
  assert.equal(r.statut, 'ok');
  if (r.statut !== 'ok') return;
  assert.equal(r.horsZone, true);
  assert.equal(r.positionBudget, 'au-dessus');
  const r2 = estimer({ ...base, codePostal: '74940', budget: 900 }, grilleDemo, { codesPostauxZone: ['74940'] });
  assert.ok(r2.statut === 'ok' && !r2.horsZone && r2.positionBudget === 'dans');
});
