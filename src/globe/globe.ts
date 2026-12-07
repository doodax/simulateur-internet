import Globe from 'globe.gl';
import { arcSamples } from './arc';
import { startPackets } from './packets';
import { arcs, places, type Place } from './places';
import { countriesData, globeStyle } from './style';

// Crée le globe stylisé (océans unis, pays en polygones) dans l'élément donné.
export function createGlobe(container: HTMLElement) {
  const s = globeStyle;
  const globe = new Globe(container, { rendererConfig: { antialias: true } })
    .backgroundColor(s.background)
    .showAtmosphere(s.showAtmosphere)
    .polygonsData(countriesData)
    .polygonCapColor(() => s.land)
    .polygonSideColor(() => s.landSide)
    .polygonStrokeColor(() => s.border)
    .polygonAltitude(s.landAltitude)
    // Lieux : un point et un libellé permanent
    .pointsData(places)
    .pointColor(() => s.pointColor)
    .pointRadius(s.pointRadius)
    .pointAltitude(s.pointAltitude)
    .htmlElementsData(places)
    .htmlLat('lat')
    .htmlLng('lng')
    .htmlAltitude(s.labelAltitude)
    .htmlElement((d) => {
      const el = document.createElement('div');
      el.textContent = (d as Place).label;
      Object.assign(el.style, s.labelStyle);
      return el;
    })
    // Trace fine du trajet (les points mobiles sont dans packets.ts)
    .pathsData(arcs.map((arc) => arcSamples(arc, s.arcHeight).map((p) => [p.lat, p.lng, p.alt])))
    .pathPointLat((p) => (p as number[])[0])
    .pathPointLng((p) => (p as number[])[1])
    .pathPointAlt((p) => (p as number[])[2])
    .pathColor(() => s.trackColor)
    .pathStroke(s.trackStroke)
    .pathTransitionDuration(0);

  // Sphère unie, sans texture
  const material = globe.globeMaterial() as unknown as {
    color: { set(c: string): void };
  };
  material.color.set(s.ocean);

  globe.renderer().setPixelRatio(Math.min(window.devicePixelRatio, s.maxPixelRatio));

  const controls = globe.controls();
  controls.autoRotate = true;
  controls.autoRotateSpeed = s.autoRotateSpeed;

  startPackets(globe, arcs);

  return globe;
}
