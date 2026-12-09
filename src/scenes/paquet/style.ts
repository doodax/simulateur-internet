// Apparence de la scène « paquet » : même palette que le globe et la scène « lieu ».
// Seul module à modifier pour changer les couleurs, les tailles ou le rythme des animations
// (les durées sont en secondes ; les textes viennent des fiches, jamais d'ici).
import { globeStyle as g } from '../../globe/style';
import { lieuStyle as lieu } from '../lieu/style';

const jaune = g.flow.colors.terrestre;
const rouge = g.placeColors.ville;

export const paquetStyle = {
  fond: lieu.sombre,
  texte: '#ece7da',
  titreCouche: '#9fb2d3', // en-tête de chaque couche
  accent: jaune, // contour du paquet mis en avant et de la couche 4 (le contenu)

  // Enveloppes, de l'extérieur (couche 1) vers l'intérieur (couche 4)
  couches: [
    { fond: '#12213d', bordure: '#2c4a7c' },
    { fond: '#172a4c', bordure: '#35578f' },
    { fond: '#1c335c', bordure: '#4167a6' },
    { fond: lieu.sombre, bordure: jaune },
  ],

  // Données chiffrées : hachures sombres et cadenas rouge (le curieux « voit » du bruit)
  chiffre: { fond: '#2a1720', hachure: '#3a2030', cadenas: '#ff8a75', texte: '#f3b3a8' },
  lisible: g.placeColors.atterrissement, // pastille « lisible » (vue du curieux)
  illisible: '#ff8a75',

  largeur: 960, // largeur du schéma (px, avant mise à l'échelle)
  marge: 16, // px laissés libres autour du schéma
  echelleMax: 1.5, // le schéma ne grossit pas au-delà (grands écrans)

  vignette: { largeur: 168, reduction: 0.55 }, // étape 2 : la vignette (rapport 20 × 26) rétrécit jusqu'à cette échelle
  tuiles: 10, // « on en montre une dizaine » (le nombre réel vient de la fiche : libellé decoupage-total)
  tuile: { largeur: 62, hauteur: 46, ecart: 10 },
  vedette: 3, // rang (à partir de 0) du paquet mis en avant

  // Rythme (secondes)
  temps: {
    compression: { reduction: [0.6, 1.4], flou: [2.3, 0.8], cadenas: [2.9, 0.5], legende: [3.2, 0.5], fin: 4 }, // [début, durée]
    decoupage: { bloc: [0.7, 0.4], ecart: [0.9, 0.6], pasTuile: 0.05, total: [1.9, 0.5], vedette: [2.7, 0.5], couches: 3.5 },
    couches: { depart: 0.3, badges: 0.4 }, // début des couches ; délai des pastilles après la dernière couche
    pasCouche: 0.5, // intervalle entre deux couches successives (de l'intérieur vers l'extérieur)
    dureeCouche: 0.5,
    marge: 0.4, // pause après la fin de l'animation, avant de rendre la main au mode lecture
  },
  rouge,
} as const;
