import { readdirSync, readFileSync } from 'node:fs';
import { defineConfig, type Plugin } from 'vite';
import { knownIds, parseSteps } from './src/story/fiche.ts';

// Vérifie les fiches d'étape (content/steps/*.md) au début du build : une fiche invalide fait
// échouer `npm run build` avec un message qui nomme le fichier et le champ.
// En développement (npm run dev), les mêmes erreurs s'affichent dans la page.
function checkSteps(): Plugin {
  return {
    name: 'verifier-fiches',
    apply: 'build',
    buildStart() {
      const read = (path: string) => readFileSync(new URL(path, import.meta.url), 'utf8');
      const json = (path: string) => JSON.parse(read(path));
      const dir = new URL('./content/steps/', import.meta.url);
      const files = Object.fromEntries(
        readdirSync(dir)
          .filter((name) => name.endsWith('.md'))
          .map((name) => [name, readFileSync(new URL(name, dir), 'utf8')]),
      );
      const known = knownIds(
        json('./content/places.json'),
        json('./content/route.json'),
        json('./content/glossary.json'),
      );
      const { errors } = parseSteps(files, known);
      if (errors.length) this.error(`Fiches à corriger (content/steps/) :\n- ${errors.join('\n- ')}`);
    },
  };
}

// Chrome refuse de charger un <script type="module"> depuis file:// (CORS, origine « null »).
// Pour que dist/index.html s'ouvre par double-clic, le build produit un script classique :
// le bundle sort en IIFE et ce plugin retire type="module" et crossorigin de la page construite.
// Le mode dev (npm run dev) garde les modules ES.
function classicScript(): Plugin {
  return {
    name: 'classic-script',
    apply: 'build',
    enforce: 'post',
    transformIndexHtml(html) {
      return html.replace(/<script type="module" crossorigin /g, '<script defer ');
    },
  };
}

// base relative : dist/ fonctionne sur GitHub Pages et depuis n'importe quel dossier
export default defineConfig({
  base: './',
  plugins: [checkSteps(), classicScript()],
  build: {
    rollupOptions: {
      output: { format: 'iife' },
    },
  },
});
