// Vérification du récit dans un vrai navigateur (Microsoft Edge installé, piloté par playwright-core).
// Ouvre dist/index.html comme simple fichier (sans serveur), puis :
//   - parcourt toutes les fiches 0 → 10 → 0 au clavier (flèches, Page précédente / suivante) ;
//   - vérifie que chaque fiche s'affiche avec la bonne scène : globe, lieu (variante, étiquettes
//     et paquets de la fiche) ou écran provisoire « Vue à venir » ;
//   - vérifie qu'Espace et Entrée sur un bouton qui a le focus n'avancent que d'une étape ;
//   - vérifie la lecture automatique et la pause ;
//   - avec le réglage « réduire les animations » : scènes « lieu » sans animation continue ;
//   - refait le parcours en 1024 × 768 et 860 × 700 (panneau en bas) ;
//   - relève toute erreur de la console.
// Usage : npm run verifier            (construit dist/ puis vérifie)
//         node scripts/verifier-recit.mjs [dossier-captures]
import { existsSync, mkdirSync, readdirSync, readFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { chromium } from 'playwright-core';
import { knownIds, parseSteps } from '../src/story/fiche.ts'; // Node lit le TypeScript sans compilation

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');

// Les fiches, lues comme le fait l'application : ce qu'on doit voir à l'écran
const json = (f) => JSON.parse(readFileSync(join(root, 'content', f), 'utf8'));
const stepsDir = join(root, 'content', 'steps');
const files = Object.fromEntries(
  readdirSync(stepsDir).filter((f) => f.endsWith('.md')).map((f) => [f, readFileSync(join(stepsDir, f), 'utf8')]),
);
const { steps } = parseSteps(files, knownIds(json('places.json'), json('route.json'), json('glossary.json')));
const page_ = join(root, 'dist', 'index.html');
if (!existsSync(page_)) {
  console.error('dist/index.html introuvable : lancer d\'abord npm run build.');
  process.exit(1);
}
const captures = process.argv[2] ? resolve(process.argv[2]) : null;
if (captures) mkdirSync(captures, { recursive: true });

const problems = [];
const check = (ok, message) => {
  console.log(`${ok ? '✓' : '✗'} ${message}`);
  if (!ok) problems.push(message);
};
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const browser = await chromium.launch({
  channel: 'msedge',
  headless: true,
  args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'], // WebGL sans carte graphique
});
const page = await browser.newPage({ viewport: { width: 1600, height: 900 } });
const consoleErrors = [];
page.on('console', (m) => m.type() === 'error' && consoleErrors.push(m.text()));
page.on('pageerror', (e) => consoleErrors.push(e.message));

await page.goto(pathToFileURL(page_).href);
await page.waitForSelector('.panel .counter');
await sleep(1500);

const counter = () => page.textContent('.panel .counter');
const title = () => page.textContent('.panel h2');
const shot = async (name) => captures && page.screenshot({ path: join(captures, `${name}.png`) });

// Ce que montre la scène affichée, comparé à ce que demande la fiche
const sceneState = (p = page) => p.evaluate(() => {
  const lieu = document.querySelector('.scene-lieu');
  const onde = document.querySelector('.lieu-onde');
  return {
    lieu: lieu?.dataset.lieu ?? null,
    labels: [...document.querySelectorAll('.lieu-label')].map((l) => l.textContent),
    paquets: document.querySelectorAll('.scene-lieu .lieu-paquet').length,
    paquetsAnimes: document.querySelectorAll('.scene-lieu animateMotion').length,
    ondes: onde ? getComputedStyle(onde).animationName : null,
    photo: !!document.querySelector('.lieu-photo'),
    badge: document.querySelector('.lieu-badge')?.textContent ?? null,
    placeholder: !!document.querySelector('.scene-placeholder'),
  };
});
const ui = json('ui.json');
const badgeOf = (step) => ui.photoCopies.replace('{n}', String(Math.max(...step.copies)));
const sceneProblems = [];
async function checkScene(step) {
  const s = await sceneState();
  const where = `${step.fichier} (scène ${step.scene})`;
  if (step.scene === 'lieu') {
    if (s.lieu !== step.parametres.lieu) sceneProblems.push(`${where} : lieu « ${s.lieu} » au lieu de « ${step.parametres.lieu} »`);
    const expected = Object.values(step.etiquettes);
    if (JSON.stringify(s.labels) !== JSON.stringify(expected)) sceneProblems.push(`${where} : étiquettes ${JSON.stringify(s.labels)}`);
    if ((s.paquetsAnimes > 0) !== Boolean(step.parametres.paquets)) sceneProblems.push(`${where} : ${s.paquetsAnimes} paquet(s) animé(s)`);
    if (step.objets.includes('borne') && s.ondes !== 'lieu-onde') sceneProblems.push(`${where} : les ondes de la borne ne pulsent pas (${s.ondes})`);
    const photo = step.evenement === 'photo-apparait';
    if (s.photo !== photo) sceneProblems.push(`${where} : vignette de la photo ${s.photo ? 'affichée' : 'absente'}`);
    if (photo && s.badge !== badgeOf(step)) sceneProblems.push(`${where} : pastille « ${s.badge} » au lieu de « ${badgeOf(step)} »`);
    if (!photo && s.badge) sceneProblems.push(`${where} : pastille « ${s.badge} » inattendue`);
    if (s.placeholder) sceneProblems.push(`${where} : écran « Vue à venir » affiché`);
  } else if (step.scene === 'globe') {
    if (s.lieu || s.placeholder) sceneProblems.push(`${where} : une vue rapprochée couvre le globe`);
  } else if (!s.placeholder) {
    sceneProblems.push(`${where} : écran « Vue à venir » attendu`);
  }
}

// 1. Aller 0 → 10 au clavier, puis retour 10 → 0
const first = await counter();
check(first === 'Étape 0 / 10 (1/3)', `départ : « ${first} »`);
const seen = [first];
await checkScene(steps[0]);
for (let i = 0; i < 30; i++) {
  const before = await counter();
  await page.keyboard.press(i % 2 ? 'PageDown' : 'ArrowRight');
  await sleep(900);
  const after = await counter();
  if (after === before) break; // dernière fiche
  seen.push(after);
  await checkScene(steps[seen.length - 1]);
  const step = steps[seen.length - 1];
  if (step.scene !== 'globe') await shot(step.fichier.replace(/\.md$/, ''));
  if (after === 'Étape 8 / 10') await sleep(1200), await shot('08-cable');
}
const total = seen.length;
check(total === steps.length && seen.at(-1) === 'Étape 10 / 10', `aller : ${total} fiches sur ${steps.length}, arrivée « ${seen.at(-1)} »`);
check(new Set(seen).size === total, 'aller : chaque fiche affichée une seule fois');
console.log(`  ${seen.join(' → ')}`);
check(sceneProblems.length === 0, `scènes : chaque fiche affiche la scène demandée (lieu : variante, étiquettes, paquets, ondes, photo)`);
for (const p of sceneProblems) console.log(`  ${p}`);

const back = [seen.at(-1)];
for (let i = 0; i < total - 1; i++) {
  await page.keyboard.press(i % 2 ? 'PageUp' : 'ArrowLeft');
  await sleep(900);
  back.push(await counter());
}
check(back.at(-1) === first, `retour : arrivée « ${back.at(-1)} »`);
check(JSON.stringify(back) === JSON.stringify([...seen].reverse()), 'retour : mêmes fiches, dans l\'ordre inverse');
await page.keyboard.press('ArrowLeft');
await sleep(300);
check((await counter()) === first, 'flèche gauche sur la première fiche : on reste sur place');

// 2. Espace / Entrée quand un bouton a le focus : une seule étape
await page.focus('.panel button.next');
await page.keyboard.press(' ');
await sleep(400);
check((await counter()) === seen[1], `Espace sur « Suivant » (focus clavier) : « ${await counter()} »`);
await page.keyboard.press('Enter');
await sleep(400);
check((await counter()) === seen[2], `Entrée sur « Suivant » (focus clavier) : « ${await counter()} »`);
await page.evaluate(() => document.activeElement?.blur()); // comme sur un écran tactile : aucun focus clavier
await page.click('.panel button.next'); // clic : le bouton ne doit pas prendre le focus
await sleep(400);
check((await counter()) === seen[3], `clic sur « Suivant » : « ${await counter()} »`);
await page.keyboard.press(' ');
await sleep(400);
check((await counter()) === seen[4], `Espace après un clic : une seule étape (« ${await counter()} »)`);
check((await page.evaluate(() => document.activeElement?.tagName)) !== 'BUTTON', 'après un clic, aucun bouton ne garde le focus');

// Un bouton qui a le focus clavier ne bloque pas les autres touches
await page.focus('.panel button.next');
await page.keyboard.press('ArrowLeft');
await sleep(400);
check((await counter()) === seen[3], `flèche gauche avec le focus sur un bouton : « ${await counter()} »`);
await page.keyboard.press('ArrowRight');
await sleep(400);
await page.evaluate(() => document.activeElement?.blur());

// 3. Lecture automatique, puis pause
const start = await counter();
const startTitle = await title();
await page.keyboard.press('p');
await sleep(300);
check((await page.textContent('.panel button.play'))?.includes('Pause') ?? false, 'P : le bouton affiche « Pause »');
let advanced = false;
for (let t = 0; t < 40 && !advanced; t++) {
  await sleep(1000);
  advanced = (await title()) !== startTitle;
}
check(advanced, `lecture : passage automatique de « ${start} » à « ${await counter()} »`);
await page.click('.panel button.play');
const paused = await title();
await sleep(18000);
check((await title()) === paused, 'pause : plus de passage automatique');

// 4. « Réduire les animations » (prefers-reduced-motion) : plus d'animation continue dans les scènes « lieu »,
//    paquets immobiles le long du trajet
const calme = await browser.newPage({ viewport: { width: 1600, height: 900 }, reducedMotion: 'reduce' });
calme.on('console', (m) => m.type() === 'error' && consoleErrors.push(m.text()));
calme.on('pageerror', (e) => consoleErrors.push(e.message));
await calme.goto(pathToFileURL(page_).href);
await calme.waitForSelector('.panel .counter');
const calmeProblems = [];
let position = 0;
for (const [i, step] of steps.entries()) {
  if (step.scene !== 'lieu') continue;
  for (; position < i; position++) await calme.keyboard.press('ArrowRight');
  await sleep(600);
  const s = await sceneState(calme);
  const where = step.fichier;
  if (s.paquetsAnimes) calmeProblems.push(`${where} : ${s.paquetsAnimes} paquet(s) encore animé(s)`);
  if (Boolean(step.parametres.paquets) !== s.paquets > 0) calmeProblems.push(`${where} : ${s.paquets} paquet(s) immobile(s)`);
  if (s.ondes && s.ondes !== 'none') calmeProblems.push(`${where} : les ondes pulsent encore`);
  if (step.evenement === 'photo-apparait' && s.badge !== badgeOf(step)) calmeProblems.push(`${where} : pastille « ${s.badge} »`);
  if (captures && step.parametres.paquets) await calme.screenshot({ path: join(captures, `${step.fichier.replace(/\.md$/, '')}-sans-animation.png`) });
}
check(calmeProblems.length === 0, 'réduire les animations : ondes et paquets immobiles, pastille affichée');
for (const p of calmeProblems) console.log(`  ${p}`);
await calme.close();

// 5. Autres tailles d'écran (projecteur 1024 × 768, écran étroit avec le panneau en bas) :
//    toutes les fiches défilent sans erreur dans la console
for (const [width, height] of [[1024, 768], [860, 700]]) {
  const before = consoleErrors.length;
  const p = await browser.newPage({ viewport: { width, height } });
  p.on('console', (m) => m.type() === 'error' && consoleErrors.push(`${width}×${height} : ${m.text()}`));
  p.on('pageerror', (e) => consoleErrors.push(`${width}×${height} : ${e.message}`));
  await p.goto(pathToFileURL(page_).href);
  await p.waitForSelector('.panel .counter');
  for (let i = 1; i < steps.length; i++) {
    await p.keyboard.press('ArrowRight');
    await sleep(500);
  }
  const last = await p.textContent('.panel .counter');
  check(last === seen.at(-1) && consoleErrors.length === before, `${width}×${height} : ${steps.length} fiches, ${consoleErrors.length - before} erreur(s)`);
  await p.close();
}

check(consoleErrors.length === 0, `console : ${consoleErrors.length} erreur(s)`);
for (const e of consoleErrors) console.log(`  ${e}`);

await browser.close();
if (problems.length) {
  console.error(`\n${problems.length} problème(s).`);
  process.exit(1);
}
console.log('\nTout est en ordre.');
