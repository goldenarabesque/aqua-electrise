/**
 * Protection contre le spam, sans service tiers ni cookie :
 * - champ piège invisible (les robots le remplissent, les humains non)
 * - délai minimal entre l'affichage du formulaire et l'envoi
 * - limitation du nombre d'envois par adresse IP
 */
export const CHAMP_PIEGE = 'site_web';
export const CHAMP_HORODATAGE = 'affiche_a';
export const DELAI_MIN_MS = 4000;
export const DELAI_MAX_MS = 24 * 60 * 60 * 1000;

export type VerificationPiege = { ok: true } | { ok: false; raison: 'piege' | 'trop-rapide' | 'horodatage' };

export function verifierPiege(champs: { piege?: unknown; horodatage?: unknown }, maintenant = Date.now()): VerificationPiege {
  if (typeof champs.piege === 'string' && champs.piege.trim() !== '') return { ok: false, raison: 'piege' };
  const t = Number(champs.horodatage);
  if (!Number.isFinite(t) || t <= 0) return { ok: false, raison: 'horodatage' };
  const ecart = maintenant - t;
  if (ecart < DELAI_MIN_MS) return { ok: false, raison: 'trop-rapide' };
  if (ecart > DELAI_MAX_MS) return { ok: false, raison: 'horodatage' };
  return { ok: true };
}

const envois = new Map<string, number[]>();

/**
 * Limite à `max` envois par `fenetreMs` et par IP. Mémoire locale au serveur :
 * suffisant pour un site vitrine ; derrière plusieurs instances, chaque instance compte à part.
 */
export function limiterDebit(ip: string, maintenant = Date.now(), max = 5, fenetreMs = 10 * 60 * 1000): boolean {
  const recents = (envois.get(ip) ?? []).filter((t) => maintenant - t < fenetreMs);
  if (recents.length >= max) {
    envois.set(ip, recents);
    return false;
  }
  recents.push(maintenant);
  envois.set(ip, recents);
  if (envois.size > 5000) {
    for (const [cle, liste] of envois) {
      if (liste.every((t) => maintenant - t >= fenetreMs)) envois.delete(cle);
    }
  }
  return true;
}

export function reinitialiserLimiteur(): void {
  envois.clear();
}

export function ipDepuisEnTetes(entetes: Headers): string {
  const transmise = entetes.get('x-forwarded-for')?.split(',')[0]?.trim();
  return transmise || entetes.get('x-real-ip') || 'inconnue';
}
