// Style du globe (couleurs, paramètres visuels) et données des pays.
// Seul module à modifier pour changer l'apparence du globe.
// Source des données : docs/sources-donnees.md
import countries from './countries.json';

export interface View {
  lat: number;
  lng: number;
  altitude: number; // en rayons de globe
}

export const globeStyle = {
  background: '#05080f', // fond de page
  ocean: '#16365e', // sphère unie
  land: '#e8e4d8', // continents
  landSide: '#e8e4d8', // tranche des polygones
  border: '#05080f', // frontières
  showAtmosphere: false,
  landAltitude: 0.006,
  maxPixelRatio: 2, // limite la charge GPU sur les PC d'école

  // Vues de caméra, par moment du récit (l'id vient de content/steps/)
  initialView: { lat: 46.8, lng: 8.2, altitude: 2.5 } as View,
  cameras: {
    prompt: { lat: 46.8, lng: 8.2, altitude: 2.5 },
    imagine: { lat: 25, lng: -33, altitude: 3.2 }, // vue de côté : on voit l'arc monter
    reality: { lat: 45, lng: -30, altitude: 2.0 }, // vue de dessus : on voit tout le trajet
  } as Record<string, View>,

  // Caméra qui suit le vrai trajet segment par segment :
  // altitude = minAltitude + longueur du segment (en degrés) × altitudePerDeg
  follow: {
    minAltitude: 0.5, // segments courts (Lausanne → serveur Meta) : vue rapprochée, marqueurs pas trop gros
    altitudePerDeg: 0.02, // le câble transatlantique (~55°) donne une vue large
    maxShiftDeg: 10, // décalage max. (degrés) pour dégager le sujet du panneau de gauche
  },

  // Marqueurs de lieux
  placeColors: { ville: '#ff5a36', serveur: '#a78bfa', atterrissement: '#2dd4bf' },
  pointRadius: 0.9,
  pointAltitude: 0.012,
  labelAltitude: 0.02,
  labelOffset: 14, // px entre le point et l'étiquette
  // Étiquette HTML (fond sombre : lisible sur les continents comme sur les océans)
  labelStyle: {
    color: '#ffffff',
    background: 'rgba(5, 8, 15, 0.88)',
    padding: '3px 10px',
    borderRadius: '5px',
    font: '600 17px system-ui, sans-serif',
    whiteSpace: 'nowrap',
    pointerEvents: 'none',
  },

  // Trajets : points mobiles (symbole des paquets) + trace
  flow: {
    outline: '#05080f', // liseré sombre : contraste sur les terres comme sur les océans
    colors: { satellite: '#e5e7eb', terrestre: '#ffc233', cable: '#3dd5f3' },
    heights: { satellite: 1.0, terrestre: 0.3, cable: 0.05 }, // fraction de la distance angulaire
    baseAltitude: 0.012, // au-dessus des polygones des pays
    dotRadius: 0.9, // en unités de scène (le globe fait 100 de rayon)
    dotSpacingDeg: 2.2, // écart entre deux points (symbole : ce n'est PAS le nombre réel de paquets)
    speedDegPerSec: 14,
    trackRadius: 0.22,
    outlineScale: 1.5, // épaisseur du liseré (points et trace)
    endPaddingDeg: 1.3, // les trajets s'arrêtent avant les marqueurs, pour ne pas les masquer
  },
} as const;

export const countriesData = countries.features;
