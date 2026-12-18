import { $ } from '../dom.ts';
import type { GetPlate, Preview } from './types.ts';
import { reduce, ink } from './motion.ts';

const pad = (n: number) => String(n).padStart(2, '0');
const clamp = (t: number) => Math.max(0, Math.min(1, t));
const TURN_MS = 450;
const smooth = (t: number) => t * t * (3 - 2 * t);

export function createOverview(
  stage: HTMLElement,
  getPlate: GetPlate,
  promote: (id: string) => void,
) {
  const panel = $('#overview'),
    cancel = $('#close-stack'),
    spread = $('#spread'),
    fallback = $('#fallback');
  const article = $('article', stage);
  const [prev, choose, next] = panel.querySelectorAll('button');
  let cards: Preview[] = [],
    active = 0,
    sign = 1,
    progress = 0,
    pan = 0,
    raised: number[] = [];
  let state: 'reading' | 'opening' | 'open' | 'closing' = 'reading',
    frame = 0;
  let press: {
    id: number;
    x: number;
    y: number;
    start: number;
    index: number | undefined;
    dragging: boolean;
  } | null = null;
  // Finish an open list in HTML if the optional renderer arrives mid-selection.
  const plate = () => (fallback.hidden && stage.classList.contains('rendered') ? getPlate() : null);
  const ready = () => state === 'open';

  function pose(t: number, pull = 0, chosen = -1) {
    progress = t;
    plate()?.pose(t, sign, pan, raised, pull, chosen);
  }
  function animate(ms: number, step: (progress: number) => void, done = () => {}) {
    cancelAnimationFrame(frame);
    if (reduce.matches || !plate()) {
      step(1);
      done();
      return;
    }
    const start = performance.now();
    function tick(now: number) {
      const t = clamp((now - start) / ms);
      step(t);
      if (t < 1) frame = requestAnimationFrame(tick);
      else done();
    }
    frame = requestAnimationFrame(tick);
  }
  function describe(i: number) {
    active = i;
    const item = cards[i];
    $('.preview .meta').textContent =
      pad(i + 1) + ' / ' + pad(cards.length) + '   ·   ' + item.name;
    $('.preview h2').textContent = item.title;
    $('.preview p').textContent = item.summary;
    choose.textContent = i === cards.length - 1 ? 'Return to card' : 'Bring to front';
    prev.disabled = i === (sign === 1 ? 0 : cards.length - 1);
    next.disabled = i === (sign === 1 ? cards.length - 1 : 0);
    for (const button of fallback.children) button.removeAttribute('aria-current');
    fallback.children[i]?.setAttribute('aria-current', 'true');
  }
  function preview(i: number, immediate = false) {
    if (i < 0 || i >= cards.length) return;
    describe(i);
    const target = cards.map((_, n) => Number(n === i));
    if (immediate) {
      raised = target;
      pan = i;
      return;
    }
    const from = raised,
      start = pan;
    animate(230, (t) => {
      const u = 1 - (1 - t) ** 3;
      pan = start + (i - start) * u;
      raised = target.map((value, n) => from[n] + (value - from[n]) * u);
      pose(1);
    });
  }
  // Keep the pack in place while switching between the reading and spread layouts.
  function layout(mode: 'stack' | 'list' | 'closing') {
    const top = stage.getBoundingClientRect().top;
    document.documentElement.dataset.browse = mode;
    const shift = top - stage.getBoundingClientRect().top;
    if (shift && !reduce.matches) {
      stage.animate([{ translate: `0 ${shift}px` }, { translate: '0 0' }], {
        duration: TURN_MS,
        easing: 'ease-in-out',
      });
    }
  }
  function clear() {
    cancelAnimationFrame(frame);
    state = 'reading';
    press = null;
    panel.hidden = cancel.hidden = fallback.hidden = true;
    fallback.replaceChildren();
    delete document.documentElement.dataset.browse;
    article.inert = false;
    stage.classList.remove('pick', 'panning');
    spread.setAttribute('aria-expanded', 'false');
    progress = 0;
    getPlate()?.pose(0, 1, 0, []);
  }
  function close(i = cards.length - 1) {
    if (!ready() && state !== 'opening') return;
    state = 'closing';
    const changed = i !== cards.length - 1;
    const start = progress;
    panel.hidden = cancel.hidden = true;
    stage.classList.remove('pick', 'panning');
    if (plate()) layout('closing');
    let moved = false;
    animate(
      TURN_MS,
      (t) => {
        if (!changed) {
          pose(start * (1 - smooth(t)));
          return;
        }
        // Keep the chosen sheet clear until it reaches the outside slot.
        if (t < 0.66) {
          pose(1 - 0.52 * smooth(t / 0.66), t / 0.66, i);
        } else {
          if (!moved) {
            moved = true;
            promote(cards[i].id);
          }
          pose(0.48 * (1 - smooth((t - 0.66) / 0.34)));
        }
      },
      () => {
        clear();
        if (changed) ink();
        (changed ? $('h1') : spread).focus({ preventScroll: true });
      },
    );
  }
  function useFallback() {
    fallback.hidden = false;
    fallback.replaceChildren(
      ...cards.map((item, i) => {
        const button = document.createElement('button');
        button.className = 'action';
        button.textContent = pad(i + 1) + '  /  ' + item.name;
        button.onfocus = () => preview(i);
        button.onclick = () => close(i);
        return button;
      }),
    );
  }
  function open(items: Preview[], direction = 1) {
    if (state !== 'reading') return;
    cards = items;
    sign = plate() ? direction : 1;
    prev.setAttribute('aria-label', sign === 1 ? 'Previous card' : 'Next card');
    next.setAttribute('aria-label', sign === 1 ? 'Next card' : 'Previous card');
    state = 'opening';
    article.inert = true;
    layout(plate() ? 'stack' : 'list');
    spread.setAttribute('aria-expanded', 'true');
    if (!plate()) useFallback();
    preview(cards.length - 1, true);
    animate(
      TURN_MS,
      (t) => pose(t),
      () => {
        state = 'open';
        panel.hidden = cancel.hidden = false;
        choose.focus({ preventScroll: true });
      },
    );
  }
  function hit(e: PointerEvent) {
    return plate()?.pick(e.clientX, e.clientY);
  }
  function drag(e: PointerEvent) {
    if (!press || press.id !== e.pointerId) return;
    const dx = e.clientX - press.x;
    if (!press.dragging) {
      if (Math.abs(dx) < 8 || Math.abs(dx) < Math.abs(e.clientY - press.y)) return;
      cancelAnimationFrame(frame);
      press.dragging = true;
      stage.classList.add('panning');
    }
    const stride = plate()?.stride;
    if (!stride) return;
    const position = press.start - (dx * sign) / stride;
    pan = Math.max(0, Math.min(cards.length - 1, position));
    const nearest = Math.round(pan);
    if (nearest !== active) describe(nearest);
    raised = cards.map((_, i) => Math.max(0, 1 - Math.abs(i - pan)));
    pose(1);
  }
  function release() {
    const dragging = press?.dragging;
    press = null;
    stage.classList.remove('panning');
    if (dragging && ready()) preview(Math.round(pan));
  }
  stage.addEventListener('pointermove', (e) => {
    if (!ready()) return;
    if (press) {
      drag(e);
      return;
    }
    if (e.pointerType === 'touch' || innerWidth <= 760) return;
    const i = hit(e);
    stage.classList.toggle('pick', i !== undefined);
    if (i !== undefined && i !== active) preview(i);
  });
  stage.addEventListener('pointerdown', (e) => {
    if (!ready() || !e.isPrimary || e.button !== 0) return;
    stage.setPointerCapture(e.pointerId);
    press = {
      id: e.pointerId,
      x: e.clientX,
      y: e.clientY,
      start: pan,
      index: hit(e),
      dragging: false,
    };
  });
  stage.addEventListener('pointerup', (e) => {
    if (!ready() || press?.id !== e.pointerId) return;
    drag(e);
    const { index, dragging, x, y } = press;
    release();
    if (!dragging && index !== undefined && Math.hypot(e.clientX - x, e.clientY - y) < 12)
      close(index);
  });
  stage.addEventListener('lostpointercapture', release);
  $<HTMLCanvasElement>('canvas', stage).addEventListener('webglcontextlost', () => {
    if (state !== 'reading') clear();
  });
  prev.onclick = () => preview(active - sign);
  next.onclick = () => preview(active + sign);
  choose.onclick = () => close(active);
  cancel.onclick = () => close();
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      close();
      return;
    }
    if (!ready() || !(e.target instanceof Element) || e.target.closest('.themes')) return;
    const steps: Record<string, number> = {
      ArrowLeft: active - sign,
      ArrowRight: active + sign,
      Home: 0,
      End: cards.length - 1,
    };
    const step = steps[e.key];
    if (step !== undefined) {
      e.preventDefault();
      preview(step);
      choose.focus({ preventScroll: true });
    }
  });
  return {
    open,
    clear,
    get busy() {
      return state !== 'reading';
    },
  };
}
