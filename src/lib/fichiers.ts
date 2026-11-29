/** Contrôle des pièces jointes (photos et documents du chantier). */
export const MAX_FICHIERS = 5;
export const MAX_TAILLE_OCTETS = 8 * 1024 * 1024; // 8 Mo par fichier
/**
 * Taille maximale d'un envoi complet (25 Mo par défaut). Les hébergeurs « serverless » limitent une requête
 * (Netlify : 6 Mo, Vercel : 4,5 Mo) : NEXT_PUBLIC_ENVOI_MAX_MO règle ce plafond (5.5 dans netlify.toml).
 */
export const MAX_TOTAL_OCTETS = Math.round((Number(process.env.NEXT_PUBLIC_ENVOI_MAX_MO) || 25) * 1024 * 1024);
export const EXTENSIONS_ACCEPTEES = '.jpg,.jpeg,.png,.webp,.heic,.pdf';

export type TypeFichier = 'jpeg' | 'png' | 'webp' | 'heic' | 'pdf';

export const MIME_PAR_TYPE: Record<TypeFichier, string> = {
  jpeg: 'image/jpeg',
  png: 'image/png',
  webp: 'image/webp',
  heic: 'image/heic',
  pdf: 'application/pdf',
};

/** Détecte le vrai type d'un fichier à partir de ses premiers octets (pas de son nom). */
export function detecterType(octets: Uint8Array): TypeFichier | null {
  const b = octets;
  const ascii = (debut: number, fin: number) => String.fromCharCode(...b.slice(debut, fin));
  if (b.length >= 3 && b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) return 'jpeg';
  if (b.length >= 8 && b[0] === 0x89 && ascii(1, 4) === 'PNG') return 'png';
  if (b.length >= 12 && ascii(0, 4) === 'RIFF' && ascii(8, 12) === 'WEBP') return 'webp';
  if (b.length >= 12 && ascii(4, 8) === 'ftyp' && ['heic', 'heix', 'mif1', 'msf1', 'hevc'].includes(ascii(8, 12))) return 'heic';
  if (b.length >= 5 && ascii(0, 5) === '%PDF-') return 'pdf';
  return null;
}

export function nettoyerNomFichier(nom: string): string {
  const base = nom.normalize('NFD').replace(/[̀-ͯ]/g, '');
  const propre = base.replace(/[^a-zA-Z0-9._-]+/g, '-').replace(/-+/g, '-').replace(/^[-.]+/, '');
  return (propre || 'fichier').slice(0, 80);
}

export type FichierValide = { nom: string; type: TypeFichier; mime: string; octets: Uint8Array; taille: number };

export type ResultatFichiers = { ok: true; fichiers: FichierValide[] } | { ok: false; message: string };

export async function validerFichiers(fichiers: File[]): Promise<ResultatFichiers> {
  if (fichiers.length > MAX_FICHIERS) {
    return { ok: false, message: `${MAX_FICHIERS} fichiers maximum.` };
  }
  let total = 0;
  const valides: FichierValide[] = [];
  for (const f of fichiers) {
    if (f.size > MAX_TAILLE_OCTETS) {
      return { ok: false, message: `« ${f.name} » dépasse 8 Mo.` };
    }
    total += f.size;
    if (total > MAX_TOTAL_OCTETS) {
      return { ok: false, message: `Les fichiers dépassent ${Math.round((MAX_TOTAL_OCTETS / 1024 / 1024) * 10) / 10} Mo au total.` };
    }
    const octets = new Uint8Array(await f.arrayBuffer());
    const type = detecterType(octets);
    if (!type) {
      return { ok: false, message: `« ${f.name} » n’est pas une image (JPG, PNG, WEBP, HEIC) ni un PDF.` };
    }
    valides.push({ nom: nettoyerNomFichier(f.name), type, mime: MIME_PAR_TYPE[type], octets, taille: f.size });
  }
  return { ok: true, fichiers: valides };
}
