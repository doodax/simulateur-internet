// Vignette de la photo d'Alice (paysage stylisé), partagée par la scène « lieu » (sur l'écran du téléphone)
// et la scène « paquet » (étapes 2 et 3) : c'est la même photo, elle doit avoir le même aspect.
// Repère local : 20 × 26 ; l'appelant la place et l'agrandit (transform, viewBox ou svg imbriqué).
import { globeStyle as g } from '../globe/style';

export const VIGNETTE = { largeur: 20, hauteur: 26 } as const;

const ciel = g.flow.colors.cable;
const soleil = g.flow.colors.terrestre;
const relief = g.land;

export const vignetteFormes = `
  <rect width="20" height="26" rx="2" fill="${ciel}"/>
  <circle cx="14" cy="6" r="3" fill="${soleil}"/>
  <path d="M0 26v-7l6-7 5 6 3-3 6 6v5z" fill="${relief}"/>`;
