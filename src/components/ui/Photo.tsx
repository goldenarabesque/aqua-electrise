import Image from 'next/image';
import type { Photo as TypePhoto } from '@/content/chantiers';
import { cn } from '@/lib/styles';

type Props = {
  photo: TypePhoto;
  className?: string;
  sizes?: string;
  priorite?: boolean;
  etiquette?: string;
};

/**
 * Photo grand format. Tant qu'aucune image n'est fournie (`src` vide),
 * affiche un emplacement texturé clairement marqué « photo à fournir ».
 */
export function Photo({ photo, className, sizes = '100vw', priorite, etiquette }: Props) {
  if (photo.src) {
    return (
      <div className={cn('relative overflow-hidden bg-carbone', className)}>
        <Image src={photo.src} alt={photo.alt} fill sizes={sizes} priority={priorite} className="object-cover" />
        {etiquette && <EtiquettePhoto texte={etiquette} />}
      </div>
    );
  }
  return (
    <div
      role="img"
      data-theme="dark"
      aria-label={`${photo.alt} (photo à fournir)`}
      className={cn('fond-beton-sombre relative flex items-center justify-center overflow-hidden border border-blanc/10', className)}
    >
      <span className="px-4 text-center text-xs tracking-[0.14em] text-gris-fonce">[PHOTO À FOURNIR]</span>
      {etiquette && <EtiquettePhoto texte={etiquette} />}
    </div>
  );
}

function EtiquettePhoto({ texte }: { texte: string }) {
  return (
    <span className="absolute left-4 top-4 z-10 bg-blanc px-2.5 py-1.5 text-xs font-semibold tracking-[0.16em] text-noir">
      {texte}
    </span>
  );
}

export function BadgeDemo() {
  return (
    <span
      title="Contenu de démonstration, à remplacer par un vrai chantier"
      className="rounded-[2px] border border-acier px-2 py-0.5 text-[11px] tracking-[0.12em] text-gris-fonce"
    >
      DÉMO
    </span>
  );
}

export function EtiquetteCategorie({ categorie, libelle }: { categorie: 'plomberie' | 'electricite' | 'eclairage'; libelle: string }) {
  return (
    <span
      className={cn(
        'rounded-[2px] px-2 py-1 text-[11px] font-semibold uppercase tracking-[0.12em]',
        categorie === 'plomberie' ? 'bg-aqua text-white' : 'bg-jaune text-encre',
      )}
    >
      {libelle}
    </span>
  );
}
