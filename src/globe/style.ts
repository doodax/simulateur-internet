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

  // Vue au chargement. Ensuite, chaque étape donne sa cible de caméra (content/steps/, champ « camera »).
  initialView: { lat: 46.8, lng: 8.2, altitude: 2.5 } as View,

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
    // Hauteur d'arc (fraction de la longueur du trajet) : seul l'arc « satellite » de l'étape 0 quitte le sol,
    // le contraste air / sol fait partie du message. Les segments réels restent à la surface.
    heights: { satellite: 1.0, terrestre: 0, cable: 0 },
    // Trois familles seulement à ce niveau de zoom : aérien (gris), terrestre (jaune), sous-marin (cyan).
    // Le câble : trait plus épais, translucide, sans liseré (pas de halo), comme posé au fond de la mer.
    lineStyles: {
      terrestre: {},
      cable: { lineWidth: 5, outline: false, maxOpacity: 0.65 },
    },
    baseAltitude: 0.007, // juste au-dessus des polygones des pays (landAltitude), sans scintillement
    lineWidth: 3, // px
    outlineWidth: 6, // px, liseré sous la ligne
    packetSize: 11, // px, diamètre du paquet (liseré compris)
    speedDegPerSec: 14,
    minTravelMs: 1500, // durée minimale d'un passage du paquet (sinon trop rapide sur les segments courts)
    dimOpacity: 0.3, // segments visibles mais pas « en évidence » dans la fiche de l'étape
  },
} as const;

export const countriesData = countries.features;
