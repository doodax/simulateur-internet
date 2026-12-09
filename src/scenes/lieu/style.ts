// Apparence de la scène « lieu » (café, hôtel) : illustration en aplat, même palette que le globe.
// Seul module à modifier pour changer les couleurs ou les tailles de cette scène.
import { globeStyle as g } from '../../globe/style';

const jaune = g.flow.colors.terrestre; // Wi-Fi, fibre et paquets : même couleur que les liaisons terrestres du globe
const rouge = g.placeColors.ville; // le curieux

export const lieuStyle = {
  mur: g.ocean,
  sol: '#0f1f3a',
  plinthe: '#2c4a7c',
  meuble: g.land,
  meubleOmbre: '#cfc8b6',
  sombre: '#0b1528', // écrans, ciel de nuit
  cadreFenetre: g.land,
  ciel: '#2c4a7c',
  immeubles: '#3d5f95',
  machine: '#5b6b86', // machine à café
  couverture: '#3d5f95', // lit de l'hôtel
  wifi: jaune,
  paquet: jaune,
  voyant: g.placeColors.atterrissement, // diodes du routeur
  curieux: rouge,
  curieuxFond: '#2a1720',

  photoCiel: g.flow.colors.cable, // vignette de la photo sur le téléphone
  pastillePhoto: { fond: jaune, texte: '#0b1528' }, // « Photo × N »

  // Paquets : petits carrés qui parcourent en boucle le trajet téléphone ↔ borne (symbole, pas le nombre réel)
  paquets: 3,
  paquetDureeS: 2.4, // durée d'un passage
  // Ondes de la borne : la pulsation elle-même (durée, intensité) est réglée dans lieu.css
  ondeDecalageS: 0.35, // décalage entre deux ondes successives : la pulsation part de la borne

  marge: 24, // px laissés libres autour du dessin
  echelleMax: 1.6, // les objets ne grossissent pas au-delà (grands écrans), pour rester proportionnés
  partMinimale: 0.35, // part minimale de la largeur et de la hauteur de l'écran gardée pour le dessin

  // Étiquettes HTML posées sur le dessin ; la taille suit l'échelle du dessin, dans ces limites (px)
  etiquette: {
    fond: '#0b1528',
    texte: '#ffffff',
    bordure: { telephone: jaune, borne: jaune, routeur: g.land, fibre: jaune, curieux: rouge } as Record<string, string>,
    taille: 16, // à l'échelle 1 (dessin de 880 × 720 px)
    min: 14,
    max: 22,
  },
} as const;
