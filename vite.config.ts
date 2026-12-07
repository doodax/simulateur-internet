import { defineConfig, type Plugin } from 'vite';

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
  plugins: [classicScript()],
  build: {
    rollupOptions: {
      output: { format: 'iife' },
    },
  },
});
