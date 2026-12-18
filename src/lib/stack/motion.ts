import { $ } from '../dom.ts';
export const reduce = matchMedia('(prefers-reduced-motion: reduce)');
const stage = $('.stage');
const field = $<SVGSVGElement>('.field');
const ease = 'cubic-bezier(.18,.76,.24,1)';

// Thin contours follow two opposing curves, like the edge of a flexible sheet.
for (let i = 0; i < 35; i++) {
  const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
  const a = i * 6;
  path.setAttribute(
    'd',
    `M-90 ${176 + a * 2} C180 ${760 - a},310 ${780 + a},680 ${486 + a}
    S1230 ${-100 + a},1530 ${340 + a * 1.8}`,
  );
  field.append(path);
}
export function parallax(x: number, y: number) {
  field.style.transform = `translate3d(${-y * 70}px,${x * 48}px,0)`;
}

export function preload(renderer?: Promise<unknown>) {
  const loader = $('.loading');
  const image = new Image();
  const src = getComputedStyle(document.documentElement)
    .getPropertyValue(stage.dataset.study === 'head' ? '--portrait' : '--art')
    .trim();
  image.src = src.slice(4, -1).replace(/^["']|["']$/g, '');
  const assets: Array<Promise<unknown> | undefined> = [
    renderer,
    image.decode(),
    document.fonts.ready,
    ...Array.from(document.fonts, (f) => f.load()),
  ];
  return async function afterRender() {
    assets.push(
      new Promise<void>((done) => requestAnimationFrame(() => requestAnimationFrame(() => done()))),
    );
    // Never hide usable HTML indefinitely on a failed decode or graphics context.
    let timer: number | undefined;
    await Promise.race([
      Promise.allSettled(assets),
      new Promise<void>((done) => (timer = window.setTimeout(done, 3500))),
    ]);
    clearTimeout(timer);
    if (!reduce.matches && getComputedStyle(loader).visibility === 'visible') {
      await loader
        .animate([{ opacity: 1 }, { opacity: 0 }], { duration: 210 })
        .finished.catch(() => {});
    }
    loader.remove();
  };
}

// The outgoing print stays visible beneath the incoming electronic sheet.
export function changeSheet(update: () => void, forward: boolean) {
  stage.getAnimations().forEach((a) => a.cancel());
  document.querySelector('.echo')?.remove();
  const old = $('article', stage);
  if (reduce.matches) {
    update();
    return;
  }
  const echo = old.cloneNode(true) as HTMLElement;
  echo.inert = true;
  echo.setAttribute('aria-hidden', 'true');
  echo.classList.add('echo');
  echo.dataset.study = stage.dataset.study;
  if (stage.classList.contains('note')) echo.classList.add('note');
  echo.querySelectorAll('[id]').forEach((n) => n.removeAttribute('id'));
  echo.style.height = old.offsetHeight + 'px';
  // A cloned Astro island would hydrate a second copy of the trail controls.
  echo.querySelectorAll('astro-island').forEach((island) => island.remove());
  stage.before(echo);
  // cloneNode resets the scroll position of the outgoing profile.
  const rail = echo.querySelector('.skills');
  if (rail) rail.scrollLeft = $('.skills', old).scrollLeft;
  update();
  const shift = (stage.offsetHeight - echo.offsetHeight) / 2;
  const exit = echo.animate(
    [
      { transform: `translateY(${shift}px)`, opacity: 1 },
      {
        transform: forward
          ? 'translate(1.2%,3%) scale(.955) rotate(1deg)'
          : 'translate(-12%,7%) rotate(-5deg)',
        opacity: 0.7,
        offset: 0.68,
      },
      { transform: 'scale(.94)', opacity: 0 },
    ],
    { duration: 480, easing: ease },
  );
  exit.finished.then(
    () => echo.remove(),
    () => echo.remove(),
  );
  stage.animate(
    [
      {
        transform: `perspective(1450px) translate(${forward ? 16 : -7}%,${forward ? 10 : -4}%) rotateX(-14deg) rotateZ(${forward ? 5 : -3}deg) scale(.94)`,
        opacity: 0,
      },
      { opacity: 1, offset: 0.3 },
      {
        transform: 'perspective(1450px) translate(0,0) rotateX(0) rotateZ(0) scale(1)',
        opacity: 1,
      },
    ],
    { duration: 530, easing: ease },
  );
  ink();
}

export function ink() {
  if (reduce.matches) return;
  const graphic = $('.graphic', stage);
  graphic.querySelectorAll('.ink-line').forEach((el) => el.remove());
  // Print thin horizontal bands out of register, then settle them in sequence.
  for (let n = 0; n < 23; n++) {
    const band = document.createElement('span');
    band.className = 'ink-line';
    band.style.clipPath = `inset(${(n * 100) / 23}% 0 ${((22 - n) * 100) / 23}% 0)`;
    graphic.append(band);
    const drift = (n % 2 ? -1 : 1) * (8 + ((n * 17) % 38));
    const motion = band.animate(
      [
        { transform: `translateX(${drift}%)`, opacity: 1 },
        { transform: `translateX(${-drift * 0.25}%)`, opacity: 0.9 },
        { transform: 'translateX(0)', opacity: 0 },
      ],
      { delay: 50 + n * 9, duration: 260, fill: 'backwards', easing: 'steps(7,end)' },
    );
    motion.finished.then(() => band.remove());
  }
  const content = $('#content');
  content.getAnimations().forEach((a) => a.cancel());
  content.animate(
    [
      { opacity: 0.38, clipPath: 'inset(0 0 96% 0)' },
      { opacity: 1, clipPath: 'inset(0 0 0 0)' },
    ],
    { duration: 320, easing: 'steps(16,end)' },
  );
}
