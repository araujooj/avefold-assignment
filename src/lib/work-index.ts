import { $ } from './dom.ts';
import { reduce } from './stack/motion.ts';

// The index tracks reading position only. Memory visits belong to the explorer.
export function mountWorkIndex() {
  const work = $('#work');
  const nav = $('nav', work);
  const entries = [...work.querySelectorAll<HTMLElement>('.work-entries section')];
  const links = [...nav.querySelectorAll('a')];
  let active = -1;

  function highlight() {
    if (!work.offsetHeight) return;
    const marker = Math.max(180, window.innerHeight * 0.42);
    let next = 0;
    for (let i = 1; i < entries.length; i++) {
      if (entries[i].getBoundingClientRect().top > marker) break;
      next = i;
    }
    if (active === next) return;
    links[active]?.removeAttribute('aria-current');
    active = next;
    const link = links[active];
    link.setAttribute('aria-current', 'location');
    if (nav.scrollWidth > nav.clientWidth) {
      const delta = link.getBoundingClientRect().left - nav.getBoundingClientRect().left;
      nav.scrollBy({
        left: delta + (link.offsetWidth - nav.clientWidth) / 2,
        behavior: reduce.matches ? 'instant' : 'smooth',
      });
    }
  }
  window.addEventListener('scroll', highlight, { passive: true });
  window.addEventListener('resize', highlight);
  highlight();
}
