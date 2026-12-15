// Functions that run inside the measured page. Each one is serialised with
// Function.prototype.toString, so it must not use anything outside its body.

/** Waits until resources are loaded and the geometry stops changing. */
export async function stabilize() {
  const frame = () => new Promise((resolve) => {
    const timer = setTimeout(resolve, 100);
    requestAnimationFrame(() => requestAnimationFrame(() => { clearTimeout(timer); resolve(); }));
  });
  const problems = [];
  await document.fonts.ready;
  for (const image of document.images) image.loading = 'eager';
  // Walk the page so that observers (lazy cards) run.
  for (let y = 0; y < document.documentElement.scrollHeight; y += window.innerHeight) {
    window.scrollTo({ top: y, behavior: 'instant' });
    await frame();
  }
  const started = Date.now();
  for (;;) {
    const waiting = [...document.images].filter((image) => !image.complete);
    if (!waiting.length) break;
    if (Date.now() - started > 20000) { problems.push(`images still loading: ${waiting.length}`); break; }
    await new Promise((resolve) => setTimeout(resolve, 100));
  }
  window.scrollTo({ top: 0, behavior: 'instant' });
  let previous = '';
  let equal = 0;
  const deadline = Date.now() + 20000;
  while (equal < 3) {
    await frame();
    await new Promise((resolve) => setTimeout(resolve, 60));
    const root = document.documentElement;
    const current = `${document.getElementsByTagName('*').length} ${root.scrollHeight} ${root.scrollWidth}`;
    equal = current === previous ? equal + 1 : 0;
    previous = current;
    if (Date.now() > deadline) { problems.push('geometry did not stabilise'); break; }
  }
  for (const animation of document.getAnimations()) {
    try { animation.finish(); } catch { /* infinite animation */ }
  }
  return problems;
}

/**
 * For screenshots only, after all measurements. Chrome rasterises a sticky or
 * backdrop-filtered layer at a randomly rounded subpixel offset, so identical
 * pages differ by one pixel row. At scroll position 0 such an element looks the
 * same in normal flow. Both properties are still compared as computed styles.
 */
export async function flattenCompositedLayers() {
  const affected = [];
  for (const element of document.querySelectorAll('body *')) {
    const style = getComputedStyle(element);
    const sticky = style.position === 'sticky';
    const filtered = style.backdropFilter !== 'none';
    if (!sticky && !filtered) continue;
    if (sticky) {
      // Offsets mean "stick here" for sticky and "move by" for relative.
      element.style.setProperty('position', 'relative', 'important');
      for (const side of ['top', 'right', 'bottom', 'left']) element.style.setProperty(side, 'auto', 'important');
    }
    if (filtered) element.style.setProperty('backdrop-filter', 'none', 'important');
    const classes = [...element.classList].filter((name) => !name.startsWith('astro-'));
    affected.push(`${element.tagName.toLowerCase()}${classes.map((name) => `.${name}`).join('')}`);
  }
  // Repaint from scratch: raster left over from the previous layer tree keeps
  // its old rounding.
  const root = document.documentElement;
  const display = root.style.display;
  root.style.display = 'none';
  void root.offsetHeight;
  root.style.display = display;
  window.scrollTo({ top: 0, behavior: 'instant' });
  await new Promise((resolve) => {
    const timer = setTimeout(resolve, 200);
    requestAnimationFrame(() => requestAnimationFrame(() => { clearTimeout(timer); resolve(); }));
  });
  return affected;
}

/** Horizontal overflow as the browser renders the page right now. */
export function overflow() {
  const width = document.documentElement.clientWidth;
  return Math.max(0, document.documentElement.scrollWidth - width);
}

/**
 * content-visibility: auto makes off-screen geometry depend on rendering
 * history. It is switched off for measurement; the affected elements are listed.
 */
export function revealDeferredContent() {
  const affected = [];
  for (const element of document.querySelectorAll('body *')) {
    if (getComputedStyle(element).contentVisibility === 'auto') {
      affected.push(`${element.tagName.toLowerCase()}.${String(element.className).trim().split(/\s+/).join('.')}`);
    }
  }
  if (affected.length) {
    const style = document.createElement('style');
    style.dataset.lab = '';
    style.textContent = '*{content-visibility:visible !important}';
    document.head.append(style);
  }
  return affected;
}

export function collect(props) {
  const root = document.documentElement;
  const width = root.clientWidth;
  const round = (value) => Math.round(value * 100) / 100;
  const skip = new Set(['SCRIPT', 'STYLE', 'TEMPLATE', 'NOSCRIPT']);
  const clean = (text) => text.replace(/\s+/g, ' ').trim();

  const styleIndex = new Map();
  const styles = [];
  const styleId = (computed) => {
    const values = props.map((name) => computed.getPropertyValue(name));
    const key = values.join('\u0001');
    if (!styleIndex.has(key)) { styleIndex.set(key, styles.length); styles.push(values); }
    return styleIndex.get(key);
  };
  const signature = (element) => {
    const classes = [...element.classList].filter((name) => !name.startsWith('astro-'));
    return `${element.tagName.toLowerCase()}${classes.map((name) => `.${name}`).join('')}${element.id ? `#${element.id}` : ''}`;
  };

  const elements = [];
  const nodes = [];
  const visit = (element, depth) => {
    if (skip.has(element.tagName) || element.dataset?.lab !== undefined) return;
    const computed = getComputedStyle(element);
    const box = element.getBoundingClientRect();
    const record = {
      d: depth,
      s: signature(element),
      y: styleId(computed),
      r: [round(box.x + window.scrollX), round(box.y + window.scrollY), round(box.width), round(box.height)]
    };
    const text = clean([...element.childNodes].filter((n) => n.nodeType === 3).map((n) => n.textContent).join(' '));
    if (text) record.t = text;
    const attributes = {};
    for (const { name, value } of element.attributes) {
      if (name === 'class' || name === 'id' || name === 'loading' || name.startsWith('data-astro-')) continue;
      attributes[name] = value;
    }
    if (element.tagName === 'IMG') {
      attributes[':current'] = element.currentSrc;
      attributes[':natural'] = `${element.naturalWidth}x${element.naturalHeight}`;
    }
    if (Object.keys(attributes).length) record.a = attributes;
    for (const pseudo of ['::before', '::after', '::marker']) {
      if (pseudo === '::marker' && computed.display !== 'list-item') continue;
      const generated = getComputedStyle(element, pseudo);
      const content = generated.getPropertyValue('content');
      if (pseudo !== '::marker' && (content === 'none' || content === 'normal')) continue;
      (record.p ??= {})[pseudo] = [content, styleId(generated)];
    }
    elements.push(record);
    nodes.push(element);
    if (element.tagName.toLowerCase() === 'svg') { record.v = element.innerHTML; return; }
    if (element.tagName === 'HEAD') return;
    for (const child of element.children) visit(child, depth + 1);
  };
  elements.length = 0;
  visit(root, 0);
  window.__lab = { nodes, index: new Map(nodes.map((node, i) => [node, i])) };

  const visible = (element) => {
    const box = element.getBoundingClientRect();
    const computed = getComputedStyle(element);
    return box.width > 0 && box.height > 0 && computed.visibility !== 'hidden' && computed.display !== 'none';
  };

  // Text contrast inputs; the ratios are computed outside the page.
  const stackIndex = new Map();
  const stacks = [];
  const text = [];
  const longLines = [];
  nodes.forEach((element, i) => {
    if (element.closest('head, .skip-link, [aria-hidden="true"], option, select, [disabled], .submenu')) return;
    if (![...element.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim().length > 1)) return;
    if (!visible(element)) return;
    const box = element.getBoundingClientRect();
    if (box.right < 0 || box.left > width) return;
    const layers = [];
    let opacity = 1;
    for (let node = element; node; node = node.parentElement) {
      const computed = getComputedStyle(node);
      opacity *= Number(computed.opacity);
      const color = computed.backgroundColor;
      const image = computed.backgroundImage;
      if (image !== 'none' || !/^rgba\(.*, 0\)$/.test(color)) layers.unshift({ color, image });
    }
    const key = JSON.stringify(layers);
    if (!stackIndex.has(key)) { stackIndex.set(key, stacks.length); stacks.push(layers); }
    const computed = getComputedStyle(element);
    text.push({
      i,
      color: computed.color,
      size: parseFloat(computed.fontSize),
      weight: Number(computed.fontWeight),
      opacity: round(opacity),
      stack: stackIndex.get(key)
    });
  });

  for (const element of document.querySelectorAll('p, li, dd, blockquote')) {
    if (!visible(element) || element.querySelector('p, li, div, ul, ol')) continue;
    const content = clean(element.textContent);
    if (content.length < 160) continue;
    const range = document.createRange();
    range.selectNodeContents(element);
    const tops = [...new Set([...range.getClientRects()].filter((r) => r.width > 1).map((r) => Math.round(r.top / 8)))].sort((a, b) => a - b);
    const lines = tops.filter((top, i) => i === 0 || top - tops[i - 1] > 1).length || 1;
    longLines.push({ i: window.__lab.index.get(element), lines, cpl: Math.round(content.length / lines) });
  }

  const offenders = [];
  if (root.scrollWidth - width > 1) {
    const scrolls = (element) => {
      for (let p = element.parentElement; p && p !== document.body; p = p.parentElement) {
        if (/(auto|scroll|hidden|clip)/.test(getComputedStyle(p).overflowX)) return true;
      }
      return false;
    };
    for (const element of document.querySelectorAll('body *')) {
      const box = element.getBoundingClientRect();
      if (box.right > width + 1 && visible(element) && !scrolls(element) && !(element.parentElement.getBoundingClientRect().right > width + 1)) {
        offenders.push(`${signature(element)} right=${Math.round(box.right)}`);
      } else if (element.scrollWidth - element.clientWidth > 1 && element.clientWidth > 0 && visible(element) && !scrolls(element)
        && getComputedStyle(element).overflowX === 'visible' && [...element.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim())) {
        // The box fits, but its own text runs out of it.
        offenders.push(`${signature(element)} text spills by ${element.scrollWidth - element.clientWidth}`);
      }
    }
  }

  const sheets = [...document.styleSheets]
    .filter((sheet) => sheet.ownerNode?.dataset?.lab === undefined)
    .map((sheet) => {
      const rules = (list) => [...list.cssRules].map((rule) => (rule.styleSheet ? rules(rule.styleSheet) : rule.cssText)).join('\n');
      return { name: sheet.href ? new URL(sheet.href).pathname : 'inline', text: rules(sheet) };
    });

  return {
    title: document.title,
    lang: root.lang,
    head: [...document.head.querySelectorAll('meta, link:not([rel="stylesheet"])')].map((node) =>
      Object.fromEntries([...node.attributes].filter((a) => !a.name.startsWith('data-astro-')).map((a) => [a.name, a.value]))),
    scripts: [...document.scripts].map((script) => (script.src ? { src: script.src } : { inline: script.textContent })),
    sheets,
    styles,
    elements,
    stacks,
    text,
    longLines,
    scrollWidth: root.scrollWidth,
    clientWidth: width,
    offenders
  };
}

// --- Interactive states ------------------------------------------------------

/** Lists focusable elements with their resting style, before any key is pressed. */
export function restingStyles(props) {
  const nodes = [...document.querySelectorAll('a[href], area[href], button, input, select, textarea, summary, iframe, [tabindex]')]
    .filter((node) => node.tabIndex >= 0);
  window.__rest = new Map(nodes.map((node) => {
    const computed = getComputedStyle(node);
    return [node, props.map((name) => computed.getPropertyValue(name))];
  }));
  window.__seen = new Map();
  return nodes.length;
}

/**
 * Describes the focused element. Returns null once focus leaves the document and
 * { repeat: tag } when the focused element was already recorded.
 */
export function focusStop({ props, selectors }) {
  for (const animation of document.getAnimations()) {
    try { animation.finish(); } catch { /* infinite animation */ }
  }
  const element = document.activeElement;
  if (!element || element === document.body || element === document.documentElement) return null;
  if (window.__seen.has(element)) return { repeat: element.tagName };
  window.__seen.set(element, window.__seen.size);
  const computed = getComputedStyle(element);
  const values = props.map((name) => computed.getPropertyValue(name));
  const rest = window.__rest.get(element);
  const layers = (from) => {
    const list = [];
    for (let node = from; node; node = node.parentElement) {
      const style = getComputedStyle(node);
      if (style.backgroundImage !== 'none' || !/^rgba\(.*, 0\)$/.test(style.backgroundColor)) {
        list.unshift({ color: style.backgroundColor, image: style.backgroundImage });
      }
    }
    return list;
  };
  const describe = (node) => {
    const classes = [...node.classList].filter((name) => !name.startsWith('astro-'));
    return `${node.tagName.toLowerCase()}${classes.map((name) => `.${name}`).join('')}${node.id ? `#${node.id}` : ''}`;
  };
  // Some cards draw the ring around themselves (:has(:focus-visible)).
  let ancestor = null;
  for (let node = element.parentElement; node && node !== document.body; node = node.parentElement) {
    const style = getComputedStyle(node);
    if (style.outlineStyle === 'none' || !parseFloat(style.outlineWidth)) continue;
    ancestor = {
      element: describe(node),
      outline: `${style.outlineWidth} ${style.outlineStyle} ${style.outlineColor} offset ${style.outlineOffset}`,
      color: style.outlineColor,
      outside: layers(node.parentElement)
    };
    break;
  }
  return {
    element: describe(element),
    ancestor,
    label: (element.getAttribute('aria-label') || element.textContent || element.getAttribute('name') || '').replace(/\s+/g, ' ').trim().slice(0, 80),
    href: element.getAttribute('href'),
    values,
    changed: rest ? props.filter((name, i) => rest[i] !== values[i]) : null,
    outside: layers(element.parentElement),
    own: layers(element),
    matches: selectors.filter((selector) => element.matches(selector))
  };
}

/** Visible, enabled focusable elements that the keyboard traversal never visited. */
export function unreached() {
  return [...window.__rest.keys()]
    .filter((node) => !window.__seen.has(node) && !node.matches(':disabled') && !node.closest('[inert]')
      && node.getClientRects().length && node.checkVisibility({ visibilityProperty: true }))
    .map((node) => `${node.tagName.toLowerCase()} ${(node.getAttribute('href') || node.textContent || node.getAttribute('name') || '').replace(/\s+/g, ' ').trim().slice(0, 80)}`);
}

/** Marks up to `limit` distinct interactive elements for forced :hover. */
export function markHoverTargets(limit) {
  const seen = new Set();
  const targets = [];
  for (const element of document.querySelectorAll('a[href], button, summary, input, select, .site-card, .card, .news-card')) {
    const box = element.getBoundingClientRect();
    if (!box.width || !box.height) continue;
    const classes = [...element.classList].filter((name) => !name.startsWith('astro-'));
    const key = `${element.tagName.toLowerCase()}${classes.map((name) => `.${name}`).join('')} in ${element.parentElement.tagName.toLowerCase()}.${element.parentElement.classList[0] ?? ''}`;
    if (seen.has(key)) continue;
    seen.add(key);
    element.dataset.labHover = String(targets.length);
    targets.push(key);
    if (targets.length >= limit) break;
  }
  return targets;
}

export function styleOf({ selector, props }) {
  for (const animation of document.getAnimations()) {
    try { animation.finish(); } catch { /* infinite animation */ }
  }
  const element = document.querySelector(selector);
  const computed = getComputedStyle(element);
  return props.map((name) => computed.getPropertyValue(name));
}

export function motionSummary() {
  let transitions = 0;
  for (const element of document.querySelectorAll('body *')) {
    if (getComputedStyle(element).transitionDuration.split(',').some((v) => parseFloat(v) > 0)) transitions++;
  }
  return {
    reduce: matchMedia('(prefers-reduced-motion: reduce)').matches,
    scrollBehavior: getComputedStyle(document.documentElement).scrollBehavior,
    elementsWithTransition: transitions
  };
}

/** Block order, headings and reference links of a reference composition. */
export function composition(selectors) {
  const blocks = [];
  for (const element of document.querySelectorAll(selectors.join(','))) {
    const box = element.getBoundingClientRect();
    blocks.push({
      selector: selectors.find((selector) => element.matches(selector)),
      top: Math.round(box.top + window.scrollY),
      left: Math.round(box.left),
      width: Math.round(box.width),
      height: Math.round(box.height),
      items: element.children.length
    });
  }
  const link = (a) => ({ href: a.getAttribute('href'), text: a.textContent.replace(/\s+/g, ' ').trim(), target: a.target, rel: a.rel });
  return {
    missing: selectors.filter((selector) => !document.querySelector(selector)),
    blocks,
    headings: [...document.querySelectorAll('main h1, main h2, main h3, main h4')].map((h) => `${h.tagName.toLowerCase()} ${h.textContent.replace(/\s+/g, ' ').trim()}`),
    doiLinks: [...document.querySelectorAll('main a[href*="doi.org/"]')].map(link),
    sourceLinks: [...document.querySelectorAll('.savin-source-link')].map(link)
  };
}
