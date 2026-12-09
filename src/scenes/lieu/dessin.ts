// Dessin SVG de la scène « lieu », en aplat. Repère : 880 × 720 (comme la maquette
// docs/maquettes/cafe-illustration.html). Le mur et le sol débordent du repère pour remplir
// tout l'écran quelle que soit sa forme. La scène calcule le cadrage (index.ts) d'après les zones des
// objets de l'étape, du décor qui identifie le lieu (machine à café, lit) et des étiquettes.
// Aucun texte ici : les étiquettes viennent de la fiche et sont posées en HTML (voir index.ts).
// Animations (ondes, vignette de la photo) : classes CSS de lieu.css, coupées si l'utilisateur
// demande moins d'animations (prefers-reduced-motion, voir ui/mouvement.ts).
import { lieuStyle as s } from './style';

export type Lieu = 'cafe' | 'hotel';
export type Paquets = 'envoi' | 'reception' | undefined;

// Cadre initial du dessin dans le repère 880 × 720 (la scène le remplace dès l'affichage)
export const CADRE = { x: 0, y: 112, largeur: 880, hauteur: 520 };

// Point d'accroche de chaque étiquette (repère du dessin) et position de l'étiquette par rapport à ce point :
// ax, ay en fractions de la taille de l'étiquette (-1 : à gauche / au-dessus ; -0,5 : centrée ; 0 : à droite / en dessous)
export interface Ancre {
  x: number;
  y: number;
  ax: number;
  ay: number;
}
// Transform CSS correspondant, ex. translate(-100%, -50%)
export const decalage = (a: Ancre) => `translate(${a.ax * 100}%, ${a.ay * 100}%)`;
export const ANCRES: Record<string, Ancre> = {
  telephone: { x: 222, y: 446, ax: -1, ay: -0.5 },
  borne: { x: 414, y: 183, ax: 0, ay: -0.5 },
  routeur: { x: 140, y: 146, ax: -0.5, ay: -1 },
  fibre: { x: 16, y: 204, ax: 0, ay: 0 },
  curieux: { x: 480, y: 372, ax: -0.5, ay: -1 },
};
// Pastille « Photo × N », au-dessus du téléphone
export const ANCRE_PHOTO: Ancre = { x: 251, y: 404, ax: -0.5, ay: -1 };

// Zone occupée par chaque objet (ondes, halo et ordinateur compris), dans le repère du dessin : sert au cadrage.
// Les tables et le reste du décor n'y sont pas : ils peuvent être coupés ou passer derrière le panneau.
export interface Zone {
  x0: number;
  y0: number;
  x1: number;
  y1: number;
}
const ZONES: Record<string, Zone> = {
  routeur: { x0: 90, y0: 154, x1: 190, y1: 198 },
  borne: { x0: 275, y0: 172, x1: 455, y1: 298 }, // borne et ondes
  telephone: { x0: 217, y0: 410, x1: 285, y1: 478 }, // téléphone et halo
  curieux: { x0: 400, y0: 378, x1: 572, y1: 484 }, // ordinateur et ondes captées
  fibre: { x0: 16, y0: 204, x1: 16, y1: 204 }, // la fibre sort du cadre : seule son étiquette compte
};
// Décor qui identifie le lieu : il compte dans le cadrage comme un objet (balisé data-cle dans le dessin)
const DECOR_CLE: Record<Lieu, Zone> = {
  cafe: { x0: 760, y0: 380, x1: 834, y1: 448 }, // machine à café
  hotel: { x0: 560, y0: 420, x1: 856, y1: 602 }, // lit et tête de lit
};
// Ligne de sol : le cadrage la garde toujours en bas, les objets « posent » dessus
export const SOL_Y = 604;

export function zonesDe(objets: string[], lieu: Lieu): Zone[] {
  return [...objets.flatMap((o) => (ZONES[o] ? [ZONES[o]] : [])), DECOR_CLE[lieu]];
}

// Trajet des paquets, du haut du téléphone à la borne (courbe de Bézier cubique)
const P = [[251, 416], [262, 356], [302, 288], [352, 222]] as const;
const TRAJET = `M${P[0]}C${P[1]} ${P[2]} ${P[3]}`;
function pointDuTrajet(t: number): [number, number] {
  const u = 1 - t;
  const c = [u * u * u, 3 * u * u * t, 3 * u * t * t, t * t * t];
  return [0, 1].map((i) => c.reduce((sum, ci, k) => sum + ci * P[k][i], 0)) as [number, number];
}
// Fond commun : mur, sol, une table
const decor = `
  <rect x="-3000" y="-3000" width="6880" height="3600" fill="${s.mur}"/>
  <rect x="-3000" y="600" width="6880" height="3000" fill="${s.sol}"/>
  <rect x="-3000" y="596" width="6880" height="6" fill="${s.plinthe}"/>
  <rect x="180" y="470" width="180" height="14" rx="4" fill="${s.meuble}"/>
  <rect x="262" y="484" width="16" height="116" fill="${s.meubleOmbre}"/>
  <rect x="226" y="596" width="88" height="6" rx="3" fill="${s.meubleOmbre}"/>`;

const fenetre = (ciel: string, vue: string) => `
  <rect x="610" y="190" width="210" height="160" rx="6" fill="${ciel}"/>
  ${vue}
  <rect x="610" y="190" width="210" height="160" rx="6" fill="none" stroke="${s.cadreFenetre}" stroke-width="6"/>
  <path d="M715 190v160M610 270h210" stroke="${s.cadreFenetre}" stroke-width="4"/>`;

const variantes: Record<Lieu, string> = {
  // Café : fenêtre sur la rue, comptoir et machine à café, une tasse sur la table
  cafe: `
    ${fenetre(s.ciel, `<path d="M622 350v-50h34v-24h40v74M730 350v-40h44v-20h34v60" fill="${s.immeubles}"/>`)}
    <rect x="600" y="460" width="260" height="140" fill="${s.meuble}"/>
    <rect x="590" y="448" width="280" height="14" rx="4" fill="${s.meubleOmbre}"/>
    <g data-cle>
      <rect x="760" y="380" width="74" height="68" rx="8" fill="${s.machine}"/>
      <rect x="774" y="396" width="46" height="16" rx="3" fill="${s.meuble}"/>
      <rect x="786" y="424" width="22" height="24" rx="3" fill="${s.meubleOmbre}"/>
    </g>
    <rect x="306" y="446" width="28" height="24" rx="4" fill="${s.meuble}"/>
    <path d="M334 452h6a6 6 0 0 1 0 12h-6" stroke="${s.meuble}" stroke-width="4" fill="none"/>`,

  // Hôtel : fenêtre sur une ville la nuit (silhouette générique), lit
  hotel: `
    ${fenetre(s.sombre, `
      <circle cx="785" cy="222" r="12" fill="${s.meuble}"/>
      <path d="M613 350v-62h26v-30h30v92M676 350v-78h22v-22h20v100M720 350v-54h30v-36h26v90M780 350v-46h37v46" fill="${s.immeubles}"/>
      <g fill="${s.wifi}">
        <rect x="620" y="300" width="6" height="8"/><rect x="646" y="276" width="6" height="8"/>
        <rect x="684" y="290" width="6" height="8"/><rect x="702" y="262" width="6" height="8"/>
        <rect x="730" y="310" width="6" height="8"/><rect x="760" y="276" width="6" height="8"/>
        <rect x="792" y="318" width="6" height="8"/>
      </g>`)}
    <g data-cle>
      <rect x="826" y="420" width="30" height="180" rx="6" fill="${s.meubleOmbre}"/>
      <rect x="566" y="528" width="270" height="38" rx="4" fill="${s.meubleOmbre}"/>
      <rect x="578" y="566" width="14" height="34" fill="${s.meubleOmbre}"/>
      <rect x="560" y="496" width="270" height="36" rx="10" fill="${s.meuble}"/>
      <rect x="560" y="492" width="196" height="44" rx="10" fill="${s.couverture}"/>
      <rect x="764" y="474" width="58" height="24" rx="10" fill="${s.meuble}"/>
    </g>`,
};

const objetsSvg: Record<string, string> = {
  routeur: `
    <path d="M110 168v-14M170 168v-14" stroke="${s.meuble}" stroke-width="4" stroke-linecap="round"/>
    <rect x="90" y="168" width="100" height="30" rx="6" fill="${s.meuble}"/>
    <circle cx="112" cy="183" r="3.5" fill="${s.voyant}"/>
    <circle cx="126" cy="183" r="3.5" fill="${s.voyant}"/>
    <circle cx="140" cy="183" r="3.5" fill="${s.wifi}"/>`,
  borne: `
    <rect x="330" y="172" width="70" height="22" rx="11" fill="${s.meuble}"/>
    <circle cx="365" cy="183" r="4" fill="${s.wifi}"/>
    ${ondes()}`,
  telephone: `
    <circle cx="251" cy="444" r="34" fill="${s.wifi}" opacity="0.22"/>
    <rect x="237" y="418" width="28" height="52" rx="5" fill="${s.sombre}" stroke="${s.wifi}" stroke-width="3"/>`,
  // Une autre table, un ordinateur vu de dos, des ondes captées
  curieux: `
    <rect x="400" y="470" width="160" height="14" rx="4" fill="${s.meuble}"/>
    <rect x="472" y="484" width="16" height="116" fill="${s.meubleOmbre}"/>
    <rect x="436" y="596" width="88" height="6" rx="3" fill="${s.meubleOmbre}"/>
    <path d="M436 466l10-58h68l10 58z" fill="${s.curieuxFond}" stroke="${s.curieux}" stroke-width="4" stroke-linejoin="round"/>
    <rect x="420" y="464" width="120" height="8" rx="3" fill="${s.curieux}"/>
    <path d="M532 404a22 22 0 0 1 18 -22M544 414a38 38 0 0 1 28 -36" stroke="${s.curieux}" stroke-width="3" fill="none" stroke-linecap="round"/>`,
};

// Liaisons : la fibre sort du routeur (ou de la borne s'il n'y a pas de routeur) et quitte la pièce par la gauche
function liaisons(objets: string[]): string {
  const has = (o: string) => objets.includes(o);
  let svg = '';
  if (has('routeur') && has('borne')) {
    svg += `<path d="M330 183H190" stroke="${s.wifi}" stroke-width="5" stroke-linecap="round"/>`;
  }
  if (has('fibre')) {
    const depart = has('routeur') ? 90 : has('borne') ? 330 : 0;
    svg += `<path d="M${depart} 183H-3000" stroke="${s.wifi}" stroke-width="5" stroke-dasharray="10 10"/>`;
  }
  return svg;
}

// Ondes de la borne : elles pulsent doucement, de l'intérieur vers l'extérieur (une borne annonce
// son réseau plusieurs fois par seconde, même sans trafic). Animation CSS (.lieu-onde, lieu.css).
function ondes(): string {
  const arcs = ['M325 217a50 50 0 0 0 80 0', 'M300 237a85 85 0 0 0 130 0', 'M275 257a120 120 0 0 0 180 0'];
  const opacites = [1, 0.7, 0.45]; // opacité au repos (et sans animation)
  return arcs
    .map((d, k) => `<path class="lieu-onde" d="${d}" stroke="${s.wifi}" stroke-width="4" fill="none" stroke-linecap="round"
      opacity="${opacites[k]}" style="--opacite: ${opacites[k]}; animation-delay: ${k * s.ondeDecalageS}s"/>`)
    .join('');
}

// Vignette d'une photo sur l'écran du téléphone (paysage stylisé), avec un halo qui s'élargit une fois
const photo = `
  <circle class="lieu-photo-halo" cx="251" cy="444" r="34" fill="none" stroke="${s.wifi}" stroke-width="4"/>
  <g class="lieu-photo">
    <rect x="241" y="430" width="20" height="26" rx="2" fill="${s.photoCiel}"/>
    <circle cx="255" cy="436" r="3" fill="${s.wifi}"/>
    <path d="M241 456v-7l6-7 5 6 3-3 6 6v5z" fill="${s.meuble}"/>
  </g>`;

// Paquets le long du trajet. Animés en boucle (SMIL : s'arrête de lui-même quand le dessin est retiré),
// ou immobiles, répartis le long du trajet, si l'utilisateur demande moins d'animations.
function paquets(sens: Paquets, immobiles: boolean): string {
  if (!sens) return '';
  const aller = sens === 'envoi' ? '0;1' : '1;0';
  const dur = s.paquetDureeS;
  let svg = `<path id="lieu-trajet" d="${TRAJET}" stroke="${s.paquet}" stroke-width="3" stroke-dasharray="2 12" stroke-linecap="round" fill="none"/>`;
  const carre = (attrs: string, contenu = '') =>
    `<rect class="lieu-paquet" x="-7" y="-7" width="14" height="14" rx="3" fill="${s.paquet}" stroke="${s.sombre}" stroke-width="2" ${attrs}>${contenu}</rect>`;
  for (let k = 0; k < s.paquets; k++) {
    if (immobiles) {
      const [x, y] = pointDuTrajet((k + 0.5) / s.paquets);
      svg += carre(`transform="translate(${x.toFixed(1)} ${y.toFixed(1)})"`);
    } else {
      const debut = (-k * dur) / s.paquets;
      svg += carre('', `
        <animateMotion dur="${dur}s" begin="${debut}s" repeatCount="indefinite" keyPoints="${aller}" keyTimes="0;1" calcMode="linear">
          <mpath href="#lieu-trajet"/>
        </animateMotion>`);
    }
  }
  return svg;
}

export interface Contenu {
  lieu: Lieu;
  objets: string[];
  paquets: Paquets;
  photo: boolean; // vignette de la photo sur le téléphone (évènement « photo-apparait »)
  immobile: boolean; // l'utilisateur demande moins d'animations
}

export function dessiner(c: Contenu): string {
  // Ordre : décor, liaisons, objets (dans un ordre fixe), puis paquets par-dessus
  const ordre = ['curieux', 'routeur', 'borne', 'telephone'].filter((o) => c.objets.includes(o));
  const avecTelephone = c.objets.includes('telephone');
  const avecTrajet = avecTelephone && c.objets.includes('borne');
  // Le cadrage (viewBox) est calculé par la scène selon la place laissée par le panneau
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${CADRE.x} ${CADRE.y} ${CADRE.largeur} ${CADRE.hauteur}"
    preserveAspectRatio="none" aria-hidden="true">
    ${decor}${variantes[c.lieu]}${liaisons(c.objets)}${ordre.map((o) => objetsSvg[o]).join('')}
    ${avecTelephone && c.photo ? photo : ''}${avecTrajet ? paquets(c.paquets, c.immobile) : ''}
  </svg>`;
}
