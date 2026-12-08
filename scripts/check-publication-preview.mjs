// Exercise the opt-in in an isolated output directory. CI's default dist stays disabled.
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { cpSync, mkdirSync, mkdtempSync, readFileSync, realpathSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const root = mkdtempSync(join(process.cwd(), '.publication-preview-'));
const env = { ...process.env, PUBLICATION_DOI_LINKS: '1' };
const node = (script, ...args) => execFileSync(process.execPath, [script, ...args], { env, stdio: 'inherit' });
const astro = 'node_modules/astro/bin/astro.mjs';

try {
  const output = join(root, 'site');
  node(astro, 'build', '--outDir', output);
  node('scripts/check-publication-rendering.mjs', output);

  // The real profiles are not modified even temporarily. A miniature Astro
  // site exercises framework escaping and the real component with hostile text.
  const fixture = join(root, 'fixture');
  mkdirSync(join(fixture, 'src/pages'), { recursive: true });
  symlinkSync(realpathSync('node_modules'), join(fixture, 'node_modules'), 'junction');
  cpSync('src/components/PublicationEntry.astro', join(fixture, 'src/components/PublicationEntry.astro'), { recursive: true });
  cpSync('src/utils/publication-doi.mjs', join(fixture, 'src/utils/publication-doi.mjs'), { recursive: true });
  writeFileSync(join(fixture, 'src/pages/index.astro'), `
---
import PublicationEntry from '../components/PublicationEntry.astro';

const citation = '<script>alert(1)</script> <img src=x onerror="alert(2)"> DOI: 10.1234/example.';
---
<ul><PublicationEntry citation={citation} /></ul>
`);
  node(astro, 'build', '--root', fixture);
  const html = readFileSync(join(fixture, 'dist/index.html'), 'utf8');
  assert.match(html, /&lt;script&gt;alert\(1\)&lt;\/script&gt;/);
  assert.match(html, /&lt;img src=x onerror=/);
  assert.match(html, /<a class="publication-doi" href="https:\/\/doi\.org\/10\.1234\/example">10\.1234\/example<\/a>\./);
  assert.doesNotMatch(html, /<script|<img/i);
  console.log('Astro escapes script and image markup while linking the DOI.');
} finally {
  rmSync(root, { recursive: true, force: true });
}
