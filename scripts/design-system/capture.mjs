// Measures a frozen build.
//   node scripts/design-system/capture.mjs --build <label> --label <run>
//     [--levels 1,2,3] [--widths 360,768,1024,1440] [--routes <regex>]
//     [--reference-date <ISO>] [--overlay <file.css>] [--concurrency 6] [--workspace .local/...]
// Exit code: 0 complete, 2 incomplete or failed.
import fs from 'node:fs';
import path from 'node:path';
import { parseArgs } from 'node:util';
import { capture } from './lib/capture.mjs';
import { assertLabel, freshDir, relativeToRepo, repoRoot, workspaceDir } from './lib/fsutil.mjs';
import { loadBuild } from './lib/site.mjs';

try {
  const { values } = parseArgs({
    options: Object.fromEntries(['build', 'label', 'levels', 'widths', 'routes', 'reference-date', 'overlay', 'concurrency', 'workspace']
      .map((name) => [name, { type: 'string' }]))
  });
  const workspace = workspaceDir(values.workspace);
  const build = loadBuild(path.join(workspace, 'builds', assertLabel(values.build)));
  const runDir = freshDir(path.join(workspace, 'runs', assertLabel(values.label)));
  const numbers = (text) => text?.split(',').map(Number);
  const run = await capture({
    build,
    runDir,
    label: values.label,
    variant: values.overlay ? { injectCss: fs.readFileSync(path.resolve(repoRoot, values.overlay), 'utf8') } : {},
    scope: {
      levels: numbers(values.levels),
      widths: numbers(values.widths),
      routes: values.routes,
      referenceDate: values['reference-date']
    },
    concurrency: Number(values.concurrency ?? 6),
    log: console.log
  });
  const ok = (list) => list.filter((item) => item.status === 'ok').length;
  console.log(`run "${run.label}": ${run.status}; ${ok(run.results)}/${run.expected.results.length} measurements, ${ok(run.interactions)}/${run.expected.interactions.length} interaction sets, ${ok(run.screenshots)}/${run.expected.screenshots.length} screenshot sets; ${run.errors.length} errors; ${run.durationSeconds} s; ${run.params.browser}`);
  console.log(`results: ${relativeToRepo(runDir)}`);
  process.exit(run.status === 'complete' ? 0 : 2);
} catch (error) {
  console.error(error.stack ?? error.message);
  process.exit(2);
}
