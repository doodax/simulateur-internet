// Trajets animés : une ligne fine (liseré sombre dessous) + un « paquet » qui la parcourt en boucle.
// Épaisseur de ligne et taille du paquet en pixels : constantes à l'écran, quel que soit le zoom.
// Même technique que Globe.gl (calques paths et particles), utilisée directement pour gérer
// le fondu, le liseré et le déplacement du paquet image par image.
// Chaque trajet peut apparaître ou se dissoudre (fondu).
import type { GlobeInstance } from 'globe.gl';
import {
  BufferGeometry,
  CanvasTexture,
  Float32BufferAttribute,
  Group,
  Points,
  PointsMaterial,
  SRGBColorSpace,
} from 'three';
import { Line2 } from 'three/examples/jsm/lines/Line2.js';
import { LineGeometry } from 'three/examples/jsm/lines/LineGeometry.js';
import { LineMaterial } from 'three/examples/jsm/lines/LineMaterial.js';
import { moinsDAnimations } from '../ui/mouvement';
import { arcAngle, arcPoint, DEG } from './arc';
import type { ArcLink } from './places';
import { globeStyle } from './style';

export interface FlowSpec {
  id: string;
  arc: ArcLink;
  height: number;
  color: string;
  lineWidth?: number; // px ; par défaut globeStyle.flow.lineWidth
  outline?: boolean; // liseré sombre sous la ligne (par défaut oui)
  maxOpacity?: number; // opacité de la ligne quand le trajet est pleinement visible (par défaut 1)
}

export interface FlowController {
  // Amène l'opacité du trajet à target (0 = invisible, 1 = visible) en ms millisecondes
  fadeTo(id: string, target: number, ms: number): void;
}

interface Flow {
  group: Group;
  lineMaterials: LineMaterial[];
  lineOpacity: number; // plafond d'opacité de la ligne (le paquet reste opaque)
  packet: Points;
  packetMaterial: PointsMaterial;
  periodMs: number;
  spec: FlowSpec;
  opacity: number;
  fade: { from: number; to: number; start: number; duration: number } | null;
}

const SAMPLES = 96; // points par ligne : assez pour une courbe lisse

// Pastille ronde (couleur + liseré sombre) dessinée une fois, utilisée comme texture du paquet
function packetTexture(color: string, outline: string): CanvasTexture {
  const size = 64;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  ctx.beginPath();
  ctx.arc(size / 2, size / 2, size / 2 - 1, 0, 2 * Math.PI);
  ctx.fillStyle = outline;
  ctx.fill();
  ctx.beginPath();
  ctx.arc(size / 2, size / 2, size / 2 - 1 - size * 0.18, 0, 2 * Math.PI);
  ctx.fillStyle = color;
  ctx.fill();
  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  return texture;
}

export function createFlows(globe: GlobeInstance, specs: FlowSpec[]): FlowController {
  const s = globeStyle.flow;
  const root = new Group();
  const flows = new Map<string, Flow>();
  const allLineMaterials: LineMaterial[] = [];
  const pixelRatio = globe.renderer().getPixelRatio();
  const noRaycast = () => {}; // décor seulement : pas d'interaction souris

  const lineMaterial = (color: string, width: number) => {
    const m = new LineMaterial({
      color,
      linewidth: width, // en px (worldUnits = false par défaut)
      transparent: true,
      opacity: 0,
      depthWrite: false,
    });
    allLineMaterials.push(m);
    return m;
  };

  for (const spec of specs) {
    const group = new Group();
    group.visible = false;

    // Ligne : exactement d'un centre de marqueur à l'autre (t de 0 à 1)
    const positions: number[] = [];
    for (let i = 0; i <= SAMPLES; i++) {
      const p = arcPoint(spec.arc, i / SAMPLES, spec.height, s.baseAltitude);
      const c = globe.getCoords(p.lat, p.lng, p.alt);
      positions.push(c.x, c.y, c.z);
    }
    const geometry = new LineGeometry();
    geometry.setPositions(positions);
    const fillMaterial = lineMaterial(spec.color, spec.lineWidth ?? s.lineWidth);
    const fillLine = new Line2(geometry, fillMaterial);
    fillLine.renderOrder = 2;
    fillLine.raycast = noRaycast;
    const lineMaterials = [fillMaterial];
    if (spec.outline !== false) {
      const outlineMaterial = lineMaterial(s.outline, s.outlineWidth);
      const outlineLine = new Line2(geometry, outlineMaterial);
      outlineLine.renderOrder = 1;
      outlineLine.raycast = noRaycast;
      group.add(outlineLine);
      lineMaterials.push(outlineMaterial);
    }

    // Paquet : un seul point de taille fixe en px (sizeAttenuation = false)
    const packetGeometry = new BufferGeometry();
    packetGeometry.setAttribute('position', new Float32BufferAttribute([0, 0, 0], 3));
    const packetMaterial = new PointsMaterial({
      size: s.packetSize * pixelRatio, // gl_PointSize compte en pixels physiques
      sizeAttenuation: false,
      map: packetTexture(spec.color, s.outline),
      transparent: true,
      opacity: 0,
      depthWrite: false,
      alphaTest: 0.05,
    });
    const packet = new Points(packetGeometry, packetMaterial);
    packet.renderOrder = 3;
    packet.frustumCulled = false; // la position change à chaque image
    packet.raycast = noRaycast;

    group.add(fillLine, packet);
    root.add(group);

    const degrees = arcAngle(spec.arc) / DEG;
    flows.set(spec.id, {
      group,
      lineMaterials,
      lineOpacity: spec.maxOpacity ?? 1,
      packet,
      packetMaterial,
      periodMs: Math.max(s.minTravelMs, (degrees / s.speedDegPerSec) * 1000),
      spec,
      opacity: 0,
      fade: null,
    });
  }
  globe.scene().add(root);

  // Les épaisseurs en px dépendent de la taille de la zone d'affichage
  const container = globe.renderer().domElement;
  const updateResolution = () => {
    for (const m of allLineMaterials) m.resolution.set(container.clientWidth, container.clientHeight);
  };
  updateResolution();
  new ResizeObserver(updateResolution).observe(container); // le canvas change de taille avec la fenêtre ou le panneau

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

      for (const m of f.lineMaterials) m.opacity = f.opacity * f.lineOpacity;
      f.packetMaterial.opacity = f.opacity;
      // « Réduire les animations » : le paquet reste immobile, au milieu du segment (lu à chaque image : réglage en direct)
      const t = moinsDAnimations() ? 0.5 : ((now - start) / f.periodMs) % 1;
      const p = arcPoint(f.spec.arc, t, f.spec.height, s.baseAltitude);
      const c = globe.getCoords(p.lat, p.lng, p.alt);
      const attr = f.packet.geometry.getAttribute('position') as Float32BufferAttribute;
      attr.setXYZ(0, c.x, c.y, c.z);
      attr.needsUpdate = true;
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
