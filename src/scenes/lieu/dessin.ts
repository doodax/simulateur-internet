// Dessin SVG de la scène « lieu », en aplat. Repère : 880 × 720 (comme la maquette
// docs/maquettes/cafe-illustration.html). Le mur et le sol débordent du cadre pour remplir
// tout l'écran quelle que soit sa forme.
// Aucun texte ici : les étiquettes viennent de la fiche et sont posées en HTML (voir index.ts).
import { lieuStyle as s } from './style';

export const LARGEUR = 880;
export const HAUTEUR = 720;

export type Lieu = 'cafe' | 'hotel';
export type Paquets = 'envoi' | 'reception' | undefined;

// Point d'accroche de chaque étiquette (repère du dessin) et décalage de l'étiquette par rapport à ce point
export interface Ancre {
  x: number;
  y: number;
  decalage: string; // transform CSS appliqué à l'étiquette, ex. translate(-100%, -50%) : à gauche du point
}
export const ANCRES: Record<string, Ancre> = {
  telephone: { x: 226, y: 450, decalage: 'translate(-100%, -50%)' },
  borne: { x: 414, y: 183, decalage: 'translate(0, -50%)' },
  routeur: { x: 140, y: 146, decalage: 'translate(-50%, -100%)' },
  fibre: { x: 16, y: 204, decalage: 'translate(0, 0)' },
  curieux: { x: 480, y: 372, decalage: 'translate(-50%, -100%)' },
};

// Trajet des paquets, du téléphone à la borne
const TRAJET = 'M251 424C262 360 302 290 352 222';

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
    <rect x="760" y="380" width="74" height="68" rx="8" fill="${s.machine}"/>
    <rect x="774" y="396" width="46" height="16" rx="3" fill="${s.meuble}"/>
    <rect x="786" y="424" width="22" height="24" rx="3" fill="${s.meubleOmbre}"/>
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
    <rect x="826" y="420" width="30" height="180" rx="6" fill="${s.meubleOmbre}"/>
    <rect x="566" y="528" width="270" height="38" rx="4" fill="${s.meubleOmbre}"/>
    <rect x="578" y="566" width="14" height="34" fill="${s.meubleOmbre}"/>
    <rect x="560" y="496" width="270" height="36" rx="10" fill="${s.meuble}"/>
    <rect x="560" y="492" width="196" height="44" rx="10" fill="${s.couverture}"/>
    <rect x="764" y="474" width="58" height="24" rx="10" fill="${s.meuble}"/>`,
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
    <path d="M325 217a50 50 0 0 0 80 0" stroke="${s.wifi}" stroke-width="4" fill="none" stroke-linecap="round"/>
    <path d="M300 237a85 85 0 0 0 130 0" stroke="${s.wifi}" stroke-width="4" fill="none" stroke-linecap="round" opacity="0.7"/>
    <path d="M275 257a120 120 0 0 0 180 0" stroke="${s.wifi}" stroke-width="4" fill="none" stroke-linecap="round" opacity="0.45"/>`,
  telephone: `
    <circle cx="251" cy="450" r="30" fill="${s.wifi}" opacity="0.22"/>
    <rect x="240" y="430" width="22" height="40" rx="4" fill="${s.sombre}" stroke="${s.wifi}" stroke-width="3"/>`,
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

// Paquets en boucle le long du trajet (SMIL : s'arrête de lui-même quand le dessin est retiré)
function paquets(sens: Paquets): string {
  if (!sens) return '';
  const aller = sens === 'envoi' ? '0;1' : '1;0';
  const dur = s.paquetDureeS;
  let svg = `<path id="lieu-trajet" d="${TRAJET}" stroke="${s.paquet}" stroke-width="3" stroke-dasharray="2 12" stroke-linecap="round" fill="none"/>`;
  for (let k = 0; k < s.paquets; k++) {
    const debut = (-k * dur) / s.paquets;
    svg += `
      <rect x="-7" y="-7" width="14" height="14" rx="3" fill="${s.paquet}" stroke="${s.sombre}" stroke-width="2">
        <animateMotion dur="${dur}s" begin="${debut}s" repeatCount="indefinite" keyPoints="${aller}" keyTimes="0;1" calcMode="linear">
          <mpath href="#lieu-trajet"/>
        </animateMotion>
      </rect>`;
  }
  return svg;
}

export function dessiner(lieu: Lieu, objets: string[], sens: Paquets): string {
  // Ordre : décor, liaisons, objets (dans un ordre fixe), puis paquets par-dessus
  const ordre = ['curieux', 'routeur', 'borne', 'telephone'].filter((o) => objets.includes(o));
  const avecTrajet = objets.includes('telephone') && objets.includes('borne');
  // Le cadrage (viewBox) est calculé par la scène selon la place laissée par le panneau
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${LARGEUR} ${HAUTEUR}"
    preserveAspectRatio="none" aria-hidden="true">
    ${decor}${variantes[lieu]}${liaisons(objets)}${ordre.map((o) => objetsSvg[o]).join('')}${avecTrajet ? paquets(sens) : ''}
  </svg>`;
}
