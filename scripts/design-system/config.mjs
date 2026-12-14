// What the laboratory measures. Changing anything here changes what a run means,
// so two runs can only be compared if they used the same settings.

export const WIDTHS = [360, 768, 1024, 1440];

/** Browser "today". Parts of the site choose content by the Kyiv calendar day. */
export const REFERENCE_DATE = '2026-12-14T12:00:00+02:00';
export const TIME_ZONE = 'Europe/Kyiv';
export const LOCALE = 'uk-UA';
export const DEVICE_SCALE_FACTOR = 1;
export const COLOR_SCHEME = 'light';
export const VIEWPORT_HEIGHT = 900;
export const SCREENSHOT_TILE = 4000;

// Safety limits, not sampling: reaching one fails the measurement.
export const FOCUS_LIMIT = 5000;
export const HOVER_LIMIT = 100;

const both = (route) => [route, route === '/' ? '/en/' : `/en${route}`];

/** Level 2: the sample agreed in docs/design-system/foundation/preview-and-regression-plan.md. */
export const REPRESENTATIVE = [
  '/', '/education/', '/departments/', '/departments/01-dynamics-stability/',
  '/history/directors/savin/', '/history/directors/guz/', '/library/monographs/',
  '/library/scientific-books/', '/defended-dissertations/', '/regulations/',
  '/license-and-regulations/', '/people/makhnenko/', '/people/bogdanova/',
  '/history/', '/ncutam/members/', '/journal/for-authors/'
].flatMap(both);

/** Level 3: IDS-REF-01 and IDS-COMP-01..03. */
export const REFERENCE_ROUTES = both('/history/directors/savin/');
export const REFERENCE_SELECTORS = [
  '.savin-breadcrumb', '.savin-intro', '.savin-section',
  '.savin-timeline', '.savin-references', '.savin-sources', '.savin-source-link'
];

/**
 * Focus cases confirmed by DS-WP2A. `setup` is clicked before the keyboard
 * traversal; `match` picks the focus stops that belong to the case.
 */
export const SCENARIOS = [
  { id: 'wp2a-dissertation-filters', routes: both('/defended-dissertations/'), match: '[data-view-button], [data-topic-filter]' },
  { id: 'wp2a-register-controls', routes: both('/ncutam/members/'), match: '[data-members-search], .members-letter, .members-reset' },
  {
    id: 'wp2a-register-selected-letter',
    routes: both('/ncutam/members/'),
    setup: '.members-letter[data-members-letter]:not([data-members-letter=""])',
    match: '.members-letter.is-active'
  }
];

export const COMPUTED = [
  'color', 'background-color', 'background-image',
  'border-top-width', 'border-right-width', 'border-bottom-width', 'border-left-width',
  'border-top-style', 'border-right-style', 'border-bottom-style', 'border-left-style',
  'border-top-color', 'border-right-color', 'border-bottom-color', 'border-left-color',
  'border-top-left-radius', 'border-top-right-radius', 'border-bottom-right-radius', 'border-bottom-left-radius',
  'box-shadow',
  'padding-top', 'padding-right', 'padding-bottom', 'padding-left',
  'margin-top', 'margin-right', 'margin-bottom', 'margin-left',
  'row-gap', 'column-gap',
  'font-family', 'font-size', 'font-weight', 'line-height', 'letter-spacing', 'text-transform',
  'text-align', 'text-decoration-line', 'white-space', 'overflow-wrap',
  'display', 'position', 'z-index', 'visibility', 'opacity', 'overflow-x', 'overflow-y',
  'grid-template-columns', 'flex-direction', 'max-width', 'min-height', 'object-fit', 'list-style-type', 'cursor', 'fill',
  'outline-style', 'outline-width', 'outline-color', 'outline-offset',
  'transform', 'transition-duration', 'transition-property', 'scroll-behavior', 'content-visibility', 'backdrop-filter'
];

export const STATE_PROPS = [
  'outline-style', 'outline-width', 'outline-color', 'outline-offset', 'box-shadow',
  'border-top-style', 'border-top-width', 'border-top-color', 'background-color', 'background-image',
  'color', 'text-decoration-line', 'transform'
];
