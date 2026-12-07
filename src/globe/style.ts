// Style du globe (couleurs, paramètres visuels) et données des pays.
// Seul module à modifier pour changer l'apparence du globe.
// Source des données : docs/sources-donnees.md
import countries from './countries.json';

export const globeStyle = {
  background: '#05080f', // fond de page
  ocean: '#16365e', // sphère unie
  land: '#e8e4d8', // continents
  landSide: '#e8e4d8', // tranche des polygones
  border: '#05080f', // frontières
  showAtmosphere: false,
  landAltitude: 0.006,
  // Vue de départ (centrée sur la Suisse) ; altitude en rayons de globe
  initialView: { lat: 46.8, lng: 8.2, altitude: 2.5 },
  maxPixelRatio: 2, // limite la charge GPU sur les PC d'école

  // Lieux marqués
  pointColor: '#ff5a36',
  pointRadius: 0.9,
  pointAltitude: 0.012,
  // Étiquette HTML (fond sombre : lisible sur les continents comme sur les océans)
  labelAltitude: 0.02,
  labelStyle: {
    color: '#ffffff',
    background: 'rgba(5, 8, 15, 0.88)',
    padding: '3px 10px',
    borderRadius: '5px',
    font: '600 17px system-ui, sans-serif',
    whiteSpace: 'nowrap',
    pointerEvents: 'none',
    marginTop: '-30px', // au-dessus du point
  },

  // Trajet : trace fine + points mobiles
  arcHeight: 0.25, // altitude maximale, en fraction de la distance angulaire
  trackColor: 'rgba(255, 176, 46, 0.55)',
  trackStroke: 0.35,
  packets: {
    count: 24, // symbole : ce n'est PAS le nombre réel de paquets (environ 150 dans le scénario)
    radius: 0.9, // en unités de scène (le globe fait 100 de rayon)
    color: '#ffc233',
    secondsPerTrip: 4,
  },
} as const;

export const countriesData = countries.features;
