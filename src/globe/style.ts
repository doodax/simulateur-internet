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
  autoRotateSpeed: 0.5,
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

  // Arc animé
  arcColor: ['#ffb02e', '#ff5a36'], // départ → arrivée
  arcStroke: 1.0,
  arcDashLength: 0.02,
  arcDashGap: 0.02,
  arcDashAnimateTime: 2500, // ms
} as const;

export const countriesData = countries.features;
