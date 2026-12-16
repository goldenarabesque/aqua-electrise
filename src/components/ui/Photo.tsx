import Image from 'next/image';
import type { Photo as TypePhoto } from '@/content/chantiers';
import { cn } from '@/lib/styles';

type Props = {
  photo: TypePhoto;
  className?: string;
  sizes?: string;
  priorite?: boolean;
  etiquette?: string;
  /** Photo entière, sans recadrage (visionneuse). */
  entiere?: boolean;
  /** Avec `entiere` : comble les bords par un fond flou de la photo plutôt qu'un aplat. */
  fondFlou?: boolean;
};

/**
 * Photo grand format. Tant qu'aucune image n'est fournie (`src` vide),
 * affiche un simple fond texturé, sans texte.
 */
export function Photo({ photo, className, sizes = '100vw', priorite, etiquette, entiere, fondFlou }: Props) {
  if (photo.src) {
    return (
      <div className={cn('relative overflow-hidden', entiere && !fondFlou ? 'bg-transparent' : 'bg-carbone', className)}>
        {entiere && fondFlou && (
          <Image src={photo.src} alt="" aria-hidden fill sizes="64px" className="scale-125 object-cover opacity-60 blur-2xl" />
        )}
        <Image
          src={photo.src}
          alt={photo.alt}
          fill
          sizes={sizes}
          priority={priorite}
          quality={entiere && !fondFlou ? 90 : undefined}
          className={entiere ? 'object-contain' : 'object-cover'}
          style={!entiere && photo.focus ? { objectPosition: photo.focus } : undefined}
        />
        {etiquette && <EtiquettePhoto texte={etiquette} />}
      </div>
    );
  }
  return (
    <div
      role="img"
      data-theme="dark"
      aria-label={photo.alt}
      className={cn('fond-beton-sombre relative flex items-center justify-center overflow-hidden border border-blanc/10', className)}
    >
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
