import assert from 'node:assert/strict';
import test from 'node:test';
import { splitPublicationDoiLinks } from '../src/utils/publication-doi.mjs';

const cases = [
  ['plain citation', 'Journal, 2026. Vol. 62 (1), pp. 45–56.', []],
  ['canonical URL', 'https://doi.org/10.1007/s10778-026-01421-5', ['10.1007/s10778-026-01421-5']],
  ['ASCII case in identifier', 'https://doi.org/10.1023/A:1024983219491.', ['10.1023/a%3A1024983219491']],
  ['bare identifier', '10.1007/s10778-016-0730-1', ['10.1007/s10778-016-0730-1']],
  ['label without space', 'doi:10.1007/book_25', ['10.1007/book_25']],
  ['legacy resolver', 'http://dx.doi.org/10.1007/978-3-031-04548-6_25', ['10.1007/978-3-031-04548-6_25']],
  ['resolver without scheme', 'DOI: doi.org/10.1007/book_25', ['10.1007/book_25']],
  ['sentence period', 'DOI: 10.1234/example. Ending.', ['10.1234/example']],
  ['encoded literal period', 'DOI: 10.1234/example%2E.', ['10.1234/example.']],
  ['complex suffix', 'DOI: 10.17721/1812-5409.2023/2.17.', ['10.17721/1812-5409.2023/2.17']],
  ['parentheses inside and outside', '(https://doi.org/10.32918/nrs.2020.4(88).07).', ['10.32918/nrs.2020.4%2888%29.07']],
  ['legacy special symbols', '10.1234/a(1)%3C2%3E;foo+bar%23q%3Fx.', ['10.1234/a%281%29%3C2%3E%3Bfoo%2Bbar%23q%3Fx']],
  ['several DOI tokens', 'DOI: 10.1234/a. doi:10.56789/b', ['10.1234/a', '10.56789/b']],
  ['Ostos original and translation', 'Прикладна механіка. 2026. 62(1), 45–56. Англомовна версія: International Applied Mechanics. 62(1), 48–60. https://doi.org/10.1007/s10778-026-01421-5.', ['10.1007/s10778-026-01421-5']],
  ['Dekret original and translation', 'Прикладна механіка. 2016. 52(1), 3–77. English edition: International Applied Mechanics. 52(1), 1–48. https://doi.org/10.1007/s10778-016-0730-1.', ['10.1007/s10778-016-0730-1']],
  ['preserves source digits', '10.1007/978-3-031-04548-6_256.', ['10.1007/978-3-031-04548-6_256']],
  ['long identifier', `10.1234/${'a'.repeat(240)}`, [`10.1234/${'a'.repeat(240)}`]],
  ['ambiguous terminal punctuation', 'DOI: 10.1234/example; 10.1234/other.. 10.1234/unpaired)', []],
  ['malformed percent encoding', 'doi:10.1234/abc%X0', []],
  ['unrelated hosts and schemes', 'https://doi.org.evil.test/10.1234/a javascript:10.1234/b https://doi.org@evil.test/10.1234/c', []],
  ['literal URL parameters', 'https://doi.org/10.1234/a?q=x#target', []],
  ['path normalization and controls', 'https://doi.org/10.1234/a/%2e%2e/b 10.1234/a%00b', []],
  ['markup as literal text', '<script>alert(1)</script> DOI: 10.1234/example <img onerror="alert(2)">', ['10.1234/example']],
  ['markup fused with token', 'DOI: 10.1234/example<script>alert(1)</script>', []],
];

for (const [label, citation, identifiers] of cases) {
  test(label, () => {
    const parts = splitPublicationDoiLinks(citation);
    assert.equal(parts.map((p) => p.text).join(''), citation);
    assert.deepEqual(parts.flatMap((p) => p.href ? [p.href] : []),
      identifiers.map((id) => 'https://doi.org/' + id));
    for (const { text, href } of parts.filter((p) => p.href)) {
      const url = new URL(href);
      assert.equal(url.origin, 'https://doi.org');
      assert.equal(url.search + url.hash, '');
      assert.equal(decodeURIComponent(url.pathname.slice(1)), decodeURIComponent(text).replace(/[A-Z]/g, (letter) => letter.toLowerCase()));
    }
  });
}
