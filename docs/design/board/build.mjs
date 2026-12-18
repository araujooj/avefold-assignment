// Bundle local fonts and reference art into the portable review file.
import {readFileSync,readdirSync,writeFileSync} from 'node:fs';
const path = file => new URL(file,import.meta.url);
const read = file => readFileSync(path(file),'utf8');
const css = ['system.css','board.css'].map(read).join('\n')
  .replace(/@import "([^"]+)";/g,(_,file)=>read(file))
  .replace(/url\((assets\/[^)]+)\)/g,(_,file)=>{
  const type = file.endsWith('.webp') ? 'image/webp' : 'font/woff2';
  return 'url(data:'+type+';base64,'+readFileSync(path(file)).toString('base64')+')';
});
const licenses = readdirSync(path('assets')).filter(file=>file.endsWith('.woff2')).sort()
  .map(file=>read('assets/'+file.replace('.woff2','.LICENSE'))).join('\n');
const html = read('template.html')
  .replace('<!-- styles -->',()=>'<style>'+css+'</style>')
  .replace('<!-- scripts -->',()=>'<script>'+read('board.js')+'</script>')
  .replace('<!-- licenses -->',()=>'<!--\n'+licenses+'\n-->');
writeFileSync(path('../../../reference-board.html'),html);
