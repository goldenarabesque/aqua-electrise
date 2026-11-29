import Image from 'next/image';
import Link from 'next/link';
import { adresseComplete, entreprise, estARemplir, lienTelephone, lienAvisGoogle } from '@/content/entreprise';
import { cn, styles } from '@/lib/styles';

export function Footer() {
  const annee = new Date().getFullYear();
  return (
    <footer data-theme="dark" className="fond-beton-sombre border-t border-blanc/10 text-blanc">
      <div className={cn(styles.conteneur, 'flex flex-col gap-14 pb-8 pt-16 sm:pt-20')}>
        <div className="flex flex-wrap justify-between gap-10">
          <div className="flex max-w-sm flex-col gap-4">
            <Image src="/logo/logo-blanc.png" alt="Aqua Electrise" width={180} height={98} className="h-auto w-[180px]" />
            <p className="text-[15px] leading-relaxed text-gris">
              Plomberie et électricité à {entreprise.ville} — {entreprise.zoneIntervention}. {entreprise.disponibilite}.
            </p>
          </div>
          <div className="flex flex-wrap gap-12 text-sm sm:gap-16">
            <div className="flex flex-col gap-2.5">
              <p className="text-[11px] font-semibold tracking-[0.18em] text-aqua-clair">EAU</p>
              <Link href="/expertises/plomberie" className="text-gris-clair hover:text-blanc">Plomberie</Link>
              <Link href="/realisations?categorie=plomberie" className="text-gris-clair hover:text-blanc">Chantiers plomberie</Link>
            </div>
            <div className="flex flex-col gap-2.5">
              <p className="text-[11px] font-semibold tracking-[0.18em] text-jaune">COURANT</p>
              <Link href="/expertises/electricite" className="text-gris-clair hover:text-blanc">Électricité</Link>
              <Link href="/realisations?categorie=electricite" className="text-gris-clair hover:text-blanc">Chantiers électricité</Link>
            </div>
            <div className="flex flex-col gap-2.5">
              <p className="text-[11px] font-semibold tracking-[0.18em] text-gris-fonce">CONTACT</p>
              {!estARemplir(entreprise.telephone) && (
                <a href={lienTelephone()} className="text-gris-clair hover:text-blanc">{entreprise.telephone}</a>
              )}
              {!estARemplir(entreprise.email) && (
                <a href={`mailto:${entreprise.email}`} className="text-gris-clair hover:text-blanc">{entreprise.email}</a>
              )}
              <Link href="/devis" className="text-gris-clair hover:text-blanc">Demande de devis</Link>
              <Link href="/estimation" className="text-gris-clair hover:text-blanc">Estimation en ligne</Link>
              <a href={lienAvisGoogle('voir')} target="_blank" rel="noopener noreferrer" className="text-gris-clair hover:text-blanc">
                Avis Google<span className="sr-only"> (nouvel onglet)</span>
              </a>
              <address className="not-italic text-gris">{adresseComplete()}</address>
            </div>
          </div>
        </div>

        <p
          aria-hidden="true"
          className="overflow-hidden whitespace-nowrap font-display text-[clamp(2.6rem,8.2vw,7.4rem)] font-extrabold leading-[0.9] tracking-[-0.04em] text-transparent [-webkit-text-stroke:1.5px_rgb(244_246_250/0.35)]"
        >
          AQUA ELECTRISE
        </p>

        <div className="flex flex-wrap justify-between gap-3 border-t border-blanc/10 pt-5 text-xs text-gris-fonce">
          <span>
            © {annee} {entreprise.raisonSociale} · SIRET {entreprise.siret}
          </span>
          <span className="flex flex-wrap gap-6">
            <Link href="/mentions-legales" className="hover:text-blanc">Mentions légales</Link>
            <Link href="/politique-de-confidentialite" className="hover:text-blanc">Politique de confidentialité</Link>
          </span>
        </div>
      </div>
    </footer>
  );
}
