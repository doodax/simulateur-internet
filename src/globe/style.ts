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
  landSide: 'rgba(0, 0, 0, 0)', // tranche des polygones : invisible (sinon bande claire le long des côtes)
  border: '#05080f', // frontières
  showAtmosphere: false,
  landAltitude: 0.004, // minimale sans trous : plus bas, l'océan perce les terres en vue éloignée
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

  // Marqueurs de lieux : pastille HTML plate, taille fixe à l'écran, centrée sur la coordonnée.
  // Placée à la même altitude que les extrémités des trajets (flow.baseAltitude) : les lignes arrivent pile au centre.
  placeColors: { ville: '#ff5a36', serveur: '#a78bfa', atterrissement: '#2dd4bf' },
  markerSize: 16, // diamètre de la pastille, en px
  markerBorder: '2px solid #05080f', // liseré sombre : contraste sur les terres comme sur les océans
  labelOffset: 8, // px entre le bord de la pastille et l'étiquette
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

  // Trajets : ligne fine + un « paquet » qui la parcourt en boucle (symbole : pas le nombre réel de paquets).
  // Épaisseurs et taille du paquet en px : constantes à l'écran, quel que soit le zoom.
  flow: {
    outline: '#05080f', // liseré sombre : contraste sur les terres comme sur les océans
    colors: { satellite: '#e5e7eb', terrestre: '#ffc233', cable: '#3dd5f3' },
    heights: { satellite: 1.0, terrestre: 0.3, cable: 0.05 }, // fraction de la distance angulaire
    baseAltitude: 0.007, // juste au-dessus des polygones des pays (landAltitude), sans scintillement
    lineWidth: 3, // px
    outlineWidth: 6, // px, liseré sous la ligne
    packetSize: 11, // px, diamètre du paquet (liseré compris)
    speedDegPerSec: 14,
    minTravelMs: 1500, // durée minimale d'un passage du paquet (sinon trop rapide sur les segments courts)
  },
} as const;

export const countriesData = countries.features;
