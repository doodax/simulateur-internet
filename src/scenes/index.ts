// Registre des scènes : nom utilisé dans les fiches (champ « scene ») → implémentation.
// Une scène connue des fiches (voir SCENES dans src/story/fiche.ts) mais absente d'ici
// s'affiche avec l'écran provisoire « Vue à venir ».
// Pour brancher la vraie vue « paquet » plus tard : `paquet: createPaquetScene,` — le moteur ne change pas.
import { createGlobeScene } from './globe';
import { createLieuScene } from './lieu';
import { createPlaceholderScene } from './placeholder';
import type { Scene } from './types';

const implementations: Record<string, () => Scene> = {
  globe: createGlobeScene,
  lieu: createLieuScene,
};

const instances = new Map<string, Scene>();
let placeholder: Scene | null = null;

export function sceneFor(name: string): Scene {
  const create = implementations[name];
  if (!create) return (placeholder ??= createPlaceholderScene());
  let scene = instances.get(name);
  if (!scene) instances.set(name, (scene = create()));
  return scene;
}
