import { mountSkillRail } from './skill-rail.ts';
import { getMemories, restoreMemories, returnToStart, visitMemory } from './stack/memories.ts';
import { changeSheet, preload } from './stack/motion.ts';
import { createOverview } from './stack/overview.ts';
import { enableTilt } from './stack/tilt.ts';

import { $ } from './dom.ts';
import type { Plate, Preview } from './stack/types.ts';
const stage = $('.stage');
const root = document.documentElement;
interface Page extends Preview {
  url: string;
  content: DocumentFragment;
}

const pages = new Map<string, Page>();
const paths = new Map<string, string>();
for (const template of document.querySelectorAll<HTMLTemplateElement>('template[data-id]')) {
  const { id, url, art, name, title, code, summary } = template.dataset;
  if (!id || !url || !art || !name || !title || !code || !summary) {
    throw new Error('Incomplete memory template');
  }
  pages.set(id, { id, url, art, name, title, code, summary, content: template.content });
  paths.set(url, id);
}

const currentId = () => paths.get(location.pathname) ?? 'index';
function sheet(id: string) {
  const page = pages.get(id);
  if (!page) throw new Error(`Unknown memory: ${id}`);
  return page;
}

const restore = () => restoreMemories(currentId(), (id) => pages.has(id));
restore();
const cards = () => getMemories().ids.map(sheet);
let unmountRail: ReturnType<typeof mountSkillRail>;
let plate: Plate = null;
const overview = createOverview(
  stage,
  () => plate,
  (id) => {
    if (visitMemory(id, sheet(id).url)) render(false);
  },
);

function render(focus = true) {
  const { current: id, depth, count, canGoBack } = getMemories();
  const { art, name, title, code } = sheet(id);
  const home = id === 'index';
  stage.classList.toggle('note', !home);
  stage.dataset.study = art;
  $('.deck').style.setProperty('--depth', String(depth));
  $('#spread .count').textContent = count;
  $('#record').textContent = 'MX–' + code + ' / ' + name;
  $('#location').textContent = home ? ($('#location').dataset.city ?? '') : 'Memory ' + count;
  $('#content').replaceChildren(sheet(id).content.cloneNode(true));
  unmountRail?.();
  unmountRail = home ? mountSkillRail() : undefined;
  $('#back').hidden = !canGoBack;
  $('#home').hidden = home;
  $('.stage .barcode').hidden = !home || canGoBack;
  document.title = title + ' · Memex';
  plate?.setDeck(cards());
  if (focus) {
    $('#content h1').focus({ preventScroll: true });
    if ($('.deck').getBoundingClientRect().top < 0) $('.deck').scrollIntoView({ block: 'start' });
  }
}

document.addEventListener('click', (event) => {
  if (!(event.target instanceof Element)) return;
  const link = event.target.closest<HTMLAnchorElement>('a[href]');
  if (
    !link ||
    event.defaultPrevented ||
    event.button ||
    event.ctrlKey ||
    event.metaKey ||
    event.shiftKey ||
    event.altKey ||
    link.target ||
    link.origin !== location.origin
  )
    return;
  const id = paths.get(link.pathname);
  if (!id) return;
  event.preventDefault();
  if (overview.busy) overview.clear();
  if (link.id === 'home' && returnToStart()) return;
  if (visitMemory(id, sheet(id).url)) changeSheet(render, true);
});

window.addEventListener('popstate', () => {
  overview.clear();
  changeSheet(render, restore());
});

const spread = (direction: number) => overview.open(cards(), direction);
$('#spread').onclick = () => spread(1);
$('#back').onclick = () => history.back();
enableTilt(stage, overview, () => plate, spread);
render(false);

function light() {
  plate?.setLight(root.dataset.theme === 'dark');
}
window.addEventListener('memex:theme', light);

// Reading and navigation work even if the optional 3D chunk fails to load.
root.dataset.loading = '';
const renderer = import('./stack/renderer.ts')
  .then(({ mountPlate }) => {
    plate = mountPlate(stage);
    plate?.setDeck(cards());
    light();
  })
  .catch((error) => console.warn('Using the HTML card', error));
const finishLoading = preload(renderer);
finishLoading().then(() => delete root.dataset.loading);
