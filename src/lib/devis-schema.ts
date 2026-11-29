import { z } from 'zod';

/** Schémas de validation de la demande de devis, partagés entre le formulaire et l'API. */
export const METIERS = ['plomberie', 'electricite', 'les-deux'] as const;
export const NATURES = ['installation', 'renovation', 'depannage', 'entretien', 'eclairage', 'autre'] as const;
export const CONTACTS = ['telephone', 'email'] as const;

export const libellesNature: Record<(typeof NATURES)[number], string> = {
  installation: 'Installation neuve',
  renovation: 'Rénovation',
  depannage: 'Dépannage',
  entretien: 'Entretien',
  eclairage: 'Éclairage',
  autre: 'Autre',
};

const TEL_FR = /^(?:(?:\+|00)33[\s.-]?|0)[1-9](?:[\s.-]?\d{2}){4}$/;

export const schemaBesoin = z.object({
  metier: z.enum(METIERS, { message: 'Choisissez plomberie, électricité ou les deux.' }),
  nature: z.enum(NATURES, { message: 'Précisez la nature des travaux.' }),
  urgence: z.enum(['oui', 'non'], { message: 'Indiquez s’il s’agit d’une urgence.' }),
});

export const schemaChantier = z.object({
  description: z
    .string({ message: 'Décrivez le chantier.' })
    .trim()
    .min(20, 'Décrivez le chantier en quelques phrases (20 caractères minimum).')
    .max(3000, 'Description trop longue (3 000 caractères maximum).'),
  codePostal: z.string({ message: 'Indiquez le code postal.' }).trim().regex(/^\d{5}$/, 'Code postal à 5 chiffres.'),
  ville: z.string({ message: 'Indiquez la ville.' }).trim().min(2, 'Indiquez la ville.').max(80, 'Nom de ville trop long.'),
  surface: z.preprocess(
    (v) => (v === '' || v == null ? undefined : Number(String(v).replace(',', '.'))),
    z
      .number({ message: 'Surface invalide.' })
      .positive('Surface invalide.')
      .max(5000, 'Surface trop grande.')
      .optional(),
  ),
});

export const schemaCoordonnees = z.object({
  nom: z.string({ message: 'Indiquez votre nom.' }).trim().min(2, 'Indiquez votre nom.').max(100, 'Nom trop long.'),
  telephone: z
    .string({ message: 'Indiquez votre téléphone.' })
    .trim()
    .regex(TEL_FR, 'Numéro de téléphone français invalide (ex. 06 12 34 56 78).'),
  email: z
    .string()
    .trim()
    .max(200)
    .optional()
    .transform((v) => (v ? v : undefined))
    .pipe(z.string().email('Adresse e-mail invalide.').optional()),
  contact: z.enum(CONTACTS, { message: 'Choisissez un moyen de contact.' }),
  consentement: z.enum(['on', 'true'], {
    message: 'Votre accord est nécessaire pour que nous puissions traiter la demande.',
  }),
});

export const schemaDevis = schemaBesoin
  .merge(schemaChantier)
  .merge(schemaCoordonnees)
  .superRefine((d, ctx) => {
    if (d.contact === 'email' && !d.email) {
      ctx.addIssue({ code: z.ZodIssueCode.custom, path: ['email'], message: 'Indiquez votre e-mail pour être recontacté par e-mail.' });
    }
  });

export type DemandeDevis = z.infer<typeof schemaDevis>;

export const etapesDevis = [
  { cle: 'besoin', titre: 'Votre besoin', schema: schemaBesoin },
  { cle: 'chantier', titre: 'Votre chantier', schema: schemaChantier },
  { cle: 'coordonnees', titre: 'Vos coordonnées', schema: schemaCoordonnees },
] as const;

/** Transforme une erreur zod en { champ: message } (premier message par champ). */
export function erreursParChamp(erreur: z.ZodError): Record<string, string> {
  const sortie: Record<string, string> = {};
  for (const issue of erreur.issues) {
    const cle = String(issue.path[0] ?? '_');
    if (!sortie[cle]) sortie[cle] = issue.message;
  }
  return sortie;
}
