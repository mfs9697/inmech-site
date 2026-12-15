// What a run is obliged to contain, derived from its levels, routes and widths
// and not from the list of expectations that the run itself carries. A manifest
// that shrinks its own list of obligations therefore cannot pass loading.
// This module is not part of the measuring code: it measures nothing.
import * as defaults from '../config.mjs';
import { routeOfFile } from './snapshot.mjs';

const unique = (list) => [...new Set(list)].sort();

/**
 * @param run a run manifest
 * @param source where the representative and reference routes come from
 * @returns the keys ("route@width") that must be measured, per kind
 */
export function plannedKeys(run, source = defaults) {
  const { levels, widths, routeFilter } = run.params;
  const filter = routeFilter ? new RegExp(routeFilter) : null;
  const wanted = (route) => !filter || filter.test(route);
  const preview = run.build.kind === 'preview';
  const pages = run.routes.pages;

  const measured = levels.includes(1) ? pages : [];
  const representative = levels.includes(2) ? (preview ? pages : source.REPRESENTATIVE.filter(wanted)) : [];
  const reference = !preview && levels.includes(3) ? source.REFERENCE_ROUTES.filter(wanted) : [];
  const interactive = unique([...representative, ...reference]);

  const keys = (routes) => unique(routes).flatMap((route) => widths.map((width) => `${route}@${width}`));
  return { results: keys(measured), interactions: keys(interactive), screenshots: keys(interactive) };
}

/** Routes that the files of the build must produce, minus what a variant removed. */
export function routesOfFiles(run) {
  const removed = new Set(run.variant?.remove ?? []);
  const filter = run.params.routeFilter ? new RegExp(run.params.routeFilter) : null;
  return unique(Object.keys(run.files ?? {})
    .filter((file) => file.endsWith('.html') && !removed.has(file))
    .map(routeOfFile)
    .filter((route) => !filter || filter.test(route)));
}

export function listedRoutes(run) {
  return unique([...run.routes.pages, ...run.routes.redirects.map((r) => r.route), ...run.routes.other.map((r) => r.route)]);
}

/** @returns descriptions of every mismatch; empty when the run is obliged to what it contains. */
export function planProblems(run, source = defaults) {
  const problems = [];
  if (!run.params.widths.length || !run.params.levels.length) problems.push('the run has no widths or no levels, so it measures nothing');
  // Same members, whatever the order; a repeated entry counts as a difference.
  const sameList = (a, b) => {
    const [x, y] = [[...a].sort(), [...b].sort()];
    return x.length === y.length && x.every((value, i) => value === y[i]);
  };
  const diff = (a, b) => ({ missing: b.filter((x) => !a.includes(x)), extra: a.filter((x) => !b.includes(x)) });

  const routes = routesOfFiles(run);
  const listed = listedRoutes(run);
  if (!sameList(routes, listed)) {
    const { missing, extra } = diff(listed, routes);
    problems.push(`route list does not match the HTML files of the build (not listed: ${missing.slice(0, 3).join(', ') || 'none'}; listed without a file: ${extra.slice(0, 3).join(', ') || 'none'})`);
  }

  const planned = plannedKeys(run, source);
  for (const kind of Object.keys(planned)) {
    const claimed = run.expected[kind];
    if (!sameList(claimed, planned[kind])) {
      const { missing, extra } = diff(claimed, planned[kind]);
      problems.push(`${kind} plan does not match the levels, routes and widths (not planned: ${missing.slice(0, 3).join(', ') || 'none'}; planned but unrequired: ${extra.slice(0, 3).join(', ') || 'none'})`);
    }
  }
  return problems;
}
