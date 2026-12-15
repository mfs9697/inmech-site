// Measures one frozen build (or a variant of it) in Chrome.
import fs from 'node:fs';
import path from 'node:path';
import * as config from '../config.mjs';
import { launchChrome } from './cdp.mjs';
import { flattenBackground, parseColor, ratio, requiredRatio, worstRatio } from './contrast.mjs';
import { labRoot, sha256, writeJson, writeJsonGz } from './fsutil.mjs';
import { normalizeCssText, normalizeScopeIds, normalizeStyleValue, normalizeUrl, shortHash } from './normalize.mjs';
import * as probe from './probe.mjs';
import { validate } from './schema.mjs';
import { makeSite, serve } from './site.mjs';

const MEASURING_CODE = ['config.mjs', 'lib/capture.mjs', 'lib/cdp.mjs', 'lib/contrast.mjs', 'lib/normalize.mjs', 'lib/probe.mjs', 'lib/site.mjs'];
/** Line endings are ignored so that the same checkout gives the same hash on any system. */
export const labCodeHash = () => shortHash(MEASURING_CODE
  .map((file) => fs.readFileSync(path.join(labRoot, file), 'utf8').replace(/\r\n/g, '\n'))
  .join('\0'));

const call = (fn, arg) => `(${fn})(${arg === undefined ? '' : JSON.stringify(arg)})`;
const URL_ATTRIBUTES = new Set(['href', 'src', ':current', 'poster', 'data', 'action', 'data-src']);
export const key = (route, width) => `${route}@${width}`;
const fileStem = (route, width) => `${sha256(route).slice(0, 16)}-${width}`;

function dateScript(referenceDate) {
  // The clock starts at the reference date and then runs normally.
  return `(() => {
    const offset = ${Date.parse(referenceDate)} - Date.now();
    const Real = Date;
    class LabDate extends Real {
      constructor(...args) { if (args.length) super(...args); else super(Real.now() + offset); }
      static now() { return Real.now() + offset; }
    }
    globalThis.Date = LabDate;
  })();`;
}

async function openTab(browser, origin, params) {
  const tab = await browser.newTarget();
  const state = { requests: new Map(), failures: [], pageErrors: [], blocked: new Set(), status: null, frameId: null };
  tab.on('Fetch.requestPaused', ({ requestId, request }) => {
    if (request.url.startsWith(`${origin}/`) || request.url.startsWith('data:')) {
      tab.send('Fetch.continueRequest', { requestId }).catch(() => {});
    } else {
      // External traffic never leaves the machine; the page gets an empty reply.
      try { state.blocked.add(new URL(request.url).host); } catch { state.blocked.add('(invalid)'); }
      tab.send('Fetch.fulfillRequest', { requestId, responseCode: 204 }).catch(() => {});
    }
  });
  tab.on('Network.requestWillBeSent', ({ requestId, request }) => state.requests.set(requestId, request.url));
  tab.on('Network.responseReceived', ({ response, type, frameId }) => {
    if (type === 'Document' && frameId === state.frameId) state.status = response.status;
    else if (response.url.startsWith(origin) && response.status >= 400) state.failures.push(`${response.status} ${response.url.slice(origin.length)}`);
  });
  tab.on('Network.loadingFailed', ({ requestId, errorText, canceled }) => {
    const url = state.requests.get(requestId);
    if (!canceled && url?.startsWith(origin)) state.failures.push(`${errorText} ${url.slice(origin.length)}`);
  });
  tab.on('Runtime.exceptionThrown', ({ exceptionDetails }) => {
    const text = exceptionDetails.exception?.description ?? exceptionDetails.text;
    state.pageErrors.push(text.split('\n')[0].replaceAll(origin, '{origin}'));
  });

  for (const domain of ['Page', 'Runtime', 'Network', 'DOM', 'CSS']) await tab.send(`${domain}.enable`);
  await tab.send('Fetch.enable', { patterns: [{ urlPattern: '*' }] });
  await tab.send('Network.setCacheDisabled', { cacheDisabled: true });
  await tab.send('Emulation.setTimezoneOverride', { timezoneId: params.timeZone }).catch((error) => {
    // Tabs can share a renderer; the page reports its zone and it is verified.
    if (!/already in effect/i.test(error.message)) throw error;
  });
  await tab.send('Emulation.setLocaleOverride', { locale: params.locale }).catch((error) => {
    if (!/already in effect|another locale/i.test(error.message)) throw error;
  });
  await tab.send('Emulation.setFocusEmulationEnabled', { enabled: true });
  await tab.send('Page.addScriptToEvaluateOnNewDocument', { source: dateScript(params.referenceDate) });
  const tree = await tab.send('Page.getFrameTree');
  state.frameId = tree.frameTree.frame.id;

  const evaluate = async (expression) => {
    const result = await tab.send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true });
    if (result.exceptionDetails) throw new Error(result.exceptionDetails.exception?.description ?? result.exceptionDetails.text);
    return result.result.value;
  };

  async function load(route, width, motion = 'no-preference') {
    await tab.send('Page.navigate', { url: 'about:blank' });
    await tab.send('Emulation.setDeviceMetricsOverride', {
      width, height: config.VIEWPORT_HEIGHT, deviceScaleFactor: params.deviceScaleFactor, mobile: width < 600
    });
    await tab.send('Emulation.setEmulatedMedia', {
      features: [{ name: 'prefers-color-scheme', value: params.colorScheme }, { name: 'prefers-reduced-motion', value: motion }]
    });
    state.requests.clear();
    state.failures = [];
    state.pageErrors = [];
    state.blocked = new Set();
    state.status = null;
    let off;
    let timer;
    const loaded = new Promise((resolve, reject) => {
      off = tab.on('Page.loadEventFired', resolve);
      timer = setTimeout(() => reject(new Error('load event did not fire within 45 s')), 45000);
    });
    loaded.catch(() => {});
    try {
      const navigation = await tab.send('Page.navigate', { url: origin + route });
      if (navigation.errorText) throw new Error(`navigation failed: ${navigation.errorText}`);
      await loaded;
    } finally {
      clearTimeout(timer);
      off();
    }
  }

  function assertHealthy(problems = []) {
    const all = [...problems];
    if (state.status !== 200) all.push(`document status ${state.status}`);
    all.push(...state.failures);
    if (all.length) throw new Error(all.slice(0, 5).join('; '));
  }

  /** Loads a route and brings it to the reproducible measurement state. */
  async function open(route, width, motion) {
    await load(route, width, motion);
    const natural = await evaluate(call(probe.overflow));
    const deferred = await evaluate(call(probe.revealDeferredContent));
    const problems = await evaluate(call(probe.stabilize));
    // Chrome may report a legacy alias (Europe/Kiev), so canonical names are compared.
    if (!await evaluate(`Intl.DateTimeFormat().resolvedOptions().timeZone === new Intl.DateTimeFormat('en-US', { timeZone: ${JSON.stringify(params.timeZone)} }).resolvedOptions().timeZone`)) {
      problems.push('browser time zone was not applied');
    }
    assertHealthy(problems);
    return { natural, deferred };
  }

  return { ...tab, state, evaluate, open, assertHealthy };
}

export function processPage(raw, { route, width, origin, assets, sheetStore, natural, deferred, state }) {
  const url = (value) => normalizeUrl(value, origin, assets);
  const sheets = raw.sheets.map((sheet) => {
    const text = normalizeCssText(sheet.text, origin, assets);
    const hash = shortHash(text);
    sheetStore.set(hash, text);
    return { name: sheet.name.replace(/\.[A-Za-z0-9_-]{8}\.css$/, '.*.css'), hash, text };
  });
  const attributes = (map) => Object.fromEntries(Object.entries(map).map(([name, value]) => {
    if (URL_ATTRIBUTES.has(name)) return [name, url(value)];
    if (name === 'srcset') return [name, value.split(',').map((part) => part.trim().replace(/^\S+/, url)).join(', ')];
    if (name === 'style') return [name, normalizeCssText(value, origin, assets)];
    return [name, value.replaceAll(origin, '{origin}')];
  }));

  return {
    route,
    width,
    title: raw.title,
    lang: raw.lang,
    head: raw.head.map((node) => attributes(Object.fromEntries(Object.entries(node).map(([k, v]) => [k, v])))),
    scripts: raw.scripts.map((s) => (s.src ? `src ${url(s.src)}` : `inline ${shortHash(normalizeScopeIds(s.inline.replaceAll(origin, '{origin}')))}`)),
    sheets: sheets.map(({ name, hash }) => ({ name, hash })),
    cascade: shortHash(sheets.map((s) => s.text).join('\n')),
    props: config.COMPUTED,
    styles: raw.styles.map((values) => values.map((v) => normalizeStyleValue(v, origin, assets))),
    elements: raw.elements.map((element) => {
      const out = { ...element };
      if (element.a) out.a = attributes(element.a);
      if (element.v !== undefined) out.v = shortHash(normalizeScopeIds(element.v));
      return out;
    }),
    overflow: { natural, stabilized: Math.max(0, raw.scrollWidth - raw.clientWidth), offenders: raw.offenders },
    deferredContent: deferred,
    text: raw.text.map((t) => ({
      i: t.i,
      color: t.color,
      ratio: worstRatio(t.color, raw.stacks[t.stack], t.opacity),
      need: requiredRatio(t.size, t.weight)
    })),
    longLines: raw.longLines,
    pageErrors: [...state.pageErrors].sort(),
    blockedHosts: [...state.blocked].sort()
  };
}

async function screenshot(tab, dir, stem) {
  const flattened = await tab.evaluate(call(probe.flattenCompositedLayers));
  const { cssContentSize } = await tab.send('Page.getLayoutMetrics');
  const width = Math.ceil(await tab.evaluate('document.documentElement.clientWidth'));
  const height = Math.ceil(cssContentSize.height);
  const files = [];
  for (let y = 0, n = 0; y < height; y += config.SCREENSHOT_TILE, n++) {
    const { data } = await tab.send('Page.captureScreenshot', {
      format: 'png',
      captureBeyondViewport: true,
      clip: { x: 0, y, width, height: Math.min(config.SCREENSHOT_TILE, height - y), scale: 1 }
    }, 180000);
    const buffer = Buffer.from(data, 'base64');
    const file = `screenshots/${stem}-${String(n).padStart(2, '0')}.png`;
    fs.mkdirSync(path.join(dir, 'screenshots'), { recursive: true });
    fs.writeFileSync(path.join(dir, file), buffer);
    files.push({ file, sha256: sha256(buffer) });
  }
  return { width, height, flattened, files };
}

async function pressTab(tab) {
  const event = { key: 'Tab', code: 'Tab', windowsVirtualKeyCode: 9, nativeVirtualKeyCode: 9 };
  await tab.send('Input.dispatchKeyEvent', { type: 'rawKeyDown', ...event });
  await tab.send('Input.dispatchKeyEvent', { type: 'keyUp', ...event });
}

function colourRatio(value, layers) {
  const color = parseColor(value);
  const backgrounds = flattenBackground(layers);
  return color && backgrounds ? Math.round(Math.min(...backgrounds.map((b) => ratio(color, b))) * 100) / 100 : null;
}

function ringRatios(stop) {
  const value = (name) => stop.values[config.STATE_PROPS.indexOf(name)];
  if (value('outline-style') === 'none' || parseFloat(value('outline-width')) === 0) return { outside: null, own: null };
  return { outside: colourRatio(value('outline-color'), stop.outside), own: colourRatio(value('outline-color'), stop.own) };
}

async function traverse(tab, limit, selectors, assets, origin) {
  const total = await tab.evaluate(call(probe.restingStyles, config.STATE_PROPS));
  const stops = [];
  let ended = false;
  let inFrame = 0;
  while (stops.length < limit) {
    await pressTab(tab);
    const stop = await tab.evaluate(call(probe.focusStop, { props: config.STATE_PROPS, selectors }));
    if (!stop) { ended = true; break; }
    if (stop.repeat) {
      // Inside an iframe the outer document keeps reporting the frame itself.
      if (stop.repeat === 'IFRAME' && ++inFrame < 60) continue;
      if (stop.repeat === 'IFRAME') throw new Error('keyboard focus does not leave an iframe');
      ended = true;
      break;
    }
    inFrame = 0;
    const rings = ringRatios(stop);
    const outlined = stop.values[0] !== 'none' && parseFloat(stop.values[1]) > 0;
    const cues = (stop.changed ?? []).filter((name) => !name.startsWith('outline'));
    stops.push({
      element: stop.element,
      label: stop.label,
      href: stop.href === null ? null : normalizeUrl(stop.href, origin, assets),
      values: stop.values.map((v) => normalizeStyleValue(v, origin, assets)),
      indicator: outlined ? 'outline' : cues.length ? 'style-change' : stop.ancestor ? 'ancestor-outline' : 'none',
      ring: rings,
      ancestor: stop.ancestor && {
        element: stop.ancestor.element,
        outline: stop.ancestor.outline,
        ratio: colourRatio(stop.ancestor.color, stop.ancestor.outside)
      },
      matches: stop.matches
    });
  }
  if (!ended) throw new Error(`keyboard traversal did not finish within ${limit} stops`);
  return { focusable: total, truncated: false, unreached: await tab.evaluate(call(probe.unreached)), stops };
}

async function hoverStates(tab, assets, origin) {
  const targets = await tab.evaluate(call(probe.markHoverTargets, config.HOVER_LIMIT + 1));
  if (targets.length > config.HOVER_LIMIT) throw new Error(`more than ${config.HOVER_LIMIT} kinds of hover targets`);
  const { root } = await tab.send('DOM.getDocument', { depth: 0 });
  const states = [];
  for (let i = 0; i < targets.length; i++) {
    const selector = `[data-lab-hover="${i}"]`;
    const { nodeId } = await tab.send('DOM.querySelector', { nodeId: root.nodeId, selector });
    await tab.send('CSS.forcePseudoState', { nodeId, forcedPseudoClasses: ['hover'] });
    const values = await tab.evaluate(call(probe.styleOf, { selector, props: config.STATE_PROPS }));
    await tab.send('CSS.forcePseudoState', { nodeId, forcedPseudoClasses: [] });
    states.push({ target: targets[i], values: values.map((v) => normalizeStyleValue(v, origin, assets)) });
  }
  return states;
}

async function interact(tab, route, width, { reference, assets, origin }) {
  const scenarios = config.SCENARIOS.filter((s) => s.routes.includes(route));
  const plain = scenarios.filter((s) => !s.setup);
  await tab.open(route, width);
  const focus = await traverse(tab, config.FOCUS_LIMIT, plain.map((s) => s.match), assets, origin);
  const result = { route, width, focus, scenarios: [] };
  // The traversal can end with focus still on the first element, so hover is
  // measured on a freshly loaded page.
  await tab.open(route, width);
  result.hover = await hoverStates(tab, assets, origin);
  result.motion = { noPreference: { ...await tab.evaluate(call(probe.motionSummary)) } };

  const cases = (scenario, stops) => ({
    id: scenario.id,
    stops: stops.filter((s) => s.matches.includes(scenario.match)).map((s) => ({ element: s.element, indicator: s.indicator, ring: s.ring }))
  });
  for (const scenario of plain) result.scenarios.push(cases(scenario, focus.stops));
  for (const scenario of scenarios.filter((s) => s.setup)) {
    await tab.open(route, width);
    await tab.evaluate(`document.querySelector(${JSON.stringify(scenario.setup)}).click()`);
    const after = await traverse(tab, config.FOCUS_LIMIT, [scenario.match], assets, origin);
    result.scenarios.push(cases(scenario, after.stops));
  }
  const empty = result.scenarios.filter((s) => !s.stops.length);
  if (empty.length) throw new Error(`scenario matched no focus stop: ${empty.map((s) => s.id).join(', ')}`);

  if (reference) {
    await tab.open(route, width);
    result.composition = await tab.evaluate(call(probe.composition, config.REFERENCE_SELECTORS));
    if (result.composition.missing.length) throw new Error(`reference blocks missing: ${result.composition.missing.join(', ')}`);
  }

  await tab.open(route, width, 'reduce');
  result.motion.reduce = await tab.evaluate(call(probe.motionSummary));
  result.motion.reduce.hover = await hoverStates(tab, assets, origin);
  if (!result.motion.reduce.reduce) throw new Error('reduced motion emulation is not active');
  tab.assertHealthy();
  return result;
}

/**
 * @returns the run manifest; `status` is "complete" only if every expected
 * measurement exists.
 */
export async function capture({ build, variant = {}, runDir, label, scope = {}, concurrency = 6, log = () => {} }) {
  const params = {
    labCode: labCodeHash(),
    widths: scope.widths ?? config.WIDTHS,
    levels: scope.levels ?? [1, 2, 3],
    routeFilter: scope.routes ?? null,
    referenceDate: scope.referenceDate ?? config.REFERENCE_DATE,
    timeZone: config.TIME_ZONE,
    locale: config.LOCALE,
    deviceScaleFactor: config.DEVICE_SCALE_FACTOR,
    colorScheme: config.COLOR_SCHEME,
    viewportHeight: config.VIEWPORT_HEIGHT,
    overlay: variant.injectCss ? shortHash(variant.injectCss) : null
  };
  if (Number.isNaN(Date.parse(params.referenceDate))) throw new Error(`invalid reference date: ${params.referenceDate}`);

  const site = makeSite(build, variant);
  const routes = site.routes();
  const filter = params.routeFilter ? new RegExp(params.routeFilter) : null;
  const wanted = (route) => !filter || filter.test(route);
  const preview = build.manifest.kind === 'preview';
  const pages = routes.pages.filter(wanted);
  const representative = params.levels.includes(2)
    ? (preview ? pages : config.REPRESENTATIVE.filter(wanted))
    : [];
  const reference = !preview && params.levels.includes(3) ? config.REFERENCE_ROUTES.filter(wanted) : [];
  const measured = params.levels.includes(1) ? pages : [];
  const interactive = [...new Set([...representative, ...reference])];
  if (!measured.length && !interactive.length) throw new Error('nothing to measure');

  const expected = { results: [], interactions: [], screenshots: [] };
  const tasks = [];
  for (const route of [...new Set([...measured, ...interactive])].sort()) {
    for (const width of params.widths) {
      const k = key(route, width);
      const task = {
        route, width, k,
        measure: measured.includes(route),
        interactive: interactive.includes(route),
        reference: reference.includes(route)
      };
      if (task.measure) expected.results.push(k);
      if (task.interactive) { expected.interactions.push(k); expected.screenshots.push(k); }
      tasks.push(task);
    }
  }

  const results = [];
  const interactions = [];
  const screenshots = [];
  const errors = [];
  const sheetStore = new Map();
  const server = await serve(site);
  let browser;
  const started = Date.now();
  try {
    browser = await launchChrome(params);
    let next = 0;
    let done = 0;
    const worker = async () => {
      const tab = await openTab(browser, server.origin, params);
      while (next < tasks.length) {
        const task = tasks[next++];
        const { route, width, k } = task;
        const stem = fileStem(route, width);
        const record = (list, value) => { list.push({ key: k, ...value }); };
        const fail = (list, stage, error) => {
          const message = error.message.replaceAll(server.origin, '{origin}').split('\n')[0];
          record(list, { status: 'error', error: message });
          errors.push({ key: k, stage, error: message });
          log(`ERROR ${stage} ${k}: ${message}`);
        };
        if (!pages.includes(route)) {
          const missing = new Error('route is not a page of this build');
          if (task.measure) fail(results, 'measure', missing);
          if (task.interactive) { fail(interactions, 'interaction', missing); fail(screenshots, 'screenshot', missing); }
          continue;
        }
        let ready = null;
        try {
          ready = await tab.open(route, width);
          if (task.measure) {
            const raw = await tab.evaluate(call(probe.collect, config.COMPUTED));
            tab.assertHealthy();
            const page = processPage(raw, {
              route, width, origin: server.origin, assets: site.assets, sheetStore,
              natural: ready.natural, deferred: ready.deferred, state: tab.state
            });
            validate('page', page);
            const file = `pages/${stem}.json.gz`;
            record(results, { status: 'ok', file, sha256: writeJsonGz(path.join(runDir, file), page) });
          }
        } catch (error) {
          if (task.measure) fail(results, 'measure', error);
          if (task.interactive) fail(screenshots, 'screenshot', error);
          if (task.interactive) fail(interactions, 'interaction', error);
          continue;
        }
        if (task.interactive) {
          try {
            const shot = await screenshot(tab, runDir, stem);
            record(screenshots, { status: 'ok', ...shot });
          } catch (error) { fail(screenshots, 'screenshot', error); }
          try {
            const data = await interact(tab, route, width, { reference: task.reference, assets: site.assets, origin: server.origin });
            const file = `interactions/${stem}.json.gz`;
            record(interactions, { status: 'ok', file, sha256: writeJsonGz(path.join(runDir, file), data) });
          } catch (error) { fail(interactions, 'interaction', error); }
        }
        if (++done % 100 === 0) log(`${done}/${tasks.length} (${Math.round((Date.now() - started) / 1000)} s)`);
      }
      await tab.close();
    };
    await Promise.all(Array.from({ length: Math.min(concurrency, tasks.length) }, worker));

    for (const [hash, text] of sheetStore) {
      fs.mkdirSync(path.join(runDir, 'sheets'), { recursive: true });
      fs.writeFileSync(path.join(runDir, 'sheets', `${hash}.css`), text);
    }
    const byKey = (a, b) => a.key.localeCompare(b.key);
    const complete = !errors.length
      && results.length === expected.results.length
      && interactions.length === expected.interactions.length
      && screenshots.length === expected.screenshots.length;
    const run = {
      format: 1,
      label,
      createdAt: new Date().toISOString(),
      durationSeconds: Math.round((Date.now() - started) / 1000),
      status: complete ? 'complete' : 'incomplete',
      build: {
        label: build.manifest.label,
        kind: build.manifest.kind,
        checksum: build.manifest.checksum,
        commit: build.manifest.git.commit,
        workingTreeClean: build.manifest.git.workingTreeClean,
        siteInputs: build.manifest.git.siteInputs
      },
      variant: { override: Object.keys(variant.override ?? {}), remove: variant.remove ?? [], fail: variant.fail ?? [], injectCss: !!variant.injectCss },
      params: { ...params, browser: browser.version, platform: process.platform, concurrency },
      routes: {
        pages,
        redirects: routes.redirects.filter((r) => wanted(r.route)),
        other: routes.other.filter(wanted).map((route) => ({
          route,
          sha256: build.manifest.files.find((f) => `/${f.path}` === route || `/${f.path}` === `${route}index.html`)?.sha256 ?? null
        }))
      },
      files: Object.fromEntries(build.manifest.files.map((f) => [f.path, f.sha256])),
      expected,
      results: results.sort(byKey),
      interactions: interactions.sort(byKey),
      screenshots: screenshots.sort(byKey),
      errors
    };
    validate('run', run);
    writeJson(path.join(runDir, 'run.json'), run);
    return run;
  } finally {
    await browser?.close();
    await server.close();
  }
}
