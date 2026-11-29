import { CHAMP_HORODATAGE, CHAMP_PIEGE, ipDepuisEnTetes, limiterDebit, verifierPiege } from '@/lib/anti-spam';
import { erreursParChamp, schemaDevis } from '@/lib/devis-schema';
import { validerFichiers } from '@/lib/fichiers';
import { ErreurTransmission, transmettreDemande } from '@/lib/transmission';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const CHAMPS = ['metier', 'nature', 'urgence', 'description', 'codePostal', 'ville', 'surface', 'nom', 'telephone', 'email', 'contact', 'consentement'] as const;

function reponse(statut: number, corps: Record<string, unknown>) {
  return Response.json(corps, { status: statut, headers: { 'Cache-Control': 'no-store' } });
}

export async function POST(requete: Request) {
  if (!limiterDebit(ipDepuisEnTetes(requete.headers))) {
    return reponse(429, { ok: false, message: 'Trop de demandes envoyées. Réessayez dans quelques minutes ou appelez-nous.' });
  }

  let donnees: FormData;
  try {
    donnees = await requete.formData();
  } catch {
    return reponse(400, { ok: false, message: 'Formulaire illisible.' });
  }

  const piege = verifierPiege({ piege: donnees.get(CHAMP_PIEGE), horodatage: donnees.get(CHAMP_HORODATAGE) });
  if (!piege.ok) {
    return reponse(400, { ok: false, message: 'Envoi refusé. Rechargez la page puis réessayez.' });
  }

  const brut: Record<string, string> = {};
  for (const cle of CHAMPS) {
    const v = donnees.get(cle);
    if (typeof v === 'string') brut[cle] = v;
  }
  const verif = schemaDevis.safeParse(brut);
  if (!verif.success) {
    return reponse(422, { ok: false, message: 'Certaines informations sont à corriger.', erreurs: erreursParChamp(verif.error) });
  }

  const fichiers = donnees.getAll('fichiers').filter((f): f is File => typeof f === 'object' && f !== null && 'arrayBuffer' in f && f.size > 0);
  const controle = await validerFichiers(fichiers);
  if (!controle.ok) {
    return reponse(422, { ok: false, message: controle.message, erreurs: { fichiers: controle.message } });
  }

  try {
    const { reference } = await transmettreDemande(verif.data, controle.fichiers);
    return reponse(200, { ok: true, reference });
  } catch (e) {
    const nonConfigure = e instanceof ErreurTransmission && e.code === 'non-configure';
    console.error('[devis] transmission impossible :', e);
    return reponse(nonConfigure ? 503 : 502, {
      ok: false,
      message: 'Votre demande n’a pas pu être envoyée pour le moment. Appelez-nous ou réessayez plus tard.',
    });
  }
}
