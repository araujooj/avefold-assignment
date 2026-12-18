import type { Sheet } from './types.ts';
// Artwork for the reverse of each sheet. The reading face stays live HTML.
export function createPrints(refresh: () => void) {
  const root = getComputedStyle(document.documentElement);
  const images = new Map<string, HTMLImageElement>();
  function imageFor(src: string) {
    const existing = images.get(src);
    if (existing) return existing;
    const image = new Image();
    images.set(src, image);
    image.onload = refresh;
    image.src = src;
    return image;
  }
  function asset(name: string) {
    return imageFor(
      root
        .getPropertyValue(name)
        .trim()
        .slice(4, -1)
        .replace(/^["']|["']$/g, ''),
    );
  }
  const weave = asset('--weave'),
    head = asset('--portrait');
  document.fonts.ready.then(refresh);

  return function print(card: Sheet, dark: boolean, portrait: boolean) {
    const canvas = document.createElement('canvas');
    const w = (canvas.width = portrait ? 640 : 1080),
      h = (canvas.height = portrait ? 1000 : 680);
    const c = canvas.getContext('2d');
    if (!c) throw new Error('Could not create a card texture');
    const accent = dark ? '#9dc2ff' : '#183de1';
    const ink = dark ? '#f6faff' : '#161923';
    c.fillStyle = dark ? '#101f43' : '#faf8ef';
    c.fillRect(0, 0, w, h);
    const left = portrait ? 38 : 54;
    const side = portrait ? w - 2 * left : 458;
    const y = portrait ? 132 : 119;
    const x = portrait ? left : side + left + 46;
    const titleY = portrait ? 807 : 345;
    const line = (a: number, b: number, d: number, e: number) => {
      c.beginPath();
      c.moveTo(a, b);
      c.lineTo(d, e);
      c.stroke();
    };
    c.strokeStyle = dark ? '#516da2' : '#babfc4';
    c.lineWidth = 2;
    line(left, 90, w - left, 90);
    line(left, h - 75, w - left, h - 75);
    c.fillStyle = accent;
    for (let i = 0; i < 6; i++) {
      c.save();
      c.translate(left + 12 * i + 12, 38);
      c.transform(1, 0, -0.45, 1, 0, 0);
      c.fillRect(0, 0, 7, 26);
      c.restore();
    }
    c.font = '500 25px Plex';
    c.fillText('MEMEX   /   MX–' + card.code, left + 104, 59);
    for (let i = 0; i < 32; i++) c.fillRect(w - left - 148 + i * 4.6, 36, 1 + ((i * 13) % 5), 30);
    c.fillText('MEMORY INDEX', left, h - 30);
    c.textAlign = 'right';
    c.fillText(card.code + '  /  ' + card.art.toUpperCase(), w - left, h - 30);
    c.textAlign = 'left';
    if (card.company) {
      const drawing = imageFor(card.company.drawing);
      const logo = imageFor(card.company.logo);
      const stock = dark ? '#101936' : '#e9eaf0';
      c.save();
      c.fillStyle = stock;
      c.fillRect(left, y, side, side);
      if (drawing.naturalWidth) {
        const dim = drawing.naturalHeight;
        c.save();
        c.globalAlpha = 0.47;
        if (dark) c.filter = 'invert(1) hue-rotate(180deg)';
        c.drawImage(drawing, (drawing.naturalWidth - dim) / 2, 0, dim, dim, left, y, side, side);
        c.restore();
        const cx = left + side / 2,
          cy = y + side / 2;
        const fade = c.createRadialGradient(cx, cy, side * 0.145, cx, cy, side * 0.41);
        fade.addColorStop(0, stock);
        fade.addColorStop(1, stock + '00');
        c.fillStyle = fade;
        c.fillRect(left, y, side, side);
      }
      if (logo.naturalWidth) {
        const size = side * (card.id === 'niv' ? 0.39 : 0.3);
        const inset = (side - size) / 2;
        c.beginPath();
        c.roundRect(left + inset, y + inset, size, size, size * 0.2);
        c.clip();
        if (dark && card.id === 'niv') c.filter = 'invert(1)';
        c.drawImage(logo, left + inset, y + inset, size, size);
      }
      c.restore();
    } else {
      const image = card.art === 'head' ? head : weave;
      if (image.naturalWidth) {
        c.save();
        if (dark) c.filter = image === head ? 'url(#blueprint)' : 'brightness(2.7)';
        c.drawImage(image, left, y, side, side);
        c.restore();
      }
    }
    c.fillStyle = accent;
    c.font = '500 25px Plex';
    if (!portrait) c.fillText('MX–' + card.code, x, titleY - 90);
    c.fillStyle = ink;
    c.font = '600 80px "Chakra Petch"';
    const words =
      card.name === 'Kenzie Academy Brasil'
        ? ['Kenzie', 'Academy Brasil']
        : card.name === 'Connected writing'
          ? ['Connected', 'writing']
          : [card.name];
    words.forEach((line, i) => c.fillText(line, x, titleY + i * 76, w - left - x));
    return canvas;
  };
}
