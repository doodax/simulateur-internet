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
}

// Décalage de l'étiquette par rapport au point, selon le côté choisi dans content/places.json.
// Globe.gl centre déjà l'élément sur le point : on ne décale que de la moitié de sa taille + la marge.
function labelTranslate(side: Place['labelSide']): string {
  const d = `${globeStyle.labelOffset}px`;
  switch (side) {
    case 'top':
      return `0 calc(-50% - ${d})`;
    case 'bottom':
      return `0 calc(50% + ${d})`;
    case 'left':
      return `calc(-50% - ${d}) 0`;
    case 'right':
      return `calc(50% + ${d}) 0`;
  }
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
    // Lieux : un point et une étiquette permanente
    .pointColor((d) => s.placeColors[(d as Place).kind])
    .pointRadius(s.pointRadius)
    .pointAltitude(s.pointAltitude)
    .htmlLat('lat')
    .htmlLng('lng')
    .htmlAltitude(s.labelAltitude)
    .htmlElement((d) => {
      const place = d as Place;
      const el = document.createElement('div');
      el.textContent = place.label;
      Object.assign(el.style, s.labelStyle);
      el.style.translate = labelTranslate(place.labelSide);
      return el;
    });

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
    });
  }

  return {
    flows: createFlows(globe, specs),
    setPlaces(ids) {
      const visible = places.filter((p) => ids.includes(p.id));
      globe.pointsData(visible).htmlElementsData(visible);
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
  };
}
