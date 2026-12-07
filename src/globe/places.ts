// Lieux et arcs du globe, lus depuis content/places.json (modifiable sans toucher au code).
import data from '../../content/places.json';

export interface Place {
  id: string;
  label: string;
  lat: number;
  lng: number;
}

export interface ArcLink {
  startLat: number;
  startLng: number;
  endLat: number;
  endLng: number;
}

export const places: Place[] = data.places;

// Résout les arcs (références par id) en coordonnées ; signale clairement un id inconnu.
export const arcs: ArcLink[] = data.arcs.flatMap((arc) => {
  const from = places.find((p) => p.id === arc.from);
  const to = places.find((p) => p.id === arc.to);
  if (!from || !to) {
    console.error(`content/places.json : arc « ${arc.from} → ${arc.to} » ignoré, lieu inconnu.`);
    return [];
  }
  return [{ startLat: from.lat, startLng: from.lng, endLat: to.lat, endLng: to.lng }];
});
