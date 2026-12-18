import { $ } from '../dom.ts';
import type { GetPlate, Overview } from './types.ts';
import { reduce, parallax } from './motion.ts';

export function enableTilt(
  stage: HTMLElement,
  overview: Overview,
  getPlate: GetPlate,
  showStack: (direction: number) => void,
) {
  // A damped return keeps the pointer and the projected surface aligned.
  let x = 0,
    y = 0,
    tx = 0,
    ty = 0,
    vx = 0,
    vy = 0,
    loop = 0,
    last = 0;
  let drag: { id: number; x: number; y: number } | null = null;
  const limit = (t: number) => Math.min(0.26, Math.max(-0.26, t));
  function draw() {
    if (!getPlate())
      stage.style.setProperty(
        '--pose',
        'perspective(var(--perspective)) rotateX(' + x + 'rad) rotateY(' + y + 'rad)',
      );
    parallax(x, y);
    getPlate()?.rotate(x, y);
  }
  function update(time: number) {
    const dt = Math.min(1 / 30, (time - last) / 1000);
    last = time;
    vx = (vx + (tx - x) * 340 * dt) * Math.exp(-24 * dt);
    vy = (vy + (ty - y) * 340 * dt) * Math.exp(-24 * dt);
    x += vx * dt;
    y += vy * dt;
    if (Math.abs(tx - x) + Math.abs(ty - y) + Math.abs(vx) + Math.abs(vy) < 0.0005) {
      x = tx;
      y = ty;
      vx = vy = loop = 0;
    } else loop = requestAnimationFrame(update);
    draw();
  }
  function aim(a: number, b: number) {
    tx = limit(a);
    ty = limit(b);
    if (!loop) {
      last = performance.now();
      loop = requestAnimationFrame(update);
    }
  }
  stage.onpointerdown = (e) => {
    if (
      !(e.target instanceof Element) ||
      overview.busy ||
      reduce.matches ||
      !e.isPrimary ||
      e.button !== 0 ||
      e.target.closest('a,button,.skills') ||
      (e.pointerType === 'mouse' && e.target.closest('#content'))
    )
      return;
    stage.setPointerCapture(e.pointerId);
    drag = { id: e.pointerId, x: e.clientX, y: e.clientY };
    stage.classList.add('dragging');
  };
  stage.onpointermove = (e) => {
    if (drag?.id !== e.pointerId) return;
    const dx = e.clientX - drag.x;
    aim((drag.y - e.clientY) * 0.003, dx * 0.003);
    const ready = Math.abs(dx) > 100;
    if (ready !== stage.classList.contains('ready')) {
      stage.classList.toggle('ready', ready);
      $('.hint span').textContent = ready ? 'Release to view' : 'Drag to tilt';
    }
  };
  stage.onpointerup = (e) => {
    if (drag?.id === e.pointerId && Math.abs(e.clientX - drag.x) > 100)
      showStack(Math.sign(e.clientX - drag.x));
  };
  stage.onlostpointercapture = () => {
    if (!drag) return;
    drag = null;
    stage.classList.remove('dragging', 'ready');
    aim(0, 0);
    $('.hint span').textContent = 'Drag to tilt';
  };
  reduce.onchange = () => {
    if (drag) stage.releasePointerCapture(drag.id);
    cancelAnimationFrame(loop);
    x = y = tx = ty = vx = vy = loop = 0;
    draw();
  };
}
