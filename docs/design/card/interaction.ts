import { mountGradientASCII } from '../../../src/lib/gradient-ascii.ts';
import { mountSkillRail } from '../../../src/lib/skill-rail.ts';
import { $ } from '../../../src/lib/dom.ts';
import type { Plate } from '../../../src/lib/stack/types.ts';
declare const NOTES: Record<string, { title: string; body: string }>;
import type { readProfile } from '../../../src/lib/profile.ts';
declare const PROFILE: ReturnType<typeof readProfile>;
import {
  getMemories,
  restoreMemories,
  retrace,
  returnToStart,
  visitMemory,
} from '../../../src/lib/stack/memories.ts';
import { enableTilt } from '../../../src/lib/stack/tilt.ts';
import { mountPlate } from '../../../src/lib/stack/renderer.ts';
import { changeSheet, preload } from '../../../src/lib/stack/motion.ts';
import { createOverview } from '../../../src/lib/stack/overview.ts';
const notes = NOTES,
  profile = PROFILE;
const root = document.documentElement;
const stage = $('.stage');
const modal = $<HTMLDialogElement>('dialog');
const { role, city } = profile;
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
const icon = (href: string) => `<svg class="icon" aria-hidden="true"><use href="${href}"/></svg>`;
function restore() {
  const id = location.hash.slice(1);
  return restoreMemories(isNote(id) ? id : 'index', isNote);
}
restore();
let unmountRail: ReturnType<typeof mountSkillRail>;
let plate: Plate = null;
const overview = createOverview(
  stage,
  () => plate,
  (id) => {
    if (visitMemory(id, '#' + id)) render(false);
  },
);
const summaries: Record<string, string> = {};
function sheet(id: string) {
  return { id, name: names[id], art: art[id], code: pad(Object.keys(names).indexOf(id) + 1) };
}
function showStack(direction = 1) {
  const cards = getMemories().ids.map((id) => {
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
  const { current: id, ids, count, depth, marks, canGoBack } = getMemories();
  const note = notes[id],
    home = id === 'index';
  stage.classList.toggle('note', !home);
  stage.dataset.study = art[id];
  plate?.setDeck(ids.map(sheet));
  $('.deck').style.setProperty('--depth', String(depth));
  $('#spread .count').textContent = count;
  $('#record').textContent = 'MX–' + pad(Object.keys(names).indexOf(id) + 1) + ' / ' + names[id];
  $('#location').textContent = home ? city : 'Memory ' + count;
  const body = home
    ? `<p class="role">${role}</p><p class="bio">${profile.bio}</p>
       <nav class="skills" aria-label="Technical skills">${profile.skills
         .map(
           (skill) =>
             `<a href="${skill.href}" aria-label="${skill.name}" title="${skill.title}">${icon(skill.icon)}${skill.label}${icon('#arrow')}</a>`,
         )
         .join('')}</nav>`
    : note.body;
  $('#content').innerHTML = '<h1 tabindex="-1"></h1>' + body;
  $('#content h1').textContent = note.title;
  for (const a of document.querySelectorAll<HTMLAnchorElement>('#content a[href$=".md"]')) {
    const href = a.getAttribute('href')!;
    if (isNote(href.slice(0, -3))) a.href = '#' + href.slice(0, -3);
  }
  $('#trail .count').textContent = count;
  $('#trail .marks').innerHTML = '<i></i>'.repeat(marks.length);
  unmountRail?.();
  unmountRail = home ? mountSkillRail() : undefined;
  $('#back').hidden = !canGoBack;
  $('#home').hidden = home;
  $('.stage .barcode').hidden = !home || canGoBack;
  document.title = note.title + ' · Memex';
  if (moveFocus) {
    $('#content h1').focus({ preventScroll: true });
    if ($('.deck').getBoundingClientRect().top < 0) $('.deck').scrollIntoView({ block: 'start' });
  }
}
function visit(id: string) {
  if (overview.busy) overview.clear();
  if (isNote(id) && visitMemory(id, '#' + id)) changeSheet(render, true);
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
  changeSheet(render, restore());
});
$('#back').onclick = () => history.back();
$('#home').onclick = () => {
  if (!returnToStart()) visit('index');
};
$('#trail').onclick = () => {
  const { ids, current } = getMemories();
  $('ol').replaceChildren(
    ...ids.map((id, i) => {
      const item = document.createElement('li');
      const btn = document.createElement('button');
      btn.innerHTML = '<span class="meta">' + pad(i + 1) + '</span>' + names[id];
      if (id === current) {
        btn.setAttribute('aria-current', 'step');
        const label = document.createElement('span');
        label.className = 'meta';
        label.style.marginLeft = 'auto';
        label.textContent = 'Current';
        btn.append(label);
      }
      btn.onclick = () => {
        modal.close();
        retrace(id);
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
plate?.setDeck(getMemories().ids.map(sheet));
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
finishLoading().then(() => mountGradientASCII($<HTMLCanvasElement>('.gradient-ascii-canvas')));

enableTilt(stage, overview, () => plate, showStack);
