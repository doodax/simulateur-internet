// Géométrie du trajet entre deux lieux : grand cercle + altitude en parabole.
// Partagée par la trace et par les points mobiles, pour qu'ils restent alignés.
import type { ArcLink } from './places';

export interface ArcPoint {
  lat: number;
  lng: number;
  alt: number; // en rayons de globe (0 = surface)
}

const toRad = Math.PI / 180;

function toVec(lat: number, lng: number): [number, number, number] {
  const la = lat * toRad;
  const lo = lng * toRad;
  return [Math.cos(la) * Math.cos(lo), Math.cos(la) * Math.sin(lo), Math.sin(la)];
}

// Point à la fraction t (0 → départ, 1 → arrivée) du trajet.
// height : altitude maximale, en fraction de la distance angulaire (en radians) entre les deux lieux.
export function arcPoint(arc: ArcLink, t: number, height: number): ArcPoint {
  const a = toVec(arc.startLat, arc.startLng);
  const b = toVec(arc.endLat, arc.endLng);
  const dot = Math.min(1, Math.max(-1, a[0] * b[0] + a[1] * b[1] + a[2] * b[2]));
  const omega = Math.acos(dot);
  // Interpolation sphérique (slerp) ; si les deux lieux sont confondus, on reste sur place
  const s = Math.sin(omega);
  const k1 = s === 0 ? 1 - t : Math.sin((1 - t) * omega) / s;
  const k2 = s === 0 ? t : Math.sin(t * omega) / s;
  const x = k1 * a[0] + k2 * b[0];
  const y = k1 * a[1] + k2 * b[1];
  const z = k1 * a[2] + k2 * b[2];
  return {
    lat: Math.atan2(z, Math.hypot(x, y)) / toRad,
    lng: Math.atan2(y, x) / toRad,
    alt: 4 * height * omega * t * (1 - t),
  };
}

// Échantillonne tout le trajet (pour la trace)
export function arcSamples(arc: ArcLink, height: number, steps = 64): ArcPoint[] {
  return Array.from({ length: steps + 1 }, (_, i) => arcPoint(arc, i / steps, height));
}
