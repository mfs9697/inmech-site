// Proves that the laboratory notices deliberate faults. Each scenario serves a
// variant of one frozen build; the snapshot itself is never changed. These
// faults are synthetic: they are not defects of the site.
//   node scripts/design-system/sensitivity.mjs --build <label> --label <name> [--workspace .local/...]
// Exit code: 0 every scenario behaved as expected, 1 otherwise, 2 could not run.
import fs from 'node:fs';
import path from 'node:path';
import { parseArgs } from 'node:util';
import { capture } from './lib/capture.mjs';
import { compareRuns, InvalidRun } from './lib/compare.mjs';
import { assertLabel, freshDir, relativeToRepo, workspaceDir, writeJson } from './lib/fsutil.mjs';
import { loadBuild } from './lib/site.mjs';

const ROUTES = '^/(education/|regulations/|journal/|history/directors/savin/)$';
const SCOPE = { routes: ROUTES, widths: [360, 1440] };

function scenarios(read) {
  const edit = (file, from, to) => {
    const before = read(file);
    const after = before.replace(from, to);
    if (after === before) throw new Error(`scenario cannot be prepared: nothing to change in ${file}`);
    return { override: { [file]: after } };
  };
  const css = (injectCss) => ({ injectCss });
  const page = 'education/index.html';
  const links = read('history/directors/savin/index.html').match(/<link rel="stylesheet"[^>]*>/g) ?? [];
  if (links.length < 2) throw new Error('scenario cannot be prepared: fewer than two stylesheets');
  return [
    { id: 'control', title: 'unchanged build measured twice', variant: {}, expect: { exit: 0 } },
    { id: 'text', title: 'changed text', variant: edit(page, /(<h1[^>]*>)/, '$1LAB '), expect: { exit: 1, category: 'content' } },
    { id: 'link', title: 'changed link address', variant: edit(page, /(<main[\s\S]*?href=")[^"]+/, '$1/lab-changed-target/'), expect: { exit: 1, category: 'links' } },
    { id: 'colour', title: 'changed colour', variant: css('.lead{color:#7a1f1f !important}'), expect: { exit: 1, category: 'style' } },
    { id: 'spacing', title: 'changed spacing and geometry', variant: css('.panel{padding-top:61px !important}'), expect: { exit: 1, category: 'geometry' } },
    { id: 'overflow', title: 'horizontal overflow', variant: css('.lead{min-width:2000px !important}'), expect: { exit: 1, category: 'overflow' } },
    { id: 'contrast', title: 'reduced contrast', variant: css('main p{color:#c9d2dc !important}'), expect: { exit: 1, category: 'contrast' } },
    { id: 'focus', title: 'keyboard focus removed', variant: css(':focus-visible{outline:0 !important;box-shadow:none !important}'), expect: { exit: 1, category: 'focus' } },
    { id: 'css-order', title: 'stylesheet order changed', variant: edit('history/directors/savin/index.html', links.join(''), [...links.slice(1), links[0]].join('')), expect: { exit: 1, category: 'stylesheets' } },
    { id: 'token-overlay', title: 'candidate token overlay', variant: css(':root{--radius:12px}'), expect: { exit: 1, category: 'style' } },
    { id: 'route-missing', title: 'page missing from the build', variant: { remove: ['journal/index.html'] }, expect: { exit: 1, category: 'routes' } },
    { id: 'sample-route-missing', title: 'sampled page missing', variant: { remove: ['regulations/index.html'] }, expect: { exit: 2, error: /not a page of this build/ } },
    { id: 'load-document', title: 'page fails to load', variant: { fail: [page] }, expect: { exit: 2, error: /document status 500/ } },
    { id: 'load-resource', title: 'stylesheet fails to load', variant: edit(page, '</head>', '<link rel="stylesheet" href="/lab-missing.css"></head>'), expect: { exit: 2, error: /lab-missing\.css/ } }
  ];
}

/** Damaged copies of a good run: comparison must refuse to give a verdict. */
function damagedRuns(controlDir, root) {
  const make = (id, title, damage, error) => {
    const dir = path.join(root, id);
    fs.cpSync(controlDir, dir, { recursive: true });
    const run = JSON.parse(fs.readFileSync(path.join(dir, 'run.json'), 'utf8'));
    damage(dir, run);
    return { id, title, dir, expect: { exit: 2, error } };
  };
  const save = (dir, run) => fs.writeFileSync(path.join(dir, 'run.json'), JSON.stringify(run));
  return [
    make('result-file-missing', 'incomplete result: measurement file absent', (dir, run) => fs.rmSync(path.join(dir, run.results[0].file)), /missing or damaged file/),
    make('result-record-missing', 'incomplete result: measurement not recorded', (dir, run) => { run.results.shift(); save(dir, run); }, /missing results/),
    make('result-damaged', 'damaged result file', (dir, run) => fs.writeFileSync(path.join(dir, run.results[0].file), 'damaged'), /missing or damaged file/),
    make('manifest-truncated', 'truncated run manifest', (dir) => fs.writeFileSync(path.join(dir, 'run.json'), '{"format":1,'), /unreadable run/)
  ];
}

try {
  const { values } = parseArgs({ options: Object.fromEntries(['build', 'label', 'workspace'].map((n) => [n, { type: 'string' }])) });
  const workspace = workspaceDir(values.workspace);
  const build = loadBuild(path.join(workspace, 'builds', assertLabel(values.build)));
  const root = freshDir(path.join(workspace, 'sensitivity', assertLabel(values.label)));
  const read = (file) => fs.readFileSync(path.join(build.siteDir, file), 'utf8');

  const controlDir = path.join(root, 'reference');
  const control = await capture({ build, runDir: freshDir(controlDir), label: 'reference', scope: SCOPE });
  if (control.status !== 'complete') throw new Error(`reference run is incomplete: ${JSON.stringify(control.errors.slice(0, 3))}`);

  const rows = [];
  const judge = async (scenario, dir, run) => {
    let exit;
    let detail;
    let categories = [];
    if (run && run.status !== 'complete') {
      exit = 2;
      detail = `capture incomplete: ${[...new Set(run.errors.map((e) => e.error))].slice(0, 2).join('; ')}`;
    } else {
      try {
        const report = await compareRuns(controlDir, dir, path.join(root, `${scenario.id}-report`));
        exit = report.verdict === 'identical' ? 0 : 1;
        categories = Object.keys(report.categories);
        detail = categories.map((n) => `${n}=${report.categories[n].count}`).join(', ') || 'no differences';
      } catch (error) {
        if (!(error instanceof InvalidRun)) throw error;
        exit = 2;
        detail = `no verdict: ${error.message}`;
      }
    }
    const { expect } = scenario;
    const passed = exit === expect.exit
      && (!expect.category || categories.includes(expect.category))
      && (!expect.error || expect.error.test(detail));
    rows.push({ id: scenario.id, title: scenario.title, expected: `exit ${expect.exit}${expect.category ? `, ${expect.category}` : ''}`, exit, detail, passed });
    console.log(`${passed ? 'PASS' : 'FAIL'} ${scenario.id}: exit ${exit}; ${detail}`);
  };

  for (const scenario of scenarios(read)) {
    const dir = freshDir(path.join(root, scenario.id));
    const run = await capture({ build, variant: scenario.variant, runDir: dir, label: scenario.id, scope: SCOPE });
    await judge(scenario, dir, run);
  }
  for (const scenario of damagedRuns(controlDir, root)) await judge(scenario, scenario.dir, null);

  writeJson(path.join(root, 'sensitivity.json'), { build: build.manifest.label, commit: build.manifest.git.commit, scope: SCOPE, rows });
  fs.writeFileSync(path.join(root, 'sensitivity.md'), [
    '| Scenario | Fault | Expected | Exit | Observed | Result |', '| --- | --- | --- | --- | --- | --- |',
    ...rows.map((r) => `| ${r.id} | ${r.title} | ${r.expected} | ${r.exit} | ${r.detail.replaceAll('|', '/')} | ${r.passed ? 'PASS' : 'FAIL'} |`)
  ].join('\n') + '\n');
  const failed = rows.filter((r) => !r.passed).length;
  console.log(`${rows.length - failed}/${rows.length} scenarios behaved as expected; ${relativeToRepo(root)}`);
  process.exit(failed ? 1 : 0);
} catch (error) {
  console.error(error.stack ?? error.message);
  process.exit(2);
}
