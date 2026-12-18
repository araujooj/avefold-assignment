import { companyDrawing, companyIds } from '../../../src/lib/figures.ts';
import { readFileSync, writeFileSync, readdirSync } from 'node:fs';
import { build } from 'esbuild';
import { marked } from 'marked';
import { readProfile } from '../../../src/lib/profile.ts';

const file = (name: string) => new URL(name, import.meta.url);
const read = (name: string) => readFileSync(file(name), 'utf8');
const board = '../board/';
const source = read(board + 'template.html');
const symbols = read('../../../src/components/Symbols.astro');
const theme = source.match(/<div class="themes"[\s\S]*?<\/div>/)![0];
const fonts = ['chakra-petch', 'geist', 'plex'];
// A common centre connects differently oriented orbits on the writing card.
const orbits = Array.from(
  { length: 36 },
  (_, i) => `<ellipse rx="166" ry="63" transform="rotate(${i * 5}) translate(12 0)"/>`,
).join('');
const weave = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-200 -200 400 400"><g stroke="#183de1" stroke-width="1.2" fill="none">${orbits}</g><circle r="17" fill="#183de1"/></svg>`;
const css =
  ':root{--weave:url("data:image/svg+xml,' +
  encodeURIComponent(weave) +
  '")}' +
  (
    read(board + 'system.css')
      .replace(/@import "([^"]+)";/g, (_, file) => read(board + file))
      .replace(/^@font-face.*(?:space-grotesk|source-serif-4).*$/gm, '') +
    read('../../../src/styles/card.css') +
    read('../../../src/components/GradientASCII.css')
  ).replace(/url\(([^)]+\.(?:woff2|webp))\)/g, (_, name) => {
    const mime = name.endsWith('webp') ? 'image/webp' : 'font/woff2';
    const base = name.startsWith('assets/') ? board : '../../../src/styles/';
    return (
      'url(data:' + mime + ';base64,' + readFileSync(file(base + name)).toString('base64') + ')'
    );
  });
const companyFolder = '../../../src/assets/companies/';
const assets = readdirSync(file(companyFolder));
const companies = Object.fromEntries(
  companyIds.map((id) => {
    const asset = assets.find((name) => name.startsWith(id + '.'));
    if (!asset) throw new Error('Missing logo for ' + id);
    const mime = asset.endsWith('.svg')
      ? 'svg+xml'
      : asset.endsWith('.jpg')
        ? 'jpeg'
        : asset.endsWith('.ico')
          ? 'x-icon'
          : 'png';
    return [
      id,
      {
        logo:
          'data:image/' +
          mime +
          ';base64,' +
          readFileSync(file(companyFolder + asset)).toString('base64'),
        drawing: 'data:image/svg+xml,' + encodeURIComponent(companyDrawing(id)),
      },
    ];
  }),
);
const content = '../../../content/';
const notes: Record<string, { title: string; body: string }> = {};
for (const name of readdirSync(file(content)).filter((n) => n.endsWith('.md'))) {
  const md = read(content + name);
  const id = name.slice(0, -3);
  const [title, ...lines] = md.trim().split('\n');
  notes[id] = { title: title.slice(2), body: marked.parse(lines.join('\n'), { async: false }) };
}
const profile = readProfile(marked.lexer(read(content + 'index.md')));
const compiled = await build({
  absWorkingDir: file('.').pathname,
  nodePaths: [file('node_modules').pathname],
  entryPoints: ['interaction.ts'],
  bundle: true,
  write: false,
  minify: true,
  target: 'es2022',
  define: {
    COMPANIES: JSON.stringify(companies),
    NOTES: JSON.stringify(notes),
    PROFILE: JSON.stringify(profile),
  },
});
const licenses = fonts
  .map((f) => read(board + 'assets/' + f + '.LICENSE'))
  .concat(readFileSync(new URL('../LICENSE', import.meta.resolve('three')), 'utf8'))
  .concat(read('../../../public/react-bits-license.txt'));
const pieces: Record<string, string> = {
  symbols,
  projectLinks: read('../../../src/components/ProjectLinks.astro'),
  draftGrid: read('../../../src/components/DraftGrid.astro'),
  theme,
  css,
  script: compiled.outputFiles[0].text.replaceAll('</script', '<\\/script'),
  licenses: licenses.join('\n'),
};
writeFileSync(
  file('../../../card-study.html'),
  read('template.html').replace(/{{(\w+)}}/g, (_, name) => pieces[name]),
);
