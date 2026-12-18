import { marked, type Token, type Tokens } from 'marked';

// The site and the standalone card study both read the curated profile at build time.
export function readProfile(tokens: Token[]) {
  const [role, bio] = tokens.filter((t): t is Tokens.Paragraph => t.type === 'paragraph');
  const list = tokens.find((t): t is Tokens.List => t.type === 'list');
  if (!role || !bio || !list || list.items.length < 3) {
    throw new Error('Expected a profile role, bio and at least three linked skills');
  }

  const skills = list.items.map((item) => {
    const text = item.tokens.find((t): t is Tokens.Text => t.type === 'text');
    const link = text?.tokens?.find((t): t is Tokens.Link => t.type === 'link');
    if (!link) throw new Error('Each skill needs a linked memory');
    const { href, text: label, title } = link;
    const target = href.replace(/^\.?\//, '').replace(/\.md$|\/$/, '');
    return {
      href,
      label,
      title: title || label,
      name: title && !title.startsWith(label) ? label + ' · ' + title : title || label,
      icon: ['vectorvest', 'niv', 'bundleiq'].includes(target) ? '#skill-' + target : '#skill-code',
    };
  });
  const [job, city] = role.text.split(' · ');
  return { role: job, city, bio: marked.Parser.parseInline(bio.tokens), skills };
}
