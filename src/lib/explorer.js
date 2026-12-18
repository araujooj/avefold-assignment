import { changeSheet, preload } from './stack/motion.js';
import { createOverview } from './stack/overview.js';
import { enableTilt } from './stack/tilt.js';

const $ = selector => document.querySelector(selector);
const stage = $('.stage');
const root = document.documentElement;
const pad = n => String(n).padStart(2, '0');
const templates = [...document.querySelectorAll('template[data-id]')];
const pages = new Map(templates.map(template => [template.dataset.id, template]));
const currentId = () => templates.find(t => t.dataset.url === location.pathname)?.dataset.id ?? 'index';
const sheet = id => pages.get(id).dataset;

function restore() {
  const id = currentId();
  const { route, deck } = history.state ?? {};
  const valid = list => Array.isArray(list) && list.at(-1) === id && list.every(key => pages.has(key));
  if (valid(route) && valid(deck)) return { route, deck };
  const entry = { route: [id], deck: [id] };
  history.replaceState(entry, '');
  return entry;
}

let { route, deck } = restore();
let plate;
const overview = createOverview(stage, () => plate, index => {
  const [id] = deck.splice(index, 1);
  deck.push(id);
  record(id);
  render(false);
});

function record(id) {
  route.push(id);
  history.pushState({ route, deck }, '', sheet(id).url);
}

function render(focus = true) {
  const id = route.at(-1);
  const { art, name, title, code } = sheet(id);
  const home = id === 'index';
  stage.classList.toggle('note', !home);
  stage.dataset.study = art;
  $('.deck').style.setProperty('--depth', Math.min(deck.length - 1, 6));
  $('#spread .count').textContent = pad(deck.length);
  $('#record').textContent = 'MX–' + code + ' / ' + name;
  $('#location').textContent = home ? $('#location').dataset.city : 'Memory ' + pad(route.length);
  $('#content').replaceChildren(pages.get(id).content.cloneNode(true));
  $('#back').hidden = route.length === 1;
  $('#home').hidden = home;
  $('.stage .barcode').hidden = !home || route.length > 1;
  document.title = title + ' · Memex';
  plate?.setDeck(deck.map(sheet));
  window.dispatchEvent(new Event('memex:visit'));
  if (focus) {
    $('#content h1').focus({ preventScroll: true });
    if ($('.deck').getBoundingClientRect().top < 0) $('.deck').scrollIntoView({ block: 'start' });
  }
}

document.addEventListener('click', event => {
  const link = event.target.closest('a[href]');
  if (!link || event.defaultPrevented || event.button || event.ctrlKey || event.metaKey ||
      event.shiftKey || event.altKey || link.target || link.origin !== location.origin) return;
  const id = templates.find(t => t.dataset.url === link.pathname)?.dataset.id;
  if (!id) return;
  event.preventDefault();
  if (overview.busy) overview.clear();
  if (id === route.at(-1)) return;
  if (link.id === 'home' && route[0] === 'index') {
    history.go(1 - route.length);
    return;
  }
  deck.push(id);
  record(id);
  changeSheet(render, true);
});

window.addEventListener('popstate', () => {
  overview.clear();
  const previous = route.length;
  ({ route, deck } = restore());
  changeSheet(render, route.length > previous);
});

const spread = direction => overview.open(deck.map(sheet), direction);
$('#spread').onclick = () => spread(1);
$('#back').onclick = () => history.back();
enableTilt(stage, overview, () => plate, () => deck.length, spread);
render(false);

function light() {
  plate?.setLight(root.dataset.theme === 'dark');
}
window.addEventListener('memex:theme', light);

// Reading and navigation work even if the optional 3D chunk fails to load.
root.dataset.loading = '';
const renderer = import('./stack/renderer.js').then(({ mountPlate }) => {
  plate = mountPlate(stage);
  plate?.setDeck(deck.map(sheet));
  light();
}).catch(error => console.warn('Using the HTML card', error));
const finishLoading = preload(renderer);
finishLoading().then(() => delete root.dataset.loading);
