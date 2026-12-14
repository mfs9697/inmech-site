// Self-tests of the laboratory on synthetic data. No browser and no build needed:
//   node --test "scripts/design-system/tests/*.test.mjs"
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { align, compareRuns, InvalidRun } from '../lib/compare.mjs';
import { flattenBackground, parseColor, ratio, requiredRatio, worstRatio } from '../lib/contrast.mjs';
import { freshDir, labRoot, localRoot, repoRoot, sha256, shaFile, workspaceDir, writeJson, writeJsonGz } from '../lib/fsutil.mjs';
import { normalizeCssText, normalizeScopeIds, normalizeUrl } from '../lib/normalize.mjs';
import { validate } from '../lib/schema.mjs';
import { loadBuild, makeSite } from '../lib/site.mjs';
import { classifyHtml, manifestChecksum, routeOfFile, snapshotBuild } from '../lib/snapshot.mjs';

const temp = () => fs.mkdtempSync(path.join(os.tmpdir(), 'ids-lab-test-'));
const hex = (value) => parseColor(`rgb(${[1, 3, 5].map((i) => parseInt(value.slice(i, i + 2), 16)).join(', ')})`);

const page = () => ({
  route: '/a/', width: 360, title: 'Title', lang: 'uk', head: [], scripts: [],
  sheets: [{ name: '/_astro/a.*.css', hash: 'one' }], cascade: 'one',
  props: ['color', 'padding-top', 'outline-style'],
  styles: [['rgb(0, 0, 0)', '0px', 'none']],
  elements: [
    { d: 0, s: 'html', y: 0, r: [0, 0, 360, 900] },
    { d: 1, s: 'p.lead', y: 0, r: [0, 0, 100, 20], t: 'Text' },
    { d: 1, s: 'a.button', y: 0, r: [0, 20, 100, 20], t: 'Go', a: { href: '/x/' } }
  ],
  overflow: { natural: 0, stabilized: 0, offenders: [] },
  text: [{ i: 1, color: 'rgb(0, 0, 0)', ratio: 21, need: 4.5 }],
  longLines: [], pageErrors: [], blockedHosts: []
});

const interaction = () => ({
  route: '/a/', width: 360,
  focus: { focusable: 1, truncated: false, stops: [{ element: 'a.button', indicator: 'outline', ring: { outside: 8.14, own: 8.14 } }] },
  hover: [{ target: 'a.button', values: ['none'] }],
  motion: { noPreference: {}, reduce: {} },
  scenarios: []
});

async function writeRun(dir, change = {}) {
  const { default: sharp } = await import('sharp');
  const data = { page: page(), interaction: interaction(), pixel: '#ffffff', routes: ['/a/', '/b/'], params: {}, ...change };
  fs.mkdirSync(path.join(dir, 'screenshots'), { recursive: true });
  await sharp({ create: { width: 4, height: 4, channels: 4, background: data.pixel } }).png().toFile(path.join(dir, 'screenshots/a.png'));
  const run = {
    format: 1, label: path.basename(dir), createdAt: new Date().toISOString(), status: 'complete',
    build: { label: 'b', kind: 'production', checksum: 'c', commit: 'd', workingTreeClean: true },
    params: {
      browser: 'Chrome/1', platform: 'test', widths: [360], levels: [1, 2], routeFilter: null,
      referenceDate: '2026-01-01T00:00:00Z', timeZone: 'Europe/Kyiv', locale: 'uk-UA',
      deviceScaleFactor: 1, colorScheme: 'light', viewportHeight: 900, overlay: null, ...data.params
    },
    routes: { pages: data.routes, redirects: [], other: [] },
    files: {},
    expected: { results: data.routes.map((r) => `${r}@360`), interactions: ['/a/@360'], screenshots: ['/a/@360'] },
    results: data.routes.map((r, n) => {
      const file = n ? `page-${n}.json.gz` : 'page.json.gz';
      return { key: `${r}@360`, status: 'ok', file, sha256: writeJsonGz(path.join(dir, file), data.page) };
    }),
    interactions: [{ key: '/a/@360', status: 'ok', file: 'act.json.gz', sha256: writeJsonGz(path.join(dir, 'act.json.gz'), data.interaction) }],
    screenshots: [{ key: '/a/@360', status: 'ok', width: 4, height: 4, files: [{ file: 'screenshots/a.png', sha256: shaFile(path.join(dir, 'screenshots/a.png')) }] }],
    errors: []
  };
  writeJson(path.join(dir, 'run.json'), run);
  return dir;
}

test('identical runs give the verdict "identical"', async () => {
  const root = temp();
  const report = await compareRuns(await writeRun(path.join(root, 'a')), await writeRun(path.join(root, 'b')));
  assert.equal(report.verdict, 'identical');
  assert.deepEqual(report.compared, { results: 2, interactions: 1, screenshots: 1 });
});

test('each kind of difference is reported in its category', async (t) => {
  const changes = {
    content: (c) => { c.page.elements[1].t = 'Other'; },
    links: (c) => { c.page.elements[2].a.href = '/y/'; },
    style: (c) => { c.page.styles[0] = ['rgb(9, 9, 9)', '0px', 'none']; },
    geometry: (c) => { c.page.elements[1].r = [0, 0, 100, 21]; },
    overflow: (c) => { c.page.overflow = { natural: 5, stabilized: 5, offenders: ['p.lead right=365'] }; },
    contrast: (c) => { c.page.text[0].ratio = 2.1; },
    structure: (c) => { c.page.elements.splice(1, 1); c.page.text = []; },
    stylesheets: (c) => { c.page.cascade = 'two'; },
    load: (c) => { c.page.pageErrors = ['Error: boom']; },
    focus: (c) => { c.interaction.focus.stops[0].indicator = 'none'; },
    'focus ': (c) => { c.interaction.focus.unreached = ['a /x/']; },
    interaction: (c) => { c.interaction.hover[0].values = ['solid']; },
    routes: (c) => { c.routes = ['/a/']; },
    screenshot: (c) => { c.pixel = '#000000'; }
  };
  for (const [category, mutate] of Object.entries(changes)) {
    await t.test(category, async () => {
      const root = temp();
      const change = { page: page(), interaction: interaction(), routes: ['/a/', '/b/'] };
      mutate(change);
      const report = await compareRuns(await writeRun(path.join(root, 'a')), await writeRun(path.join(root, 'b'), change));
      assert.equal(report.verdict, 'different');
      assert.ok(report.categories[category.trim()], `expected category ${category}, got ${Object.keys(report.categories)}`);
    });
  }
});

test('damaged, incomplete or incomparable data never produces a verdict', async (t) => {
  const edit = (dir, mutate) => {
    const run = JSON.parse(fs.readFileSync(path.join(dir, 'run.json'), 'utf8'));
    mutate(run);
    writeJson(path.join(dir, 'run.json'), run);
  };
  const cases = {
    'missing measurement file': (dir) => fs.rmSync(path.join(dir, 'page.json.gz')),
    'damaged measurement file': (dir) => fs.writeFileSync(path.join(dir, 'page.json.gz'), 'x'),
    'missing screenshot': (dir) => fs.rmSync(path.join(dir, 'screenshots/a.png')),
    'measurement not recorded': (dir) => edit(dir, (run) => { run.results = []; }),
    'page dropped from the plan': (dir) => edit(dir, (run) => { run.expected.results.pop(); run.results.pop(); }),
    'other measuring code': (dir) => edit(dir, (run) => { run.params.labCode = 'changed'; }),
    'run marked incomplete': (dir) => edit(dir, (run) => { run.status = 'incomplete'; }),
    'truncated manifest': (dir) => fs.writeFileSync(path.join(dir, 'run.json'), '{'),
    'foreign manifest': (dir) => writeJson(path.join(dir, 'run.json'), { hello: 1 }),
    'other browser': (dir) => edit(dir, (run) => { run.params.browser = 'Chrome/2'; }),
    'other reference date': (dir) => edit(dir, (run) => { run.params.referenceDate = '2027-01-01T00:00:00Z'; }),
    'valid checksum, invalid page': (dir) => edit(dir, (run) => { run.results[0].sha256 = writeJsonGz(path.join(dir, 'page.json.gz'), { route: '/a/' }); })
  };
  for (const [name, damage] of Object.entries(cases)) {
    await t.test(name, async () => {
      const root = temp();
      const a = await writeRun(path.join(root, 'a'));
      const b = await writeRun(path.join(root, 'b'));
      damage(b);
      await assert.rejects(compareRuns(a, b), InvalidRun);
    });
  }
});

test('the compare command exits 0, 1 and 2', async () => {
  // The command only accepts .local/, so this test works in its own new folder there.
  fs.mkdirSync(localRoot, { recursive: true });
  const workspace = fs.mkdtempSync(path.join(localRoot, 'ids-lab-selftest-'));
  try {
    await writeRun(path.join(workspace, 'runs/a'));
    await writeRun(path.join(workspace, 'runs/same'));
    const changed = page();
    changed.title = 'Changed';
    await writeRun(path.join(workspace, 'runs/changed'), { page: changed });
    const run = (candidate, label) => spawnSync(process.execPath, [path.join(labRoot, 'compare.mjs'), '--baseline', 'a', '--candidate', candidate, '--label', label, '--workspace', path.relative(repoRoot, workspace)], { encoding: 'utf8' }).status;
    assert.equal(run('same', 'r0'), 0);
    assert.equal(run('changed', 'r1'), 1);
    assert.equal(run('absent', 'r2'), 2);
    assert.equal(run('same', 'r0'), 2, 'an existing report must not be overwritten');
  } finally {
    fs.rmSync(workspace, { recursive: true, force: true });
  }
});

test('contrast reproduces the DS-WP2A figures', () => {
  assert.equal(Math.round(ratio(hex('#1d4f91'), hex('#ffffff')) * 100) / 100, 8.14);
  assert.equal(Math.round(ratio(hex('#1d4f91'), hex('#dcecff')) * 100) / 100, 6.78);
  assert.equal(Math.round(ratio(hex('#765615'), hex('#ffffff')) * 100) / 100, 6.75);
  assert.equal(requiredRatio(16, 400), 4.5);
  assert.equal(requiredRatio(24, 400), 3);
  assert.equal(requiredRatio(19, 700), 3);
});

test('backgrounds: worst gradient stop, raster images are indeterminate', () => {
  const gradient = { color: 'rgba(0, 0, 0, 0)', image: 'linear-gradient(145deg, rgb(18, 60, 111), rgb(29, 79, 145))' };
  assert.equal(worstRatio('rgb(255, 255, 255)', [gradient]), 8.14);
  assert.equal(flattenBackground([{ color: 'rgb(0, 0, 0)', image: 'url("x.png")' }]), null);
  assert.equal(worstRatio('rgb(0, 0, 0)', [], 0), null);
});

test('technical noise is removed, real changes stay visible', () => {
  const origin = 'http://127.0.0.1:5000';
  const assets = new Map([['_astro/x.AAAA1111.png', 'a'.repeat(64)], ['_astro/x.BBBB2222.png', 'a'.repeat(64)], ['images/p.png', 'b'.repeat(64)]]);
  assert.equal(normalizeUrl(`${origin}/_astro/x.AAAA1111.png`, origin, assets), normalizeUrl('/_astro/x.BBBB2222.png', origin, assets));
  assert.notEqual(normalizeUrl('/images/p.png', origin, assets), normalizeUrl('/images/p.png', origin, new Map([['images/p.png', 'c'.repeat(64)]])));
  assert.equal(normalizeUrl('/page/?q=1#top', origin, assets), '/page/?q=1#top');
  assert.equal(normalizeUrl('https://doi.org/10.1/x', origin, assets), 'https://doi.org/10.1/x');
  assert.equal(normalizeScopeIds('a[data-astro-cid-abc123]{}'), 'a[data-astro-cid-*]{}');
  assert.match(normalizeCssText(`a{background:url("${origin}/images/p.png")}`, origin, assets), /url\("\/images\/p\.png@b{16}"\)/);
});

test('element alignment reports insertions without shifting the rest', () => {
  const e = (s, d = 1) => ({ s, d });
  const result = align([e('a'), e('b'), e('c')], [e('a'), e('new'), e('b'), e('c')]);
  assert.deepEqual(result.added, [1]);
  assert.deepEqual(result.removed, []);
  assert.deepEqual(result.pairs, [[0, 0], [1, 2], [2, 3]]);
});

test('routes are classified and a variant never touches the snapshot', () => {
  assert.equal(routeOfFile('index.html'), '/');
  assert.equal(routeOfFile('en/about/index.html'), '/en/about/');
  assert.equal(routeOfFile('google.html'), '/google.html');
  assert.equal(classifyHtml('<meta http-equiv="refresh" content="0;url=/a/">'), 'redirect');
  assert.equal(classifyHtml('<main id="main"></main>'), 'page');
  assert.equal(classifyHtml('verification'), 'other');

  const root = temp();
  const source = path.join(root, 'dist');
  fs.mkdirSync(path.join(source, 'a'), { recursive: true });
  fs.writeFileSync(path.join(source, 'index.html'), '<head></head><main>home</main>');
  fs.writeFileSync(path.join(source, 'a/index.html'), '<head></head><main>a</main>');
  fs.writeFileSync(path.join(source, 'doc.pdf'), 'pdf');
  const snapshot = snapshotBuild(source, path.join(root, 'build/site'));
  assert.equal(snapshot.files.find((f) => f.path === 'doc.pdf').copied, false);
  assert.ok(!fs.existsSync(path.join(root, 'build/site/doc.pdf')));
  assert.equal(snapshot.checksum, manifestChecksum(snapshot.files));
  writeJson(path.join(root, 'build/build.json'), {
    format: 1, kind: 'production', label: 'x', createdAt: 'now',
    git: { commit: 'c', workingTreeClean: true, siteInputs: {}, siteInputsClean: true },
    tools: { node: 'v', astro: '1' }, environment: {}, ...snapshot
  });
  const build = loadBuild(path.join(root, 'build'));
  const site = makeSite(build, { remove: ['a/index.html'], override: { 'index.html': '<head></head><main>changed</main>' }, injectCss: 'p{}' });
  assert.equal(site.resolve('/a/').status, 404);
  assert.match(site.resolve('/').body.toString(), /data-overlay>p\{\}<\/style><\/head><main>changed/);
  assert.deepEqual(site.routes().pages, ['/']);
  assert.equal(makeSite(build, { fail: ['index.html'] }).resolve('/').status, 500);
  assert.equal(makeSite(build).resolve('/..%2f..%2fsecret').status, 403);
  assert.equal(fs.readFileSync(path.join(build.siteDir, 'index.html'), 'utf8'), '<head></head><main>home</main>');

  fs.writeFileSync(path.join(build.siteDir, 'index.html'), 'tampered');
  assert.throws(() => loadBuild(path.join(root, 'build')), /damaged/);
});

test('results stay inside .local/ and are never overwritten', () => {
  assert.throws(() => workspaceDir('dist'), /inside \.local/);
  assert.throws(() => workspaceDir('.local/../src'), /inside \.local/);
  assert.equal(workspaceDir('.local/x'), path.join(localRoot, 'x'));
  assert.throws(() => freshDir(temp()), /refusing to overwrite/);
});

test('schema validation names what is wrong', () => {
  assert.throws(() => validate('page', { route: 1 }), /invalid page data/);
  assert.equal(sha256('a').length, 64);
});
