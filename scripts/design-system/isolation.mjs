// Checks that laboratory material is not part of a production build.
//   node scripts/design-system/isolation.mjs --build <production label> --preview <preview label> [--workspace .local/...]
// The preview build is the positive control: the same search must find the
// markers there. Exit code: 0 isolated, 1 leak or blind check, 2 could not run.
import fs from 'node:fs';
import path from 'node:path';
import { parseArgs } from 'node:util';
import { assertLabel, workspaceDir } from './lib/fsutil.mjs';
import { loadBuild } from './lib/site.mjs';

const MARKERS = [/ids-lab/i, /IDS Lab/, /lab-parent-|lab-center|lab-frame|lab-wrap|lab-scroll|lab-panel-padded|lab-auto-grid/, /scripts\/design-system/];
const TEXT = /\.(html|css|js|mjs|json|xml|txt|svg)$/i;

function findings(build) {
  const found = [];
  for (const file of build.manifest.files) {
    const hit = (text) => MARKERS.find((marker) => marker.test(text));
    let marker = hit(file.path);
    if (!marker && file.copied && TEXT.test(file.path)) marker = hit(fs.readFileSync(path.join(build.siteDir, file.path), 'utf8'));
    if (marker) found.push(`${file.path} (${marker})`);
  }
  return found;
}

try {
  const { values } = parseArgs({ options: Object.fromEntries(['build', 'preview', 'workspace'].map((n) => [n, { type: 'string' }])) });
  const workspace = workspaceDir(values.workspace);
  const load = (label) => loadBuild(path.join(workspace, 'builds', assertLabel(label)));
  const production = load(values.build);
  const preview = load(values.preview);
  if (production.manifest.kind !== 'production' || preview.manifest.kind !== 'preview') throw new Error('expected one production and one preview build');
  const leaks = findings(production);
  const control = findings(preview);
  const sitemaps = production.manifest.files.filter((f) => /sitemap.*\.xml$/.test(f.path));
  if (!sitemaps.length) throw new Error('the production build has no sitemap to check');
  console.log(`production: ${production.manifest.files.length} files, ${sitemaps.length} sitemap files, ${leaks.length} with laboratory markers`);
  console.log(`positive control (preview): ${control.length} of ${preview.manifest.files.length} files with markers`);
  leaks.slice(0, 20).forEach((leak) => console.log(`  LEAK ${leak}`));
  process.exit(leaks.length || !control.length ? 1 : 0);
} catch (error) {
  console.error(error.message);
  process.exit(2);
}
