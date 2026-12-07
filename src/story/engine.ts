// Moteur du récit pas à pas : étape courante, précédent / suivant, lecture / pause, clavier.
// Il ne connaît que le contrat Scene (src/scenes/types.ts) : chaque fiche nomme sa scène,
// le registre (src/scenes/index.ts) fournit l'implémentation.
import glossary from '../../content/glossary.json';
import ui from '../../content/ui.json';
import type { GlobeScene } from '../globe/globe';
import { sceneFor } from '../scenes';
import css from '../scenes/scenes.css?inline';
import type { Scene } from '../scenes/types';
import { createPanel, type PanelContent, type Position } from '../ui/panel';
import { frenchSpaces, type Step } from './fiche';

const DEFAULT_DUREE_S = 15; // mode lecture : temps passé sur une étape après son animation, si la fiche ne le précise pas

const terms = glossary as Record<string, { term: string; definition: string }>;

function abortError() {
  return new DOMException('Étape quittée', 'AbortError');
}
const isAbort = (e: unknown) => e instanceof DOMException && e.name === 'AbortError';

function wait(ms: number, signal: AbortSignal): Promise<void> {
  return new Promise((resolve, reject) => {
    if (signal.aborted) return reject(abortError());
    const timer = window.setTimeout(resolve, ms);
    signal.addEventListener('abort', () => {
      window.clearTimeout(timer);
      reject(abortError());
    }, { once: true });
  });
}

function contentOf(step: Step): PanelContent {
  return {
    title: step.titre,
    text: step.texte,
    fact: step.fait,
    source: step.source,
    simplification: step.simplification,
    vocabulary: step.vocabulaire
      .map((id) => terms[id])
      .map((g) => ({ term: g.term, definition: frenchSpaces(g.definition) })),
  };
}

export function startEngine(globe: GlobeScene, steps: Step[]) {
  const style = document.createElement('style');
  style.textContent = css;
  document.head.append(style);
  const layer = document.createElement('div');
  layer.className = 'scene-layer';
  document.body.append(layer);

  const lastEtape = Math.max(...steps.map((s) => s.etape));
  const positionOf = (i: number): Position => {
    const same = steps.filter((s) => s.etape === steps[i].etape);
    return {
      etape: steps[i].etape,
      lastEtape,
      part: same.indexOf(steps[i]) + 1,
      parts: same.length,
      first: i === 0,
      last: i === steps.length - 1,
    };
  };

  let index = -1;
  let scene: Scene | null = null;
  let stepCtl: AbortController | null = null; // annulé à chaque changement d'étape
  let ready: Promise<void> = Promise.resolve(); // animation d'entrée de l'étape courante
  let playing = false;
  let playCtl: AbortController | null = null; // passage automatique à l'étape suivante

  const panel = createPanel({
    onNext: () => go(index + 1),
    onPrevious: () => go(index - 1),
    onTogglePlay: togglePlay,
  });

  function go(target: number) {
    if (target < 0 || target >= steps.length) return;
    stepCtl?.abort();
    playCtl?.abort();
    stepCtl = new AbortController();
    const signal = stepCtl.signal;
    index = target;
    const step = steps[index];

    panel.show(contentOf(step), positionOf(index));
    const next = sceneFor(step.scene);
    if (scene && scene !== next) scene.leave();
    scene = next;
    ready = Promise.resolve().then(() =>
      next.enter(step, { globe, layer, panel, signal, wait: (ms) => wait(ms, signal) }),
    );
    ready.catch((e) => {
      if (!isAbort(e)) console.error(e);
    });
    if (playing) scheduleAdvance();
  }

  // Mode lecture : attendre la fin de l'animation de l'étape, puis sa durée, puis passer à la suivante
  function scheduleAdvance() {
    playCtl?.abort();
    playCtl = new AbortController();
    const signal = playCtl.signal;
    const duree = (steps[index].duree ?? DEFAULT_DUREE_S) * 1000;
    ready
      .then(() => wait(duree, signal))
      .then(() => {
        if (index >= steps.length - 1) setPlaying(false);
        else go(index + 1);
      })
      .catch((e) => {
        if (!isAbort(e)) console.error(e);
      });
  }

  function setPlaying(on: boolean) {
    playing = on;
    panel.setPlaying(on);
    if (!on) playCtl?.abort();
  }

  function togglePlay() {
    if (playing) return setPlaying(false);
    setPlaying(true);
    if (index >= steps.length - 1) go(0); // relancer depuis le début
    else scheduleAdvance();
  }

  // Clavier : flèches, Page précédente / suivante (télécommande de présentation), Espace, P.
  // Si un bouton ou un lien a le focus (navigation au clavier avec Tab), Espace et Entrée
  // l'activent lui seul : on ne double pas l'action ici. Les autres touches restent actives.
  window.addEventListener('keydown', (e) => {
    if (e.altKey || e.ctrlKey || e.metaKey) return;
    const target = e.target as HTMLElement | null;
    if (target?.closest?.('input, textarea, select, [contenteditable]')) return;
    if ((e.key === ' ' || e.key === 'Enter') && target?.closest?.('button, a')) return;
    const action =
      e.key === 'ArrowRight' || e.key === 'PageDown' || e.key === ' '
        ? () => go(index + 1)
        : e.key === 'ArrowLeft' || e.key === 'PageUp'
          ? () => go(index - 1)
          : e.key === 'p' || e.key === 'P'
            ? togglePlay
            : null;
    if (!action) return;
    e.preventDefault();
    if (!e.repeat) action(); // touche maintenue : une seule étape
  });

  go(0);
}

// Fiches invalides (en développement ; le build, lui, échoue) : on affiche les erreurs au lieu du récit
export function showErrors(errors: string[]) {
  console.error(`${ui.invalidSteps} :\n${errors.join('\n')}`);
  const box = document.createElement('section');
  Object.assign(box.style, {
    position: 'fixed', inset: '24px', overflow: 'auto', padding: '24px', borderRadius: '12px',
    background: '#fff', color: '#05080f', font: '17px/1.5 system-ui, sans-serif', zIndex: '20',
  });
  const h = document.createElement('h2');
  h.textContent = ui.invalidSteps;
  const list = document.createElement('ul');
  for (const e of errors) {
    const li = document.createElement('li');
    li.textContent = e;
    list.append(li);
  }
  box.append(h, list);
  document.body.append(box);
}
