// Petites sphères qui glissent en continu le long des arcs (symbole des paquets).
// Le nombre affiché est un symbole, pas le nombre réel de paquets.
import type { GlobeInstance } from 'globe.gl';
import { Group, Mesh, MeshBasicMaterial, SphereGeometry } from 'three';
import { arcPoint } from './arc';
import type { ArcLink } from './places';
import { globeStyle } from './style';

export function startPackets(globe: GlobeInstance, arcs: ArcLink[]) {
  const { packets, arcHeight } = globeStyle;
  const geometry = new SphereGeometry(packets.radius, 12, 8);
  const material = new MeshBasicMaterial({ color: packets.color });

  const group = new Group();
  const flows = arcs.map((arc) => {
    const meshes = Array.from({ length: packets.count }, () => {
      const mesh = new Mesh(geometry, material);
      group.add(mesh);
      return mesh;
    });
    return { arc, meshes };
  });
  globe.scene().add(group);

  const start = performance.now();
  const frame = (now: number) => {
    const phase = (now - start) / 1000 / packets.secondsPerTrip;
    for (const { arc, meshes } of flows) {
      meshes.forEach((mesh, i) => {
        // Chaque point est décalé de i/N : le flux est continu
        const t = (phase + i / packets.count) % 1;
        const p = arcPoint(arc, t, arcHeight);
        const c = globe.getCoords(p.lat, p.lng, p.alt);
        mesh.position.set(c.x, c.y, c.z);
      });
    }
    requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
}
