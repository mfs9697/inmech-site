// Shared file-system helpers for the design-system laboratory. No dependencies.
import { createHash } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';

export const repoRoot = path.resolve(import.meta.dirname, '../../..');
export const labRoot = path.resolve(import.meta.dirname, '..');
export const localRoot = path.join(repoRoot, '.local');

export const sha256 = (data) => createHash('sha256').update(data).digest('hex');
export const shaFile = (file) => sha256(fs.readFileSync(file));
export const posix = (p) => p.split(path.sep).join('/');
export const relativeToRepo = (p) => posix(path.relative(repoRoot, p));

/** Every output of the laboratory has to stay under .local/, which Git ignores. */
export function workspaceDir(option = '.local/design-system') {
  const dir = path.resolve(repoRoot, option);
  if (dir !== localRoot && !dir.startsWith(localRoot + path.sep)) {
    throw new Error(`workspace must be inside .local/: ${option}`);
  }
  return dir;
}

/** Evidence is never overwritten: an existing result directory is an error. */
export function freshDir(dir) {
  if (fs.existsSync(dir)) throw new Error(`refusing to overwrite existing results: ${relativeToRepo(dir)}`);
  fs.mkdirSync(dir, { recursive: true });
  return dir;
}

export function assertLabel(label) {
  if (!/^[A-Za-z0-9][A-Za-z0-9._-]*$/.test(label ?? '')) throw new Error(`invalid or missing label: ${label ?? '(none)'}`);
  return label;
}

export function walk(dir, base = dir, out = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(full, base, out);
    else out.push(posix(path.relative(base, full)));
  }
  return out.sort();
}

export function writeJson(file, value) {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, `${JSON.stringify(value, null, 1)}\n`);
}

export const readJson = (file) => JSON.parse(fs.readFileSync(file, 'utf8'));

export function writeJsonGz(file, value) {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  const data = zlib.gzipSync(JSON.stringify(value), { level: 6 });
  fs.writeFileSync(file, data);
  return sha256(data);
}

export const readJsonGz = (file) => JSON.parse(zlib.gunzipSync(fs.readFileSync(file)).toString('utf8'));
