/**
 * Thème clair / sombre.
 * - « auto » (par défaut) : suit le réglage de l'appareil (prefers-color-scheme), y compris quand il change le soir.
 * - « clair » / « sombre » : choix du visiteur, mémorisé dans son navigateur (localStorage, aucune donnée envoyée).
 */
export type ChoixTheme = 'auto' | 'clair' | 'sombre';
export type Theme = 'light' | 'dark';

export const CLE_THEME = 'ae-theme';
export const CHOIX_THEME: ChoixTheme[] = ['auto', 'clair', 'sombre'];
export const LIBELLES_THEME: Record<ChoixTheme, string> = { auto: 'Automatique', clair: 'Clair', sombre: 'Sombre' };
/** Couleur de la barre du navigateur mobile pour chaque thème. */
export const COULEUR_BARRE: Record<Theme, string> = { light: '#f3f5f9', dark: '#07090f' };

export function lireChoix(valeur: string | null | undefined): ChoixTheme {
  return valeur === 'clair' || valeur === 'sombre' ? valeur : 'auto';
}

export function themeEffectif(choix: ChoixTheme, systemeClair: boolean): Theme {
  if (choix === 'clair') return 'light';
  if (choix === 'sombre') return 'dark';
  return systemeClair ? 'light' : 'dark';
}

export function choixSuivant(choix: ChoixTheme): ChoixTheme {
  return CHOIX_THEME[(CHOIX_THEME.indexOf(choix) + 1) % CHOIX_THEME.length];
}

/**
 * Script exécuté dans <head> avant l'affichage : pose le bon thème tout de suite (pas de flash).
 * Autonome (aucun import) : il est injecté tel quel dans la page.
 */
export const scriptTheme = `(function(){try{var c=localStorage.getItem('${CLE_THEME}');if(c!=='clair'&&c!=='sombre')c='auto';var t=c==='clair'?'light':c==='sombre'?'dark':(window.matchMedia('(prefers-color-scheme: light)').matches?'light':'dark');var d=document.documentElement;d.setAttribute('data-theme',t);d.setAttribute('data-theme-choix',c);}catch(e){document.documentElement.setAttribute('data-theme','dark');}})();`;

/** Applique un choix sur la page (côté navigateur). */
export function appliquerTheme(choix: ChoixTheme): Theme {
  const theme = themeEffectif(choix, window.matchMedia('(prefers-color-scheme: light)').matches);
  const racine = document.documentElement;
  racine.setAttribute('data-theme', theme);
  racine.setAttribute('data-theme-choix', choix);
  document.querySelectorAll('meta[name="theme-color"]').forEach((m) => m.setAttribute('content', COULEUR_BARRE[theme]));
  return theme;
}
