# Global card system

The site uses one global structural card system in `src/styles/cards.css` and a separate semantic colour system in `src/styles/block-colors.css`.

## Principle

Card structure and card meaning are independent:

- classes beginning with `site-card` define layout, spacing and interaction;
- `data-block-tone` defines semantic colour: `neutral`, `information`, `heritage` or `emphasis`.

A card must not receive a different colour merely because of its position, odd/even order or department number. Global cards do not use decorative colour strips at their upper or lower edges; colour is provided only by the semantic tone.

This document describes the card system as implemented. The agreed direction of [INMECH Design System v0.2](design-system.md) is noted where the current code does not yet follow it; such notes do not describe existing behaviour.

## Choosing a tone

Agreed in [IDS-DD-01](design-system/decisions/IDS-DD-01-semantic-colour.md): equivalent content gets equivalent styling.

| Tone | Use for |
| --- | --- |
| `neutral` | the default: equivalent cards, documents, instructions, ordinary content |
| `information` | explanation, context, orientation |
| `heritage` | historical and scientific heritage, historical persons, archives |
| `emphasis` | a priority action or message; not automatically the largest or newest block |

Assign the tone explicitly with `data-block-tone`. Express a status with text and a functional icon, not with colour alone.

- `emphasis` gives one dominant accent within a visible composition; accents of equal weight must not compete. This is not a hard limit on the number of emphasis blocks on a whole long page.
- A warning is not a fifth tone. The content of the block decides its tone, and the warning is expressed with text and a functional icon. Do not use `heritage` merely to mark a warning on non-historical content. The visual treatment of warnings is still to be trialled.

Not yet implemented: `block-colors.css` still assigns tones to some older class names, and some pages alternate tones by position.

## Base card

```astro
<article class="site-card" data-block-tone="neutral">
  ...
</article>
```

`site-card` provides the common border, radius, background, padding and shadow.

## Card grid

```astro
<div class="site-card-grid">
  ...
</div>
```

The grid uses three columns on large screens, two on medium screens and one on small screens.

## Structural modifiers

- `site-card--interactive` — hover and keyboard-focus movement for clickable cards;
- `site-card--navigation` — tall navigation card without decorative colour strips;
- `site-card--featured` — spans two grid columns without assigning a colour;
- `site-card--stat` — compact horizontal statistic card;
- `site-card--note` — spacious explanatory or concluding card.

## Card elements

- `site-card__icon` — icon container;
- `site-card__metric` — value in a statistic card;
- `site-card__label` — small pill-shaped category label;
- `site-card__title` — card heading;
- `site-card__text` — main descriptive text;
- `site-card__action` — bottom-aligned action text.

## Interaction

Currently `site-card--interactive` moves the card up by 6px over 0.22s on hover and keyboard focus. Under `prefers-reduced-motion: reduce` the card does not move (`--motion-lift-card: 0px`); colour, border and shadow changes stay.

Agreed in [IDS-DD-06](design-system/decisions/IDS-DD-06-interaction.md), not yet implemented: a restrained hover state, a clear keyboard focus, and an optional lift of at most 2–3px (a value to be trialled). A clickable card must not contain interactive elements with conflicting behaviour.

## Shared base and content components

Agreed in [IDS-DD-05](design-system/decisions/IDS-DD-05-components.md): content components (person, document, news, bibliography, external source and others) are separate components built on this shared base, not parameters of one universal card. Some content components and local card implementations already exist, not all of them built on this base; an agreed IDS component library has not been formed yet (see the [component library roadmap](design-system/component-library-roadmap.md)). Grids adapt to available width and content, without one set of breakpoints for every component ([IDS-DD-04](design-system/decisions/IDS-DD-04-grids-spacing.md)).

## Navigation-card example

```astro
<a
  class="site-card site-card--navigation site-card--interactive site-card--featured"
  data-block-tone="information"
  href="/postgraduate/"
>
  <span class="site-card__icon" aria-hidden="true">🎓</span>
  <span class="site-card__label">Вступникам і здобувачам</span>
  <h2 class="site-card__title">Аспірантура</h2>
  <p class="site-card__text">Опис розділу.</p>
  <span class="site-card__action">Перейти до розділу →</span>
</a>
```

The example shows current practice. For functional marks such as the arrow, IDS-DD-06 prefers outline SVG icons; the decorative emoji stays acceptable when hidden with `aria-hidden`.

## Featured does not mean gold

`site-card--featured` changes only size and hierarchy. Colour must still be assigned explicitly with `data-block-tone`. This prevents layout decisions from silently changing the semantic meaning of a card.

The Ukrainian and English Education pages are the reference implementation. Shared department cards also use the global base card.
