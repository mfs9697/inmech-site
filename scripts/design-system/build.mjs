// Runs the ordinary production build (`npm run build`) and freezes its output.
//   node scripts/design-system/build.mjs --label <name> [--workspace .local/...]
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { parseArgs } from 'node:util';
import { assertLabel, freshDir, relativeToRepo, repoRoot, workspaceDir, writeJson } from './lib/fsutil.mjs';
import { gitProvenance, toolProvenance } from './lib/provenance.mjs';
import { validate } from './lib/schema.mjs';
import { snapshotBuild } from './lib/snapshot.mjs';

/** A laboratory build never carries an analytics id or a foreign site address. */
export function buildEnvironment() {
  const env = { ...process.env, PUBLIC_GOOGLE_ANALYTICS_ID: '' };
  delete env.INMECH_SITE_URL;
  return env;
}

export function freeze({ label, workspace, kind, command, outputDir }) {
  const dir = freshDir(path.join(workspaceDir(workspace), 'builds', assertLabel(label)));
  const git = gitProvenance();
  const startedAt = new Date().toISOString();
  const result = spawnSync(command, { cwd: repoRoot, env: buildEnvironment(), shell: true, encoding: 'utf8', maxBuffer: 256 * 1024 * 1024 });
  fs.writeFileSync(path.join(dir, 'build.log'), `$ ${command}\n${result.stdout ?? ''}${result.stderr ?? ''}`);
  if (result.status !== 0) throw new Error(`build failed with code ${result.status}; see ${relativeToRepo(path.join(dir, 'build.log'))}`);
  const snapshot = snapshotBuild(outputDir, path.join(dir, 'site'));
  const manifest = {
    format: 1,
    kind,
    label,
    createdAt: startedAt,
    command,
    git,
    tools: toolProvenance(),
    environment: { PUBLIC_GOOGLE_ANALYTICS_ID: 'empty', INMECH_SITE_URL: 'unset' },
    checksum: snapshot.checksum,
    routes: snapshot.routes,
    files: snapshot.files
  };
  validate('build', manifest);
  writeJson(path.join(dir, 'build.json'), manifest);
  return manifest;
}

export function report(manifest) {
  const { pages, redirects, other } = manifest.routes;
  console.log(`${manifest.kind} build "${manifest.label}" at ${manifest.git.commit.slice(0, 12)} (working tree ${manifest.git.workingTreeClean ? 'clean' : 'has changes'}, site inputs ${manifest.git.siteInputsClean ? 'clean' : 'MODIFIED'})`);
  console.log(`routes: ${pages.length} pages, ${redirects.length} redirects, ${other.length} other; files: ${manifest.files.length}; checksum ${manifest.checksum}`);
}

if (import.meta.filename === path.resolve(process.argv[1] ?? '')) {
  try {
    const { values } = parseArgs({ options: { label: { type: 'string' }, workspace: { type: 'string' } } });
    report(freeze({ ...values, kind: 'production', command: 'npm run build', outputDir: path.join(repoRoot, 'dist') }));
  } catch (error) {
    console.error(error.message);
    process.exit(2);
  }
}
