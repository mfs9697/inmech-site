// A "virtual build": a frozen build plus optional laboratory-only variations.
// The control snapshot on disk is never modified. Served on loopback only.
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { readJson, repoRoot, sha256, shaFile } from './fsutil.mjs';
import { discoverRoutes } from './snapshot.mjs';
import { validate } from './schema.mjs';

const TYPES = {
  '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript',
  '.mjs': 'text/javascript', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png',
  '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp', '.avif': 'image/avif',
  '.gif': 'image/gif', '.ico': 'image/x-icon', '.woff': 'font/woff', '.woff2': 'font/woff2',
  '.xml': 'application/xml', '.txt': 'text/plain; charset=utf-8'
};

export function loadBuild(dir, { verify = true } = {}) {
  const manifest = readJson(path.join(dir, 'build.json'));
  validate('build', manifest);
  const siteDir = path.join(dir, 'site');
  if (verify) {
    for (const file of manifest.files) {
      if (!file.copied) continue;
      const full = path.join(siteDir, file.path);
      if (!fs.existsSync(full) || shaFile(full) !== file.sha256) throw new Error(`build snapshot is damaged: ${file.path}`);
    }
  }
  return { dir, siteDir, manifest };
}

/**
 * @param variant {override?: Record<string,string>, remove?: string[], fail?: string[], injectCss?: string}
 */
export function makeSite(build, variant = {}) {
  const override = new Map(Object.entries(variant.override ?? {}));
  const removed = new Set(variant.remove ?? []);
  const failing = new Set(variant.fail ?? []);
  const known = new Map(build.manifest.files.map((f) => [f.path, f]));
  const fallbacks = build.manifest.kind === 'preview' ? [path.join(repoRoot, 'public')] : [];
  const assets = new Map(build.manifest.files.map((f) => [f.path, f.sha256]));
  for (const [file, content] of override) assets.set(file, sha256(content));
  for (const file of removed) assets.delete(file);

  const injected = variant.injectCss ? `<style data-overlay>${variant.injectCss}</style>` : '';

  function resolve(urlPath) {
    let file;
    try { file = decodeURIComponent(urlPath).replace(/^\/+/, ''); } catch { return { status: 400 }; }
    if (file.split('/').includes('..')) return { status: 403 };
    if (file === '' || file.endsWith('/')) file += 'index.html';
    else if (!known.has(file) && !override.has(file) && known.has(`${file}/index.html`)) file += '/index.html';
    if (failing.has(file)) return { status: 500 };
    if (removed.has(file)) return { status: 404 };
    const type = TYPES[path.extname(file).toLowerCase()] ?? 'application/octet-stream';
    let body = null;
    if (override.has(file)) body = Buffer.from(override.get(file));
    else if (known.get(file)?.copied) body = fs.readFileSync(path.join(build.siteDir, file));
    else {
      for (const root of fallbacks) {
        const full = path.join(root, file);
        if (full.startsWith(root + path.sep) && fs.existsSync(full) && fs.statSync(full).isFile()) {
          body = fs.readFileSync(full);
          assets.set(file, sha256(body));
          break;
        }
      }
    }
    if (!body) return { status: 404 };
    if (injected && type.startsWith('text/html')) {
      body = Buffer.from(body.toString('utf8').replace('</head>', `${injected}</head>`));
    }
    return { status: 200, type, body };
  }

  const routes = () => {
    const files = [...new Set([...known.keys(), ...override.keys()])].filter((f) => !removed.has(f)).sort();
    return discoverRoutes(files, (f) => override.get(f) ?? fs.readFileSync(path.join(build.siteDir, f), 'utf8'));
  };

  return { resolve, routes, assets };
}

export async function serve(site) {
  const server = http.createServer((request, response) => {
    const result = site.resolve(new URL(request.url, 'http://127.0.0.1').pathname);
    if (result.status !== 200) {
      response.writeHead(result.status, { 'content-type': 'text/plain' });
      return response.end(String(result.status));
    }
    response.writeHead(200, { 'content-type': result.type, 'cache-control': 'no-store' });
    response.end(result.body);
  });
  await new Promise((resolve, reject) => {
    server.once('error', reject);
    server.listen(0, '127.0.0.1', resolve);
  });
  return {
    origin: `http://127.0.0.1:${server.address().port}`,
    close: () => new Promise((resolve) => { server.closeAllConnections(); server.close(resolve); })
  };
}
