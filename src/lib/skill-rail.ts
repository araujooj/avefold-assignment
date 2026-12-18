// Use native touch and trackpad scrolling. Only the original links are in the
// tab order and accessibility tree, even when a neighboring copy is on screen.
export function mountSkillRail() {
  const rail = document.querySelector<HTMLElement>('.stage .skills');
  if (!rail) return;
  const links = Array.from(rail.querySelectorAll('a'));
  const mobile = matchMedia('(max-width: 760px)');
  let timer: number | undefined;

  function copy() {
    return links.map((link) => {
      const clone = link.cloneNode(true) as HTMLAnchorElement;
      clone.tabIndex = -1;
      clone.setAttribute('aria-hidden', 'true');
      clone.onmousedown = (event) => event.preventDefault();
      return clone;
    });
  }

  const center = (link: HTMLElement, behavior: ScrollBehavior = 'instant') => {
    rail.scrollTo({ left: link.offsetLeft + (link.offsetWidth - rail.clientWidth) / 2, behavior });
  };

  const reset = () => {
    clearTimeout(timer);
    if (!mobile.matches) {
      if (rail.children.length !== links.length) rail.replaceChildren(...links);
      return;
    }
    // Leave room on both sides for momentum before returning to the middle cycle.
    rail.prepend(...copy(), ...copy());
    rail.append(...copy(), ...copy());
    center(links[1]);
  };

  const settle = () => {
    if (!mobile.matches || !rail.isConnected) return;
    const first = links[0];
    const next = rail.children[links.length * 3] as HTMLElement;
    const cycle = next.offsetLeft - first.offsetLeft;
    if (!cycle) return;
    const midpoint = rail.scrollLeft + rail.clientWidth / 2;
    const cycles = Math.floor((midpoint - first.offsetLeft) / cycle);
    if (cycles) rail.scrollLeft -= cycles * cycle;
  };

  // Native horizontal gestures already snap. Map a vertical wheel to the
  // neighboring pill, including the copies that bridge the ends of the row.
  let lastStep = -Infinity;
  const wheel = (event: WheelEvent) => {
    if (
      !mobile.matches ||
      event.ctrlKey ||
      event.metaKey ||
      event.shiftKey ||
      !event.cancelable ||
      Math.abs(event.deltaY) <= Math.abs(event.deltaX)
    )
      return;
    event.preventDefault();
    // Group the small, rapid events from a high-resolution wheel into steps.
    if (event.timeStamp - lastStep < 160) return;
    const midpoint = rail.scrollLeft + rail.clientWidth / 2;
    const pills = Array.from(rail.querySelectorAll('a'));
    const index = pills.findIndex((pill) => pill.offsetLeft + pill.offsetWidth > midpoint);
    const target = pills[index + Math.sign(event.deltaY)];
    if (!target) return;
    lastStep = event.timeStamp;
    center(target, matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth');
  };
  rail.addEventListener('wheel', wheel, { passive: false });

  if ('onscrollend' in window) rail.addEventListener('scrollend', settle);
  else
    rail.addEventListener('scroll', () => {
      clearTimeout(timer);
      timer = window.setTimeout(settle, 180);
    });
  rail.addEventListener('focusin', (event) => {
    if (
      mobile.matches &&
      event.target instanceof HTMLAnchorElement &&
      event.target.matches(':focus-visible')
    )
      center(event.target);
  });
  mobile.addEventListener('change', reset);
  reset();
  return () => {
    clearTimeout(timer);
    mobile.removeEventListener('change', reset);
    rail.removeEventListener('wheel', wheel);
  };
}
