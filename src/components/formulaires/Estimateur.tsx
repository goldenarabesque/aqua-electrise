'use client';

import Link from 'next/link';
import { useMemo, useState } from 'react';
import { entreprise } from '@/content/entreprise';
import { grilleActive } from '@/content/tarifs';
import {
  DELAIS,
  ETATS,
  FINITIONS,
  METIERS_ESTIMATION,
  SURFACE_MAX,
  estimer,
  formaterEuros,
  libellesDelai,
  libellesEtat,
  libellesFinition,
  libellesMetier,
  type Delai,
  type Etat,
  type Finition,
  type MetierEstimation,
} from '@/lib/estimation';
import { cn, styles } from '@/lib/styles';

/** Simulateur d'estimation indicative, basé sur la grille tarifaire validée par l'entreprise. */
export function Estimateur() {
  const grille = useMemo(() => grilleActive(), []);
  const [metier, setMetier] = useState<MetierEstimation>('plomberie');
  const [surface, setSurface] = useState(40);
  const [etat, setEtat] = useState<Etat>('a-renover');
  const [finition, setFinition] = useState<Finition>('standard');
  const [delai, setDelai] = useState<Delai>('un-mois');
  const [codePostal, setCodePostal] = useState('');
  const [budget, setBudget] = useState('');

  const resultat = estimer(
    { metier, surface, etat, finition, delai, codePostal: codePostal || undefined, budget: budget ? Number(budget) : null },
    grille,
    { codesPostauxZone: entreprise.codesPostauxZone },
  );

  const lienDevis = `/devis?${new URLSearchParams({
    metier,
    surface: String(surface),
    ...(codePostal ? { codePostal } : {}),
  }).toString()}`;

  return (
    <form className="grid gap-6 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)]" onSubmit={(e) => e.preventDefault()}>
      <div className="flex flex-col gap-6 border border-blanc/15 p-6 sm:p-10">
        <fieldset className="flex flex-col gap-3">
          <legend className="mb-3 text-xs font-medium uppercase tracking-[0.14em] text-gris-fonce">Type de travaux</legend>
          <div className="flex flex-wrap gap-2">
            {METIERS_ESTIMATION.map((m) => (
              <label
                key={m}
                className={cn(
                  'flex min-h-11 cursor-pointer items-center gap-2 rounded-[2px] border px-4 text-sm has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-jaune',
                  metier === m ? (m === 'electricite' ? 'border-jaune' : 'border-aqua-clair') : 'border-acier',
                )}
              >
                <input type="radio" name="metier" value={m} checked={metier === m} onChange={() => setMetier(m)} className="accent-aqua-clair" />
                {libellesMetier[m]}
              </label>
            ))}
          </div>
        </fieldset>

        <div className="flex flex-col gap-3">
          <label htmlFor="surface" className="text-xs font-medium uppercase tracking-[0.14em] text-gris-fonce">
            Surface concernée — <span className="text-blanc">{surface} m²</span>
          </label>
          <div className="flex items-center gap-4">
            <input
              id="surface-curseur"
              type="range"
              min={5}
              max={300}
              value={Math.min(300, surface)}
              onChange={(e) => setSurface(Number(e.target.value))}
              aria-label="Surface (curseur)"
              className="min-h-8 flex-1 accent-blanc"
            />
            <div className="w-28 shrink-0">
              <input
                id="surface"
                type="number"
                inputMode="numeric"
                min={1}
                max={SURFACE_MAX}
                value={surface}
                onChange={(e) => setSurface(Number(e.target.value))}
                className={styles.champ}
              />
            </div>
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <label className={styles.libelleChamp}>
            État actuel
            <select value={etat} onChange={(e) => setEtat(e.target.value as Etat)} className={styles.champ}>
              {ETATS.map((x) => (
                <option key={x} value={x}>
                  {libellesEtat[x]}
                </option>
              ))}
            </select>
          </label>
          <label className={styles.libelleChamp}>
            Niveau de finition
            <select value={finition} onChange={(e) => setFinition(e.target.value as Finition)} className={styles.champ}>
              {FINITIONS.map((x) => (
                <option key={x} value={x}>
                  {libellesFinition[x]}
                </option>
              ))}
            </select>
          </label>
          <label className={styles.libelleChamp}>
            Code postal du chantier
            <input
              type="text"
              inputMode="numeric"
              autoComplete="postal-code"
              maxLength={5}
              placeholder="74940"
              value={codePostal}
              onChange={(e) => setCodePostal(e.target.value.replace(/\D/g, ''))}
              className={styles.champ}
            />
          </label>
          <label className={styles.libelleChamp}>
            Délai souhaité
            <select value={delai} onChange={(e) => setDelai(e.target.value as Delai)} className={styles.champ}>
              {DELAIS.map((x) => (
                <option key={x} value={x}>
                  {libellesDelai[x]}
                </option>
              ))}
            </select>
          </label>
          <label className={cn(styles.libelleChamp, 'sm:col-span-2')}>
            Budget prévisionnel (facultatif, en €)
            <input
              type="number"
              inputMode="numeric"
              min={0}
              placeholder="Ex. 3000"
              value={budget}
              onChange={(e) => setBudget(e.target.value)}
              className={styles.champ}
            />
          </label>
        </div>
      </div>

      <div className="flex flex-col justify-between gap-8 border-l-[3px] border-blanc bg-carbone p-6 sm:p-10" aria-live="polite">
        <div className="flex flex-col gap-4">
          <p className="text-xs uppercase tracking-[0.16em] text-gris-fonce">Fourchette indicative (HT)</p>
          {resultat.statut === 'ok' ? (
            <>
              <p className="font-display text-[clamp(2rem,4vw,3rem)] font-extrabold leading-none">
                {formaterEuros(resultat.min)} – {formaterEuros(resultat.max)}
              </p>
              {resultat.demo && (
                <p className="bg-jaune px-3 py-2 text-xs font-semibold tracking-[0.08em] text-encre">
                  {grille.libelle} — ne pas utiliser en production
                </p>
              )}
              {resultat.horsZone && (
                <p className="text-sm text-jaune">Ce code postal semble hors de notre zone habituelle : contactez-nous pour vérifier.</p>
              )}
              {resultat.positionBudget && (
                <p className="text-sm text-gris-clair">
                  Votre budget est{' '}
                  {resultat.positionBudget === 'dans'
                    ? 'dans la fourchette.'
                    : resultat.positionBudget === 'sous'
                      ? 'en dessous de la fourchette : on peut en parler pour ajuster le projet.'
                      : 'au-dessus de la fourchette.'}
                </p>
              )}
            </>
          ) : resultat.statut === 'entree-invalide' ? (
            <ul className="flex flex-col gap-1 text-sm text-jaune">
              {resultat.erreurs.map((e) => (
                <li key={e}>{e}</li>
              ))}
            </ul>
          ) : (
            <>
              <p className="font-display text-2xl font-bold leading-tight">Estimation en cours de paramétrage</p>
              <p className="text-[15px] leading-relaxed text-gris">
                Notre grille de prix est en cours de validation. En attendant, envoyez-nous ces informations : vous recevrez un devis
                précis pour votre chantier.
              </p>
            </>
          )}
        </div>
        <div className="flex flex-col gap-4">
          <Link href={lienDevis} className={styles.boutonPlein}>
            Demander un devis avec ces informations
          </Link>
          <p className="text-xs leading-relaxed text-gris-fonce">
            Estimation indicative et non contractuelle : elle ne remplace pas un devis établi après visite.
          </p>
        </div>
      </div>
    </form>
  );
}
