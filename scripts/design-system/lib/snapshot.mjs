// Freezes the output of one build: files, checksums and the route inventory.
import fs from 'node:fs';
import path from 'node:path';
import { sha256, walk } from './fsutil.mjs';

// Linked documents are checksummed but not copied: a browser never loads them
// while rendering a page, and they are most of the size of the site.
export const NOT_COPIED = /\.(pdf|docx?|xlsx?|pptx?|zip|rar|djvu)$/i;

export function classifyHtml(html) {
  if (/<meta[^>]+http-equiv=["']?refresh/i.test(html)) return 'redirect';
  if (/<main[\s>]|id=["']main["']/i.test(html)) return 'page';
  return 'other';
}

export const routeOfFile = (file) => (file === 'index.html' ? '/' : `/${file.replace(/(^|\/)index\.html$/, '$1')}`);

export function discoverRoutes(files, read) {
  const routes = { pages: [], redirects: [], other: [] };
  for (const file of files) {
    if (!file.endsWith('.html')) continue;
    const html = read(file);
    const kind = classifyHtml(html);
    const route = routeOfFile(file);
    if (kind === 'page') routes.pages.push(route);
    else if (kind === 'other') routes.other.push(route);
    else routes.redirects.push({ route, target: html.match(/url=([^"'>]+)/i)?.[1] ?? null });
  }
  routes.pages.sort();
  routes.other.sort();
  routes.redirects.sort((a, b) => a.route.localeCompare(b.route));
  return routes;
}

export function manifestChecksum(files) {
  return sha256(files.map((f) => `${f.sha256}  ${f.path}`).sort().join('\n'));
}

export function snapshotBuild(sourceDir, targetDir) {
  const files = [];
  for (const file of walk(sourceDir)) {
    const data = fs.readFileSync(path.join(sourceDir, file));
    const copied = !NOT_COPIED.test(file);
    if (copied) {
      const target = path.join(targetDir, file);
      fs.mkdirSync(path.dirname(target), { recursive: true });
      fs.writeFileSync(target, data);
    }
    files.push({ path: file, sha256: sha256(data), size: data.length, copied });
  }
  const routes = discoverRoutes(files.map((f) => f.path), (f) => fs.readFileSync(path.join(sourceDir, f), 'utf8'));
  return { files, checksum: manifestChecksum(files), routes };
}
