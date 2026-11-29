import type { ReactNode } from 'react';
import { cn, styles } from '@/lib/styles';

type Props = {
  numero?: string;
  etiquette: string;
  titre: ReactNode;
  aside?: ReactNode;
  id?: string;
  className?: string;
};

/** En-tête de section : petite étiquette numérotée + titre monumental. */
export function EnteteSection({ numero, etiquette, titre, aside, id, className }: Props) {
  return (
    <div className={cn('flex flex-wrap items-end justify-between gap-6', className)}>
      <div className="flex flex-col gap-5" data-reveal>
        <p className={styles.etiquette}>{numero ? `${numero} — ${etiquette}` : etiquette}</p>
        <h2 id={id} className={styles.titreMonumental}>
          {titre}
        </h2>
      </div>
      {aside && <div data-reveal>{aside}</div>}
    </div>
  );
}
