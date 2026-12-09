// Lieux et trajets du globe, lus depuis content/ (modifiables sans toucher au code).
import placesData from '../../content/places.json';
import routeData from '../../content/route.json';
import { SATELLITE_ID } from '../story/fiche';

export type PlaceKind = 'ville' | 'serveur' | 'atterrissement';
export type LabelSide = 'top' | 'bottom' | 'left' | 'right';
export type SegmentKind = 'terrestre' | 'cable';

export interface Place {
  id: string;
  label: string;
  lat: number;
  lng: number;
  kind: PlaceKind;
  labelSide: LabelSide;
}

export interface ArcLink {
  startLat: number;
  startLng: number;
  endLat: number;
  endLng: number;
  via?: [number, number][]; // points de passage [lat, lng] : le trajet suit des grands cercles entre eux
}

export interface Segment {
  id: string;
  kind: SegmentKind;
  label: string;
  from: string;
  to: string;
  arc: ArcLink;
}

export const places = placesData.places as Place[];

// Résout deux ids en coordonnées ; signale clairement un id inconnu.
function link(from: string, to: string, via?: [number, number][]): ArcLink | null {
  const a = places.find((p) => p.id === from);
  const b = places.find((p) => p.id === to);
  if (!a || !b) {
    console.error(`content/route.json : « ${from} → ${to} » ignoré, lieu inconnu.`);
    return null;
  }
  return { startLat: a.lat, startLng: a.lng, endLat: b.lat, endLng: b.lng, ...(via ? { via } : {}) };
}

export { SATELLITE_ID };

// Arc « idée reçue » (étape 0)
const satelliteArc = link(routeData.satellite.from, routeData.satellite.to);
export const satellite = satelliteArc ? { id: SATELLITE_ID, arc: satelliteArc } : null;

// Vrai trajet, dans l'ordre
export const route: Segment[] = routeData.segments.flatMap((seg) => {
  const arc = link(seg.from, seg.to, 'via' in seg ? (seg.via as [number, number][]) : undefined);
  return arc ? [{ ...seg, kind: seg.kind as SegmentKind, arc }] : [];
});
