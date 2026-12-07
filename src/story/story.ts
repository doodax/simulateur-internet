// Récit de l'étape 0 : question → idée reçue (arc « satellite ») → vrai trajet en segments.
// Les textes viennent de content/ ; ici seulement l'enchaînement.
import step from '../../content/steps/00-ce-quon-imagine.json';
import glossary from '../../content/glossary.json';
import type { GlobeScene } from '../globe/globe';
import { route, SATELLITE_ID } from '../globe/places';
import { globeStyle } from '../globe/style';
import { createPanel } from '../ui/panel';

const DISSOLVE_MS = 1500; // l'arc « satellite » se dissout
const FLY_MS = 1800; // déplacement de la caméra
const REVEAL_FIRST_MS = 1600; // délai avant le premier segment réel
const REVEAL_STEP_MS = 1300; // délai entre deux segments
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
      // Transition : l'arc se dissout, la caméra se place au-dessus, le vrai trajet apparaît segment par segment
      scene.flows.fadeTo(SATELLITE_ID, 0, DISSOLVE_MS);
      hideRoute(0);
      scene.setPlaces(ends);
      scene.flyTo(camera, FLY_MS);
      panel.setRevealed([]);
      route.forEach((seg, k) => {
        later(REVEAL_FIRST_MS + k * REVEAL_STEP_MS, () => {
          scene.flows.fadeTo(seg.id, 1, FADE_IN_MS);
          const shown = route.slice(0, k + 1);
          scene.setPlaces([...ends, ...shown.map((s) => s.to)]);
          panel.setRevealed(shown.map((s) => s.label));
        });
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
