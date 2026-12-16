# Foundation Inventory

[Foundation Architecture](README.md) · стан `531cb58`

Цільова інвентаризація для A0, не повторний аудит. Загальні показники — у [реєстрі DS-WP2](../audit/2026-12-14/component-inventory.md).

**Метод.** Розбір `postcss` файлів `src/styles/*.css` і `<style>` в `.astro`; перегляд збірки (540 HTML); точкові вимірювання в локальному headless Chrome 158 на 1440 px із заблокованою зовнішньою мережею. Скрипти тимчасові й до репозиторію не входять. Інші ширини, браузери та стани наведення не вимірювалися.

## 1. CSS-змінні

| Група | Змінні та значення | Де визначені | Вживання (разів / файлів) |
| --- | --- | --- | --- |
| Поверхні | `--bg #f5f7fb`, `--surface #ffffff`, `--surface-soft #eef4fb`, `--line #d9e2ec` | `:root`, `global.css` | `--surface` 169/102, `--line` 294/120 |
| Текст | `--text #14213d`, `--muted #52616f` | там само | `--muted` 403/124, `--text` 100/72 |
| Акценти | `--accent #1d4f91`, `--accent-dark #123c6f`, `--accent-soft #dcecff`, `--gold #b8872f`, `--gold-text #765615` | там само | `--accent-dark` 296/104 |
| Форма | `--shadow 0 18px 44px rgba(20,33,61,.10)`, `--radius 18px`, `--max 1180px` | там само | `--radius` 111/93, `--max` 5/3 |
| Тони, `neutral` | тло `var(--surface)`, рамка `var(--line)` | `:root`, `block-colors.css` | лише там |
| Тони, `information` | радіальний градієнт `rgba(29,79,145,.10)` на `rgba(247,251,255,.94)`; рамка `rgba(29,79,145,.22)` | там само | лише там |
| Тони, `heritage` | радіальний градієнт `rgba(184,135,47,.15)` на `rgba(255,253,248,.96)`; рамка `rgba(184,135,47,.30)` | там само | лише там |
| Тони, `emphasis` | лінійний градієнт `--accent-dark` → `--accent`; рамка `rgba(255,255,255,.18)` | там само | лише там |
| Картка | `--card-padding clamp(20px,3vw,30px)`, `--card-radius var(--radius)`, `--card-border var(--line)`, `--card-background var(--surface)`, `--card-shadow var(--shadow)`, `--card-grid-gap 18px`, `--card-grid-columns 3/2/1`, `--card-hover-border rgba(29,79,145,.30)`, `--card-hover-shadow 0 18px 38px rgba(15,23,42,.12)` | `:root`, `cards.css` | лише там |
| Локальні | `--election-gap` | `.election-archive` | 3/1 |
| Виконання | `--mobile-nav-available-height` | задає `navigation.ts` | 1/1, із запасним значенням |
| Не визначені | `--heading`, `--border`, `--surface-2` | ніде | див. §7 |

Залежності: `--card-*` і `--block-neutral-*` посилаються на `--surface`, `--line`, `--radius`, `--shadow`; `--block-emphasis-background` — на `--accent-dark` і `--accent`. Локальних перевизначень палітри не знайдено; `--card-grid-columns` перевизначається в медіаумовах.

Токенів немає для: шрифту (стек задано в `body`), розмірів тексту, відступів, малих радіусів, ширини колонки, фокуса, кольорів тексту на темному тлі, тривалостей.

## 2. Порядок підключення стилів

Імпорти в макетах:

| № | `BaseLayout.astro` | `BaseLayoutEn.astro` |
| --- | --- | --- |
| 1 | `global.css` | `global.css` |
| 2 | `overrides.css` | `overrides.css` |
| 3 | — | `history-directors-en.css` |
| 4 | `specialized-councils.css` | `specialized-councils.css` |
| 5 | `home-hero.css` | `home-hero.css` |
| 6 | `navigation.css` | `navigation.css` |
| 7 | `dropdown-navigation.css` | `dropdown-navigation.css` |
| 8 | `block-colors.css` (із `@import './cards.css'`) | те саме |
| 9 | `ncutam.css` | `ncutam.css` |

Обидва макети мають власний `<style is:global>` для `.publication-details summary`; англійський додає `.publication-toggle`, а скрипт групування публікацій є лише в українському.

Фактичний порядок у збірці (537 сторінок без перенаправлень) **залежить від сторінки**:

- спільний файл містить стилі в порядку `global → overrides → specialized-councils → home-hero → navigation, dropdown → cards → block-colors → ncutam`; його назва в збірці (`ncutam.<hash>.css`) випадкова;
- CSS сторінок і компонентів стоїть і **перед** ним (наприклад, `profile.css` на 180 сторінках, `journal.css`, `guz-director.css`), і **після** нього (`elections.css` на 42 сторінках, стилі `NcutamMembers` на 14, `scientific-book-cards.css`);
- вбудовані `<style>` після спільного файла є на 315 сторінках;
- з 266 англійських сторінок на 233 файл із `history-directors-en.css` стоїть перед спільним, на 33 — після, хоча в макеті він імпортований після `global.css`.

Отже, за однакової специфічності результат не визначається порядком імпортів і не є однаковим для всього сайту.

## 3. Специфічність і конфлікти каскаду

| Селектор | Специфічність | Наслідок |
| --- | --- | --- |
| `.panel`, `.site-card`, `.section-title` | (0,1,0) | Проти локального селектора тієї самої ваги вирішує порядок, різний на різних сторінках |
| Scoped `.panel[data-astro-cid-…]` | (0,2,0) | Перемагає спільний клас і тон |
| `body [data-block-tone="…"]` | (0,1,1) | Задає лише тло й колір рамки (для `emphasis` — також текст) |
| `body .home-news-featured` тощо | (0,1,1) | Неявні тони за назвою класу |
| `body.ncutam-site .section .panel` | (0,3,1) | Задає відступ панелей розділу НКТПМ |
| `.page-hero .panel` | (0,2,0) | Відступ вступних панелей |

Перевірено: на 62 маршрутах усі 469 елементів із `data-block-tone` мають тло свого тону. Відомий незастосований випадок — неявний тон `.home-news-featured`, перекритий scoped-стилем ([IDS-DD-01](../decisions/IDS-DD-01-semantic-colour.md)).

## 4. Базові класи та модифікатори

| Клас | Файл | Сторінок / елементів | Модифікатори та елементи |
| --- | --- | --- | --- |
| `.container` | `global.css` | 537 / 3224 | — |
| `.panel` | `global.css` | 237 / 728 | — |
| `.section` | `global.css` | 304 / 487 | — |
| `.page-hero` | `global.css` | 288 / 288 | — |
| `.eyebrow` | `global.css` | 519 / 862 | — |
| `.lead` | `global.css` | 337 / 337 | — |
| `.section-header` / `.section-title` / `.section-text` | `global.css` | 18 / 62–64 / 52 | локальні класи `*-header` |
| `.site-card` | `cards.css` | 54 / 393 | `--interactive`, `--navigation`, `--featured`, `--stat`, `--note`; `__icon`, `__metric`, `__label`, `__title`, `__text`, `__action` |
| `.site-card-grid` | `cards.css` | 2 / 4 | — |
| `.button` | `global.css` | 51 / 223 | `.primary`, `.secondary` |
| `.card` (старіший) | `global.css` | 4 / 26 | `.cards-grid`, `.card-link` |

## 5. Локальні перевизначення

| Клас | Де перевизначають (поза спільними файлами) | Що саме |
| --- | --- | --- |
| `.page-hero` | 47 правил у 16 файлах | переважно внутрішня панель: тло, рамка, радіус, тінь, відступ |
| `.lead` | 52 / 52 | `max-width`, колір, розмір, інтервал |
| `.eyebrow` | 21 / 21 | позиціювання, колір |
| `.panel` | 16 / 9, а також `overrides.css` і `ncutam.css` | відступ, ширина, розкладка |
| `.button` | 26 / 16 | відступи та розміри в контексті |
| `.site-card`, `.site-card-grid`, `.section-title`, `.section-header` | не знайдено | — |

Обчислені значення на репрезентативних сторінках (UA та EN, 1440 px):

- `.panel`: радіус скрізь 18px; відступ від 0 до 48px; подекуди без тіні;
- `.site-card`: відступ 30, 34 або 42px;
- `.section-title`: 35,2px з інтервалом 54,56px — успадковано 1,55 від `body`;
- `.section-header`: нижній відступ 18, 24 або 28px;
- `h2` у `main`: від 19,2 до 48px;
- `.eyebrow`: 13,28px / 800; `.lead`: переважно 19,52px / 1,55, ширина 760–850px.

## 6. Залежність сторінок від глобальних стилів

- Кожна сторінка з макетом отримує спільний файл (~28 КБ), тому зміна в `global.css`, `cards.css` чи `block-colors.css` потенційно зачіпає всі 540 HTML.
- Токени `--surface`, `--line`, `--muted`, `--text`, `--radius`, `--shadow`, `--accent-dark` уживаються в десятках scoped-стилів.
- `.panel` не має власного відступу: сторінки задають його самі. Додати типовий відступ означало б змінити десятки сторінок.
- Літералів відступів у `padding`, `margin`, `gap` — 2969 у px, на шкалі IDS-DD-04 лежить 915; найчастіші інші — 18, 10, 14, 28, 22, 20px. Механічна заміна не пропонується.
- Радіуси: `999px` ×119, `var(--radius)` ×106, далі 14, 16, 28, 18, 12, 8, 22px.
- Ширина в `ch`: `83ch` ×14, поодиноко 72, 74, 78, 86ch.
- Тривалості: 160–250 мс; `prefers-reduced-motion` враховує лише `EditorialNews.astro`.

## 7. Невизначені змінні

| Змінна | Вживання | Обчислений результат зараз |
| --- | --- | --- |
| `--heading` | 30 разів у 10 файлах, лише `color`: компоненти `history/History*`, `en/history.astro`, `guz-director.css`, `history-directors-en.css` | Декларація недійсна, колір **успадковується**. Переважно це `--text`, але `.history-editorial-note strong` успадковує `--muted` |
| `--border` | 10 разів у `NcutamMembers.astro` та `NcutamActivityAssets.astro`, у скороченнях `border` | Усе скорочення скасовано: рамок **немає** (`0px none`), зокрема в кнопок і поля пошуку |
| `--surface-2` | 3 рази в `NcutamMembers.astro`, із запасним `var(--surface)` | Діє запасне значення; тло біле |

Запропоновані розв'язання:

| Змінна | Рішення | Вигляд |
| --- | --- | --- |
| `--heading` | `color: inherit`, з обов'язковим контролем обчислених стилів. За правилами CSS недійсна декларація успадковуваної властивості діє саме так, тож результат тотожний. Заміна на `--text` змінила б колір там, де батьківський елемент приглушений; видалення декларації дало б змогу застосуватися слабшому правилу | Без змін |
| `--surface-2` | `background: var(--surface)`, з обов'язковим контролем обчислених стилів. Нового токена не вводити | Без змін |
| `--border` | Відновити рамки (IDS-A-009) окремим функціональним комітом A1 з візуальним погодженням перед злиттям; колір залежить від ролі межі (нижче) | **Змінюється** |

Визначати `--heading` чи `--border` як нові глобальні токени не пропонується: це були б другі назви для наявних змінних.

Стан після A1-P1: `--heading` і `--surface-2` усунуто з коду за цими рішеннями; `--border` чекає A1-P2. Таблиця вище описує вихідний стан.

### Ролі меж `--border`

| Роль | Правила | Колір |
| --- | --- | --- |
| Функціональна (2): поле й елементи керування | `.members-search-field input`; `.members-letter, .members-reset` | Достатньо контрастний колір чинної палітри; кандидат на перевірку — `--muted` |
| Декоративна (8): поверхні та роздільники | `.members-controls`, `.members-filter-status`, `.members-empty`, `.members-table-wrap`, клітинки таблиці, мобільна картка рядка; `.activity-video-card`, `.activity-gallery-item` | `--line` |

Там, де межа необхідна для розпізнавання елемента керування, її контраст із прилеглим тлом має бути **щонайменше 3:1**. За розрахунком кольорів `--muted` дає 6,37:1 із білим, `--line` — 1,31:1; фактичне прилегле тло та стани (зокрема вибрану літеру, рамка якої має `--accent`) перевіряють на зібраній сторінці в A1.
