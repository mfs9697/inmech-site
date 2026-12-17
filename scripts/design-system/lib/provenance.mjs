// Where a build or a run came from. Only public facts: no environment values,
// no absolute paths, no user names.
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { repoRoot } from './fsutil.mjs';

/** Everything `npm run build` reads from the repository. */
export const SITE_INPUTS = [
  'src', 'public', 'astro.config.mjs', 'package.json', 'package-lock.json',
  'tsconfig.json', 'scripts/generate-ncutam-gallery.mjs'
];

export function gitProvenance(root = repoRoot) {
  const run = (...args) => execFileSync('git', args, { cwd: root, encoding: 'utf8' });
  const git = (...args) => run(...args).trim();
  // Status lines must not be trimmed: a leading space is the "not staged" column.
  const status = (...paths) => run('status', '--porcelain=v1', '--untracked-files=all', '--', ...paths).split('\n').filter(Boolean);
  const changes = status();
  const siteInputs = Object.fromEntries(SITE_INPUTS.map((input) => [input, git('rev-parse', `HEAD:${input}`)]));
  return {
    commit: git('rev-parse', 'HEAD'),
    branch: git('rev-parse', '--abbrev-ref', 'HEAD'),
    workingTreeClean: changes.length === 0,
    workingTreeChanges: changes,
    siteInputs,
    // Git applies the pathspec itself: no path is parsed here, so quoting and renames cannot mislead.
    siteInputsClean: status(...SITE_INPUTS).length === 0
  };
}

export function toolProvenance() {
  const astro = JSON.parse(fs.readFileSync(path.join(repoRoot, 'node_modules/astro/package.json'), 'utf8')).version;
  return {
    node: process.version,
    astro,
    platform: process.platform,
    arch: process.arch,
    hostTimeZone: Intl.DateTimeFormat().resolvedOptions().timeZone
  };
}
