// Cadrage automatique de la caméra sur un segment du trajet.
import type { ArcLink } from './places';
import { globeStyle, type View } from './style';

const RAD = Math.PI / 180;

function toVector(lat: number, lng: number): [number, number, number] {
  const φ = lat * RAD;
  const λ = lng * RAD;
  return [Math.cos(φ) * Math.cos(λ), Math.cos(φ) * Math.sin(λ), Math.sin(φ)];
}

// Distance angulaire (en degrés) entre les deux extrémités d'un arc.
export function arcDegrees(arc: ArcLink): number {
  const a = toVector(arc.startLat, arc.startLng);
  const b = toVector(arc.endLat, arc.endLng);
  const dot = a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  return Math.acos(Math.min(1, Math.max(-1, dot))) / RAD;
}

export interface Viewport {
  height: number; // hauteur de l'écran, en px
  fovDeg: number; // champ de vision vertical de la caméra
  shiftPx: number; // décalage voulu du sujet vers la droite (pour qu'un panneau à gauche ne le masque pas)
}

// Vue centrée sur le milieu (grand cercle) de l'arc, assez haute pour le voir en entier.
export function viewForArc(arc: ArcLink, viewport: Viewport): View {
  const a = toVector(arc.startLat, arc.startLng);
  const b = toVector(arc.endLat, arc.endLng);
  const m = [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
  const lat = Math.atan2(m[2], Math.hypot(m[0], m[1])) / RAD;
  const lng = Math.atan2(m[1], m[0]) / RAD;
  const { minAltitude, altitudePerDeg, maxShiftDeg } = globeStyle.follow;
  const altitude = minAltitude + arcDegrees(arc) * altitudePerDeg;

  // Pour faire apparaître le sujet plus à droite, la caméra regarde un peu plus à l'ouest.
  // Approximation « surface plane » : suffisante près du centre de l'écran.
  // Plafonné : sur une vue large, trop tourner le globe écraserait une extrémité contre le bord.
  const halfHeightRad = altitude * Math.tan((viewport.fovDeg / 2) * RAD);
  const shiftDeg = Math.min(
    maxShiftDeg,
    ((viewport.shiftPx / (viewport.height / 2)) * halfHeightRad) / RAD,
  );
  return { lat, lng: lng - shiftDeg / Math.cos(lat * RAD), altitude };
}
