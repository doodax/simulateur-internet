// Trajets animés : trace fine + petites sphères qui glissent le long de l'arc.
// Chaque trajet peut apparaître ou se dissoudre (fondu + rétrécissement).
import type { GlobeInstance } from 'globe.gl';
import {
  BackSide,
  CatmullRomCurve3,
  Group,
  Mesh,
  MeshBasicMaterial,
  SphereGeometry,
  TubeGeometry,
  Vector3,
} from 'three';
import { arcAngle, arcPoint, DEG } from './arc';
import type { ArcLink } from './places';
import { globeStyle } from './style';

export interface FlowSpec {
  id: string;
  arc: ArcLink;
  height: number;
  color: string;
}

export interface FlowController {
  // Amène l'opacité du trajet à target (0 = invisible, 1 = visible) en ms millisecondes
  fadeTo(id: string, target: number, ms: number): void;
}

interface Flow {
  group: Group;
  dots: Mesh[];
  materials: MeshBasicMaterial[];
  omega: number;
  pad: number;
  spec: FlowSpec;
  opacity: number;
  fade: { from: number; to: number; start: number; duration: number } | null;
}

export function createFlows(globe: GlobeInstance, specs: FlowSpec[]): FlowController {
  const s = globeStyle.flow;
  const root = new Group();
  const dotGeometry = new SphereGeometry(s.dotRadius, 12, 8);
  const flows = new Map<string, Flow>();

  const material = (color: string, side?: typeof BackSide) =>
    new MeshBasicMaterial({ color, transparent: true, opacity: 0, depthWrite: false, side });

  for (const spec of specs) {
    const omega = arcAngle(spec.arc);
    const pad = Math.min(0.3, (s.endPaddingDeg * DEG) / omega);
    const group = new Group();
    group.visible = false;

    const fill = material(spec.color);
    const outline = material(s.outline, BackSide);

    // Trace : un tube fin avec un liseré sombre un peu plus épais en dessous
    const curve = new CatmullRomCurve3(
      Array.from({ length: 48 }, (_, i) => {
        const p = arcPoint(spec.arc, pad + (i / 47) * (1 - 2 * pad), spec.height, s.baseAltitude);
        const c = globe.getCoords(p.lat, p.lng, p.alt);
        return new Vector3(c.x, c.y, c.z);
      }),
    );
    const track = new Mesh(new TubeGeometry(curve, 96, s.trackRadius, 6, false), fill);
    const trackOutline = new Mesh(
      new TubeGeometry(curve, 96, s.trackRadius * s.outlineScale * 1.4, 6, false),
      outline,
    );
    trackOutline.renderOrder = 1;
    track.renderOrder = 2;
    group.add(trackOutline, track);

    // Points : même écart angulaire partout, quelle que soit la longueur du trajet
    const count = Math.max(2, Math.round(omega / DEG / s.dotSpacingDeg));
    const dots = Array.from({ length: count }, () => {
      const dot = new Mesh(dotGeometry, fill);
      const ring = new Mesh(dotGeometry, outline);
      ring.scale.setScalar(s.outlineScale);
      ring.renderOrder = 3;
      dot.renderOrder = 4;
      dot.add(ring);
      group.add(dot);
      return dot;
    });

    root.add(group);
    flows.set(spec.id, {
      group,
      dots,
      materials: [fill, outline],
      omega,
      pad,
      spec,
      opacity: 0,
      fade: null,
    });
  }
  globe.scene().add(root);

  const start = performance.now();
  const frame = (now: number) => {
    for (const f of flows.values()) {
      if (f.fade) {
        const p = Math.min(1, (now - f.fade.start) / f.fade.duration);
        f.opacity = f.fade.from + (f.fade.to - f.fade.from) * p;
        if (p >= 1) f.fade = null;
      }
      f.group.visible = f.opacity > 0.002;
      if (!f.group.visible) continue;

      for (const m of f.materials) m.opacity = f.opacity;
      const phase = ((now - start) / 1000) * ((s.speedDegPerSec * DEG) / f.omega);
      f.dots.forEach((dot, i) => {
        // Chaque point est décalé de i/N : le flux est continu
        const t = f.pad + ((phase + i / f.dots.length) % 1) * (1 - 2 * f.pad);
        const p = arcPoint(f.spec.arc, t, f.spec.height, s.baseAltitude);
        const c = globe.getCoords(p.lat, p.lng, p.alt);
        dot.position.set(c.x, c.y, c.z);
        dot.scale.setScalar(f.opacity); // rétrécit quand le trajet se dissout
      });
    }
    requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);

  return {
    fadeTo(id, target, ms) {
      const f = flows.get(id);
      if (!f) return;
      if (ms <= 0) {
        f.opacity = target;
        f.fade = null;
      } else {
        f.fade = { from: f.opacity, to: target, start: performance.now(), duration: ms };
      }
    },
  };
}
