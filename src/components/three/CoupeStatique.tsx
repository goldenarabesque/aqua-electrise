/**
 * Coupe 2D de la maison, phase par phase (1 à 8).
 * Sert de repli quand la 3D n'est pas affichée (mouvement réduit, appareil peu puissant,
 * WebGL indisponible) et d'image pendant le chargement de la scène.
 */
type Props = { phase?: number; className?: string; titre?: string };

const BLANC = '#F4F6FA';
const GRIS = '#5B6378';
const MUR = '#2A3145';
const EAU = '#6E93FF';
const COURANT = '#FFC400';

export function CoupeStatique({ phase = 8, className, titre }: Props) {
  const p = Math.min(8, Math.max(1, Math.round(phase)));
  const couleur = (n: number) => (p === n ? BLANC : GRIS);
  const fin = p === 8;

  return (
    <svg
      viewBox="0 0 320 200"
      role="img"
      aria-label={titre ?? `Coupe d’une maison, phase ${p} sur 8 : réseau d’eau en bleu, réseau électrique en jaune`}
      className={className}
    >
      {p >= 3 && <rect x="0" y="170" width="320" height="30" fill="#0B0E15" />}
      {p <= 3 && (
        <path d="M60 170V74L160 22L260 74V170Z" fill="none" stroke={p === 1 ? BLANC : '#3A4152'} strokeWidth="1" strokeDasharray="3 3" />
      )}
      {p === 1 && <path d="M160 12V196M24 121H296" fill="none" stroke={BLANC} strokeWidth="0.6" strokeDasharray="8 3 2 3" opacity="0.5" />}
      {p >= 2 && p < 8 && (
        <path
          d="M60 190H260M60 186V194M260 186V194M286 74V170M282 74H290M282 170H290"
          fill="none"
          stroke={couleur(2)}
          strokeWidth={p === 2 ? 0.9 : 0.6}
        />
      )}
      {p >= 3 && (
        <>
          <path d="M0 170H320" stroke={couleur(3)} strokeWidth="0.8" />
          <rect x="52" y="170" width="216" height="12" fill={p === 3 ? BLANC : '#3A4152'} />
        </>
      )}
      {p >= 7 && <path d="M48 74L160 20L272 74Z" fill="#141A2A" />}
      {p >= 4 && (
        <>
          <g fill={p === 4 ? BLANC : fin ? '#3A4152' : MUR}>
            <rect x="60" y="72" width="8" height="98" />
            <rect x="252" y="72" width="8" height="98" />
            <rect x="60" y="118" width="200" height="6" />
            <rect x="158" y="124" width="4" height="46" />
          </g>
          <path
            d="M48 74L160 20L272 74"
            fill="none"
            stroke={p === 4 || p === 7 ? BLANC : fin ? '#A7AFC2' : GRIS}
            strokeWidth={p >= 7 ? 3 : 4}
            strokeLinejoin="round"
          />
        </>
      )}
      {fin && (
        <g fill={COURANT}>
          <circle cx="112" cy="138" r="18" opacity="0.16" />
          <circle cx="200" cy="138" r="18" opacity="0.16" />
          <circle cx="168" cy="88" r="18" opacity="0.16" />
          <rect x="196" y="84" width="36" height="20" opacity="0.4" />
        </g>
      )}
      {p >= 7 && (
        <g fill="none" stroke={p === 7 ? BLANC : '#A7AFC2'} strokeWidth="1.4">
          <rect x="196" y="84" width="36" height="20" />
          <path d="M214 84V104" />
          <rect x="92" y="106" width="44" height="12" rx="3" />
          <rect x="112" y="156" width="40" height="14" />
        </g>
      )}
      {p >= 5 && (
        <>
          <g fill="none" stroke={EAU} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M0 177H84V100H138M84 152H128" />
            <path d="M132 118V184H320" strokeDasharray="4 3" opacity="0.55" />
          </g>
          <g fill={EAU}>
            <circle cx="138" cy="100" r="2.4" />
            <circle cx="128" cy="152" r="2.4" />
            {fin && <path d="M138 105c1.5 2.5 2.5 4 2.5 5.2a2.5 2.5 0 0 1-5 0c0-1.2 1-2.7 2.5-5.2z" />}
          </g>
        </>
      )}
      {p >= 6 && (
        <>
          <g fill="none" stroke={COURANT} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <rect x="226" y="136" width="14" height="22" />
            <path d="M233 136V128H112V131M200 128V131M240 142H246V78H168V81" />
          </g>
          <g fill={COURANT}>
            <circle cx="112" cy="134" r={fin ? 3.4 : 3} />
            <circle cx="200" cy="134" r={fin ? 3.4 : 3} />
            <circle cx="168" cy="84" r={fin ? 3.4 : 3} />
          </g>
        </>
      )}
    </svg>
  );
}
