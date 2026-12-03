'use client';

import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { PerformanceMonitor } from '@react-three/drei';
import { Suspense, useEffect, useMemo, useRef, useState, type MutableRefObject } from 'react';
import * as THREE from 'three';
import { ANNOTATIONS, construireMaison, creerEnvironnement, positionCamera, visibiliteAnnotation } from './maison';

type Props = {
  /** Progression du scroll dans la section (0 → 1), mise à jour par GSAP ScrollTrigger. */
  progression: MutableRefObject<number>;
  /** Faux quand la section n'est pas visible : la boucle de rendu s'arrête (économie batterie). */
  actif: boolean;
};

type RefEtiquettes = MutableRefObject<(HTMLDivElement | null)[]>;

const FOND_JOUR = new THREE.Color('#0b0e15');
const FOND_NUIT = new THREE.Color('#04050a');

function Scene({ progression, etiquettes }: { progression: MutableRefObject<number>; etiquettes: RefEtiquettes }) {
  const { camera, scene, size, gl } = useThree();
  // Toutes les textures sont dessinées dans le navigateur : rien à télécharger
  const maison = useMemo(() => construireMaison(), []);

  useEffect(() => () => maison.liberer(), [maison]);

  // Éclairage d'environnement (reflets du chrome, du verre, de la céramique), généré une seule fois
  useEffect(() => {
    const environnement = creerEnvironnement(gl);
    scene.environment = environnement;
    return () => {
      scene.environment = null;
      environnement.dispose();
    };
  }, [gl, scene]);

  // Prépare d'avance tous les matériaux et toutes les textures, en tâche de fond quand la carte graphique le
  // permet. Sans ça, chaque élément (murs, toit, salle de bain…) est préparé au moment où il apparaît, ce qui
  // fait saccader le défilement au premier passage. Placé après l'environnement, dont dépendent les matériaux.
  useEffect(() => {
    try {
      const caches: THREE.Object3D[] = [];
      maison.groupe.traverse((o) => {
        if (!o.visible) {
          caches.push(o);
          o.visible = true;
        }
      });
      const preparation = gl.compileAsync(scene, camera);
      caches.forEach((o) => (o.visible = false));
      preparation.catch(() => undefined);

      const textures = new Set<THREE.Texture>();
      maison.groupe.traverse((o) => {
        const materiau = (o as THREE.Mesh).material as THREE.Material | THREE.Material[] | undefined;
        const liste = Array.isArray(materiau) ? materiau : materiau ? [materiau] : [];
        liste.forEach((m) => Object.values(m).forEach((v) => v instanceof THREE.Texture && textures.add(v)));
      });
      textures.forEach((t) => gl.initTexture(t));
    } catch {
      // Simple optimisation : en cas d'échec, la scène prépare chaque élément à son apparition, comme avant.
    }
  }, [gl, scene, camera, maison]);

  const lisse = useRef(0);
  const cible = useRef(new THREE.Vector3());
  const cibleVoulue = useMemo(() => new THREE.Vector3(), []);
  const posVoulue = useMemo(() => new THREE.Vector3(), []);
  const projete = useMemo(() => new THREE.Vector3(), []);
  const premiereImage = useRef(true);

  useFrame((etat, dt) => {
    const delta = Math.min(dt, 0.1);
    // Le défilement est déjà amorti par Lenis : ici, un amorti très court suffit, sinon la maison
    // traîne derrière la molette et continue de bouger une fois le défilement arrêté.
    lisse.current += (progression.current - lisse.current) * (1 - Math.exp(-delta * 14));
    const p = lisse.current;

    maison.animer(p, etat.clock.elapsedTime);
    scene.environmentIntensity = maison.intensiteEnvironnement(p);

    positionCamera(p, size.width < size.height, posVoulue, cibleVoulue);
    if (premiereImage.current) {
      camera.position.copy(posVoulue);
      cible.current.copy(cibleVoulue);
      premiereImage.current = false;
    } else {
      const k = 1 - Math.exp(-delta * 9);
      camera.position.lerp(posVoulue, k);
      cible.current.lerp(cibleVoulue, k);
    }
    camera.lookAt(cible.current);
    camera.updateMatrixWorld();

    const nuit = THREE.MathUtils.clamp(p * 8 - 7, 0, 1);
    if (scene.background instanceof THREE.Color) scene.background.lerpColors(FOND_JOUR, FOND_NUIT, nuit);
    if (scene.fog instanceof THREE.Fog) scene.fog.color.lerpColors(FOND_JOUR, FOND_NUIT, nuit);

    // Annotations : simples éléments HTML placés sur la projection 2D de leur point 3D
    ANNOTATIONS.forEach((a, i) => {
      const el = etiquettes.current[i];
      if (!el) return;
      const v = visibiliteAnnotation(p, a.phase);
      projete.set(a.position[0], a.position[1], a.position[2]).project(camera);
      if (v <= 0.01 || projete.z > 1) {
        el.style.visibility = 'hidden';
        el.style.opacity = '0';
        return;
      }
      const x = (projete.x * 0.5 + 0.5) * size.width;
      const y = (-projete.y * 0.5 + 0.5) * size.height;
      el.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) translate(-50%, -50%)`;
      el.style.opacity = String(v);
      el.style.visibility = 'visible';
    });
  });

  return <primitive object={maison.groupe} />;
}

export default function ChantierScene({ progression, actif }: Props) {
  const etiquettes = useRef<(HTMLDivElement | null)[]>([]);
  // Résolution adaptative : baisse automatiquement si l'appareil n'arrive pas à suivre.
  // Sur téléphone et tablette, on part de la résolution la plus légère ; elle remonte si l'appareil suit.
  const [dpr, setDpr] = useState(() => (window.matchMedia('(pointer: coarse)').matches ? 1 : 1.5));

  return (
    <div className="relative h-full w-full">
      <Canvas
        shadows
        dpr={dpr}
        frameloop={actif ? 'always' : 'never'}
        camera={{ fov: 35, near: 0.1, far: 200, position: [0, 26, 3] }}
        gl={{ antialias: true, powerPreference: 'high-performance', toneMapping: THREE.ACESFilmicToneMapping, toneMappingExposure: 1.05 }}
        aria-hidden="true"
      >
        <PerformanceMonitor
          flipflops={3}
          onDecline={() => setDpr(1)}
          onIncline={() => setDpr(Math.min(2, window.devicePixelRatio || 1))}
          onFallback={() => setDpr(1)}
        />
        <color attach="background" args={['#0b0e15']} />
        <fog attach="fog" args={['#0b0e15', 32, 75]} />
        <Suspense fallback={null}>
          <Scene progression={progression} etiquettes={etiquettes} />
        </Suspense>
      </Canvas>

      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
        {ANNOTATIONS.map((a, i) => (
          <div
            key={a.texte}
            ref={(el) => {
              etiquettes.current[i] = el;
            }}
            style={{ position: 'absolute', left: 0, top: 0, opacity: 0, visibility: 'hidden', willChange: 'transform, opacity' }}
            className="flex items-center gap-2 whitespace-nowrap font-sans text-[11px] font-semibold uppercase tracking-[0.16em]"
          >
            <span
              className="h-2 w-2 rounded-full"
              style={{ background: a.teinte === 'eau' ? '#6e93ff' : a.teinte === 'courant' ? '#ffc400' : '#f4f6fa' }}
            />
            <span className="border border-blanc/20 bg-noir/80 px-2 py-1 text-blanc">{a.texte}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
