// Panneau de texte du récit : titre, texte, fait, vocabulaire, navigation.
// Tous les textes viennent de content/ ; ici seulement la mise en page.
import ui from '../../content/ui.json';
import css from './panel.css?inline';

export interface PanelContent {
  title: string;
  text?: string;
  fact?: string;
  source?: { label: string; url: string };
  simplification?: string;
  vocabulary?: { term: string; definition: string }[];
}

export interface Panel {
  show(content: PanelContent, position: { index: number; total: number }): void;
  // Liste des étapes du trajet déjà révélées
  setRevealed(labels: string[]): void;
}

function el<K extends keyof HTMLElementTagNameMap>(tag: K, text?: string, className?: string) {
  const node = document.createElement(tag);
  if (text !== undefined) node.textContent = text;
  if (className) node.className = className;
  return node;
}

export function createPanel(handlers: { onNext(): void; onPrevious(): void }): Panel {
  const style = document.createElement('style');
  style.textContent = css;
  document.head.append(style);

  const root = el('section', undefined, 'panel');
  const body = el('div', undefined, 'content');
  const revealed = el('ol');
  const previous = el('button', ui.previous);
  const next = el('button', ui.next);
  const counter = el('span');
  const nav = el('nav');
  nav.append(previous, counter, next);
  root.append(body, nav);
  document.body.append(root);

  previous.addEventListener('click', handlers.onPrevious);
  next.addEventListener('click', handlers.onNext);

  return {
    show(content, { index, total }) {
      body.replaceChildren(el('h2', content.title));
      if (content.text) body.append(el('p', content.text));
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
        body.append(el('h2', ui.vocabulary), dl);
      }
      if (content.simplification) {
        body.append(el('p', `${ui.simplification} : ${content.simplification}`, 'small'));
      }
      revealed.replaceChildren();
      previous.disabled = index === 0;
      next.disabled = index === total - 1;
      counter.textContent = `${index + 1} / ${total}`;
    },
    setRevealed(labels) {
      revealed.replaceChildren(...labels.map((label) => el('li', label)));
    },
  };
}
