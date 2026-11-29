import * as THREE from 'three';

/**
 * Maison procédurale (aucun modèle à télécharger) construite en 8 phases.
 * Unités : mètres. La façade avant est volontairement absente : c'est une COUPE,
 * pour voir l'intérieur, les réseaux d'eau (bleu) et d'électricité (jaune).
 *
 * Rez-de-chaussée : cuisine (gauche) et séjour (droite).
 * Étage : salle de bain avec douche à l'italienne, vasque et WC (gauche), chambre (droite).
 *
 * Pour un modèle Blender : charger un GLB avec useGLTF (Drei) et garder la logique `animer`.
 */
export const NB_PHASES = 8;

const B = 0.3; // dessus de la dalle
const H = 2.7; // hauteur d'étage
const L = 10; // largeur (x)
const P = 8; // profondeur (z)
const E = 0.25; // épaisseur des murs
const FH = B + H + 0.2; // sol fini de l'étage
const Z_FOND = -P / 2 + E; // face intérieure du mur du fond

type V3 = [number, number, number];

const borne = THREE.MathUtils.clamp;
const lisse = (t: number) => t * t * (3 - 2 * t);
const tranche = (t: number, debut: number, duree: number) => lisse(borne((t - debut) / duree, 0, 1));

/** Part de chaque phase consacrée à la construction ; le reste sert au déplacement de la caméra. */
export const PART_CONSTRUCTION = 0.6;

/** Avancement (0 → 1) de la phase `k` (0 à 7) pour une progression globale `p` (0 → 1). */
export function avancementPhase(p: number, k: number): number {
  return borne((p * NB_PHASES - k) / PART_CONSTRUCTION, 0, 1);
}

/** Progression où la phase `k` est terminée, caméra encore sur son plan (utile pour « aller à la phase k »). */
export function progressionPhaseTerminee(k: number): number {
  return k >= NB_PHASES - 1 ? 1 : (k + PART_CONSTRUCTION) / NB_PHASES;
}

/** Visibilité d'une annotation pendant la phase k (fondu à l'entrée et à la sortie). */
export function visibiliteAnnotation(p: number, k: number): number {
  const f = p * NB_PHASES - k;
  if (f <= 0 || f >= 1) return 0;
  return Math.min(1, f / 0.15, (1 - f) / 0.15);
}

/** Points de la caméra pour chaque frontière de phase : [position, cible]. */
export const CAMERA: [V3, V3][] = [
  [[0, 26, 3], [0, 0, 0]],
  [[5, 19, 13], [0, 0, 0]],
  [[12, 10, 16], [0, 0.5, 0]],
  [[16, 8, 14], [0, 2, 0]],
  [[-6.5, 4.4, 11.5], [-2.4, 2.6, -2.4]],
  [[4.5, 3.9, 12.5], [1.6, 2.8, -2]],
  [[-4.5, 6.4, 15.5], [-1, 3.2, -1]],
  [[5, 5, 16.5], [-0.3, 3, -1]],
  [[0, 4.6, 18.5], [0, 3, -0.5]],
];

export function positionCamera(p: number, portrait: boolean, pos: THREE.Vector3, cible: THREE.Vector3) {
  const f = borne(p, 0, 1) * NB_PHASES;
  const i = Math.min(Math.floor(f), NB_PHASES - 1);
  // La caméra reste cadrée pendant que la phase se construit, puis rejoint le plan suivant
  const t = lisse(borne((f - i - PART_CONSTRUCTION) / (1 - PART_CONSTRUCTION), 0, 1));
  const [p0, c0] = CAMERA[i];
  const [p1, c1] = CAMERA[i + 1];
  cible.set(THREE.MathUtils.lerp(c0[0], c1[0], t), THREE.MathUtils.lerp(c0[1], c1[1], t), THREE.MathUtils.lerp(c0[2], c1[2], t));
  pos.set(THREE.MathUtils.lerp(p0[0], p1[0], t), THREE.MathUtils.lerp(p0[1], p1[1], t), THREE.MathUtils.lerp(p0[2], p1[2], t));
  if (portrait) pos.sub(cible).multiplyScalar(1.45).add(cible);
}

export const ANNOTATIONS: { texte: string; position: V3; phase: number; teinte?: 'eau' | 'courant' }[] = [
  { texte: 'Plan de masse', position: [0, 0.05, 5.3], phase: 0 },
  { texte: 'Cotes et axes', position: [6.6, 0.05, 0], phase: 1 },
  { texte: 'Fondations', position: [-6, 0.4, 4.6], phase: 2 },
  { texte: 'Murs et plancher', position: [5.4, 3.3, 3], phase: 3 },
  { texte: 'Arrivée d’eau', position: [-8, 0.95, 1.5], phase: 4, teinte: 'eau' },
  { texte: 'Alimentation douche', position: [-4.3, FH + 2.3, -3.3], phase: 4, teinte: 'eau' },
  { texte: 'Tableau électrique', position: [3.8, B + 2, -3.5], phase: 5, teinte: 'courant' },
  { texte: 'Carrelage, sanitaires, mobilier', position: [-2.2, FH + 2.2, -1.5], phase: 6 },
];

// ─── Textures procédurales (dessinées dans le navigateur) ─────────────
function alea(graine: number) {
  let s = graine >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function texture(taille: number, repetition: [number, number], dessin: (g: CanvasRenderingContext2D, n: number) => void) {
  const c = document.createElement('canvas');
  c.width = c.height = taille;
  const g = c.getContext('2d') as CanvasRenderingContext2D;
  dessin(g, taille);
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(repetition[0], repetition[1]);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}

function rgb(r: number, v: number, b: number) {
  return 'rgb(' + Math.round(r) + ',' + Math.round(v) + ',' + Math.round(b) + ')';
}

function carrelage(base: [number, number, number], joint: string, carreaux: number, graine: number, repetition: [number, number]) {
  return texture(512, repetition, (g, n) => {
    const r = alea(graine);
    g.fillStyle = joint;
    g.fillRect(0, 0, n, n);
    const c = n / carreaux;
    for (let i = 0; i < carreaux; i++) {
      for (let j = 0; j < carreaux; j++) {
        const d = (r() - 0.5) * 14;
        g.fillStyle = rgb(base[0] + d, base[1] + d, base[2] + d);
        g.fillRect(i * c + 2, j * c + 2, c - 4, c - 4);
      }
    }
  });
}

function parquet(graine: number, repetition: [number, number]) {
  return texture(512, repetition, (g, n) => {
    const r = alea(graine);
    const lames = 6;
    const h = n / lames;
    for (let j = 0; j < lames; j++) {
      let x = -r() * n * 0.5;
      while (x < n) {
        const l = n * (0.35 + r() * 0.4);
        const d = (r() - 0.5) * 26;
        g.fillStyle = rgb(124 + d, 88 + d * 0.8, 56 + d * 0.6);
        g.fillRect(x, j * h, l - 2, h - 2);
        g.strokeStyle = 'rgba(60,38,20,0.18)';
        for (let k = 0; k < 4; k++) {
          const y = j * h + r() * h;
          g.beginPath();
          g.moveTo(x, y);
          g.lineTo(x + l, y + (r() - 0.5) * 4);
          g.stroke();
        }
        x += l;
      }
    }
  });
}

/** Béton brut clair (banches, pores, nuances) : la photo du site est trop sombre pour éclairer une scène 3D. */
function betonBrut(graine: number, repetition: [number, number]) {
  return texture(512, repetition, (g, n) => {
    const r = alea(graine);
    g.fillStyle = 'rgb(176,178,183)';
    g.fillRect(0, 0, n, n);
    for (let i = 0; i < 70; i++) {
      const x = r() * n;
      const y = r() * n;
      const rayon = 20 + r() * 90;
      const d = r() < 0.5 ? 0 : 255;
      const grad = g.createRadialGradient(x, y, 0, x, y, rayon);
      grad.addColorStop(0, 'rgba(' + d + ',' + d + ',' + d + ',0.045)');
      grad.addColorStop(1, 'rgba(' + d + ',' + d + ',' + d + ',0)');
      g.fillStyle = grad;
      g.fillRect(x - rayon, y - rayon, rayon * 2, rayon * 2);
    }
    for (let i = 0; i < 900; i++) {
      g.fillStyle = 'rgba(60,62,70,' + (0.15 + r() * 0.35) + ')';
      g.fillRect(r() * n, r() * n, 1 + r() * 1.5, 1 + r() * 1.5);
    }
    g.fillStyle = 'rgba(90,92,100,0.25)';
    for (let y = n / 4; y < n; y += n / 4) g.fillRect(0, y, n, 2);
  });
}

function ardoise(graine: number, repetition: [number, number]) {
  return texture(256, repetition, (g, n) => {
    const r = alea(graine);
    g.fillStyle = '#10141f';
    g.fillRect(0, 0, n, n);
    const rangs = 8;
    const h = n / rangs;
    for (let j = 0; j < rangs; j++) {
      const decalage = j % 2 ? h * 0.75 : 0;
      for (let x = -decalage; x < n; x += h * 1.5) {
        const d = r() * 18;
        g.fillStyle = rgb(32 + d, 37 + d, 50 + d);
        g.fillRect(x + 1, j * h + 1, h * 1.5 - 2, h - 2);
      }
    }
  });
}

/** Environnement lumineux de studio (reflets réalistes du chrome, du verre et de la céramique). */
export function creerEnvironnement(renderer: THREE.WebGLRenderer): THREE.Texture {
  const scene = new THREE.Scene();
  const objets: (THREE.BufferGeometry | THREE.Material)[] = [];
  const geoSalle = new THREE.BoxGeometry(24, 12, 24);
  const matSalle = new THREE.MeshBasicMaterial({ color: '#4a5468', side: THREE.BackSide });
  scene.add(new THREE.Mesh(geoSalle, matSalle));
  objets.push(geoSalle, matSalle);
  const panneaux: [V3, V3, number, number][] = [
    [[0, 5.9, 0], [-Math.PI / 2, 0, 0], 10, 6],
    [[-11.9, 2, 0], [0, Math.PI / 2, 0], 6, 3],
    [[11.9, 3, -4], [0, -Math.PI / 2, 0], 4, 2.5],
    [[0, 2, -11.9], [0, 0, 0], 8, 2],
  ];
  for (const [pos, rot, intensite, taille] of panneaux) {
    const geo = new THREE.PlaneGeometry(taille, taille);
    const mat = new THREE.MeshBasicMaterial({ color: new THREE.Color(intensite, intensite, intensite * 0.95) });
    const m = new THREE.Mesh(geo, mat);
    m.position.set(pos[0], pos[1], pos[2]);
    m.rotation.set(rot[0], rot[1], rot[2]);
    scene.add(m);
    objets.push(geo, mat);
  }
  const pmrem = new THREE.PMREMGenerator(renderer);
  const resultat = pmrem.fromScene(scene, 0.04).texture;
  pmrem.dispose();
  objets.forEach((o) => o.dispose());
  return resultat;
}

export function construireMaison() {
  const groupe = new THREE.Group();
  const aJeter: { dispose: () => void }[] = [];
  const garder = <T extends { dispose: () => void }>(o: T) => (aJeter.push(o), o);
  const ombre = (m: THREE.Mesh) => {
    m.castShadow = true;
    m.receiveShadow = true;
    return m;
  };

  // ─── Matériaux ───────────────────────────────────────────────
  const std = (o: THREE.MeshStandardMaterialParameters) => garder(new THREE.MeshStandardMaterial(o));
  const matSol = std({ color: '#0b0e15', roughness: 1 });
  const matTrait = garder(new THREE.LineBasicMaterial({ color: '#f4f6fa', transparent: true }));
  const matCote = garder(new THREE.LineBasicMaterial({ color: '#a7afc2', transparent: true }));
  const matArete = garder(new THREE.LineBasicMaterial({ color: '#c9cfdc', transparent: true, opacity: 0.55 }));
  const texBeton = garder(betonBrut(31, [2, 2]));
  const matDalle = std({ map: garder(betonBrut(47, [3, 3])), color: '#8d95a6', roughness: 0.95 });
  const murBrut = new THREE.Color('#9aa3b6');
  const murFini = new THREE.Color('#eef0f4');
  const matMur = std({ map: texBeton, color: murBrut.clone(), roughness: 0.92 });
  const matPignon = garder(matMur.clone());
  matPignon.side = THREE.DoubleSide;
  matPignon.transparent = true;
  const matToit = std({ map: garder(ardoise(7, [4, 2])), color: '#9aa3b5', roughness: 0.75, metalness: 0.1, transparent: true, opacity: 0 });
  const matPlafond = std({ color: '#e6e8ee', roughness: 0.9, transparent: true, opacity: 0 });
  const matEau = std({ color: '#6e93ff', emissive: '#0532b1', emissiveIntensity: 0.8, roughness: 0.3, metalness: 0.4 });
  const matEvac = std({ color: '#4a5263', roughness: 0.6 });
  const matCourant = std({ color: '#ffc400', emissive: '#8f5a00', emissiveIntensity: 0.6, roughness: 0.4 });
  const matChrome = std({ color: '#e8ebf0', metalness: 1, roughness: 0.12 });
  const matCeramique = std({ color: '#f5f6f8', roughness: 0.18, metalness: 0 });
  const matVerre = std({ color: '#cfe0ff', roughness: 0.04, metalness: 0, transparent: true, opacity: 0.18, side: THREE.DoubleSide, depthWrite: false });
  const matVitre = std({ color: '#0e1628', roughness: 0.05, metalness: 0.3, transparent: true, opacity: 0.85, side: THREE.DoubleSide });
  const matMenuiserie = std({ color: '#f1f2f5', roughness: 0.5 });
  const matBoisClair = std({ color: '#b98a5c', roughness: 0.6 });
  const matBlancMat = std({ color: '#eef0f4', roughness: 0.55 });
  const matPlan = std({ color: '#1c2130', roughness: 0.35, metalness: 0.2 });
  const matInox = std({ color: '#9aa1ad', metalness: 0.9, roughness: 0.3 });
  const matTissu = std({ color: '#2b3a66', roughness: 0.95 });
  const matTissuClair = std({ color: '#d8d2c6', roughness: 0.95 });
  const matTapis = std({ color: '#1a2547', roughness: 1 });
  const matLampe = std({ color: '#fff3d1', emissive: '#ffc977', emissiveIntensity: 0.2 });
  const matLed = std({ color: '#fff3d1', emissive: '#ffd27a', emissiveIntensity: 0 });
  const matAbatJour = std({ color: '#1c2130', roughness: 0.5, metalness: 0.6, side: THREE.DoubleSide });
  const matTableau = std({ color: '#d9dce3', roughness: 0.5 });
  const matDisjoncteur = std({ color: '#2a3145', roughness: 0.5 });
  const matGoutte = std({ color: '#bcd0ff', emissive: '#6e93ff', emissiveIntensity: 0.6, transparent: true, opacity: 0.85 });
  const finitions = [
    std({ map: garder(carrelage([196, 199, 205], '#8c929e', 6, 3, [5, 4])), roughness: 0.35, transparent: true, opacity: 0 }), // cuisine
    std({ map: garder(parquet(11, [3, 3])), roughness: 0.55, transparent: true, opacity: 0 }), // séjour
    std({ map: garder(carrelage([232, 233, 236], '#a9aeb8', 5, 5, [4, 4])), roughness: 0.25, transparent: true, opacity: 0 }), // salle de bain
    std({ map: garder(parquet(23, [3, 3])), roughness: 0.55, transparent: true, opacity: 0 }), // chambre
  ];
  const matFaience = std({ map: garder(carrelage([226, 229, 234], '#b9bec8', 8, 9, [3, 2])), roughness: 0.2, transparent: true, opacity: 0 });

  const boite = (taille: V3, pos: V3, mat: THREE.Material, parent: THREE.Object3D = groupe, rotY = 0) => {
    const m = ombre(new THREE.Mesh(garder(new THREE.BoxGeometry(taille[0], taille[1], taille[2])), mat));
    m.position.set(pos[0], pos[1], pos[2]);
    m.rotation.y = rotY;
    parent.add(m);
    return m;
  };
  const cylindre = (rh: number, rb: number, h: number, pos: V3, mat: THREE.Material, parent: THREE.Object3D = groupe, ouvert = false) => {
    const m = ombre(new THREE.Mesh(garder(new THREE.CylinderGeometry(rh, rb, h, 28, 1, ouvert)), mat));
    m.position.set(pos[0], pos[1], pos[2]);
    parent.add(m);
    return m;
  };
  const plan = (l: number, h: number, pos: V3, rot: V3, mat: THREE.Material, parent: THREE.Object3D = groupe) => {
    const m = new THREE.Mesh(garder(new THREE.PlaneGeometry(l, h)), mat);
    m.position.set(pos[0], pos[1], pos[2]);
    m.rotation.set(rot[0], rot[1], rot[2]);
    m.receiveShadow = true;
    parent.add(m);
    return m;
  };
  const apparition = (o: THREE.Object3D) => {
    o.scale.setScalar(0.001);
    return o;
  };

  // ─── Sol et grille ───────────────────────────────────────────
  const sol = plan(90, 90, [0, 0, 0], [-Math.PI / 2, 0, 0], matSol);
  sol.receiveShadow = true;
  const grille = new THREE.GridHelper(40, 40, '#2a3145', '#161c2b');
  const matGrille = grille.material as THREE.LineBasicMaterial;
  matGrille.transparent = true;
  grille.position.y = 0.005;
  aJeter.push(grille.geometry, matGrille);
  groupe.add(grille);

  // ─── Phase 1 et 2 : plan, cotes et axes ──────────────────────
  const y0 = 0.02;
  const lignes = (pts: number[], mat: THREE.LineBasicMaterial) => {
    const g = garder(new THREE.BufferGeometry());
    g.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3));
    groupe.add(new THREE.LineSegments(g, mat));
    return g;
  };
  const geoPlan = lignes(
    [-5, y0, -4, 5, y0, -4, 5, y0, -4, 5, y0, 4, 5, y0, 4, -5, y0, 4, -5, y0, 4, -5, y0, -4, 0.5, y0, -4, 0.5, y0, 1.5, -4.7, y0, -2.8, -1.3, y0, -2.8, 3.8, y0, 0.5, 4.7, y0, 0.5],
    matTrait,
  );
  const geoCotes = lignes(
    [
      -5, y0, 5.3, 5, y0, 5.3, -5, y0, 5, -5, y0, 5.6, 5, y0, 5, 5, y0, 5.6,
      6.4, y0, -4, 6.4, y0, 4, 6.1, y0, -4, 6.7, y0, -4, 6.1, y0, 4, 6.7, y0, 4,
      0, y0, -7, 0, y0, 7, -8, y0, 0, 8, y0, 0,
    ],
    matCote,
  );

  // ─── Phase 3 : fondations ────────────────────────────────────
  const geoFond = garder(new THREE.BoxGeometry(L + 0.8, 0.6, P + 0.8));
  geoFond.translate(0, -0.3, 0);
  const fondation = ombre(new THREE.Mesh(geoFond, matDalle));
  groupe.add(fondation);

  // ─── Phase 4 : murs, cloisons, plancher (pivot en bas) ──────
  function mur(taille: V3, pos: V3) {
    const g = garder(new THREE.BoxGeometry(taille[0], taille[1], taille[2]));
    g.translate(0, taille[1] / 2, 0);
    const m = ombre(new THREE.Mesh(g, matMur));
    m.position.set(pos[0], pos[1], pos[2]);
    m.add(new THREE.LineSegments(garder(new THREE.EdgesGeometry(g)), matArete));
    groupe.add(m);
    return m;
  }
  const murs = [
    mur([L, 2 * H, E], [0, B, -P / 2 + E / 2]),
    mur([E, 2 * H, P], [-L / 2 + E / 2, B, 0]),
    mur([E, 2 * H, P], [L / 2 - E / 2, B, 0]),
    mur([0.18, H, 5.5], [0.5, B, -1.25]),
    mur([0.18, H - 0.2, 5.5], [0.5, FH, -1.25]),
  ];
  const plancher = mur([L, 0.2, P], [0, B + H, 0]);

  // ─── Phase 5 : réseau d'eau (alimentation et évacuation) ────
  const tracesEau: { g: THREE.TubeGeometry; debut: number; duree: number }[] = [];
  const tube = (pts: V3[], rayon: number, mat: THREE.Material, debut: number, duree: number, liste = tracesEau) => {
    const chemin = new THREE.CurvePath<THREE.Vector3>();
    for (let i = 0; i < pts.length - 1; i++) {
      chemin.add(new THREE.LineCurve3(new THREE.Vector3(pts[i][0], pts[i][1], pts[i][2]), new THREE.Vector3(pts[i + 1][0], pts[i + 1][1], pts[i + 1][2])));
    }
    const g = garder(new THREE.TubeGeometry(chemin, pts.length * 40, rayon, 8, false));
    g.setDrawRange(0, 0);
    groupe.add(new THREE.Mesh(g, mat));
    liste.push({ g, debut, duree });
    return g;
  };
  const zEau = Z_FOND + 0.12;
  tube([[-12, 0.45, 1.5], [-3.6, 0.45, 1.5], [-3.6, 0.45, zEau], [-3.6, FH + 0.25, zEau], [-0.9, FH + 0.25, zEau]], 0.06, matEau, 0, 0.6);
  tube([[-3.6, FH + 0.25, zEau], [-4.3, FH + 0.25, zEau], [-4.3, FH + 1.95, zEau]], 0.045, matEau, 0.45, 0.3);
  tube([[-2.2, FH + 0.25, zEau], [-2.2, FH + 0.85, zEau]], 0.04, matEau, 0.55, 0.2);
  tube([[-3.6, 1.1, zEau], [-1.9, 1.1, zEau], [-1.9, B + 0.95, zEau]], 0.045, matEau, 0.3, 0.3);
  tube([[-4.2, FH - 0.05, -3.2], [-4.2, 0.4, -3.2], [-4.2, 0.4, 4.6]], 0.075, matEvac, 0.55, 0.4);

  // ─── Phase 6 : réseau électrique ─────────────────────────────
  const tracesCourant: typeof tracesEau = [];
  const tableau = new THREE.Group();
  boite([0.56, 0.78, 0.12], [0, 0, 0], matTableau, tableau);
  for (let rang = 0; rang < 3; rang++) {
    for (let k = 0; k < 9; k++) {
      boite([0.035, 0.09, 0.04], [-0.2 + k * 0.05, 0.22 - rang * 0.2, 0.07], k === 0 ? matCourant : matDisjoncteur, tableau);
    }
  }
  tableau.position.set(3.8, B + 1.25, Z_FOND + 0.07);
  apparition(tableau);
  groupe.add(tableau);
  const yRdc = B + H - 0.08;
  const yEtage = B + 2 * H - 0.1;
  tube([[3.8, B + 1.64, Z_FOND + 0.08], [3.8, yRdc, Z_FOND + 0.08], [3.8, yRdc, -0.4], [-2, yRdc, -0.4]], 0.032, matCourant, 0.1, 0.45, tracesCourant);
  tube([[4.0, B + 1.64, Z_FOND + 0.08], [4.0, yEtage, Z_FOND + 0.08], [4.0, yEtage, -1], [-2.4, yEtage, -1], [-2.4, yEtage, -2.5], [-3.2, yEtage, -2.5]], 0.032, matCourant, 0.2, 0.55, tracesCourant);
  tube([[3.55, B + 0.86, Z_FOND + 0.08], [3.55, B + 0.3, Z_FOND + 0.08], [-3.3, B + 0.3, Z_FOND + 0.08], [-3.3, B + 1.15, Z_FOND + 0.08]], 0.028, matCourant, 0.3, 0.5, tracesCourant);

  const prises: THREE.Object3D[] = [];
  for (const [x, y] of [[1.5, B + 0.3], [-3.3, B + 1.15], [-2.5, B + 1.15], [-1.5, FH + 1.2], [1.9, FH + 0.35], [3.9, FH + 0.35]] as [number, number][]) {
    prises.push(apparition(boite([0.08, 0.08, 0.015], [x, y, Z_FOND + 0.008], matBlancMat)));
  }

  // Luminaires (posés en phase 6, allumés en phase 8)
  const lumieres: THREE.PointLight[] = [];
  const luminaires: THREE.Object3D[] = [];
  const ampoules: THREE.Mesh[] = [];
  function suspension(x: number, z: number, plafond: number) {
    const g = new THREE.Group();
    cylindre(0.006, 0.006, 0.55, [0, -0.275, 0], matAbatJour, g);
    cylindre(0.07, 0.24, 0.22, [0, -0.64, 0], matAbatJour, g, true);
    ampoules.push(cylindre(0.05, 0.05, 0.08, [0, -0.66, 0], matLampe, g) as THREE.Mesh);
    g.position.set(x, plafond, z);
    groupe.add(apparition(g));
    luminaires.push(g);
    const l = new THREE.PointLight('#ffcf8a', 0, 9, 2);
    l.position.set(x, plafond - 0.75, z);
    groupe.add(l);
    lumieres.push(l);
  }
  function spot(x: number, z: number, plafond: number) {
    const s = cylindre(0.07, 0.07, 0.02, [x, plafond - 0.01, z], matLampe);
    ampoules.push(s as THREE.Mesh);
    luminaires.push(apparition(s));
    const l = new THREE.PointLight('#fff1d6', 0, 6, 2);
    l.position.set(x, plafond - 0.3, z);
    groupe.add(l);
    lumieres.push(l);
  }
  suspension(2.6, -0.4, B + H);
  suspension(-2, -0.4, B + H);
  suspension(2.6, -1, B + 2 * H);
  spot(-3.2, -2.5, B + 2 * H);
  spot(-1.6, -2.5, B + 2 * H);

  // ─── Phase 7 : toiture, plafond, menuiseries, finitions, équipements ──
  const theta = Math.atan2(1.9, 4.4);
  const toit = new THREE.Group();
  for (const sens of [-1, 1]) {
    const pan = boite([L + 1.2, 0.2, Math.hypot(4.4, 1.9)], [0, B + 2 * H + 1.1, sens * 2.2], matToit, toit);
    pan.rotation.x = sens * theta;
  }
  const forme = new THREE.Shape();
  forme.moveTo(-4, 0);
  forme.lineTo(4, 0);
  forme.lineTo(0, 1.75);
  forme.closePath();
  for (const cote of [-1, 1]) {
    const pignon = new THREE.Mesh(garder(new THREE.ShapeGeometry(forme)), matPignon);
    pignon.position.set(cote * (L / 2 - E / 2), B + 2 * H + 0.15, 0);
    pignon.rotation.y = Math.PI / 2;
    toit.add(pignon);
  }
  groupe.add(toit);
  const plafond = boite([L - 2 * E, 0.15, P - E], [0, B + 2 * H + 0.075, E / 2], matPlafond);
  plafond.castShadow = false;

  // Fenêtres : vitrage + cadre
  const fenetres: THREE.Object3D[] = [];
  function fenetre(l: number, h: number, pos: V3, rotY: number) {
    const f = new THREE.Group();
    plan(l, h, [0, 0, 0], [0, 0, 0], matVitre, f);
    const e = 0.05;
    boite([l + e * 2, e, 0.08], [0, h / 2 + e / 2, 0], matMenuiserie, f);
    boite([l + e * 2, e, 0.08], [0, -h / 2 - e / 2, 0], matMenuiserie, f);
    boite([e, h, 0.08], [-l / 2 - e / 2, 0, 0], matMenuiserie, f);
    boite([e, h, 0.08], [l / 2 + e / 2, 0, 0], matMenuiserie, f);
    boite([0.03, h, 0.06], [0, 0, 0], matMenuiserie, f);
    f.position.set(pos[0], pos[1], pos[2]);
    f.rotation.y = rotY;
    groupe.add(apparition(f));
    fenetres.push(f);
  }
  fenetre(1.4, 1.2, [2, B + 1.55, Z_FOND + 0.01], 0);
  fenetre(0.9, 0.9, [-1.9, B + 1.75, Z_FOND + 0.01], 0);
  fenetre(0.6, 0.5, [-0.9, FH + 1.95, Z_FOND + 0.01], 0);
  fenetre(1.2, 1.2, [L / 2 - E - 0.01, FH + 1.4, 0.8], -Math.PI / 2);

  // Revêtements de sol et faïence
  const sols = [
    plan(4.75 + 0.4, P - E, [(-4.75 + 0.4) / 2, B + 0.012, E / 2], [-Math.PI / 2, 0, 0], finitions[0]),
    plan(4.75 - 0.6, P - E, [(4.75 + 0.6) / 2, B + 0.012, E / 2], [-Math.PI / 2, 0, 0], finitions[1]),
    plan(4.75 + 0.4, P - E, [(-4.75 + 0.4) / 2, FH + 0.012, E / 2], [-Math.PI / 2, 0, 0], finitions[2]),
    plan(4.75 - 0.6, P - E, [(4.75 + 0.6) / 2, FH + 0.012, E / 2], [-Math.PI / 2, 0, 0], finitions[3]),
  ];
  plan(4.4, 2.2, [-2.55, FH + 1.1, Z_FOND + 0.006], [0, 0, 0], matFaience);
  plan(1.05, 2.2, [-4.745, FH + 1.1, -3.22], [0, Math.PI / 2, 0], matFaience);

  // Équipements et mobilier (apparaissent un par un)
  const equipements: THREE.Object3D[] = [];
  const boiteEnglobante = new THREE.Box3();
  const centre = new THREE.Vector3();
  const ensemble = (construire: (g: THREE.Group) => void) => {
    const g = new THREE.Group();
    construire(g);
    // Pivot au centre de l'objet : il « pousse » sur place au lieu d'arriver depuis l'origine
    boiteEnglobante.setFromObject(g).getCenter(centre);
    centre.y = boiteEnglobante.min.y;
    g.children.forEach((c) => c.position.sub(centre));
    g.position.copy(centre);
    groupe.add(apparition(g));
    equipements.push(g);
    return g;
  };
  let jetDouche: THREE.InstancedMesh | null = null;
  // Douche à l'italienne vitrée
  const douche = ensemble((g) => {
    boite([1.05, 0.04, 1.05], [-4.22, FH + 0.02, -3.22], matCeramique, g);
    boite([0.22, 0.005, 0.03], [-4.22, FH + 0.045, -3.22], matChrome, g);
    plan(1.05, 2.0, [-4.22, FH + 1.04, -2.69], [0, 0, 0], matVerre, g);
    plan(1.05, 2.0, [-3.69, FH + 1.04, -3.22], [0, Math.PI / 2, 0], matVerre, g);
    boite([1.07, 0.025, 0.025], [-4.22, FH + 2.05, -2.69], matChrome, g);
    boite([0.025, 0.025, 1.07], [-3.69, FH + 2.05, -3.22], matChrome, g);
    cylindre(0.014, 0.014, 1.0, [-4.3, FH + 1.5, Z_FOND + 0.05], matChrome, g);
    boite([0.16, 0.07, 0.05], [-4.3, FH + 1.1, Z_FOND + 0.04], matChrome, g);
    const bras = cylindre(0.012, 0.012, 0.3, [-4.3, FH + 2.0, Z_FOND + 0.2], matChrome, g);
    bras.rotation.x = Math.PI / 2;
    cylindre(0.13, 0.13, 0.02, [-4.3, FH + 1.98, Z_FOND + 0.35], matChrome, g);
    // Jet d'eau (gouttes animées, visibles quand la maison « vit »)
    jetDouche = new THREE.InstancedMesh(garder(new THREE.SphereGeometry(0.012, 6, 4)), matGoutte, 90);
    jetDouche.visible = false;
    groupe.add(jetDouche); // hors du groupe de la douche : ses gouttes sont placées en coordonnées absolues
  });
  // Vasque suspendue, robinet, miroir
  const ledMiroir = boite([0.82, 0.02, 0.03], [-2.2, FH + 2.07, Z_FOND + 0.03], matLed);
  ledMiroir.castShadow = false;
  ensemble((g) => {
    boite([0.9, 0.42, 0.46], [-2.2, FH + 0.6, Z_FOND + 0.23], matBoisClair, g);
    boite([0.92, 0.1, 0.48], [-2.2, FH + 0.86, Z_FOND + 0.24], matCeramique, g);
    cylindre(0.012, 0.012, 0.18, [-2.2, FH + 1.0, Z_FOND + 0.08], matChrome, g);
    const bec = cylindre(0.01, 0.01, 0.14, [-2.2, FH + 1.08, Z_FOND + 0.14], matChrome, g);
    bec.rotation.x = Math.PI / 2;
    boite([0.8, 0.9, 0.01], [-2.2, FH + 1.6, Z_FOND + 0.01], matChrome, g);
  });
  // WC suspendu
  ensemble((g) => {
    const cuvette = cylindre(0.19, 0.15, 0.36, [-0.9, FH + 0.4, Z_FOND + 0.33], matCeramique, g);
    cuvette.scale.z = 1.35;
    boite([0.4, 0.6, 0.14], [-0.9, FH + 0.62, Z_FOND + 0.07], matBlancMat, g);
    boite([0.14, 0.09, 0.01], [-0.9, FH + 1.0, Z_FOND + 0.145], matChrome, g);
  });
  // Cuisine : meubles, plan de travail, évier, crédence LED, réfrigérateur
  const ledCuisine = boite([1.85, 0.02, 0.04], [-3.55, B + 1.53, Z_FOND + 0.3], matLed);
  ledCuisine.castShadow = false;
  ensemble((g) => {
    boite([3.2, 0.86, 0.6], [-2.9, B + 0.43, Z_FOND + 0.31], matBlancMat, g);
    boite([3.25, 0.04, 0.64], [-2.9, B + 0.88, Z_FOND + 0.32], matPlan, g);
    boite([0.55, 0.012, 0.38], [-1.9, B + 0.9, Z_FOND + 0.31], matInox, g);
    cylindre(0.014, 0.014, 0.3, [-1.9, B + 1.05, Z_FOND + 0.06], matChrome, g);
    const bec = cylindre(0.012, 0.012, 0.2, [-1.9, B + 1.19, Z_FOND + 0.15], matChrome, g);
    bec.rotation.x = Math.PI / 2;
    boite([1.9, 0.7, 0.34], [-3.55, B + 1.9, Z_FOND + 0.18], matBoisClair, g);
    boite([0.72, 1.86, 0.62], [-0.1, B + 0.93, Z_FOND + 0.32], matInox, g);
  });
  // Séjour : canapé, tapis, table basse, lampadaire
  ensemble((g) => {
    boite([0.95, 0.42, 2.2], [4.22, B + 0.21, -0.6], matTissu, g);
    boite([0.22, 0.5, 2.2], [4.6, B + 0.62, -0.6], matTissu, g);
    boite([0.95, 0.3, 0.2], [4.22, B + 0.5, 0.4], matTissu, g);
    boite([0.95, 0.3, 0.2], [4.22, B + 0.5, -1.6], matTissu, g);
    plan(2.2, 1.7, [2.9, B + 0.02, -0.6], [-Math.PI / 2, 0, 0], matTapis, g);
    boite([0.9, 0.04, 0.55], [2.9, B + 0.4, -0.6], matBoisClair, g);
    for (const [dx, dz] of [[-0.4, -0.22], [0.4, -0.22], [-0.4, 0.22], [0.4, 0.22]]) {
      cylindre(0.015, 0.015, 0.38, [2.9 + dx, B + 0.19, -0.6 + dz], matAbatJour, g);
    }
    cylindre(0.012, 0.012, 1.5, [4.35, B + 0.75, 1.15], matAbatJour, g);
    cylindre(0.12, 0.18, 0.25, [4.35, B + 1.58, 1.15], matTissuClair, g, true);
  });
  const lumiereLampadaire = new THREE.PointLight('#ffc77a', 0, 5, 2);
  lumiereLampadaire.position.set(4.35, B + 1.45, 1.15);
  groupe.add(lumiereLampadaire);
  // Chambre : lit, couette, oreillers, chevets
  ensemble((g) => {
    boite([1.65, 0.3, 2.05], [2.9, FH + 0.15, Z_FOND + 1.05], matBoisClair, g);
    boite([1.72, 0.95, 0.08], [2.9, FH + 0.5, Z_FOND + 0.04], matTissu, g);
    boite([1.58, 0.18, 1.98], [2.9, FH + 0.39, Z_FOND + 1.06], matTissuClair, g);
    boite([1.62, 0.06, 1.35], [2.9, FH + 0.5, Z_FOND + 1.4], matTissu, g);
    boite([0.6, 0.12, 0.35], [2.5, FH + 0.54, Z_FOND + 0.3], matBlancMat, g);
    boite([0.6, 0.12, 0.35], [3.3, FH + 0.54, Z_FOND + 0.3], matBlancMat, g);
    boite([0.42, 0.45, 0.38], [1.75, FH + 0.225, Z_FOND + 0.22], matBoisClair, g);
    boite([0.42, 0.45, 0.38], [4.05, FH + 0.225, Z_FOND + 0.22], matBoisClair, g);
  });

  // ─── Lumières générales ──────────────────────────────────────
  const ambiante = new THREE.AmbientLight('#ffffff', 0.5);
  const ciel = new THREE.HemisphereLight('#dfe6ff', '#262c3a', 0.7);
  const soleil = new THREE.DirectionalLight('#fff4e5', 2.6);
  soleil.position.set(7, 16, 14);
  soleil.castShadow = true;
  soleil.shadow.mapSize.set(2048, 2048);
  Object.assign(soleil.shadow.camera, { left: -13, right: 13, top: 13, bottom: -13, near: 1, far: 60 });
  (soleil.shadow.camera as THREE.OrthographicCamera).updateProjectionMatrix();
  soleil.shadow.bias = -0.0004;
  soleil.shadow.normalBias = 0.02;
  groupe.add(ambiante, ciel, soleil, soleil.target);
  const soleilJour = new THREE.Color('#fff4e5');
  const soleilNuit = new THREE.Color('#8fa8ff');

  const factice = new THREE.Object3D();
  const centreJet = new THREE.Vector3(-4.3, FH + 1.96, Z_FOND + 0.35);

  /** Met la maison dans l'état correspondant à la progression p (0 → 1). */
  function animer(p: number, temps: number) {
    const [t0, t1, t2, t3, t4, t5, t6, t7] = [0, 1, 2, 3, 4, 5, 6, 7].map((k) => avancementPhase(p, k));
    const montrer = (o: THREE.Object3D, t: number) => {
      o.scale.setScalar(Math.max(0.001, t));
      o.visible = t > 0.001;
    };
    const tracer = (g: THREE.BufferGeometry, t: number, pas: number) => {
      const total = g.index ? g.index.count : g.getAttribute('position').count;
      g.setDrawRange(0, Math.floor((total * borne(t, 0, 1)) / pas) * pas);
    };

    tracer(geoPlan, t0, 2);
    matTrait.opacity = 1 - 0.75 * t3;
    matGrille.opacity = 1 - 0.8 * t2;
    tracer(geoCotes, t1, 2);
    matCote.opacity = 1 - t4;

    fondation.position.y = B - 0.9 * (1 - lisse(t2));
    fondation.visible = t2 > 0;

    murs.forEach((m, i) => {
      const t = tranche(t3 * 1.6, i * 0.14, 1);
      m.scale.y = Math.max(0.001, t);
      m.visible = t3 > 0;
    });
    const tp = tranche(t3, 0.5, 0.5);
    plancher.scale.set(Math.max(0.001, tp), 1, 1);
    plancher.visible = tp > 0;

    tracesEau.forEach((tr) => tracer(tr.g, (t4 - tr.debut) / tr.duree, 48));
    tracesCourant.forEach((tr) => tracer(tr.g, (t5 - tr.debut) / tr.duree, 48));
    montrer(tableau, tranche(t5, 0, 0.15));
    prises.forEach((o, i) => montrer(o, tranche(t5, 0.6 + i * 0.04, 0.15)));
    luminaires.forEach((o, i) => montrer(o, tranche(t5, 0.75 + i * 0.04, 0.15)));

    const tToit = tranche(t6, 0, 0.35);
    toit.position.y = 3 * (1 - tToit);
    toit.visible = t6 > 0;
    matToit.opacity = tToit;
    matPignon.opacity = tToit;
    matPlafond.opacity = tToit;
    plafond.visible = t6 > 0;
    fenetres.forEach((f, i) => montrer(f, tranche(t6, 0.15 + i * 0.05, 0.2)));
    const tSols = tranche(t6, 0.25, 0.3);
    finitions.forEach((m) => (m.opacity = tSols));
    matFaience.opacity = tranche(t6, 0.3, 0.3);
    sols.forEach((s) => (s.visible = tSols > 0));
    equipements.forEach((e, i) => montrer(e, tranche(t6, 0.4 + i * 0.07, 0.2)));
    ledMiroir.visible = ledCuisine.visible = t6 > 0.6;
    const tMat = tranche(t6, 0.35, 0.6);
    matMur.color.lerpColors(murBrut, murFini, tMat);
    matPignon.color.copy(matMur.color);
    matArete.opacity = 0.55 * (1 - tMat) + 0.04;

    // Phase 8 : la maison s'allume, l'eau coule
    const nuit = lisse(t7);
    lumieres.forEach((l) => (l.intensity = 6 * nuit));
    lumiereLampadaire.intensity = 4 * nuit;
    matLampe.emissiveIntensity = 0.2 + 3.5 * nuit;
    matLed.emissiveIntensity = 2.5 * nuit;
    matEau.emissiveIntensity = 0.8 + 0.6 * nuit * (0.5 + 0.5 * Math.sin(temps * 3));
    matCourant.emissiveIntensity = 0.6 + 0.8 * nuit * (0.5 + 0.5 * Math.sin(temps * 4 + 1));
    ambiante.intensity = 0.5 - 0.44 * nuit;
    ciel.intensity = 0.7 - 0.64 * nuit;
    soleil.intensity = 2.6 - 2.3 * nuit;
    soleil.color.lerpColors(soleilJour, soleilNuit, nuit);

    if (jetDouche) {
      const jet = jetDouche as THREE.InstancedMesh;
      jet.visible = nuit > 0.3 && douche.visible;
      if (jet.visible) {
        const hauteur = 1.9;
        for (let i = 0; i < jet.count; i++) {
          const angle = i * 2.399;
          const rayon = 0.025 + ((i * 37) % 10) / 100;
          const chute = (temps * 2.6 + (i * 0.618) % 1 * hauteur) % hauteur;
          factice.position.set(centreJet.x + Math.cos(angle) * rayon, centreJet.y - chute, centreJet.z + Math.sin(angle) * rayon);
          factice.scale.set(1, 2.2, 1);
          factice.updateMatrix();
          jet.setMatrixAt(i, factice.matrix);
        }
        jet.instanceMatrix.needsUpdate = true;
      }
    }
  }

  return {
    groupe,
    animer,
    /** Intensité de l'environnement lumineux selon la progression (plus faible la nuit). */
    intensiteEnvironnement: (p: number) => 0.9 - 0.75 * lisse(avancementPhase(p, 7)),
    liberer: () => aJeter.forEach((o) => o.dispose()),
  };
}
