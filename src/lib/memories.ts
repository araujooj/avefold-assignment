import { marked, type Tokens } from 'marked';
import { readProfile } from './profile.ts';

import { catalog } from './catalog.ts';
import { companyIds } from './figures.ts';

const assets = import.meta.glob<string>('../assets/companies/*', {
  eager: true,
  query: '?url',
  import: 'default',
});
const companies = new Map(
  companyIds.map((id) => {
    const logo = Object.entries(assets).find(([path]) => path.includes('/' + id + '.'))?.[1];
    if (!logo) throw new Error('Missing company logo for ' + id);
    return [id, { logo, drawing: '/figures/' + id + '.svg' }];
  }),
);

const sources = import.meta.glob<string>('../../content/*.md', {
  eager: true,
  query: '?raw',
  import: 'default',
});

function resolveLink(href: string) {
  if (/^(?:[a-z]+:|\/\/)/i.test(href) || !href.endsWith('.md')) return href;
  const file = href.replace(/^\.\//, '');
  if (!Object.hasOwn(sources, '../../content/' + file)) {
    throw new Error('Missing linked memory: ' + href);
  }
  return file === 'index.md' ? '/' : '/' + file.slice(0, -3) + '/';
}

function readExperience(tokens: ReturnType<typeof marked.lexer>) {
  const table = tokens.find((token): token is Tokens.Table => token.type === 'table');
  if (!table || table.header.length !== 5) {
    throw new Error('Expected a five-column work index in content/index.md');
  }
  return table.rows.map(([company, period, role, outcome, story]) => {
    const link = story?.tokens.find((t): t is Tokens.Link => t.type === 'link');
    if (!link) throw new Error('Missing memory link for ' + company.text);
    const id = link.href.split('/')[1];
    const artwork = companies.get(id);
    if (!artwork) throw new Error('Missing company drawing for ' + company.text);
    return {
      id,
      artwork,
      company: company.text,
      period: period.text,
      role: role.text,
      outcome: outcome.text,
      story: { href: link.href, title: link.text },
    };
  });
}

export const memories = Object.entries(sources).map(([path, source]) => {
  const id = path.split('/').pop()!.slice(0, -3);
  if (!Object.hasOwn(catalog, id)) throw new Error('Add a label and artwork for ' + id);
  const { code, name, art } = catalog[id];
  const tokens = marked.lexer(source);
  const heading = tokens.shift();
  const intro = tokens.find((t): t is Tokens.Paragraph => t.type === 'paragraph');
  if (heading?.type !== 'heading' || heading.depth !== 1 || !intro) {
    throw new Error('Expected a title and introduction in ' + path);
  }
  marked.walkTokens(tokens, (token) => {
    if (token.type === 'link') token.href = resolveLink(token.href);
  });
  return {
    id,
    name,
    code,
    art,
    company: companies.get(id),
    url: resolveLink(id + '.md'),
    title: heading.text,
    body: marked.parser(tokens),
    intro: intro.text,
    details:
      id === 'index' ? { ...readProfile(tokens), experience: readExperience(tokens) } : undefined,
  };
});
export type Memory = (typeof memories)[number];
export const profile = memories.find((m) => m.id === 'index')!;
if (!profile?.details) throw new Error('Missing profile');
export const { role, city } = profile.details;
