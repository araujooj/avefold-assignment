import { $ } from '../../../src/lib/dom.ts';
import type { Plate } from '../../../src/lib/stack/types.ts';
declare const NOTES: Record<string, { title: string; body: string }>;
declare const PROFILE: { role: string; skills: { text: string; href: string }[] };
import { restoreMemories, visitMemory } from '../../../src/lib/stack/memories.ts';
import { enableTilt } from '../../../src/lib/stack/tilt.ts';
import { mountPlate } from '../../../src/lib/stack/renderer.ts';
import { changeSheet, preload } from '../../../src/lib/stack/motion.ts';
import { createOverview } from '../../../src/lib/stack/overview.ts';
const notes = NOTES,
  profile = PROFILE;
const root = document.documentElement;
const stage = $('.stage');
const modal = $<HTMLDialogElement>('dialog');
const [job, city] = profile.role.split(' · ');
const names: Record<string, string> = {
  index: 'Profile',
  niv: 'Niv',
  vectorvest: 'VectorVest',
  bundleiq: 'bundleIQ',
  'connected-writing': 'Connected writing',
};
const art: Record<string, string> = {
  index: 'head',
  niv: 'film',
  vectorvest: 'paper',
  bundleiq: 'sky',
  'connected-writing': 'weave',
};
const pad = (n: number) => String(n).padStart(2, '0');
const isNote = (id: string) => Object.hasOwn(notes, id);
const arrow = '<svg class="icon" aria-hidden="true"><use href="#arrow"/></svg>';
function restore() {
  const id = location.hash.slice(1);
  return restoreMemories(isNote(id) ? id : 'index', isNote);
}
let { route, deck } = restore();
let plate: Plate = null;
const overview = createOverview(
  stage,
  () => plate,
  (id) => {
    visitMemory(route, deck, id, '#' + id);
    render(false);
  },
);
const summaries: Record<string, string> = {};
function sheet(id: string) {
  return { id, name: names[id], art: art[id], code: pad(Object.keys(names).indexOf(id) + 1) };
}
function showStack(direction = 1) {
  const cards = Array.from(deck, (id) => {
    if (!summaries[id]) {
      const temp = document.createElement('template');
      temp.innerHTML = notes[id].body;
      const paragraph = temp.content.querySelector('p')?.textContent || '';
      summaries[id] = paragraph.split(/(?<=\.)\s+/)[0];
    }
    return { ...sheet(id), title: notes[id].title, summary: summaries[id] };
  });
  overview.open(cards, direction);
}
$('#spread').onclick = () => showStack();
function render(moveFocus = true) {
  const id = route[route.length - 1],
    note = notes[id],
    home = id === 'index';
  stage.classList.toggle('note', !home);
  stage.dataset.study = art[id];
  plate?.setDeck(Array.from(deck, sheet));
  $('.deck').style.setProperty('--depth', String(Math.min(6, deck.size - 1)));
  $('#spread .count').textContent = pad(deck.size);
  $('#record').textContent = 'MX–' + pad(Object.keys(names).indexOf(id) + 1) + ' / ' + names[id];
  $('#location').textContent = home ? city : 'Memory ' + pad(deck.size);
  $('#content').innerHTML =
    '<h1 tabindex="-1"></h1>' +
    (home
      ? '<p class="role">' +
        job +
        '</p><div class="skills">' +
        profile.skills
          .map(
            (s, i) =>
              '<a href="' +
              s.href +
              '"><span class="meta">' +
              pad(i + 1) +
              '</span>' +
              s.text +
              arrow +
              '</a>',
          )
          .join('') +
        '</div>'
      : note.body);
  $('#content h1').textContent = note.title;
  for (const a of document.querySelectorAll<HTMLAnchorElement>('#content a[href$=".md"]')) {
    const href = a.getAttribute('href')!;
    if (isNote(href.slice(0, -3))) a.href = '#' + href.slice(0, -3);
  }
  $('#trail .count').textContent = pad(route.length);
  $('#trail .marks').innerHTML = '<i></i>'.repeat(Math.min(route.length, 5));
  $('#back').hidden = route.length === 1;
  $('#home').hidden = home;
  $('.stage .barcode').hidden = !home || route.length > 1;
  document.title = note.title + ' · Memex';
  if (moveFocus) {
    $('#content h1').focus({ preventScroll: true });
    if ($('.deck').getBoundingClientRect().top < 0) $('.deck').scrollIntoView({ block: 'start' });
  }
}
function visit(id: string) {
  if (overview.busy) overview.clear();
  if (!isNote(id) || id === route.at(-1)) return;
  visitMemory(route, deck, id, '#' + id);
  changeSheet(render, true);
}
document.addEventListener('click', (event) => {
  if (!(event.target instanceof Element)) return;
  const anchor = event.target.closest<HTMLAnchorElement>('a[href^="#"]');
  if (!anchor || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
  event.preventDefault();
  visit(anchor.hash.slice(1));
});
window.addEventListener('popstate', () => {
  modal.close();
  overview.clear();
  const previousLength = route.length;
  ({ route, deck } = restore());
  changeSheet(render, route.length > previousLength);
});
$('#back').onclick = () => history.back();
$('#home').onclick = () => (route[0] === 'index' ? history.go(1 - route.length) : visit('index'));
$('#trail').onclick = () => {
  $('ol').replaceChildren(
    ...route.map((id, i) => {
      const item = document.createElement('li');
      const btn = document.createElement('button');
      btn.innerHTML = '<span class="meta">' + pad(i + 1) + '</span>' + names[id];
      if (i === route.length - 1) btn.setAttribute('aria-current', 'step');
      btn.onclick = () => {
        modal.close();
        if (i < route.length - 1) history.go(i + 1 - route.length);
      };
      item.append(btn);
      return item;
    }),
  );
  modal.showModal();
  $('ol').scrollTop = $('ol').scrollHeight;
};
$('.dialog-bar button').onclick = () => modal.close();
modal.onclick = (e) => {
  if (e.target === modal) modal.close();
};
render(false);
const finishLoading = preload();
try {
  plate = mountPlate(stage);
} catch (e) {
  console.warn('Using the HTML surface', e);
}
plate?.setDeck(Array.from(deck, sheet));
function theme(value: string) {
  root.dataset.theme = value;
  $<HTMLInputElement>('.themes input[value="' + value + '"]').checked = true;
  plate?.setLight(value === 'dark');
  try {
    localStorage.setItem('memex-card-theme', value);
  } catch {}
}
$('.themes').onchange = (e) => {
  if (e.target instanceof HTMLInputElement) theme(e.target.value);
};
theme(root.dataset.theme ?? 'light');
finishLoading();

enableTilt(stage, overview, () => plate, showStack);
