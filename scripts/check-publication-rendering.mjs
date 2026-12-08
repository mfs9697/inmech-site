// Validate built lists against the same locked YAML parser used by Astro.
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { parse } from 'yaml';
import { splitPublicationDoiLinks } from '../src/utils/publication-doi.mjs';

const dist = process.argv[2] ?? 'dist';
const enabled = process.env.PUBLICATION_DOI_LINKS === '1';
const source = 'src/content/people';

function decode(text) {
  const named = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'" };
  return text.replace(/&(#(?:x[0-9a-f]+|\d+)|amp|lt|gt|quot|apos);/gi, (_, entity) => {
    if (!entity.startsWith('#')) return named[entity];
    return entity[1].toLowerCase() === 'x'
      ? String.fromCodePoint(parseInt(entity.slice(2), 16))
      : String.fromCodePoint(Number(entity.slice(1)));
  });
}

let pages = 0;
let entries = 0;
let links = 0;
for (const path of readdirSync(source, { recursive: true }).filter((p) => p.endsWith('.md')).sort()) {
  const markdown = readFileSync(join(source, path), 'utf8');
  const [frontmatter] = /^---\r?\n([\s\S]*?)\r?\n---(?:\r?\n|$)/.exec(markdown).slice(1);
  const person = parse(frontmatter);
  const id = path.slice(0, -3);
  for (const lang of ['uk', 'en']) {
    const page = join(dist, ...(lang === 'en' ? ['en'] : []), 'people', id, 'index.html');
    const html = readFileSync(page, 'utf8');
    const actual = [...html.matchAll(/<section class="publication-group"[^>]*>\s*<h3[^>]*>(.*?)<\/h3>\s*<(ol|ul) class="publication-list(?: unordered)?"[^>]*>([\s\S]*?)<\/\2>\s*<\/section>/gs)];
    const expected = (person.publications ?? []).map((g) => ({
      title: lang === 'en' ? g.titleEn ?? g.title : g.title,
      type: g.type === 'unordered' ? 'ul' : 'ol',
      items: lang === 'en' ? g.itemsEn ?? g.items : g.items,
    })).filter((g) => lang === 'uk' || g.items.length > 0);
    assert.equal(actual.length, expected.length, `${page}: publication groups`);
    for (const [index, [, title, type, list]] of actual.entries()) {
      const group = expected[index];
      assert.equal(decode(title), group.title, page);
      assert.equal(type, group.type, page);
      const items = [...list.matchAll(/<li(?:\s[^>]*)?>([\s\S]*?)<\/li>/g)];
      assert.equal(items.length, group.items.length, page);
      for (const [itemIndex, [, rendered]] of items.entries()) {
        const citation = group.items[itemIndex];
        const anchors = [];
        const text = rendered.replace(/<a class="publication-doi" href="([^"]+)"[^>]*>([^<]*)<\/a>/g,
          (_, href, label) => {
            anchors.push({ text: decode(label), href: decode(href) });
            return label;
          });
        assert.equal(decode(text), citation, `${page}: citation ${index}/${itemIndex}`);
        const wanted = enabled ? splitPublicationDoiLinks(citation).filter((part) => part.href) : [];
        assert.deepEqual(anchors, wanted, `${page}: DOI links ${index}/${itemIndex}`);
        assert.ok(anchors.every((a) => a.href.startsWith('https://doi.org/')), page);
        entries++;
        links += anchors.length;
      }
    }
    pages++;
  }
}
assert.ok(pages > 0 && entries > 0, 'No rendered publications checked');
console.log(`Publication rendering checked on ${pages} pages: ${entries} entries, ${links} active links (${enabled ? 'enabled' : 'disabled'}).`);
