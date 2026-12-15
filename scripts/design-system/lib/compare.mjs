// Compares two complete measurement runs. There are no tolerances: every
// difference is reported, and damaged or incomplete data is an error, never a pass.
import fs from 'node:fs';
import path from 'node:path';
import * as defaults from '../config.mjs';
import { readJson, readJsonGz, shaFile, writeJson } from './fsutil.mjs';
import { planProblems } from './plan.mjs';
import { validate } from './schema.mjs';

export class InvalidRun extends Error {}

const SAME_PARAMS = ['labCode', 'browser', 'platform', 'widths', 'levels', 'routeFilter', 'referenceDate', 'timeZone', 'locale', 'deviceScaleFactor', 'colorScheme', 'viewportHeight'];
const EXAMPLES = 40;
const DIFFERENCES_FILE = 'differences.jsonl';
const json = (value) => JSON.stringify(value) ?? 'undefined';
const same = (a, b) => json(a) === json(b);
const show = (value) => (typeof value === 'string' ? value : json(value));
const clip = (text, limit) => (text.length > limit ? `${text.slice(0, limit - 3)}...` : text);

/**
 * Reads a run and proves that everything it claims to contain is there and intact,
 * and that what it claims is everything its levels, routes and widths require.
 */
export function loadRun(dir, source = defaults) {
  let run;
  try {
    run = validate('run', readJson(path.join(dir, 'run.json')));
  } catch (error) {
    throw new InvalidRun(`unreadable run in ${path.basename(dir)}: ${error.message}`);
  }
  if (run.status !== 'complete') throw new InvalidRun(`run "${run.label}" is incomplete (${run.errors.length} errors)`);
  for (const kind of ['results', 'interactions', 'screenshots']) {
    const present = new Map(run[kind].map((item) => [item.key, item]));
    for (const expected of run.expected[kind]) {
      if (present.get(expected)?.status !== 'ok') throw new InvalidRun(`run "${run.label}": missing ${kind} ${expected}`);
    }
    if (present.size !== run.expected[kind].length) throw new InvalidRun(`run "${run.label}": unexpected ${kind}`);
    for (const item of run[kind]) {
      for (const entry of item.files ?? [item]) {
        const file = path.join(dir, entry.file ?? '');
        if (!entry.file || !fs.existsSync(file) || shaFile(file) !== entry.sha256) {
          throw new InvalidRun(`run "${run.label}": missing or damaged file ${entry.file}`);
        }
      }
    }
  }
  // A manifest must not be able to shrink its own list of obligations.
  const problems = planProblems(run, source);
  if (problems.length) throw new InvalidRun(`run "${run.label}": ${problems.join('; ')}`);
  return run;
}

/** Longest-common-subsequence alignment of two element lists. */
export function align(a, b) {
  const ka = a.map((e) => `${e.d}|${e.s}`);
  const kb = b.map((e) => `${e.d}|${e.s}`);
  const pairs = [];
  const removed = [];
  const added = [];
  let start = 0;
  while (start < ka.length && start < kb.length && ka[start] === kb[start]) { pairs.push([start, start]); start++; }
  let endA = ka.length;
  let endB = kb.length;
  const tail = [];
  while (endA > start && endB > start && ka[endA - 1] === kb[endB - 1]) tail.push([--endA, --endB]);
  const n = endA - start;
  const m = endB - start;
  if (n * m > 16_000_000) {
    for (let i = start; i < endA; i++) removed.push(i);
    for (let j = start; j < endB; j++) added.push(j);
  } else {
    const table = new Uint32Array((n + 1) * (m + 1));
    const at = (i, j) => i * (m + 1) + j;
    for (let i = n - 1; i >= 0; i--) {
      for (let j = m - 1; j >= 0; j--) {
        table[at(i, j)] = ka[start + i] === kb[start + j]
          ? table[at(i + 1, j + 1)] + 1
          : Math.max(table[at(i + 1, j)], table[at(i, j + 1)]);
      }
    }
    let i = 0;
    let j = 0;
    while (i < n || j < m) {
      if (i < n && j < m && ka[start + i] === kb[start + j]) { pairs.push([start + i++, start + j++]); }
      else if (j >= m || (i < n && table[at(i + 1, j)] >= table[at(i, j + 1)])) removed.push(start + i++);
      else added.push(start + j++);
    }
  }
  pairs.push(...tail.reverse());
  return { pairs, removed, added };
}

/** Appends one JSON object per line; nothing is held in memory for long. */
class JsonLines {
  constructor(file) {
    this.file = file;
    this.fd = fs.openSync(file, 'w');
    this.lines = [];
  }
  write(object) {
    this.lines.push(JSON.stringify(object));
    if (this.lines.length >= 2000) this.flush();
  }
  flush() {
    if (this.lines.length) fs.writeSync(this.fd, `${this.lines.join('\n')}\n`);
    this.lines = [];
  }
  close() {
    if (this.fd === null) return;
    this.flush();
    fs.closeSync(this.fd);
    this.fd = null;
  }
}

/** Every difference goes to `sink`; the report keeps a readable selection. */
function collector(sink = null) {
  const categories = {};
  let total = 0;
  return {
    categories,
    total: () => total,
    add(category, where, detail) {
      total++;
      const entry = (categories[category] ??= { count: 0, keys: new Set(), examples: [] });
      entry.count++;
      entry.keys.add(where);
      if (entry.examples.length < EXAMPLES) entry.examples.push({ where, detail: clip(detail, 320) });
      sink?.write({ category, where, detail });
    }
  };
}

export function comparePages(a, b, where, add) {
  for (const field of ['title', 'lang']) {
    if (a[field] !== b[field]) add('content', where, `${field}: ${show(a[field])} -> ${show(b[field])}`);
  }
  for (const field of ['head', 'scripts', 'blockedHosts']) {
    if (!same(a[field], b[field])) {
      const gone = a[field].filter((x) => !b[field].some((y) => same(x, y)));
      const fresh = b[field].filter((x) => !a[field].some((y) => same(x, y)));
      add('content', where, `${field}: -${show(gone)} +${show(fresh)}`);
    }
  }
  if (!same(a.pageErrors, b.pageErrors)) add('load', where, `page errors: ${show(a.pageErrors)} -> ${show(b.pageErrors)}`);
  if (a.cascade !== b.cascade) add('stylesheets', where, `rule sequence changed: ${show(a.sheets)} -> ${show(b.sheets)}`);

  if (!same(a.props, b.props)) throw new InvalidRun('runs measured different CSS properties');
  const { pairs, removed, added } = align(a.elements, b.elements);
  for (const i of removed) add('structure', where, `removed ${a.elements[i].s} ${show(a.elements[i].t ?? '')}`);
  for (const j of added) add('structure', where, `added ${b.elements[j].s} ${show(b.elements[j].t ?? '')}`);

  const textA = new Map(a.text.map((t) => [t.i, t]));
  const textB = new Map(b.text.map((t) => [t.i, t]));
  for (const [i, j] of pairs) {
    const x = a.elements[i];
    const y = b.elements[j];
    const name = y.s;
    if (x.t !== y.t) add('content', where, `${name} text: ${show(x.t)} -> ${show(y.t)}`);
    if (x.v !== y.v) add('content', where, `${name} vector drawing changed`);
    for (const attribute of new Set([...Object.keys(x.a ?? {}), ...Object.keys(y.a ?? {})])) {
      const before = x.a?.[attribute];
      const after = y.a?.[attribute];
      if (before !== after) add(attribute === 'href' ? 'links' : 'content', where, `${name} ${attribute}: ${show(before)} -> ${show(after)}`);
    }
    const styleA = a.styles[x.y];
    const styleB = b.styles[y.y];
    a.props.forEach((prop, p) => {
      if (styleA[p] !== styleB[p]) add('style', where, `${name} ${prop}: ${show(styleA[p])} -> ${show(styleB[p])}`);
    });
    const pseudo = (page, element) => Object.entries(element.p ?? {}).map(([k, [content, s]]) => [k, content, page.styles[s]]);
    if (!same(pseudo(a, x), pseudo(b, y))) add('style', where, `${name} pseudo-element changed`);
    if (!same(x.r, y.r)) add('geometry', where, `${name} [x,y,w,h]: ${json(x.r)} -> ${json(y.r)}`);
    const before = textA.get(i)?.ratio ?? null;
    const after = textB.get(j)?.ratio ?? null;
    if (before !== after) {
      const need = textB.get(j)?.need;
      const failing = after !== null && need !== undefined && after < need ? ` (below ${need}:1)` : '';
      add('contrast', where, `${name} text contrast: ${before} -> ${after}${failing}`);
    }
  }
  if (!same(a.overflow, b.overflow)) add('overflow', where, `${json(a.overflow)} -> ${json(b.overflow)}`);
  if (!same(a.longLines, b.longLines)) add('geometry', where, `long lines: ${show(a.longLines)} -> ${show(b.longLines)}`);
}

export function compareInteractions(a, b, where, add) {
  const { focus: fa } = a;
  const { focus: fb } = b;
  if (fa.focusable !== fb.focusable || fa.truncated !== fb.truncated || fa.stops.length !== fb.stops.length) {
    add('focus', where, `tab stops ${fa.stops.length}/${fa.focusable} -> ${fb.stops.length}/${fb.focusable}`);
  }
  if (!same(fa.unreached, fb.unreached)) add('focus', where, `not reached by keyboard: ${show(fa.unreached)} -> ${show(fb.unreached)}`);
  for (let i = 0; i < Math.min(fa.stops.length, fb.stops.length); i++) {
    if (!same(fa.stops[i], fb.stops[i])) {
      const x = fa.stops[i];
      const y = fb.stops[i];
      const fields = Object.keys(y).filter((k) => !same(x[k], y[k]));
      add('focus', where, `stop ${i + 1} ${y.element}: ${fields.map((k) => `${k} ${show(x[k])} -> ${show(y[k])}`).join('; ')}`);
    }
  }
  if (!same(a.scenarios, b.scenarios)) add('focus', where, `scenarios: ${show(a.scenarios)} -> ${show(b.scenarios)}`);
  if (!same(a.hover, b.hover)) {
    const changed = b.hover.filter((h, i) => !same(h, a.hover[i])).map((h) => h.target);
    add('interaction', where, `hover: ${show(changed.length ? changed : 'targets changed')}`);
  }
  if (!same(a.motion, b.motion)) add('interaction', where, `motion: ${show(a.motion.reduce)} -> ${show(b.motion.reduce)}`);
  if (!same(a.composition, b.composition)) {
    const fields = Object.keys(b.composition ?? {}).filter((k) => !same(a.composition?.[k], b.composition[k]));
    add('composition', where, `changed: ${fields.join(', ')}`);
  }
}

/** Number of differing pixels between two PNG files of the same size. */
export async function comparePixels(fileA, fileB, diffFile) {
  const { default: sharp } = await import('sharp');
  const read = (file) => sharp(file).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  const [a, b] = await Promise.all([read(fileA), read(fileB)]);
  if (a.info.width !== b.info.width || a.info.height !== b.info.height) {
    return { differing: -1, size: `${a.info.width}x${a.info.height} -> ${b.info.width}x${b.info.height}` };
  }
  const { width, height } = a.info;
  const out = Buffer.from(b.data);
  let differing = 0;
  let box = null;
  for (let p = 0; p < a.data.length; p += 4) {
    if (a.data.readUInt32LE(p) !== b.data.readUInt32LE(p)) {
      differing++;
      const x = (p / 4) % width;
      const y = Math.floor(p / 4 / width);
      box = box ? [Math.min(box[0], x), Math.min(box[1], y), Math.max(box[2], x), Math.max(box[3], y)] : [x, y, x, y];
      out.writeUInt32LE(0xffff00ff, p);
    }
  }
  if (differing && diffFile) {
    fs.mkdirSync(path.dirname(diffFile), { recursive: true });
    await sharp(out, { raw: { width, height, channels: 4 } }).png().toFile(diffFile);
  }
  return { differing, box };
}

const reference = (run) => ({
  label: run.label,
  buildLabel: run.build.label,
  commit: run.build.commit,
  checksum: run.build.checksum,
  workingTreeClean: run.build.workingTreeClean
});

function markdown(report) {
  const lines = [
    `# ${report.baseline.label} -> ${report.candidate.label}`, '',
    `Verdict: **${report.verdict}**`, '',
    `Compared: ${report.compared.results} measurements, ${report.compared.interactions} interaction sets, ${report.compared.screenshots} screenshot sets.`, '',
    `Complete machine-readable list: ${report.differences.file ?? '(not written)'} (${report.differences.total} entries). Below: at most ${EXAMPLES} examples per category.`, '',
    '| Category | Differences | Affected route@width |', '| --- | --- | --- |',
    ...Object.entries(report.categories).map(([name, c]) => `| ${name} | ${c.count} | ${c.affected} |`)
  ];
  for (const [name, c] of Object.entries(report.categories)) {
    lines.push('', `## ${name}`, '', ...c.examples.map((e) => `- \`${e.where}\` — ${e.detail}`));
  }
  if (report.information.length) lines.push('', '## Information', '', ...report.information.map((i) => `- ${i}`));
  return `${lines.join('\n')}\n`;
}

/**
 * @returns the report object; `verdict` is "identical" or "different".
 * @throws InvalidRun when the data cannot support a verdict.
 */
export async function compareRuns(baselineDir, candidateDir, outDir = null, source = defaults) {
  const a = loadRun(baselineDir, source);
  const b = loadRun(candidateDir, source);
  const mismatched = SAME_PARAMS.filter((name) => !same(a.params[name], b.params[name]));
  if (mismatched.length) {
    throw new InvalidRun(`runs are not comparable: ${mismatched.map((n) => `${n} ${json(a.params[n])} vs ${json(b.params[n])}`).join(', ')}`);
  }
  let sink = null;
  if (outDir) {
    fs.mkdirSync(outDir, { recursive: true });
    sink = new JsonLines(path.join(outDir, DIFFERENCES_FILE));
  }
  try {
    return await compareLoaded(a, b, baselineDir, candidateDir, outDir, sink);
  } catch (error) {
    // Without a verdict there is no list either.
    sink?.close();
    if (sink) fs.rmSync(sink.file, { force: true });
    throw error;
  } finally {
    sink?.close();
  }
}

async function compareLoaded(a, b, baselineDir, candidateDir, outDir, sink) {
  const { categories, add, total } = collector(sink);
  const information = [];
  if (a.params.overlay !== b.params.overlay) information.push(`overlay: ${a.params.overlay} -> ${b.params.overlay}`);

  const names = (list) => list.map((r) => (typeof r === 'string' ? r : r.route));
  for (const kind of ['pages', 'redirects', 'other']) {
    const before = new Map(a.routes[kind].map((r) => [r.route ?? r, r]));
    const after = new Map(b.routes[kind].map((r) => [r.route ?? r, r]));
    for (const route of names(a.routes[kind])) if (!after.has(route)) add('routes', route, `${kind}: route removed`);
    for (const route of names(b.routes[kind])) {
      if (!before.has(route)) add('routes', route, `${kind}: route added`);
      else if (!same(before.get(route), after.get(route))) add('content', route, `${kind} changed: ${show(before.get(route))} -> ${show(after.get(route))}`);
    }
  }

  const files = new Set([...Object.keys(a.files ?? {}), ...Object.keys(b.files ?? {})]);
  const changedFiles = [...files].filter((f) => a.files?.[f] !== b.files?.[f]).sort();
  if (changedFiles.length) information.push(`build files that differ: ${changedFiles.length} (${changedFiles.slice(0, 10).join(', ')})`);

  const compared = { results: 0, interactions: 0, screenshots: 0 };
  const pairs = (kind) => {
    const other = new Map(b[kind].map((item) => [item.key, item]));
    return a[kind].filter((item) => other.has(item.key)).map((item) => [item, other.get(item.key)]);
  };

  for (const [x, y] of pairs('results')) {
    compared.results++;
    const read = (dir, item) => {
      try { return validate('page', readJsonGz(path.join(dir, item.file))); }
      catch (error) { throw new InvalidRun(`unreadable measurement ${item.key}: ${error.message}`); }
    };
    comparePages(read(baselineDir, x), read(candidateDir, y), x.key, add);
  }
  for (const [x, y] of pairs('interactions')) {
    compared.interactions++;
    const read = (dir, item) => {
      try { return readJsonGz(path.join(dir, item.file)); }
      catch (error) { throw new InvalidRun(`unreadable interaction data ${item.key}: ${error.message}`); }
    };
    compareInteractions(read(baselineDir, x), read(candidateDir, y), x.key, add);
  }
  for (const [x, y] of pairs('screenshots')) {
    compared.screenshots++;
    if (x.width !== y.width || x.height !== y.height) add('screenshot', x.key, `page size ${x.width}x${x.height} -> ${y.width}x${y.height}`);
    for (let n = 0; n < Math.max(x.files.length, y.files.length); n++) {
      const before = x.files[n];
      const after = y.files[n];
      if (!before || !after) { add('screenshot', x.key, `tile ${n} exists on one side only`); continue; }
      if (before.sha256 === after.sha256) continue;
      const result = await comparePixels(
        path.join(baselineDir, before.file), path.join(candidateDir, after.file),
        outDir ? path.join(outDir, 'diff', path.basename(after.file)) : null
      );
      if (result.differing !== 0) add('screenshot', x.key, `tile ${n}: ${result.differing < 0 ? result.size : `${result.differing} pixels in ${json(result.box)}`}`);
      else information.push(`${x.key} tile ${n}: PNG encoding differs, pixels identical`);
    }
  }
  if (!compared.results && !compared.interactions) throw new InvalidRun('the runs have no measurement in common');

  const report = {
    format: 1,
    verdict: Object.keys(categories).length ? 'different' : 'identical',
    baseline: reference(a),
    candidate: reference(b),
    compared,
    categories: Object.fromEntries(Object.entries(categories).sort().map(([name, c]) => [name, { count: c.count, affected: c.keys.size, examples: c.examples }])),
    differences: { total: total(), file: outDir ? DIFFERENCES_FILE : null },
    information
  };
  validate('report', report);
  if (outDir) {
    writeJson(path.join(outDir, 'report.json'), report);
    fs.writeFileSync(path.join(outDir, 'report.md'), markdown(report));
  }
  return report;
}
