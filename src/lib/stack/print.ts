import { $ } from '../dom.ts';
import type { Sheet } from './types.ts';
// Artwork for the reverse of each sheet. The reading face stays live HTML.
export function createPrints(refresh: () => void) {
  const root = getComputedStyle(document.documentElement);
  function asset(name: string) {
    const img = new Image();
    img.onload = refresh;
    img.src = root
      .getPropertyValue(name)
      .trim()
      .slice(4, -1)
      .replace(/^["']|["']$/g, '');
    return img;
  }
  const art = asset('--art'),
    weave = asset('--weave'),
    head = asset('--portrait');
  document.fonts.ready.then(refresh);
  const circuit = $<SVGPathElement>('#circuit path').getAttribute('d') ?? '';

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
    const image = card.art === 'head' ? head : card.art === 'weave' ? weave : art;
    if (image.naturalWidth) {
      c.save();
      if (image !== art) {
        if (dark) c.filter = image === head ? 'url(#blueprint)' : 'brightness(2.7)';
        c.drawImage(image, left, y, side, side);
      } else {
        const size = image.naturalWidth / 2;
        const sx = ['paper', 'sky'].includes(card.art) ? size : 0;
        const sy = ['film', 'sky'].includes(card.art) ? size : 0;
        if (dark && !sy) c.filter = 'url(#paper-scan)';
        c.drawImage(image, sx + 2, sy + 2, size - 4, size - 4, left, y, side, side);
      }
      c.restore();
    }
    c.fillStyle = accent;
    c.font = '500 25px Plex';
    if (!portrait) c.fillText('MX–' + card.code, x, titleY - 90);
    c.fillStyle = ink;
    c.font = '600 80px "Chakra Petch"';
    const words = card.name === 'Connected writing' ? ['Connected', 'writing'] : [card.name];
    words.forEach((line, i) => c.fillText(line, x, titleY + i * 76, w - left - x));
    c.save();
    c.translate(portrait ? 0 : x, portrait ? 141 : 107);
    c.scale((portrait ? w : w - x) / 400, 1.2);
    c.strokeStyle = dark ? '#9feaff' : '#183de1';
    c.lineWidth = 2;
    c.globalAlpha = dark ? 0.94 : 0.35;
    c.stroke(new Path2D(circuit));
    c.restore();
    return canvas;
  };
}
