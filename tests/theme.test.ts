import { test } from 'node:test';
import assert from 'node:assert/strict';
import { choixSuivant, lireChoix, scriptTheme, themeEffectif } from '../src/lib/theme';

test('thème : automatique par défaut, suit l’appareil', () => {
  assert.equal(lireChoix(null), 'auto');
  assert.equal(lireChoix('nimporte'), 'auto');
  assert.equal(lireChoix('clair'), 'clair');
  assert.equal(themeEffectif('auto', true), 'light');
  assert.equal(themeEffectif('auto', false), 'dark');
  assert.equal(themeEffectif('clair', false), 'light');
  assert.equal(themeEffectif('sombre', true), 'dark');
});

test('thème : le bouton fait le tour Automatique → Clair → Sombre', () => {
  assert.equal(choixSuivant('auto'), 'clair');
  assert.equal(choixSuivant('clair'), 'sombre');
  assert.equal(choixSuivant('sombre'), 'auto');
});

test('thème : le script d’amorçage pose le bon thème avant l’affichage', () => {
  const attributs: Record<string, string> = {};
  const executer = (memorise: string | null, systemeClair: boolean) => {
    const contexte = {
      localStorage: { getItem: () => memorise },
      window: { matchMedia: () => ({ matches: systemeClair }) },
      document: { documentElement: { setAttribute: (k: string, v: string) => (attributs[k] = v) } },
    };
    new Function('localStorage', 'window', 'document', scriptTheme)(contexte.localStorage, contexte.window, contexte.document);
    return { ...attributs };
  };
  assert.deepEqual(executer(null, true), { 'data-theme': 'light', 'data-theme-choix': 'auto' });
  assert.deepEqual(executer(null, false), { 'data-theme': 'dark', 'data-theme-choix': 'auto' });
  assert.deepEqual(executer('sombre', true), { 'data-theme': 'dark', 'data-theme-choix': 'sombre' });
  assert.deepEqual(executer('clair', false), { 'data-theme': 'light', 'data-theme-choix': 'clair' });
});
