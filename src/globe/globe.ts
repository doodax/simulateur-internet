import Globe from 'globe.gl';
import { viewForArc } from './camera';
import { createFlows, type FlowController, type FlowSpec } from './flows';
import { places, route, satellite, type ArcLink, type Place } from './places';
import { countriesData, globeStyle, type View } from './style';

export interface GlobeScene {
  flows: FlowController;
  // N'affiche que les lieux dont l'id est donné (marqueur + étiquette)
  setPlaces(ids: string[]): void;
  // Déplace la caméra vers une vue, en ms millisecondes
  flyTo(view: View, ms: number): void;
  // Cadre un arc en entier ; leftCoverPx = largeur masquée à gauche par un panneau
  flyToArc(arc: ArcLink, ms: number, leftCoverPx: number): void;
  // Met en pause (false) ou reprend (true) le rendu, quand une vue rapprochée recouvre le globe
  setRendering(on: boolean): void;
}

// Position de l'étiquette autour de la pastille, selon le côté choisi dans content/places.json.
// L'étiquette est en position absolue : elle ne déplace pas la pastille, qui reste centrée sur la coordonnée.
function labelPosition(side: Place['labelSide']): Partial<CSSStyleDeclaration> {
  const d = `calc(100% + ${globeStyle.labelOffset}px)`;
  switch (side) {
    case 'top':
      return { bottom: d, left: '50%', transform: 'translateX(-50%)' };
    case 'bottom':
      return { top: d, left: '50%', transform: 'translateX(-50%)' };
    case 'left':
      return { right: d, top: '50%', transform: 'translateY(-50%)' };
    case 'right':
      return { left: d, top: '50%', transform: 'translateY(-50%)' };
  }
}

// Marqueur HTML : pastille ronde de taille fixe en px (Globe.gl la centre sur la coordonnée) + étiquette
function markerElement(place: Place): HTMLElement {
  const s = globeStyle;
  const dot = document.createElement('div');
  Object.assign(dot.style, {
    position: 'relative',
    width: `${s.markerSize}px`,
    height: `${s.markerSize}px`,
    boxSizing: 'border-box',
    borderRadius: '50%',
    background: s.placeColors[place.kind],
    border: s.markerBorder,
    pointerEvents: 'none',
  });
  const label = document.createElement('div');
  label.textContent = place.label;
  Object.assign(label.style, s.labelStyle, { position: 'absolute' }, labelPosition(place.labelSide));
  dot.append(label);
  return dot;
}

// Crée le globe stylisé (océans unis, pays en polygones) dans l'élément donné.
export function createGlobe(container: HTMLElement): GlobeScene {
  const s = globeStyle;
  const globe = new Globe(container, { rendererConfig: { antialias: true } })
    .backgroundColor(s.background)
    .showAtmosphere(s.showAtmosphere)
    .polygonsData(countriesData)
    .polygonCapColor(() => s.land)
    .polygonSideColor(() => s.landSide)
    .polygonStrokeColor(() => s.border)
    .polygonAltitude(s.landAltitude)
    // Lieux : marqueurs HTML plats, à l'altitude des extrémités des trajets
    .htmlLat('lat')
    .htmlLng('lng')
    .htmlAltitude(s.flow.baseAltitude)
    .htmlElement((d) => markerElement(d as Place))
    .htmlTransitionDuration(0);

  // Sphère unie, sans texture
  const material = globe.globeMaterial() as unknown as {
    color: { set(c: string): void };
  };
  material.color.set(s.ocean);

  globe.renderer().setPixelRatio(Math.min(window.devicePixelRatio, s.maxPixelRatio));
  globe.pointOfView(s.initialView, 0);

  const specs: FlowSpec[] = [];
  if (satellite) {
    specs.push({
      id: satellite.id,
      arc: satellite.arc,
      height: s.flow.heights.satellite,
      color: s.flow.colors.satellite,
    });
  }
  for (const seg of route) {
    specs.push({
      id: seg.id,
      arc: seg.arc,
      height: s.flow.heights[seg.kind],
      color: s.flow.colors[seg.kind],
      ...s.flow.lineStyles[seg.kind],
    });
  }

  // Globe.gl ne suit pas seul la taille de son conteneur (réduite quand le panneau passe en bas)
  new ResizeObserver(() => globe.width(container.clientWidth).height(container.clientHeight)).observe(container);

  let rendering = true;

  return {
    flows: createFlows(globe, specs),
    setPlaces(ids) {
      const visible = places.filter((p) => ids.includes(p.id));
      globe.htmlElementsData(visible);
    },
    flyTo(view, ms) {
      globe.pointOfView(view, ms);
    },
    flyToArc(arc, ms, leftCoverPx) {
      const camera = globe.camera() as unknown as { fov: number };
      const view = viewForArc(arc, {
        height: container.clientHeight,
        fovDeg: camera.fov,
        shiftPx: leftCoverPx / 2, // centre de la zone restée libre
      });
      globe.pointOfView(view, ms);
    },
    setRendering(on) {
      if (on === rendering) return;
      rendering = on;
      if (on) globe.resumeAnimation();
      else globe.pauseAnimation();
    },
  };
}
