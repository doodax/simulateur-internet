// Récit de l'étape 0 : question → idée reçue (arc « satellite ») → vrai trajet en segments.
// Les textes viennent de content/ ; ici seulement l'enchaînement.
import step from '../../content/steps/00-ce-quon-imagine.json';
import glossary from '../../content/glossary.json';
import { arcDegrees } from '../globe/camera';
import type { GlobeScene } from '../globe/globe';
import { route, SATELLITE_ID } from '../globe/places';
import { globeStyle } from '../globe/style';
import { createPanel } from '../ui/panel';

const DISSOLVE_MS = 1500; // l'arc « satellite » se dissout
const FLY_MS = 1800; // déplacement de la caméra entre deux moments du récit
const SEGMENT_FLY_MS = 1600; // déplacement de la caméra d'un segment du trajet au suivant
const MIN_HOLD_MS = 2200; // temps minimal passé sur chaque segment
const FADE_IN_MS = 700;

export function startStory(scene: GlobeScene) {
  const beats = step.beats;
  let index = 0;
  let token = 0; // invalide les animations en attente quand on change d'étape

  const later = (ms: number, fn: () => void) => {
    const mine = token;
    window.setTimeout(() => {
      if (mine === token) fn();
    }, ms);
  };

  const panel = createPanel({
    onNext: () => go(index + 1),
    onPrevious: () => go(index - 1),
  });

  function hideRoute(ms: number) {
    for (const seg of route) scene.flows.fadeTo(seg.id, 0, ms);
  }

  function go(target: number) {
    if (target < 0 || target >= beats.length) return;
    token++;
    index = target;
    const beat = beats[index];

    const vocabulary = (('glossary' in beat ? beat.glossary : []) as string[])
      .map((id) => glossary[id as keyof typeof glossary])
      .filter(Boolean)
      .map((g) => ({ term: g.term, definition: g.definition }));
    panel.show(
      {
        title: beat.title,
        text: beat.text,
        fact: 'fact' in beat ? beat.fact : undefined,
        source: 'source' in beat ? beat.source : undefined,
        simplification: 'simplification' in beat ? beat.simplification : undefined,
        vocabulary,
      },
      { index, total: beats.length },
    );

    const camera = globeStyle.cameras[beat.id] ?? globeStyle.initialView;
    const ends = ['lausanne', 'montreal'];

    if (beat.id === 'prompt') {
      scene.flows.fadeTo(SATELLITE_ID, 0, 600);
      hideRoute(600);
      scene.setPlaces(ends);
      scene.flyTo(camera, FLY_MS);
    } else if (beat.id === 'imagine') {
      hideRoute(600);
      scene.setPlaces(ends);
      scene.flyTo(camera, FLY_MS);
      scene.flows.fadeTo(SATELLITE_ID, 1, 900);
    } else if (beat.id === 'reality') {
      // Transition : l'arc se dissout, puis la caméra suit le vrai trajet segment par segment
      // (zoom sur chaque segment), et revient enfin à la vue d'ensemble.
      scene.flows.fadeTo(SATELLITE_ID, 0, DISSOLVE_MS);
      hideRoute(0);
      scene.setPlaces(ends);
      panel.setRevealed([]);

      let t = 0;
      route.forEach((seg, k) => {
        later(t, () => scene.flyToArc(seg.arc, SEGMENT_FLY_MS, panel.coverLeft()));
        t += SEGMENT_FLY_MS;
        later(t, () => {
          scene.flows.fadeTo(seg.id, 1, FADE_IN_MS);
          const shown = route.slice(0, k + 1);
          scene.setPlaces([...ends, ...shown.map((s) => s.to)]);
          panel.setRevealed(shown.map((s) => s.label), k);
        });
        // Rester le temps que les points parcourent le segment
        const travelMs = (arcDegrees(seg.arc) / globeStyle.flow.speedDegPerSec) * 1000;
        t += Math.max(MIN_HOLD_MS, travelMs + FADE_IN_MS);
      });
      later(t, () => {
        scene.flyTo(camera, FLY_MS);
        panel.setRevealed(route.map((s) => s.label));
      });
    }
  }

  window.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowRight' || e.key === 'PageDown' || e.key === ' ') {
      e.preventDefault();
      go(index + 1);
    } else if (e.key === 'ArrowLeft' || e.key === 'PageUp') {
      e.preventDefault();
      go(index - 1);
    }
  });

  go(0);
}
