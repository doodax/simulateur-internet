// Scène « globe » (niveaux 1 à 3) : la caméra rejoint en douceur la cible de la fiche,
// les segments visibles du trajet apparaissent, ceux qui ne sont pas « en évidence » sont estompés.
// Avec « revelation: suivre », les segments apparaissent un par un et la caméra suit chacun
// (vrai trajet de l'étape 0), puis revient à la cible de la fiche.
import { arcDegrees } from '../globe/camera';
import { route, SATELLITE_ID } from '../globe/places';
import { globeStyle } from '../globe/style';
import type { Step } from '../story/fiche';
import type { Scene, SceneContext } from './types';

const FLY_MS = 1800; // déplacement de la caméra vers la cible de l'étape
const FADE_MS = 800; // apparition / disparition / estompage d'un segment
const DISSOLVE_MS = 1500; // l'arc « satellite » se dissout au début d'une révélation
const SEGMENT_FLY_MS = 1600; // révélation : déplacement d'un segment au suivant
const MIN_HOLD_MS = 2200; // révélation : temps minimal passé sur chaque segment

const FLOW_IDS = [SATELLITE_ID, ...route.map((s) => s.id)];

export function createGlobeScene(): Scene {
  return {
    async enter(step, ctx) {
      ctx.globe.setRendering(true);
      if (step.trajet.revelation === 'suivre') return reveal(step, ctx);

      const { visibles, evidence } = step.trajet;
      for (const id of FLOW_IDS) {
        const target = !visibles.includes(id)
          ? 0
          : evidence.length && !evidence.includes(id)
            ? globeStyle.flow.dimOpacity
            : 1;
        ctx.globe.flows.fadeTo(id, target, FADE_MS);
      }
      ctx.globe.setPlaces(step.lieux);
      if (step.camera) ctx.globe.flyTo(step.camera, FLY_MS);
      await ctx.wait(FLY_MS);
    },
    leave() {
      // Rien à retirer : une vue rapprochée recouvre le globe, et la prochaine étape globe
      // remet elle-même segments, lieux et caméra en place.
    },
  };
}

async function reveal(step: Step, ctx: SceneContext) {
  const { globe, panel } = ctx;
  const segments = route.filter((s) => step.trajet.visibles.includes(s.id));
  // Au départ, seuls les lieux qui ne sont l'arrivée d'aucun segment révélé (ici : Lausanne, Montréal)
  const reached = new Set(segments.map((s) => s.to));
  const start = step.lieux.filter((id) => !reached.has(id));

  globe.flows.fadeTo(SATELLITE_ID, 0, DISSOLVE_MS);
  for (const id of FLOW_IDS) if (id !== SATELLITE_ID) globe.flows.fadeTo(id, 0, 0);
  globe.setPlaces(start);
  panel.setRevealed([]);

  for (const [k, seg] of segments.entries()) {
    globe.flyToArc(seg.arc, SEGMENT_FLY_MS, panel.coverLeft());
    await ctx.wait(SEGMENT_FLY_MS);
    globe.flows.fadeTo(seg.id, 1, FADE_MS);
    const shown = segments.slice(0, k + 1);
    globe.setPlaces([...start, ...shown.map((s) => s.to)].filter((id) => step.lieux.includes(id)));
    panel.setRevealed(shown.map((s) => s.label), k);
    // Rester le temps que le paquet parcoure le segment
    const travelMs = (arcDegrees(seg.arc) / globeStyle.flow.speedDegPerSec) * 1000;
    await ctx.wait(Math.max(MIN_HOLD_MS, travelMs + FADE_MS));
  }

  globe.setPlaces(step.lieux);
  panel.setRevealed(segments.map((s) => s.label));
  if (step.camera) globe.flyTo(step.camera, FLY_MS);
  await ctx.wait(FLY_MS);
}
