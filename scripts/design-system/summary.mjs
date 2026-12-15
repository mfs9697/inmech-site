// Summarises one complete run: coverage and the known state of the measured
// build. A baseline is a reference point, not a claim that the site is faultless.
//   node scripts/design-system/summary.mjs --run <label> [--workspace .local/...]
// Exit code: 0 written, 2 the run is incomplete or damaged.
import fs from 'node:fs';
import path from 'node:path';
import { parseArgs } from 'node:util';
import { loadRun } from './lib/compare.mjs';
import { assertLabel, readJsonGz, relativeToRepo, workspaceDir, writeJson } from './lib/fsutil.mjs';

/** DS-WP2A R3: colour of --gold-text as computed. */
const GOLD_TEXT = 'rgb(118, 86, 21)';

export function summarise(dir) {
  const run = loadRun(dir);
  const summary = {
    run: run.label,
    build: run.build.label,
    commit: run.build.commit,
    buildChecksum: run.build.checksum,
    browser: run.params.browser,
    referenceDate: run.params.referenceDate,
    routes: { pages: run.routes.pages.length, redirects: run.routes.redirects.length, other: run.routes.other.length },
    measurements: run.results.length,
    interactionSets: run.interactions.length,
    screenshotSets: run.screenshots.length,
    screenshotFiles: run.screenshots.reduce((n, s) => n + s.files.length, 0),
    elementsMeasured: 0,
    textElementsWithContrast: 0,
    textContrastIndeterminate: 0,
    lowContrast: [],
    overflow: [],
    pageErrors: [],
    blockedHosts: [],
    deferredContentPages: 0,
    longLineRoutes: [],
    goldText: { samples: 0, normal: null, large: null },
    focus: { stops: 0, truncated: [], withoutIndicator: [], ringOnAncestor: 0, unreached: [] },
    hoverTargets: { max: 0, total: 0 },
    reducedMotion: { sets: 0, smoothScrollRemains: 0, transitionsRemain: 0 },
    scenarios: {}
  };
  const hosts = new Set();
  const longLines = new Set();
  const range = (current, value) => (current ? [Math.min(current[0], value), Math.max(current[1], value)] : [value, value]);

  for (const item of run.results) {
    const page = readJsonGz(path.join(dir, item.file));
    summary.elementsMeasured += page.elements.length;
    const color = page.props.indexOf('color');
    for (const t of page.text) {
      if (t.ratio === null) { summary.textContrastIndeterminate++; continue; }
      summary.textElementsWithContrast++;
      if (t.ratio < t.need) summary.lowContrast.push(`${item.key} ${page.elements[t.i].s} ${t.ratio} < ${t.need}`);
      if (page.styles[page.elements[t.i].y][color] === GOLD_TEXT) {
        summary.goldText.samples++;
        const size = t.need === 3 ? 'large' : 'normal';
        summary.goldText[size] = range(summary.goldText[size], t.ratio);
      }
    }
    if (page.overflow.natural > 1 || page.overflow.stabilized > 1) {
      summary.overflow.push(`${item.key} natural=${page.overflow.natural} measured=${page.overflow.stabilized} ${page.overflow.offenders.slice(0, 3).join('; ')}`);
    }
    for (const error of page.pageErrors) summary.pageErrors.push(`${item.key} ${error}`);
    page.blockedHosts.forEach((host) => hosts.add(host));
    if (page.deferredContent.length) summary.deferredContentPages++;
    if (page.longLines.length) longLines.add(page.route);
  }

  for (const item of run.interactions) {
    const data = readJsonGz(path.join(dir, item.file));
    summary.focus.stops += data.focus.stops.length;
    if (data.focus.truncated) summary.focus.truncated.push(`${item.key} ${data.focus.stops.length}/${data.focus.focusable}`);
    for (const stop of data.focus.stops) {
      if (stop.indicator === 'none') summary.focus.withoutIndicator.push(`${item.key} ${stop.element}`);
      if (stop.indicator === 'ancestor-outline') summary.focus.ringOnAncestor++;
    }
    for (const element of data.focus.unreached ?? []) summary.focus.unreached.push(`${item.key} ${element}`);
    summary.hoverTargets.max = Math.max(summary.hoverTargets.max, data.hover.length);
    summary.hoverTargets.total += data.hover.length;
    summary.reducedMotion.sets++;
    if (data.motion.reduce.scrollBehavior === 'smooth') summary.reducedMotion.smoothScrollRemains++;
    if (data.motion.reduce.elementsWithTransition > 0) summary.reducedMotion.transitionsRemain++;
    for (const scenario of data.scenarios) {
      const entry = (summary.scenarios[scenario.id] ??= { sets: 0, stops: 0, ringOutside: null, ringOwn: null, withoutOutline: 0 });
      entry.sets++;
      for (const stop of scenario.stops) {
        entry.stops++;
        if (stop.indicator !== 'outline') entry.withoutOutline++;
        if (stop.ring.outside !== null) entry.ringOutside = range(entry.ringOutside, stop.ring.outside);
        if (stop.ring.own !== null) entry.ringOwn = range(entry.ringOwn, stop.ring.own);
      }
    }
  }
  summary.blockedHosts = [...hosts].sort();
  summary.longLineRoutes = [...longLines].sort();
  return summary;
}

if (import.meta.filename === path.resolve(process.argv[1] ?? '')) {
  try {
    const { values } = parseArgs({ options: { run: { type: 'string' }, workspace: { type: 'string' } } });
    const workspace = workspaceDir(values.workspace);
    const dir = path.join(workspace, 'runs', assertLabel(values.run));
    const summary = summarise(dir);
    const out = path.join(workspace, 'reports', `summary-${values.run}.json`);
    if (fs.existsSync(out)) throw new Error(`refusing to overwrite existing results: ${relativeToRepo(out)}`);
    writeJson(out, summary);
    const compact = (list) => (list.length > 8 ? [...list.slice(0, 8), `... ${list.length - 8} more`] : list);
    console.log(JSON.stringify({
      ...summary,
      lowContrast: compact(summary.lowContrast),
      overflow: compact(summary.overflow),
      longLineRoutes: `${summary.longLineRoutes.length} routes`,
      focus: { ...summary.focus, withoutIndicator: compact(summary.focus.withoutIndicator), unreached: compact(summary.focus.unreached) }
    }, null, 1));
    console.log(`written: ${relativeToRepo(out)}`);
  } catch (error) {
    console.error(error.message);
    process.exit(2);
  }
}
