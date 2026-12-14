// Removes build-technical noise (Astro scope ids, hashed asset names, server
// origin) without hiding real changes: an asset reference is replaced by the
// checksum of the file it points to, so changed bytes stay visible.
import { sha256 } from './fsutil.mjs';

export function normalizeScopeIds(text) {
  return text
    .replace(/data-astro-cid-[a-z0-9]+/gi, 'data-astro-cid-*')
    .replace(/\bastro-[A-Z0-9]{6,10}\b/g, 'astro-*');
}

/**
 * @param {string} url a URL or path found in the page
 * @param {string} origin the laboratory server origin
 * @param {Map<string, string>} assets build path ("images/a.png") -> sha256
 */
export function normalizeUrl(url, origin, assets) {
  let value = url.startsWith(origin) ? url.slice(origin.length) || '/' : url;
  if (!value.startsWith('/') || value.startsWith('//')) return value;
  const [, pathname, suffix = ''] = value.match(/^([^?#]*)([?#].*)?$/);
  let key;
  try { key = decodeURIComponent(pathname).slice(1); } catch { key = pathname.slice(1); }
  const hash = assets.get(key);
  // Pages keep their address; every other file is identified by its content.
  if (hash && !key.endsWith('.html')) {
    const stable = pathname.startsWith('/_astro/') ? '/_astro/*' : pathname;
    return `${stable}@${hash.slice(0, 16)}${suffix}`;
  }
  return value;
}

export function normalizeCssText(css, origin, assets) {
  return normalizeScopeIds(css)
    .replaceAll('\r\n', '\n')
    .replace(/url\((["']?)([^"')]+)\1\)/g, (_, quote, url) => `url(${quote}${normalizeUrl(url, origin, assets)}${quote})`);
}

/** Applies URL normalisation inside a computed value such as background-image. */
export function normalizeStyleValue(value, origin, assets) {
  return value.includes('url(') ? normalizeCssText(value, origin, assets) : value;
}

export const shortHash = (text) => sha256(text).slice(0, 16);
