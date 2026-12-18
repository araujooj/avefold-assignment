import { marked, type Tokens } from 'marked';

// Keep presentation out of the Markdown. Codes are stable across file renames.
const labels: Record<string, [string, string, string]> = {
  index: ['01', 'Profile', 'head'],
  niv: ['02', 'Niv', 'film'],
  vectorvest: ['03', 'VectorVest', 'paper'],
  bundleiq: ['04', 'bundleIQ', 'sky'],
  'connected-writing': ['05', 'Connected writing', 'weave'],
};

const sources = import.meta.glob<string>('../../content/*.md', {
  eager: true, query: '?raw', import: 'default',
});

function resolveLink(href: string) {
  if (/^(?:[a-z]+:|\/\/)/i.test(href) || !href.endsWith('.md')) return href;
  const file = href.replace(/^\.\//, '');
  if (!Object.hasOwn(sources, '../../content/' + file)) {
    throw new Error('Missing linked memory: ' + href);
  }
  return file === 'index.md' ? '/' : '/' + file.slice(0, -3) + '/';
}

export const memories = Object.entries(sources).map(([path, source]) => {
  const id = path.split('/').pop()!.slice(0, -3);
  const [code, name, art] = labels[id] ?? [];
  if (!code) throw new Error('Add a label and artwork for ' + id);
  const tokens = marked.lexer(source);
  const heading = tokens.shift();
  const intro = tokens.find((t): t is Tokens.Paragraph => t.type === 'paragraph');
  if (heading?.type !== 'heading' || heading.depth !== 1 || !intro) {
    throw new Error('Expected a title and introduction in ' + path);
  }
  marked.walkTokens(tokens, token => {
    if (token.type === 'link') token.href = resolveLink(token.href);
  });
  const list = tokens.find((t): t is Tokens.List => t.type === 'list');
  const skills = list?.items.map(item => {
    const text = item.tokens.find((t): t is Tokens.Text => t.type === 'text');
    const link = text?.tokens?.find((t): t is Tokens.Link => t.type === 'link');
    if (link?.type !== 'link') throw new Error('Each skill needs a linked memory');
    return { text: link.text, href: link.href };
  }) ?? [];
  return {
    id, name, code, art, url: resolveLink(id + '.md'), title: heading.text,
    body: marked.parser(tokens), skills, intro: intro.text,
  };
});
export type Memory = (typeof memories)[number];
export const profile = memories.find(m => m.id === 'index')!;
if (profile?.skills.length !== 3) throw new Error('The profile needs three linked skills');
export const [role, city] = profile.intro.split(' · ');
