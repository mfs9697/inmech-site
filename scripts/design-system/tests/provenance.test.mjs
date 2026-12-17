// Regression tests of build provenance against real Git. Each test makes a throwaway repository
// with placeholder files in the OS temp directory and removes it; the project tree is not touched.
//   node --test "scripts/design-system/tests/*.test.mjs"
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { gitProvenance, SITE_INPUTS } from '../lib/provenance.mjs';

const TRACKED = [
  'astro.config.mjs', 'package.json', 'package-lock.json', 'tsconfig.json',
  'src/pages/index.astro', 'src/content/Звіт за рік.md', 'public/files/старий файл.txt',
  'scripts/generate-ncutam-gallery.mjs', 'scripts/check.mjs', 'docs/опис проєкту.md'
];

function fixture(t) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'ids-lab-git-'));
  t.after(() => fs.rmSync(root, { recursive: true, force: true }));
  const git = (...args) => execFileSync('git', ['-c', 'user.name=test', '-c', 'user.email=test@example.invalid',
    '-c', 'commit.gpgsign=false', '-c', 'core.autocrlf=false', ...args], { cwd: root, stdio: 'pipe' });
  const write = (file, text) => {
    fs.mkdirSync(path.dirname(path.join(root, file)), { recursive: true });
    fs.writeFileSync(path.join(root, file), text);
  };
  git('init', '--quiet');
  write('.gitignore', '.local/\n');
  // Different contents, so that Git can tell which file a rename came from.
  for (const file of TRACKED) write(file, `${file}\n`.repeat(5));
  git('add', '--all');
  git('commit', '--quiet', '-m', 'fixture');
  return {
    git,
    write,
    append: (file) => fs.appendFileSync(path.join(root, file), 'changed\n'),
    remove: (file) => fs.rmSync(path.join(root, file)),
    move: (from, to) => {
      fs.mkdirSync(path.dirname(path.join(root, to)), { recursive: true });
      git('mv', from, to);
    },
    provenance: () => gitProvenance(root)
  };
}

/** Each scenario: what changes, and whether that makes the build inputs dirty. */
const scenario = (name, inputsClean, change) => test(name, (t) => {
  const repo = fixture(t);
  change(repo);
  const result = repo.provenance();
  assert.equal(result.siteInputsClean, inputsClean, `changes: ${JSON.stringify(result.workingTreeChanges)}`);
  assert.equal(result.workingTreeClean, false);
});

test('a clean tree is clean, and every input is identified by its committed object', (t) => {
  const result = fixture(t).provenance();
  assert.equal(result.workingTreeClean, true);
  assert.equal(result.siteInputsClean, true);
  assert.deepEqual(result.workingTreeChanges, []);
  assert.deepEqual(Object.keys(result.siteInputs), SITE_INPUTS);
  for (const id of Object.values(result.siteInputs)) assert.match(id, /^[0-9a-f]{40}$/);
});

// The first status line starts with a space when the change is not staged.
scenario('unstaged change that is the first status line', false, (r) => r.append('astro.config.mjs'));
scenario('staged change', false, (r) => { r.append('package.json'); r.git('add', 'package.json'); });
scenario('staged and then further unstaged change', false, (r) => {
  r.append('src/pages/index.astro');
  r.git('add', '--all');
  r.append('src/pages/index.astro');
});

scenario('unstaged change to a Cyrillic name with spaces', false, (r) => r.append('src/content/Звіт за рік.md'));
scenario('staged change to a Cyrillic name with spaces', false, (r) => {
  r.append('public/files/старий файл.txt');
  r.git('add', '--all');
});

scenario('new untracked file', false, (r) => r.write('src/content/нова сторінка.md', 'x'));
scenario('new staged file', false, (r) => { r.write('public/new file.txt', 'x'); r.git('add', '--all'); });
scenario('deleted file, not staged', false, (r) => r.remove('tsconfig.json'));
scenario('deleted file, staged', false, (r) => r.git('rm', '--quiet', 'public/files/старий файл.txt'));

scenario('rename inside the inputs', false, (r) => r.move('src/content/Звіт за рік.md', 'public/Звіт за рік.md'));
scenario('rename out of the inputs', false, (r) => r.move('src/content/Звіт за рік.md', 'docs/Звіт за рік.md'));
scenario('rename into the inputs', false, (r) => r.move('docs/опис проєкту.md', 'src/content/опис проєкту.md'));

scenario('changes outside the inputs, staged, unstaged and untracked', true, (r) => {
  r.append('scripts/check.mjs');
  r.append('docs/опис проєкту.md');
  r.git('add', 'docs');
  r.write('нотатки про збірку.txt', 'x');
});
scenario('rename outside the inputs', true, (r) => r.move('docs/опис проєкту.md', 'docs/новий опис.md'));
scenario('names that merely start like an input', true, (r) => {
  r.write('src-notes/a.txt', 'x');
  r.write('public.txt', 'x');
  r.write('package.json.bak', 'x');
});

test('ignored files under .local/ leave the tree clean', (t) => {
  const repo = fixture(t);
  repo.write('.local/evidence.txt', 'x');
  const result = repo.provenance();
  assert.equal(result.workingTreeClean, true);
  assert.equal(result.siteInputsClean, true);
});

test('the recorded change list keeps the status columns of its first line', (t) => {
  const repo = fixture(t);
  repo.append('astro.config.mjs');
  assert.deepEqual(repo.provenance().workingTreeChanges, [' M astro.config.mjs']);
});
