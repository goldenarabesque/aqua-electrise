'use client';

import Image from 'next/image';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import { libelleAppel, lienTelephone } from '@/content/entreprise';
import { cn, styles } from '@/lib/styles';
import { IconeFermer, IconeMenu } from '@/components/ui/Icones';
import { BoutonTheme, SelecteurTheme, useTheme } from '@/components/layout/ChoixTheme';

const liens = [
  { href: '/expertises/plomberie', libelle: 'Plomberie' },
  { href: '/expertises/electricite', libelle: 'Électricité' },
  { href: '/realisations', libelle: 'Réalisations' },
  { href: '/#avis', libelle: 'Avis' },
  { href: '/estimation', libelle: 'Estimation' },
];

export function Header() {
  const chemin = usePathname();
  const [ouvert, setOuvert] = useState(false);
  const [defile, setDefile] = useState(false);
  const theme = useTheme();

  useEffect(() => setOuvert(false), [chemin]);

  useEffect(() => {
    const surDefilement = () => setDefile(window.scrollY > 40);
    surDefilement();
    window.addEventListener('scroll', surDefilement, { passive: true });
    return () => window.removeEventListener('scroll', surDefilement);
  }, []);

  useEffect(() => {
    if (!ouvert) return;
    const echap = (e: KeyboardEvent) => e.key === 'Escape' && setOuvert(false);
    window.addEventListener('keydown', echap);
    return () => window.removeEventListener('keydown', echap);
  }, [ouvert]);

  return (
    <header
      className={cn(
        'fixed inset-x-0 top-0 z-50 transition-colors duration-300',
        defile || ouvert || chemin !== '/' ? 'border-b border-blanc/10 bg-noir/85 backdrop-blur-md' : 'bg-transparent',
      )}
    >
      <div className={cn(styles.conteneur, 'flex h-[72px] items-center justify-between gap-6')}>
        <Link href="/" className="flex items-center gap-3" aria-label="Aqua Electrise — accueil">
          <Image src="/logo/symbole-blanc.png" alt="" width={62} height={35} priority className="logo-sombre h-8 w-auto" />
          <Image src="/logo/symbole-bleu.png" alt="" width={62} height={35} priority className="logo-clair h-8 w-auto" />
          <span className="font-display text-[15px] font-bold tracking-[0.08em]">AQUA ELECTRISE</span>
        </Link>

        <nav aria-label="Navigation principale" className="hidden lg:block">
          <ul className="flex gap-9 text-xs font-medium uppercase tracking-[0.16em]">
            {liens.map((l) => (
              <li key={l.href}>
                <Link
                  href={l.href}
                  aria-current={chemin === l.href ? 'page' : undefined}
                  className={cn('transition-colors hover:text-blanc', chemin.startsWith(l.href) ? 'text-blanc' : 'text-gris-clair')}
                >
                  {l.libelle}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className="flex items-center gap-2">
          <BoutonTheme {...theme} />
          <Link
            href="/devis"
            className="hidden min-h-[44px] items-center rounded-[2px] bg-blanc px-4 text-xs font-semibold uppercase tracking-[0.14em] text-noir sm:inline-flex"
          >
            Devis
          </Link>
          <a
            href={lienTelephone()}
            className="hidden min-h-[44px] items-center rounded-[2px] border border-blanc/60 px-4 text-xs font-semibold uppercase tracking-[0.14em] md:inline-flex"
          >
            Urgence 24/24
          </a>
          <button
            type="button"
            className="inline-flex h-11 w-11 items-center justify-center lg:hidden"
            aria-expanded={ouvert}
            aria-controls="menu-mobile"
            aria-label={ouvert ? 'Fermer le menu' : 'Ouvrir le menu'}
            onClick={() => setOuvert((o) => !o)}
          >
            {ouvert ? <IconeFermer taille={24} /> : <IconeMenu taille={24} />}
          </button>
        </div>
      </div>

      <div id="menu-mobile" hidden={!ouvert} className="border-t border-blanc/10 bg-noir lg:hidden" data-lenis-prevent>
        <nav aria-label="Navigation mobile" className={cn(styles.conteneur, 'flex flex-col py-6')}>
          {[{ href: '/', libelle: 'Accueil' }, ...liens, { href: '/devis', libelle: 'Demande de devis' }].map((l) => (
            <Link
              key={l.href}
              href={l.href}
              className="border-b border-blanc/10 py-4 font-display text-2xl font-bold uppercase tracking-[-0.02em]"
            >
              {l.libelle}
            </Link>
          ))}
          <a href={lienTelephone()} className={cn(styles.boutonPlein, 'mt-6')}>
            {libelleAppel()}
          </a>
          <SelecteurTheme {...theme} />
        </nav>
      </div>
    </header>
  );
}
