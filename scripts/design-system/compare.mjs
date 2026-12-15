// Compares two complete runs.
//   node scripts/design-system/compare.mjs --baseline <run> --candidate <run> [--label <report>] [--workspace .local/...]
// Exit code: 0 identical, 1 differences found, 2 no verdict (invalid or incomplete data).
import path from 'node:path';
import { parseArgs } from 'node:util';
import { compareRuns } from './lib/compare.mjs';
import { assertLabel, freshDir, relativeToRepo, workspaceDir } from './lib/fsutil.mjs';

try {
  const { values } = parseArgs({
    options: Object.fromEntries(['baseline', 'candidate', 'label', 'workspace'].map((name) => [name, { type: 'string' }]))
  });
  const workspace = workspaceDir(values.workspace);
  const [baseline, candidate] = [values.baseline, values.candidate].map((label) => path.join(workspace, 'runs', assertLabel(label)));
  const out = freshDir(path.join(workspace, 'reports', assertLabel(values.label ?? `${values.baseline}__${values.candidate}`)));
  const report = await compareRuns(baseline, candidate, out);
  console.log(`${report.verdict}: ${report.compared.results} measurements, ${report.compared.interactions} interaction sets, ${report.compared.screenshots} screenshot sets`);
  for (const [name, category] of Object.entries(report.categories)) console.log(`  ${name}: ${category.count} (${category.affected} route@width)`);
  for (const line of report.information) console.log(`  note: ${line}`);
  console.log(`report: ${relativeToRepo(out)}`);
  process.exit(report.verdict === 'identical' ? 0 : 1);
} catch (error) {
  console.error(`no verdict: ${error.message}`);
  process.exit(2);
}
