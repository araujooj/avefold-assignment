import { build } from 'esbuild';
// Bundle local fonts and reference art into the portable review file.
import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
const path = (file: string) => new URL(file, import.meta.url);
const read = (file: string) => readFileSync(path(file), 'utf8');
const css = ['system.css', 'board.css']
  .map(read)
  .join('\n')
  .replace(/@import "([^"]+)";/g, (_, file) => read(file))
  .replace(/url\((assets\/[^)]+)\)/g, (_, file) => {
    const type = file.endsWith('.webp') ? 'image/webp' : 'font/woff2';
    return 'url(data:' + type + ';base64,' + readFileSync(path(file)).toString('base64') + ')';
  });
const licenses = readdirSync(path('assets'))
  .filter((file) => file.endsWith('.woff2'))
  .sort()
  .map((file) => read('assets/' + file.replace('.woff2', '.LICENSE')))
  .join('\n');
const bundled = await build({
  entryPoints: [path('board.ts').pathname],
  bundle: true,
  write: false,
  target: 'es2022',
});
const html = read('template.html')
  .replace('<!-- styles -->', () => '<style>' + css + '</style>')
  .replace('<!-- scripts -->', () => '<script>' + bundled.outputFiles[0].text + '</script>')
  .replace('<!-- licenses -->', () => '<!--\n' + licenses + '\n-->');
writeFileSync(path('../../../reference-board.html'), html);
