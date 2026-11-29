'use client';

import Link from 'next/link';
import { useEffect, useRef, useState, type ChangeEvent, type FormEvent } from 'react';
import { CHAMP_HORODATAGE, CHAMP_PIEGE } from '@/lib/anti-spam';
import { NATURES, erreursParChamp, etapesDevis, libellesNature, schemaDevis } from '@/lib/devis-schema';
import { EXTENSIONS_ACCEPTEES, MAX_FICHIERS, MAX_TAILLE_OCTETS, MAX_TOTAL_OCTETS } from '@/lib/fichiers';
import { compresserPhoto } from '@/lib/compression';
import { entreprise, estARemplir, lienTelephone } from '@/content/entreprise';
import { cn, styles } from '@/lib/styles';
import { IconeEnvoi, IconeFermer } from '@/components/ui/Icones';

type Valeurs = {
  metier: string;
  nature: string;
  urgence: string;
  description: string;
  codePostal: string;
  ville: string;
  surface: string;
  nom: string;
  telephone: string;
  email: string;
  contact: string;
  consentement: string;
};

const VIDE: Valeurs = {
  metier: '',
  nature: '',
  urgence: 'non',
  description: '',
  codePostal: '',
  ville: '',
  surface: '',
  nom: '',
  telephone: '',
  email: '',
  contact: 'telephone',
  consentement: '',
};

type Envoi = { etat: 'repos' } | { etat: 'envoi' } | { etat: 'ok'; reference: string } | { etat: 'erreur'; message: string };

function etapeDuChamp(champ: string): number {
  const i = etapesDevis.findIndex((e) => champ in e.schema.shape);
  return i === -1 ? etapesDevis.length - 1 : i;
}

function taille(o: number) {
  return o > 1024 * 1024 ? `${(o / 1024 / 1024).toFixed(1).replace('.', ',').replace(',0', '')} Mo` : `${Math.ceil(o / 1024)} Ko`;
}

/** Demande de devis en 3 étapes, avec photos et documents du chantier. */
export function FormulaireDevis() {
  const [v, setV] = useState<Valeurs>(VIDE);
  const [etape, setEtape] = useState(0);
  const [erreurs, setErreurs] = useState<Record<string, string>>({});
  const [fichiers, setFichiers] = useState<File[]>([]);
  const [envoi, setEnvoi] = useState<Envoi>({ etat: 'repos' });
  const [preparation, setPreparation] = useState(false);
  const afficheA = useRef(0);
  const piege = useRef<HTMLInputElement>(null);
  const titreEtape = useRef<HTMLHeadingElement>(null);
  const premierRendu = useRef(true);

  useEffect(() => {
    afficheA.current = Date.now();
    const q = new URLSearchParams(window.location.search);
    setV((x) => ({
      ...x,
      metier: ['plomberie', 'electricite', 'les-deux'].includes(q.get('metier') ?? '') ? q.get('metier')! : x.metier,
      nature: (NATURES as readonly string[]).includes(q.get('nature') ?? '') ? q.get('nature')! : x.nature,
      surface: /^\d+$/.test(q.get('surface') ?? '') ? q.get('surface')! : x.surface,
      codePostal: /^\d{5}$/.test(q.get('codePostal') ?? '') ? q.get('codePostal')! : x.codePostal,
    }));
  }, []);

  useEffect(() => {
    if (premierRendu.current) {
      premierRendu.current = false;
      return;
    }
    titreEtape.current?.focus();
  }, [etape]);

  const maj = (champ: keyof Valeurs) => (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const valeur = e.target instanceof HTMLInputElement && e.target.type === 'checkbox' ? (e.target.checked ? 'on' : '') : e.target.value;
    setV((x) => ({ ...x, [champ]: valeur }));
    if (erreurs[champ]) setErreurs(({ [champ]: _, ...reste }) => reste);
  };

  const focaliserErreur = (e: Record<string, string>) => {
    const premier = Object.keys(e)[0];
    if (premier) requestAnimationFrame(() => document.getElementById(`devis-${premier}`)?.focus());
  };

  const validerEtape = (i: number): boolean => {
    const schema = i === etapesDevis.length - 1 ? schemaDevis : etapesDevis[i].schema;
    const r = schema.safeParse(v);
    if (r.success) {
      setErreurs({});
      return true;
    }
    const toutes = erreursParChamp(r.error);
    const cles = Object.keys(etapesDevis[i].schema.shape);
    const e = Object.fromEntries(Object.entries(toutes).filter(([k]) => cles.includes(k) || i === etapesDevis.length - 1));
    if (Object.keys(e).length === 0) return true;
    setErreurs(e);
    focaliserErreur(e);
    return false;
  };

  const ajouterFichiers = async (e: ChangeEvent<HTMLInputElement>) => {
    const choisis = Array.from(e.target.files ?? []);
    e.target.value = '';
    const trop = choisis.find((f) => f.size > MAX_TAILLE_OCTETS);
    if (trop) {
      setErreurs((x) => ({ ...x, fichiers: `« ${trop.name} » dépasse 8 Mo.` }));
      return;
    }
    // Les photos sont allégées dans le navigateur : l'envoi reste rapide et sous la limite de l'hébergeur
    setPreparation(true);
    const nouveaux = await Promise.all(choisis.map((f) => compresserPhoto(f)));
    setPreparation(false);
    const liste = [...fichiers, ...nouveaux].slice(0, MAX_FICHIERS);
    if (liste.reduce((s, f) => s + f.size, 0) > MAX_TOTAL_OCTETS) {
      setErreurs((x) => ({ ...x, fichiers: `Ces fichiers dépassent ${taille(MAX_TOTAL_OCTETS)} au total : retirez-en un ou envoyez un PDF plus léger.` }));
      return;
    }
    setErreurs(({ fichiers: _, ...reste }) =>
      fichiers.length + nouveaux.length > MAX_FICHIERS ? { ...reste, fichiers: `${MAX_FICHIERS} fichiers maximum.` } : reste,
    );
    setFichiers(liste);
  };

  const soumettre = async (e: FormEvent) => {
    e.preventDefault();
    if (etape < etapesDevis.length - 1) {
      if (validerEtape(etape)) setEtape(etape + 1);
      return;
    }
    if (!validerEtape(etape)) return;
    setEnvoi({ etat: 'envoi' });
    const corps = new FormData();
    Object.entries(v).forEach(([k, val]) => corps.set(k, val));
    corps.set(CHAMP_PIEGE, piege.current?.value ?? '');
    corps.set(CHAMP_HORODATAGE, String(afficheA.current));
    fichiers.forEach((f) => corps.append('fichiers', f));
    try {
      const r = await fetch('/api/devis', { method: 'POST', body: corps });
      const json = (await r.json().catch(() => ({}))) as { ok?: boolean; reference?: string; message?: string; erreurs?: Record<string, string> };
      if (r.ok && json.ok && json.reference) {
        setEnvoi({ etat: 'ok', reference: json.reference });
        return;
      }
      if (json.erreurs && Object.keys(json.erreurs).length) {
        setErreurs(json.erreurs);
        setEtape(etapeDuChamp(Object.keys(json.erreurs)[0]));
        focaliserErreur(json.erreurs);
      }
      setEnvoi({ etat: 'erreur', message: json.message ?? 'L’envoi a échoué. Réessayez ou appelez-nous.' });
    } catch {
      setEnvoi({ etat: 'erreur', message: 'Connexion impossible. Vérifiez votre réseau puis réessayez.' });
    }
  };

  if (envoi.etat === 'ok') {
    return (
      <div role="status" className="flex flex-col gap-6 border border-blanc/15 p-8 sm:p-12">
        <p className={styles.etiquette}>Demande envoyée</p>
        <p className="font-display text-[clamp(2rem,4vw,3rem)] font-extrabold uppercase leading-none tracking-[-0.03em]">Merci, c’est reçu.</p>
        <p className="max-w-xl text-[17px] leading-relaxed text-gris-clair">
          Votre demande porte la référence <strong className="text-blanc">{envoi.reference}</strong>. Nous revenons vers vous dès que
          possible{v.contact === 'email' ? ' par e-mail' : ' par téléphone'}.
        </p>
        {v.urgence === 'oui' && !estARemplir(entreprise.telephone) && (
          <a href={lienTelephone()} className={cn(styles.boutonPlein, 'self-start')}>
            Urgence : appeler le {entreprise.telephone}
          </a>
        )}
      </div>
    );
  }

  const erreur = (champ: string) =>
    erreurs[champ] ? (
      <span id={`devis-${champ}-erreur`} className="text-sm font-medium text-ambre">
        {erreurs[champ]}
      </span>
    ) : null;
  const aria = (champ: string) => ({
    id: `devis-${champ}`,
    'aria-invalid': erreurs[champ] ? true : undefined,
    'aria-describedby': erreurs[champ] ? `devis-${champ}-erreur` : undefined,
  });
  const pastille = (actif: boolean, teinte: 'eau' | 'courant' | 'neutre' = 'neutre') =>
    cn(
      'flex min-h-11 cursor-pointer items-center gap-2 rounded-[2px] border px-4 text-sm has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-jaune',
      actif ? (teinte === 'courant' ? 'border-jaune bg-jaune/10' : teinte === 'eau' ? 'border-aqua-clair bg-aqua/25' : 'border-noir bg-noir/5') : 'border-gris-clair',
    );

  return (
    <form noValidate onSubmit={soumettre} data-theme="dark" className="carte-formulaire relative flex flex-col gap-8 bg-blanc p-6 text-noir [color-scheme:light] sm:p-10">
      <ol className="grid grid-cols-3 gap-2 text-[11px] font-semibold uppercase tracking-[0.12em] sm:text-xs">
        {etapesDevis.map((e, i) => (
          <li
            key={e.cle}
            aria-current={i === etape ? 'step' : undefined}
            className={cn('border-t-[3px] pt-2.5', i < etape ? 'border-noir text-noir' : i === etape ? 'border-aqua text-aqua' : 'border-gris-clair text-mineral')}
          >
            {i + 1} · {e.titre}
          </li>
        ))}
      </ol>

      <h3 ref={titreEtape} tabIndex={-1} className="font-display text-2xl font-bold outline-none">
        {etapesDevis[etape].titre}
      </h3>

      {/* Champ piège anti-robots : invisible pour les humains */}
      <div aria-hidden="true" className="absolute -left-[9999px] h-px w-px overflow-hidden">
        <label>
          Site web
          <input ref={piege} type="text" name={CHAMP_PIEGE} tabIndex={-1} autoComplete="off" defaultValue="" />
        </label>
      </div>

      {etape === 0 && (
        <div className="flex flex-col gap-7">
          <fieldset className="flex flex-col gap-3" aria-describedby={erreurs.metier ? 'devis-metier-erreur' : undefined}>
            <legend className="mb-3 text-sm font-semibold">Quel métier ?</legend>
            <div className="flex flex-wrap gap-2">
              {(
                [
                  ['plomberie', 'Plomberie', 'eau'],
                  ['electricite', 'Électricité', 'courant'],
                  ['les-deux', 'Les deux', 'neutre'],
                ] as const
              ).map(([val, lib, teinte], i) => (
                <label key={val} className={pastille(v.metier === val, teinte)}>
                  <input
                    type="radio"
                    name="metier"
                    value={val}
                    checked={v.metier === val}
                    onChange={maj('metier')}
                    id={i === 0 ? 'devis-metier' : undefined}
                    className="accent-aqua"
                  />
                  {lib}
                </label>
              ))}
            </div>
            {erreur('metier')}
          </fieldset>

          <fieldset className="flex flex-col gap-3">
            <legend className="mb-3 text-sm font-semibold">Nature des travaux</legend>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
              {NATURES.map((n, i) => (
                <label key={n} className={pastille(v.nature === n)}>
                  <input
                    type="radio"
                    name="nature"
                    value={n}
                    checked={v.nature === n}
                    onChange={maj('nature')}
                    id={i === 0 ? 'devis-nature' : undefined}
                    className="accent-aqua"
                  />
                  {libellesNature[n]}
                </label>
              ))}
            </div>
            {erreur('nature')}
          </fieldset>

          <fieldset className="flex flex-col gap-3">
            <legend className="mb-3 text-sm font-semibold">Est-ce une urgence ?</legend>
            <div className="flex gap-2">
              {(['oui', 'non'] as const).map((u) => (
                <label key={u} className={pastille(v.urgence === u)}>
                  <input type="radio" name="urgence" value={u} checked={v.urgence === u} onChange={maj('urgence')} className="accent-aqua" />
                  {u === 'oui' ? 'Oui, c’est urgent' : 'Non'}
                </label>
              ))}
            </div>
            {v.urgence === 'oui' && !estARemplir(entreprise.telephone) && (
              <p className="text-sm">
                Pour une intervention immédiate, appelez directement le{' '}
                <a href={lienTelephone()} className="font-semibold text-aqua underline">
                  {entreprise.telephone}
                </a>
                .
              </p>
            )}
          </fieldset>
        </div>
      )}

      {etape === 1 && (
        <div className="flex flex-col gap-6">
          <label className="flex flex-col gap-2 text-sm font-semibold">
            Décrivez le chantier
            <textarea
              {...aria('description')}
              rows={5}
              value={v.description}
              onChange={maj('description')}
              placeholder="Pièces concernées, problème constaté, accès, équipements souhaités…"
              className="rounded-[2px] border border-gris px-3.5 py-3 text-[15px] font-normal aria-[invalid=true]:border-ambre aria-[invalid=true]:bg-jaune/10"
            />
            {erreur('description')}
          </label>
          <div className="grid gap-4 sm:grid-cols-[minmax(0,1fr)_minmax(0,2fr)_minmax(0,1fr)]">
            {(
              [
                ['codePostal', 'Code postal', 'postal-code', 'numeric', '74940'],
                ['ville', 'Ville', 'address-level2', 'text', 'Annecy'],
                ['surface', 'Surface (m², facultatif)', 'off', 'decimal', ''],
              ] as const
            ).map(([champ, lib, auto, mode, exemple]) => (
              <label key={champ} className="flex flex-col gap-2 text-sm font-semibold">
                {lib}
                <input
                  {...aria(champ)}
                  type="text"
                  autoComplete={auto}
                  inputMode={mode}
                  placeholder={exemple}
                  value={v[champ]}
                  onChange={maj(champ)}
                  className="min-h-12 rounded-[2px] border border-gris px-3.5 text-[15px] font-normal aria-[invalid=true]:border-ambre aria-[invalid=true]:bg-jaune/10"
                />
                {erreur(champ)}
              </label>
            ))}
          </div>

          <div className="flex flex-col gap-3">
            <label
              htmlFor="devis-fichiers"
              className="relative flex min-h-36 cursor-pointer flex-col items-center justify-center gap-2 rounded-[2px] border-[1.5px] border-dashed border-mineral p-6 text-center text-[15px] font-semibold has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-aqua"
            >
              <IconeEnvoi taille={28} />
              Ajouter des photos ou documents
              <span className="text-[13px] font-normal text-mineral">
                JPG, PNG, WEBP, HEIC ou PDF · {MAX_FICHIERS} fichiers · {taille(MAX_TOTAL_OCTETS)} au total · photos allégées automatiquement
              </span>
              <input
                id="devis-fichiers"
                type="file"
                multiple
                accept={EXTENSIONS_ACCEPTEES}
                onChange={ajouterFichiers}
                className="absolute h-px w-px opacity-0"
              />
            </label>
            {preparation && (
              <p role="status" className="text-sm text-mineral">
                Optimisation des photos…
              </p>
            )}
            {erreur('fichiers')}
            {fichiers.length > 0 && (
              <ul className="flex flex-col divide-y divide-gris-clair border border-gris-clair text-sm">
                {fichiers.map((f, i) => (
                  <li key={`${f.name}-${i}`} className="flex items-center justify-between gap-3 px-3 py-2">
                    <span className="truncate">
                      {f.name} <span className="text-mineral">· {taille(f.size)}</span>
                    </span>
                    <button
                      type="button"
                      onClick={() => setFichiers((l) => l.filter((_, j) => j !== i))}
                      className="inline-flex h-11 w-11 shrink-0 items-center justify-center"
                      aria-label={`Retirer ${f.name}`}
                    >
                      <IconeFermer taille={18} />
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      )}

      {etape === 2 && (
        <div className="flex flex-col gap-6">
          <div className="grid gap-4 sm:grid-cols-2">
            {(
              [
                ['nom', 'Nom', 'name', 'text'],
                ['telephone', 'Téléphone', 'tel', 'tel'],
                ['email', 'E-mail (facultatif)', 'email', 'email'],
              ] as const
            ).map(([champ, lib, auto, type]) => (
              <label key={champ} className="flex flex-col gap-2 text-sm font-semibold">
                {lib}
                <input
                  {...aria(champ)}
                  type={type}
                  autoComplete={auto}
                  value={v[champ]}
                  onChange={maj(champ)}
                  className="min-h-12 rounded-[2px] border border-gris px-3.5 text-[15px] font-normal aria-[invalid=true]:border-ambre aria-[invalid=true]:bg-jaune/10"
                />
                {erreur(champ)}
              </label>
            ))}
            <fieldset className="flex flex-col gap-2">
              <legend className="mb-2 text-sm font-semibold">Être recontacté par</legend>
              <div className="flex gap-2">
                {(['telephone', 'email'] as const).map((c) => (
                  <label key={c} className={pastille(v.contact === c)}>
                    <input type="radio" name="contact" value={c} checked={v.contact === c} onChange={maj('contact')} className="accent-aqua" />
                    {c === 'telephone' ? 'Téléphone' : 'E-mail'}
                  </label>
                ))}
              </div>
            </fieldset>
          </div>
          <label className="flex items-start gap-3 text-sm leading-relaxed">
            <input
              {...aria('consentement')}
              type="checkbox"
              checked={v.consentement === 'on'}
              onChange={maj('consentement')}
              className="mt-1 h-5 w-5 shrink-0 accent-aqua"
            />
            <span>
              J’accepte que {entreprise.nomCommercial} utilise ces informations pour répondre à ma demande, conformément à la{' '}
              <Link href="/politique-de-confidentialite" className="font-semibold text-aqua underline">
                politique de confidentialité
              </Link>
              .
            </span>
          </label>
          {erreur('consentement')}
        </div>
      )}

      {envoi.etat === 'erreur' && (
        <p role="alert" className="border-l-[3px] border-ambre bg-jaune/15 px-4 py-3 text-sm font-medium">
          {envoi.message}
        </p>
      )}

      <div className="flex flex-wrap items-center justify-between gap-4 border-t border-gris-clair pt-6">
        {etape > 0 ? (
          <button type="button" onClick={() => setEtape(etape - 1)} className="min-h-12 px-2 text-sm font-semibold underline-offset-4 hover:underline">
            ← Retour
          </button>
        ) : (
          <span className="text-xs text-mineral">Étape {etape + 1} sur {etapesDevis.length}</span>
        )}
        <button
          type="submit"
          disabled={envoi.etat === 'envoi' || preparation}
          className="inline-flex min-h-[52px] items-center gap-2 rounded-[2px] bg-noir px-7 text-[15px] font-semibold text-white disabled:opacity-60"
        >
          {etape < etapesDevis.length - 1 ? 'Étape suivante →' : envoi.etat === 'envoi' ? 'Envoi en cours…' : 'Envoyer ma demande'}
        </button>
      </div>
    </form>
  );
}
