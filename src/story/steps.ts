// Fiches d'étape, intégrées au build (import.meta.glob en mode eager) : aucun chargement à
// l'exécution, dist/index.html fonctionne ouvert comme simple fichier.
import glossary from '../../content/glossary.json';
import places from '../../content/places.json';
import route from '../../content/route.json';
import { knownIds, parseSteps, type Step } from './fiche';

const files = import.meta.glob('../../content/steps/*.md', {
  query: '?raw',
  import: 'default',
  eager: true,
}) as Record<string, string>;

// Clés : nom du fichier seul (ex. « 08-cable-transatlantique.md »)
const byName = Object.fromEntries(
  Object.entries(files).map(([path, raw]) => [path.slice(path.lastIndexOf('/') + 1), raw]),
);

export const { steps, errors } = parseSteps(byName, knownIds(places, route, glossary));
export type { Step };
