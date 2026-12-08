// Match a whole token so an identifier inside an unrelated URL is never linked.
const doiToken = /(^|[\s(\[])(?:(?:urn:)?doi:[ \t]*)?(?:(?:https?:\/\/)?(?:dx\.)?doi\.org\/)?(10\.\d{4,9}\/\S+)/giu;

function balancedDelimiters(value) {
  const stack = [];
  for (const char of value) {
    if (char === '(' || char === '[') stack.push(char);
    else if (char === ')' && stack.pop() !== '(') return false;
    else if (char === ']' && stack.pop() !== '[') return false;
  }
  return stack.length === 0;
}

function identifierText(token, opening) {
  // In a citation, an outer pair and a single sentence period are presentation.
  // An explicitly encoded terminator belongs to the identifier.
  let candidate = token;
  if (/[\p{L}\p{N}\])][.]$/u.test(candidate) && !candidate.endsWith('..')) {
    candidate = candidate.slice(0, -1);
  }
  const closing = opening === '(' ? ')' : opening === '[' ? ']' : '';
  if (closing && candidate.endsWith(closing) && !balancedDelimiters(candidate)) {
    candidate = candidate.slice(0, -1);
  }
  return candidate;
}

function canonicalHref(text) {
  // Literal query/fragment markers, markup, and ambiguous punctuation are
  // kept as text. Percent-encoded equivalents can be part of a DOI suffix.
  if (/[?#<>"\\]/u.test(text) || /[.,;:!?'"”’»…]$/u.test(text)) return null;

  let identifier;
  try {
    identifier = decodeURIComponent(text);
  } catch {
    return null;
  }
  if (!/^10\.\d{4,9}\/[\p{L}\p{N}\p{M}._;(),:/+!$&'*=~@?#<>\[\]-]+$/u.test(identifier)
    || /(?:https?:\/\/|doi:)/iu.test(identifier.slice(identifier.indexOf('/') + 1))
    || !balancedDelimiters(identifier)) return null;

  const path = identifier.replace(/[A-Z]/g, (letter) => letter.toLowerCase()).split('/');
  if (path.some((part) => part === '' || part === '.' || part === '..')) return null;
  const encoded = path.map((part) => encodeURIComponent(part)
    .replace(/[!'()*]/g, (char) => '%' + char.charCodeAt(0).toString(16).toUpperCase()));
  return 'https://doi.org/' + encoded.join('/');
}

/**
 * Return lossless text/link segments for a plain-text citation. Recognition
 * checks syntax only. Bibliographic corrections belong in the source data.
 */
export function splitPublicationDoiLinks(citation) {
  const parts = [];
  let from = 0;
  for (const match of citation.matchAll(doiToken)) {
    const [, opening, token] = match;
    const text = identifierText(token, opening);
    const href = canonicalHref(text);
    if (!href) continue;
    const start = match.index + match[0].length - token.length;
    if (start > from) parts.push({ text: citation.slice(from, start) });
    parts.push({ text, href });
    from = start + text.length;
  }
  if (from < citation.length) parts.push({ text: citation.slice(from) });
  return parts;
}
