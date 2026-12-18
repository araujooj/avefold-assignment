import { $ } from '../../../src/lib/dom.ts';
const icon = (name: string) =>
  '<svg class="icon" aria-hidden="true"><use href="#' + name + '"/></svg>';
const number = (i: number) => String(i + 1).padStart(2, '0');
const studies = [
  [
    'head',
    'Human imprint',
    'A sculpted head in cobalt halftone on paper',
    'From a distance the face reads as a solid form. Up close it breaks into dots, like the digital portrait in the 2000s montage.',
    'Use this treatment for a portrait or a project illustration. Keep the person’s name and role in live type.',
  ],
  [
    'paper',
    'Archival paper',
    'Layered paper tabs with registration marks and punched holes',
    'The cut edges and punched holes give the layers a physical scale. A low light catches the fibers and the edge of each tab.',
    'Use one printed registration mark to align the reading surface with the circuit layer beneath it.',
  ],
  [
    'film',
    'Circuit film',
    'Overlapping flexible blue films with fine circuit traces',
    'A curved sheet carries parallel paths. The traces follow each bend, so the surface still feels flexible when illuminated.',
    'In dark mode a selected skill lights a path to the newest trail dot. The words stay still.',
  ],
  [
    'sky',
    'Synthetic skies',
    'A wireframe globe above a reflective blue horizon',
    'A precise wireframe hangs above clouds and a mirrored horizon. The image borrows the optimism of early digital landscapes.',
    'Keep the cobalt reflection at the edge of the instrument. Leave the area behind the writing quiet.',
  ],
];
const art = ([key, , alt]: string[]) =>
  '<span role="img" aria-label="' +
  alt +
  '" class="art ' +
  key +
  '">' +
  (['head', 'paper'].includes(key)
    ? '<svg class="trace" viewBox="0 0 400 400" aria-hidden="true"><use href="#circuit"/></svg>'
    : '') +
  '</span>';
const dialog = $<HTMLDialogElement>('dialog');
let current = 0;
function inspect(i: number) {
  current = (i + studies.length) % studies.length;
  const study = studies[current];
  $('.full-art').innerHTML = art(study);
  $('#study-id').textContent = 'Study ' + number(current) + ' / 04';
  $('#study-title').textContent = study[1];
  $('#study-description').textContent = study[3];
  $('#study-usage').textContent = study[4];
  if (!dialog.open) dialog.showModal();
  dialog.scrollTop = 0;
}
studies.forEach((study, i) => {
  const button = document.createElement('button');
  button.className = 'study';
  button.setAttribute('aria-label', 'Inspect ' + study[1]);
  button.setAttribute('aria-haspopup', 'dialog');
  button.innerHTML =
    art(study) +
    '<span class="tag meta"><b>' +
    number(i) +
    '</b>' +
    study[1] +
    '</span><span class="expand">' +
    icon('expand') +
    '</span>';
  button.onclick = () => inspect(i);
  $('.gallery').append(button);
});
$('#close').onclick = () => dialog.close();
dialog.onclick = (e) => {
  if (e.target === dialog) dialog.close();
};
$('#next').onclick = () => inspect(current + 1);
$('#prev').onclick = () => inspect(current - 1);
dialog.onkeydown = (e) => {
  if (e.key === 'ArrowLeft') inspect(current - 1);
  if (e.key === 'ArrowRight') inspect(current + 1);
};
$('#open-study').onclick = () => inspect(current);

const swatches = [
  ['paper', 'Ivory', 'Midnight'],
  ['ink', 'Carbon', 'Frost'],
  ['accent', 'Cobalt', 'Ice blue'],
  ['trace', 'Optical blue', 'Arc blue'],
  ['rule', 'Ash', 'Slate'],
  ['signal', 'Signal lime', 'Signal lime'],
];
let noticeTimer: number;
async function copyColor(value: string, element: HTMLButtonElement) {
  let success = false;
  try {
    await navigator.clipboard.writeText(value);
    success = true;
  } catch {
    const input = document.createElement('textarea');
    input.value = value;
    input.style.cssText = 'position:fixed;top:0;opacity:0';
    document.body.append(input);
    input.select();
    try {
      success = document.execCommand('copy');
    } catch {}
    input.remove();
    element.focus({ preventScroll: true });
  }
  $('#notice').textContent = success ? 'Copied ' + value : 'Copy unavailable · ' + value;
  clearTimeout(noticeTimer);
  noticeTimer = window.setTimeout(() => {
    $('#notice').textContent = '';
  }, 2100);
}
const root = document.documentElement;
const typePicker = $<HTMLSelectElement>('#type');
const typeStorage = 'memex-board-preview-type';
const typeSamples = Array.from(typePicker.options, (option) => {
  const button = document.createElement('button');
  button.dataset.type = option.value;
  button.innerHTML =
    '<span class="row">' + option.text + '</span><strong aria-hidden="true">Memex</strong>';
  button.onclick = () => setType(option.value);
  $('.type-studies').append(button);
  return button;
});
function setType(value: string) {
  const index = typeSamples.findIndex((button) => button.dataset.type === value);
  typePicker.selectedIndex = Math.max(index, 0);
  root.dataset.type = typePicker.value;
  typeSamples.forEach((button) =>
    button.setAttribute('aria-pressed', String(button.dataset.type === typePicker.value)),
  );
  $('#family').textContent =
    typePicker.selectedOptions[0].text + (typePicker.value === 'chakra' ? ' / Geist' : '');
  try {
    localStorage.setItem(typeStorage, typePicker.value);
  } catch {}
}
typePicker.onchange = () => setType(typePicker.value);
let initialType = 'chakra';
try {
  initialType = localStorage.getItem(typeStorage) || initialType;
} catch {}
setType(initialType);

function setTheme(theme: string) {
  root.dataset.theme = theme;
  const dark = theme === 'dark';
  $<HTMLInputElement>('.themes input[value="' + theme + '"]').checked = true;
  $('#mode').textContent = dark ? 'Dark / Circuit film' : 'Light / Paper';
  $('#toggle').innerHTML = icon(dark ? 'sun' : 'moon') + (dark ? 'Light mode' : 'Dark mode');
  const css = getComputedStyle(root);
  $('.swatches').replaceChildren(
    ...swatches.map(([token, day, night]) => {
      const value = css.getPropertyValue('--' + token).trim();
      const button = document.createElement('button');
      const name = dark ? night : day;
      button.className = 'swatch';
      button.setAttribute('aria-label', 'Copy ' + name + ' ' + value);
      button.innerHTML =
        '<span class="color" style="background:var(--' +
        token +
        ')"><span>' +
        icon('copy') +
        '</span></span><strong>' +
        name +
        '</strong><span class="meta">' +
        value +
        '</span>';
      button.onclick = () => copyColor(value, button);
      return button;
    }),
  );
  try {
    localStorage.setItem('memex-board-theme', theme);
  } catch {}
}
$('.themes').onchange = (event) => {
  if (event.target instanceof HTMLInputElement) setTheme(event.target.value);
};
$('#toggle').onclick = () => setTheme(root.dataset.theme === 'dark' ? 'light' : 'dark');
setTheme(root.dataset.theme ?? 'light');

// Independent specimens. No portfolio navigation state is stored here.
function options(
  container: HTMLElement,
  items: [string, string][],
  summary: HTMLElement,
  trail = false,
) {
  const buttons = items.map(([name], i) => {
    const button = document.createElement('button');
    if (!trail) button.className = 'choice';
    if (i && trail) container.insertAdjacentHTML('beforeend', '<i aria-hidden="true"></i>');
    button.textContent = name;
    button.onclick = () => select(i);
    container.append(button);
    return button;
  });
  function select(index: number) {
    buttons.forEach((b, i) => {
      if (!trail) b.setAttribute('aria-pressed', String(i === index));
      else if (i === index) b.setAttribute('aria-current', 'step');
      else b.removeAttribute('aria-current');
    });
    summary.textContent = items[index][1];
  }
  select(trail ? items.length - 1 : 0);
}
options(
  $('#skills'),
  [
    ['Domain-driven design', 'VectorVest · Connecting domain concepts to architecture decisions.'],
    ['Local-first', 'Niv · Keeping Markdown files in the folder you already use.'],
    ['3D web', 'bundleIQ · A 3D welcome hallway for conference attendees.'],
  ],
  $('#skill-summary'),
);
options(
  $('.trail'),
  [
    ['Profile', '01 / 03   Gabriel Araujo Rudy'],
    ['VectorVest', '02 / 03   Keeping the reasoning behind a decision'],
    ['Niv', '03 / 03   Why I rebuilt Niv around a folder'],
  ],
  $('#trail-summary'),
  true,
);

const links = [...document.querySelectorAll<HTMLAnchorElement>('nav a')];
function syncNav() {
  const atEnd = scrollY + innerHeight >= document.documentElement.scrollHeight - 3;
  const active = atEnd
    ? links.at(-1)
    : links.findLast(
        (a) => $(a.hash).getBoundingClientRect().top <= $('header').offsetHeight + 46,
      ) || links[0];
  for (const a of links) {
    if (a === active) a.setAttribute('aria-current', 'location');
    else a.removeAttribute('aria-current');
  }
}
addEventListener('scroll', syncNav, { passive: true });
addEventListener('resize', syncNav);
syncNav();
