// Cadrage automatique de la caméra sur un segment du trajet.
import { arcAngle, arcPoint, DEG } from './arc';
import type { ArcLink } from './places';
import { globeStyle, type View } from './style';

// Longueur angulaire (en degrés) du trajet, points de passage compris.
export function arcDegrees(arc: ArcLink): number {
  return arcAngle(arc) / DEG;
}

export interface Viewport {
  height: number; // hauteur de l'écran, en px
  fovDeg: number; // champ de vision vertical de la caméra
  shiftPx: number; // décalage voulu du sujet vers la droite (pour qu'un panneau à gauche ne le masque pas)
}

// Vue centrée sur le milieu du trajet, assez haute pour le voir en entier.
export function viewForArc(arc: ArcLink, viewport: Viewport): View {
  const { lat, lng } = arcPoint(arc, 0.5, 0);
  const { minAltitude, altitudePerDeg, maxShiftDeg } = globeStyle.follow;
  const altitude = minAltitude + arcDegrees(arc) * altitudePerDeg;

  // Pour faire apparaître le sujet plus à droite, la caméra regarde un peu plus à l'ouest.
  // Approximation « surface plane » : suffisante près du centre de l'écran.
  // Plafonné : sur une vue large, trop tourner le globe écraserait une extrémité contre le bord.
  const halfHeightRad = altitude * Math.tan((viewport.fovDeg / 2) * DEG);
  const shiftDeg = Math.min(
    maxShiftDeg,
    ((viewport.shiftPx / (viewport.height / 2)) * halfHeightRad) / DEG,
  );
  return { lat, lng: lng - shiftDeg / Math.cos(lat * DEG), altitude };
}
