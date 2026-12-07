// Vérification du récit dans un vrai navigateur (Microsoft Edge installé, piloté par playwright-core).
// Ouvre dist/index.html comme simple fichier (sans serveur), puis :
//   - parcourt toutes les fiches 0 → 10 → 0 au clavier (flèches, Page précédente / suivante) ;
//   - vérifie qu'Espace et Entrée sur un bouton qui a le focus n'avancent que d'une étape ;
//   - vérifie la lecture automatique et la pause ;
//   - relève toute erreur de la console.
// Usage : npm run verifier            (construit dist/ puis vérifie)
//         node scripts/verifier-recit.mjs [dossier-captures]
import { existsSync, mkdirSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { chromium } from 'playwright-core';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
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

// 1. Aller 0 → 10 au clavier, puis retour 10 → 0
const first = await counter();
check(first === 'Étape 0 / 10 (1/3)', `départ : « ${first} »`);
const seen = [first];
for (let i = 0; i < 30; i++) {
  const before = await counter();
  await page.keyboard.press(i % 2 ? 'PageDown' : 'ArrowRight');
  await sleep(900);
  const after = await counter();
  if (after === before) break; // dernière fiche
  seen.push(after);
  if (after === 'Étape 1 / 10') await shot('01-vue-a-venir');
  if (after === 'Étape 8 / 10') await sleep(1200), await shot('08-cable');
}
const total = seen.length;
check(seen.at(-1) === 'Étape 10 / 10', `aller : ${total} fiches, arrivée « ${seen.at(-1)} »`);
check(new Set(seen).size === total, 'aller : chaque fiche affichée une seule fois');
console.log(`  ${seen.join(' → ')}`);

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

check(consoleErrors.length === 0, `console : ${consoleErrors.length} erreur(s)`);
for (const e of consoleErrors) console.log(`  ${e}`);

await browser.close();
if (problems.length) {
  console.error(`\n${problems.length} problème(s).`);
  process.exit(1);
}
console.log('\nTout est en ordre.');
