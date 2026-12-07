// Panneau latéral du récit : titre, texte, fait, vocabulaire, et commandes
// (précédent / lecture-pause / suivant), assez grandes pour un écran tactile.
// Tous les textes viennent de content/ ; ici seulement la mise en page.
import ui from '../../content/ui.json';
import type { Bloc } from '../story/fiche';
import css from './panel.css?inline';

export interface PanelContent {
  title: string;
  text: Bloc[]; // paragraphes, encadrés, avertissements
  fact?: string;
  source?: { label: string; url: string };
  simplification?: string;
  vocabulary?: { term: string; definition: string }[];
}

export interface Position {
  etape: number; // numéro de l'étape du scénario
  lastEtape: number; // numéro de la dernière étape
  part: number; // pour une étape en plusieurs fiches : rang de la fiche (1, 2, …)
  parts: number; // nombre de fiches de cette étape
  first: boolean;
  last: boolean;
}

export interface Panel {
  show(content: PanelContent, position: Position): void;
  // Liste des segments du trajet déjà révélés ; `current` met en évidence celui que montre la caméra
  setRevealed(labels: string[], current?: number): void;
  setPlaying(playing: boolean): void;
  // Largeur (px) que le panneau masque sur la gauche de l'écran ; 0 s'il est en bas (petits écrans)
  coverLeft(): number;
  // Hauteur (px) que le panneau masque en bas de l'écran s'il y est placé (petits écrans) ; sinon 0
  coverBottom(): number;
}

function el<K extends keyof HTMLElementTagNameMap>(tag: K, text?: string, className?: string) {
  const node = document.createElement(tag);
  if (text !== undefined) node.textContent = text;
  if (className) node.className = className;
  return node;
}

// Bouton qui ne garde pas le focus après un clic ou un toucher : Espace et Entrée restent
// alors au clavier global (une seule étape à la fois). Au clavier (Tab), il reste utilisable.
function button(className: string, onClick: () => void): HTMLButtonElement {
  const b = el('button', undefined, className);
  b.type = 'button';
  b.addEventListener('mousedown', (e) => e.preventDefault());
  b.addEventListener('click', onClick);
  return b;
}

function blocElement(b: Bloc): HTMLElement {
  if (b.type === 'paragraphe') return el('p', b.texte);
  if (b.type === 'avertissement') return el('p', b.texte, 'warning');
  const box = el('div', undefined, 'box');
  if (b.titre) box.append(el('h4', b.titre));
  const list = el('ul');
  for (const item of b.elements) list.append(el('li', item));
  box.append(list);
  return box;
}

export function createPanel(handlers: {
  onNext(): void;
  onPrevious(): void;
  onTogglePlay(): void;
}): Panel {
  const style = document.createElement('style');
  style.textContent = css;
  document.head.append(style);

  const root = el('section', undefined, 'panel');
  const body = el('div', undefined, 'content');
  const revealed = el('ol');
  const counter = el('p', undefined, 'counter');
  const previous = button('previous', handlers.onPrevious);
  const play = button('play', handlers.onTogglePlay);
  const next = button('next', handlers.onNext);
  previous.textContent = `◀ ${ui.previous}`;
  next.textContent = `${ui.next} ▶`;
  const nav = el('nav');
  nav.append(previous, play, next);
  root.append(body, counter, nav);
  document.body.append(root);

  const panel: Panel = {
    show(content, pos) {
      body.replaceChildren(el('h2', content.title));
      for (const b of content.text) body.append(blocElement(b));
      revealed.replaceChildren();
      revealed.classList.remove('following');
      body.append(revealed);
      if (content.fact) body.append(el('p', content.fact, 'fact'));
      if (content.source) {
        const p = el('p', `${ui.source} : `, 'small');
        const a = el('a', content.source.label);
        a.href = content.source.url;
        a.target = '_blank';
        a.rel = 'noopener';
        p.append(a);
        body.append(p);
      }
      if (content.vocabulary?.length) {
        const dl = el('dl');
        for (const v of content.vocabulary) dl.append(el('dt', v.term), el('dd', v.definition));
        body.append(el('h3', ui.vocabulary), dl);
      }
      if (content.simplification) {
        body.append(el('p', `${ui.simplification} : ${content.simplification}`, 'small'));
      }
      body.scrollTop = 0;
      const part = pos.parts > 1 ? ` (${pos.part}/${pos.parts})` : '';
      counter.textContent = `${ui.step} ${pos.etape} / ${pos.lastEtape}${part}`;
      previous.disabled = pos.first;
      next.disabled = pos.last;
    },
    setRevealed(labels, current) {
      revealed.replaceChildren(
        ...labels.map((label, k) => el('li', label, k === current ? 'current' : undefined)),
      );
      revealed.classList.toggle('following', current !== undefined);
    },
    setPlaying(playing) {
      play.textContent = playing ? `❚❚ ${ui.pause}` : `▶ ${ui.play}`;
      play.setAttribute('aria-pressed', String(playing));
    },
    coverLeft() {
      const box = root.getBoundingClientRect();
      return box.right < window.innerWidth / 2 ? box.right : 0;
    },
    coverBottom() {
      const box = root.getBoundingClientRect();
      return box.right < window.innerWidth / 2 ? 0 : window.innerHeight - box.top;
    },
  };
  panel.setPlaying(false);
  return panel;
}
