// Géométrie du trajet entre deux lieux : grand cercle (ou suite de grands cercles
// passant par des points de passage) + altitude en parabole.
// Partagée par la trace et par les points mobiles, pour qu'ils restent alignés.
import type { ArcLink } from './places';

export interface ArcPoint {
  lat: number;
  lng: number;
  alt: number; // en rayons de globe (0 = surface)
}

export const DEG = Math.PI / 180;

type Vec = [number, number, number];

function toVec(lat: number, lng: number): Vec {
  const la = lat * DEG;
  const lo = lng * DEG;
  return [Math.cos(la) * Math.cos(lo), Math.cos(la) * Math.sin(lo), Math.sin(la)];
}

function angleBetween(a: Vec, b: Vec): number {
  const dot = Math.min(1, Math.max(-1, a[0] * b[0] + a[1] * b[1] + a[2] * b[2]));
  return Math.acos(dot);
}

// Départ, points de passage éventuels (« via »), arrivée
function waypoints(arc: ArcLink): Vec[] {
  return [
    toVec(arc.startLat, arc.startLng),
    ...(arc.via ?? []).map(([lat, lng]) => toVec(lat, lng)),
    toVec(arc.endLat, arc.endLng),
  ];
}

// Longueur angulaire (en radians) du trajet, points de passage compris
export function arcAngle(arc: ArcLink): number {
  const w = waypoints(arc);
  let total = 0;
  for (let i = 1; i < w.length; i++) total += angleBetween(w[i - 1], w[i]);
  return total;
}

// Point à la fraction t (0 → départ, 1 → arrivée) du trajet, mesurée sur la longueur totale.
// height : altitude maximale, en fraction de la longueur angulaire (en radians) du trajet.
// base : altitude ajoutée partout (pour rester au-dessus des polygones des pays).
export function arcPoint(arc: ArcLink, t: number, height: number, base = 0): ArcPoint {
  const w = waypoints(arc);
  const omegas = w.slice(1).map((v, i) => angleBetween(w[i], v));
  const total = omegas.reduce((sum, o) => sum + o, 0);

  // Tronçon qui contient t, puis position locale dans ce tronçon
  let rest = Math.min(1, Math.max(0, t)) * total;
  let leg = 0;
  while (leg < omegas.length - 1 && rest > omegas[leg]) rest -= omegas[leg++];
  const omega = omegas[leg];
  const local = omega === 0 ? 0 : rest / omega;
  const a = w[leg];
  const b = w[leg + 1];

  // Interpolation sphérique (slerp) ; si les deux points sont confondus, on reste sur place
  const s = Math.sin(omega);
  const k1 = s === 0 ? 1 - local : Math.sin((1 - local) * omega) / s;
  const k2 = s === 0 ? local : Math.sin(local * omega) / s;
  const x = k1 * a[0] + k2 * b[0];
  const y = k1 * a[1] + k2 * b[1];
  const z = k1 * a[2] + k2 * b[2];
  return {
    lat: Math.atan2(z, Math.hypot(x, y)) / DEG,
    lng: Math.atan2(y, x) / DEG,
    alt: base + 4 * height * total * t * (1 - t),
  };
}
