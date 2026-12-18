// The index, card and Three.js print all use the same 600 × 260 drawing.
// Keep it self-contained so the browser can also decode it into a canvas texture.
function series(n: number, draw: (i: number) => string) {
  return Array.from({ length: n }, (_, i) => draw(i)).join('');
}

const drawings: Record<string, () => string> = {
  niv: () => `
    <defs>
      <g id="folio">
        <path fill="white" d="M-156 0 0-70 156 0 0 70Z"/>
        <path d="M-156 0v5L0 75l156-70V0M0 70v5"/>
      </g>
    </defs>
    <g transform="translate(300 128) scale(.86)">
      ${series(18, (i) => `<ellipse cy="51" rx="${176 + i * 14}" ry="${54 + i * 5}" opacity=".33" stroke-width=".85"/>`)}
      <path d="M-156 -51v106M156 -51v106" stroke-dasharray="3 4"/>
      ${series(4, (i) => `<use href="#folio" y="${51 - 34 * i}"/>`)}
      <g transform="matrix(1 .448 -1 .448 0 -102)" stroke-width="2">
        <path fill="currentColor" d="M0 0h70v12H0z"/>
        ${series(7, (i) => `<path d="M0 ${25 + i * 12}h${i % 3 === 2 ? 70 : 112}"/>`)}
      </g>
    </g>`,
  bundleiq: () => `
    <g transform="translate(300 139)">
      ${series(24, (i) => `<path d="M-105 96V-10a105 105 0 1 1 210 0v106Z" transform="scale(${0.28 * 1.126 ** i})" stroke-width="${i % 4 === 0 ? 2.5 : 1}" vector-effect="non-scaling-stroke"/>`)}
      ${series(29, (i) => `<path transform="rotate(${(i * 180) / 28})" d="M-31 0H-350" stroke-width=".65"/>`)}
      ${series(21, (i) => `<path d="M${(i - 10) * 2.9} 27l${(i - 10) * 13} 120" stroke-width=".85"/>`)}
      <circle r="12" fill="currentColor"/>
    </g>`,
  confi: () => `
    ${series(43, (i) => `<path d="M-10 ${125 + i * 3}C90 ${110 + i * 4} 90 ${12 + i * 5} 173 ${94 + i * 3}S300 ${181 - i * 2} 362 ${90 + i * 3}S480 ${-60 + i * 5} 612 ${85 + i * 2}" stroke-width="${i % 7 ? 1 : 2.2}"/>`)}
    <path d="M173 0v260M362 0v260" stroke-dasharray="3 5"/>
    <circle cx="173" cy="94" r="5" fill="currentColor"/><circle cx="362" cy="90" r="5" fill="currentColor"/>`,
  sekr: () => `
    <defs>
      <path id="contour" d="M-92 21C-122-9-46-60-8-45S27-4 54-2S104 12 87 41S25 22-9 26S-63 50-92 21Z"/>
    </defs>
    ${series(38, (i) => `<use href="#contour" transform="translate(${340 - i * 2} 133) rotate(${i * 1.55 - 34}) scale(${0.27 + i * 0.135})" stroke-width="${(i % 5 ? 0.9 : 1.8) / (0.27 + i * 0.135)}"/>`)}
    <path d="M78 207 203 154 278 166 364 88 477 63" stroke-width="3" stroke-dasharray="6 4"/>
    <circle cx="78" cy="207" r="6" fill="white"/><circle cx="477" cy="63" r="7" fill="currentColor"/>`,
  vectorvest: () => `
    ${series(22, (i) => `<path d="M-5 ${39 + i * 2.9}H133C246 ${39 + i * 2.9} 252 ${87 + i * 2} 366 ${87 + i * 2}H610M-5 ${221 - i * 2.9}H133C246 ${221 - i * 2.9} 252 ${173 - i * 2} 366 ${173 - i * 2}H610"/>`)}
    <circle cx="364" cy="130" r="71" fill="white"/>
    ${series(13, (i) => `<ellipse cx="364" cy="130" rx="${5 + i * 5}" ry="65" stroke-width="1"/>`)}`,
  'kenzie-academy-brasil': () => `
    <g transform="translate(300 233) scale(.92)">
      ${series(
        2,
        (side) => `<g transform="scale(${side ? 1 : -1} 1)">
        ${series(28, (i) => `<path d="M0 0Q${65 - i * 2} ${-56 - i * 4.1} ${224 - i * 4} ${-16 - i * 6}l50 -38Q${130 - i * 3} ${-95 - i * 4} 50 -38Z" stroke-width=".95"/>`)}
      </g>`,
      )}
    </g>`,
  unimble: () => `
    <g transform="translate(300 130)">
      ${series(
        2,
        (side) => `<g transform="scale(${side ? 1 : -1} 1)">
        ${series(14, (i) => `<path d="M${166 + i * 11} -61l-61 61 61 61" stroke-width=".95"/>`)}
      </g>`,
      )}
      ${series(
        3,
        (angle) => `<g transform="rotate(${angle * 60})">
        ${series(6, (i) => `<ellipse rx="${106 + i * 4}" ry="${35 + i * 2}" stroke-width="1"/>`)}
      </g>`,
      )}
      <circle r="18" fill="currentColor"/>
    </g>`,
};

export const companyIds = Object.keys(drawings);

export function companyDrawing(id: string) {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="520" viewBox="0 0 600 260" fill="none" color="#183de1" stroke="currentColor" stroke-width="1.4">
    <path d="M567 22h14m-7-7v14M19 236h14m-7-7v14"/>
    ${drawings[id]()}
  </svg>`;
}
