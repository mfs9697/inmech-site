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

const git = (...args) => execFileSync('git', args, { cwd: repoRoot, encoding: 'utf8' }).trim();

export function gitProvenance() {
  const status = git('status', '--porcelain', '--untracked-files=all').split('\n').filter(Boolean);
  const siteInputs = Object.fromEntries(SITE_INPUTS.map((input) => [input, git('rev-parse', `HEAD:${input}`)]));
  const dirtySiteInputs = status.filter((line) => SITE_INPUTS.some((input) => {
    const file = line.slice(3);
    return file === input || file.startsWith(`${input}/`);
  }));
  return {
    commit: git('rev-parse', 'HEAD'),
    branch: git('rev-parse', '--abbrev-ref', 'HEAD'),
    workingTreeClean: status.length === 0,
    workingTreeChanges: status,
    siteInputs,
    siteInputsClean: dirtySiteInputs.length === 0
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
