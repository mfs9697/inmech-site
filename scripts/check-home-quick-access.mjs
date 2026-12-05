import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

for (const [file, prefix, heading, profile, methods] of [
  ['dist/index.html', '', 'Інститут механіки', 'механіки деформівного', 'чисельне моделювання'],
  ['dist/en/index.html', '/en', 'S.P. Timoshenko Institute of Mechanics', 'solid mechanics', 'numerical modeling']
]) {
  const html = readFileSync(file, 'utf8');
  const main = html.match(/<main\b[^>]*>([\s\S]*?)<\/main>/)?.[1];
  assert.ok(main, file + ': missing main');
  const headings = [...html.matchAll(/<h1\b[^>]*>([\s\S]*?)<\/h1>/g)];
  assert.equal(headings.length, 1, file + ': expected one H1');
  assert.ok(headings[0][1].includes(heading), file + ': H1 identity missing');
  assert.match(main, /<h1\b[^>]*id="home-page-title"[^>]*>/);
  const panel = main.match(/<section\b[^>]*class="home-quick-access"[^>]*>([\s\S]*?)<\/section>/)?.[1];
  assert.ok(panel, file + ': quick access section missing');
  assert.match(panel, /institute-logo-hero-2026\.svg/);
  assert.match(panel, /<nav\b[^>]*class="hero-actions hero-image-actions"/);
  assert.doesNotMatch(panel, /class="hero-card|class="hero-text|class="lead"/);
  for (const path of ['/departments/', '/news/', '/vacancies/', '/ncutam/']) {
    assert.ok(panel.includes('href="' + prefix + path + '"'), file + ': missing quick link ' + path);
  }
  assert.match(panel, /data-home-highlight=/);
  assert.ok(!panel.includes(profile), file + ': profile still in panel');
  const newsStart = main.indexOf('id="news"');
  const aboutStart = main.indexOf('id="about"');
  assert.ok(newsStart > main.indexOf('class="home-quick-access"') && aboutStart > newsStart, file + ': section order');
  const about = main.slice(aboutStart, main.indexOf('class="home-about-feature"', aboutStart));
  assert.ok(about.includes(profile) && about.includes(methods), file + ': relocated profile incomplete');
}
console.log('Compact homepage: bilingual identity, quick links, editorial highlight, order and relocated profile passed.');
