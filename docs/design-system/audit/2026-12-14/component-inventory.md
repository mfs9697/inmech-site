# DS-WP2 — реєстр компонентів, стилів і токенів

Стан коду: `09cf7c3fff9c79a35497f057880b2e64b1b124d6`. Методику та обмеження описано в [README.md](README.md).

Кількісні показники тут описують архітектуру. Кількість локальних стилів, брейкпоінтів чи HEX-кольорів сама по собі не є невідповідністю.

Позначення зв'язку з IDS: номер пункту [design-system.md](../../../design-system.md). «Сторінки» — кількість із 537 унікальних зібраних сторінок, де клас є в DOM (два маршрути-перенаправлення не враховано, див. [route-coverage.md](route-coverage.md)).

## 1. Обсяг

| Показник | Значення |
| --- | --- |
| Файли `.astro` / `.css` | 205 / 15 |
| `.astro` з власним `<style>` | 143 |
| Компоненти / макети / файли в `src/pages/` | 53 / 2 / 154 (150 `.astro` і 4 TypeScript endpoints) |
| CSS-правила | 3575 |

## 2. Глобальні CSS-токени (TOK)

| ID | Токени | Місце | Призначення | Приклади | IDS |
| --- | --- | --- | --- | --- | --- |
| TOK-01 | `--bg`, `--surface`, `--surface-soft` | `global.css` | тло сторінки та поверхонь | `--surface` — 102 файли, `--surface-soft` — 62 | §3 |
| TOK-02 | `--text`, `--muted`, `--line` | `global.css` | основний і другорядний текст, межі | `--muted` — 124 файли, `--line` — 120 | §3, §4.3 |
| TOK-03 | `--accent`, `--accent-dark`, `--accent-soft`, `--gold` | `global.css` | акценти | `--accent-dark` — 104 файли, `--gold` — 15 | §3, §4.1 |
| TOK-04 | `--shadow`, `--radius`, `--max` | `global.css` | тінь, радіус 18px, ширина 1180px | `--radius` — 93 файли, `--max` — 3 | §3, §4.4 |
| TOK-05 | `--block-{neutral,information,heritage,emphasis}-{background,border}` | `block-colors.css` | вісім токенів тонів | лише всередині `block-colors.css` | §4.2 |
| TOK-06 | `--card-*` (9 токенів) | `cards.css` | відступи, радіус, сітка, hover картки | лише `cards.css` | §4.6 |
| TOK-07 | `--election-gap` | `elections.css` | локальний проміжок | `.election-archive` | — |
| TOK-08 | `--heading`, `--border`, `--surface-2` | **не визначені** | вживаються без означення; `--heading` і `--border` — без резервного значення, `--surface-2` — з резервним | див. IDS-A-009, -010 | §3 |

`--mobile-nav-available-height` задається скриптом навігації та має резервне значення в CSS.

Немає токенів для: шкали вертикальних відступів, брейкпоінтів, ширини текстового рядка, стилю фокуса, кольору тексту на темному тлі.

## 3. Кольорові системи (COL)

| ID | Система | Місце | Обсяг | IDS |
| --- | --- | --- | --- | --- |
| COL-01 | Токени `:root` | `global.css` | основна палітра | §3 |
| COL-02 | `data-block-tone` | `block-colors.css` | 90 елементів у вихідному коді; у зібраному сайті `neutral` 308, `information` 83, `heritage` 72, `emphasis` 6 на 62 маршрутах | §4.2 |
| COL-03 | Неявні тони для старих класів | `block-colors.css`, рядки 63–82 | `.home-news-*`, `.department-card`, `.history-*`, `.statute-card.current` | §4.2, §7.3 |
| COL-04 | Локальні кольорові значення | `<style>` сторінок і компонентів | 118 різних значень, 392 входження у властивостях | §4.1 |
| COL-05 | Темна палітра шапки, підвалу та «aside» | `global.css`, `Header*.astro` | `#0f1f34`, білий із прозорістю | — |

Найчастіші локальні значення: похідні `--accent` (`rgba(29, 79, 145, …)`) і `--gold` (`rgba(184, 135, 47, …)`) з різною прозорістю.

## 4. Спільні CSS-класи (CLS)

| ID | Клас | Місце | Призначення | Сторінки | IDS |
| --- | --- | --- | --- | --- | --- |
| CLS-01 | `.container` | `global.css` | обмеження `--max` | 537 | §4.4 |
| CLS-02 | `.eyebrow`, `.lead` | `global.css` | надзаголовок і вступ | 519, 337 | §4.3 |
| CLS-03 | `.panel` | `global.css` | базова поверхня | 237 | §3 |
| CLS-04 | `.page-hero`, `.section`, `.section-header`, `.section-title`, `.section-text` | `global.css` | вступ і заголовки секцій | — | §4.4 |
| CLS-05 | `.site-card`, `.site-card-grid` | `cards.css` | структурна система карток | 54, 2 | §4.6 |
| CLS-06 | `.button` (`.primary`, `.secondary`) | `global.css` | кнопки-посилання | 51 | — |
| CLS-07 | `.card`, `.cards-grid`, `.card-link` | `global.css` | старіша картка головної сторінки | 4 | §4.6 |
| CLS-08 | `.news-card`, `.news-list`, `.news-date`, `.tags`, `.tag` | `global.css` | новини | 24 (`.news-card`) | §5 |
| CLS-09 | `.department-card`, `.department-grid` | `global.css` | відділи | 4 | §5 |
| CLS-10 | `.info-panel`, `.content-figure`, `.content-body` | `global.css` | інформаційні блоки та ілюстрації | 6, 2 | §4.11 |
| CLS-11 | `.history-grid`, `.statute-*`, `.management-*`, `.council-*`, `.value-card`, `.strategy-*`, `.cooperation-*`, `.resource-*`, `.tender-*` | `overrides.css` | тематичні блоки | локальні | §4.6 |
| CLS-12 | `.skip-link`, `.site-header`, `.primary-nav`, `.site-footer` | `global.css`, `navigation.css`, `dropdown-navigation.css` | оболонка | 537 | §4.12 |

### 4.1. Спільні класи, не знайдені в DOM жодного маршруту

Пошук за повним набором класів зібраних сторінок. Класи, які додає лише скрипт під час взаємодії (`.open`), виключено з висновку.

| Файл | Класи |
| --- | --- |
| `global.css` | `.hero`, `.hero-grid`, `.hero-card`, `.aside-card`, `.aside-list`, `.quick-links`, `.quick-link` |
| `overrides.css` | `.aside-card`, `.aside-list`, `.timeline`, `.timeline-item`, `.timeline-year`, `.timeline-content`, `.director-card`, `.agreement-card`, `.agreement-grid`, `.agreement-meta`, `.cooperation-card`, `.cooperation-note`, `.cooperation-grid` |
| `home-hero.css` | `.hero-grid`, `.hero-grid-single`, `.hero-card-visual`, `.hero-text`, `.hero-card` |
| `block-colors.css` | `.home-news-empty` (стан без новин), `.timeline-item`, `.director-card` |

Зокрема `.timeline-item`, співвідношення з яким IDS-COMP-01 залишає відкритим, на сайті не відображається.

## 5. Компоненти (CMP)

Ст. — власний `<style>`. «×N» — кількість файлів, що імпортують компонент.

| ID | Компонент (`src/components/`) | Призначення | Використання | Ст. | IDS |
| --- | --- | --- | --- | --- | --- |
| CMP-01 | `Header`, `HeaderEn` | шапка й меню | макети | так | §4.12, §4.13 |
| CMP-02 | `Footer`, `FooterEn` | підвал | макети | ні | §4.13 |
| CMP-03 | `NewsCard`, `NewsCardEn` | картка новини | списки, теги, НКТПМ (×3) | так | §5 |
| CMP-04 | `HomeNewsBlock`, `EditorialNews` | новини головної | `/`, `/en/` | так | §5 |
| CMP-05 | `HomeQuickHighlight`, `HomeVacanciesButton` | швидкий доступ | головна (×2) | ні / так | §5 |
| CMP-06 | `DepartmentCard`, `DepartmentDirectory`, `DepartmentStatistics` | відділи та статистика | головна, `/departments/` | так | §4.10 |
| CMP-07 | `PublicationEntry` | запис публікації з DOI | `/people/[id]/` (×2) | ні | §4.8 |
| CMP-08 | `library/ScientificBookCard`, `library/ScientificBookLetter` | картка книги, сторінка літери | каталог книг | ні / так | §4.8 |
| CMP-09 | `DefendedDissertationCatalog` | каталог дисертацій (лише UA) | `/defended-dissertations/` | так | §5 |
| CMP-10 | `DissertationArchiveGallery` | архів за роками | ×16 | так | §5 |
| CMP-11 | `elections/ElectionArchive`, `elections/ElectionHistoryPage` | вибори директора | ×4, ×2 | ні / так | §4.6 |
| CMP-12 | `history/SavinDirectorProfile` | персональна історична сторінка | ×2 (UA, EN) | так | IDS-REF-01 |
| CMP-13 | `history/History*` (12 компонентів) | розділи історії (лише UA) | `/history/` | 11 із 12 | §4.10 |
| CMP-14 | `founder/Founder*` (6) | сторінка С. П. Тимошенка (UA) | `/founder/` | ні | §5 |
| CMP-15 | `NcutamNav`, `ncutam/*` (7) | розділ НКТПМ | ×14 і сторінки НКТПМ | так | §5 |
| CMP-16 | `PostgraduateSchedule` | розклад | ×2 | так | §5 |
| CMP-17 | `InstituteEventCalendar` | календар подій | ×2 | так | §5 |
| CMP-18 | `legacy/LegacyNewsGateway` | старі адреси | ×2 | так | §5 |
| CMP-19 | `Achievements`, `BritannicaAccess` | окремі блоки | ×2 | так | — |
| CMP-20 | `YearArchive` | — | **не імпортується** | ні | — |

Макети `BaseLayout` і `BaseLayoutEn` підключають глобальні стилі; `BaseLayoutEn` додатково імпортує `history-directors-en.css`.

## 6. Модифікатори компонентів (MOD)

| ID | Модифікатор | Місце | Використання | IDS |
| --- | --- | --- | --- | --- |
| MOD-01 | `site-card--interactive` | `cards.css` | освіта (UA, EN), вибори | §4.6 |
| MOD-02 | `site-card--navigation` | `cards.css` | освіта | §4.6, §7.3 |
| MOD-03 | `site-card--featured` | `cards.css` | освіта | §4.6 |
| MOD-04 | `site-card--stat`, `site-card--note` | `cards.css` | освіта | §4.10 |
| MOD-05 | `site-card__icon`, `__metric`, `__label`, `__title`, `__text`, `__action` | `cards.css` | 2–5 файлів кожен | §4.6 |
| MOD-06 | `news-card-with-image`, `news-card-image-book` | `NewsCard*.astro` | новини | §4.11 |
| MOD-07 | `.current`, `.has-role` | `overrides.css`, `specialized-councils.css` | виділення чинного статуту, ролі в раді | §4.2 |
| MOD-08 | `.is-featured`, `.is-current`, `.is-linked` | `HistoryDirectors.astro`, `en/history.astro` | картки директорів | §4.2 |

## 7. Локальні реалізації повторюваних структур (LOC)

У стилях є **113 різних класів** з назвою `*-card` або `*-tile`, включно з самим `site-card`. Це підрахунок унікальних імен у CSS-правилах, а не локальних реалізацій: 86 імен визначено лише в `.astro`, 21 — лише у файлах `src/styles/` (зокрема `site-card`), 6 — в обох місцях. Нижче наведено приклади повторюваних структур.

| ID | Структура | Приклади реалізацій | Зауваження | IDS |
| --- | --- | --- | --- | --- |
| LOC-01 | Картка-посилання розділу | `nav-card`, `ncutam-card`, `library-card`, `license-doc-card`, `service-group-card`, `sitemap-card`, `.card` | власний hover у кожній | §4.6 |
| LOC-02 | Картка документа | `document-card` (6 файлів, різні `min-height`: 132, 150, 170, 260px), `election-document-card`, `regulation-group-card` | один клас — різна геометрія | §4.6 |
| LOC-03 | Статистичний показник | `site-card--stat`, `history-stat-card`, `history-publication-stat`, `*-stats` бібліотеки, `guz-stat`, `catalog-stat-card`, `defense-stat-card`, `*-summary-card`, `metric-card` | щонайменше 9 реалізацій | §4.10 |
| LOC-04 | Бібліографічна картка | `book-card`, `monograph-card`, `textbook-card`, `series-card`, `history-bibliography-card`, `.savin-references` | DOI оформлено по-різному | §4.8, IDS-COMP-02 |
| LOC-05 | Хронологія | `.savin-timeline`, `history-milestone-card`, стилі Гузя в `guz-director.css` | `.timeline-item` не використовується | §4.10, IDS-COMP-01 |
| LOC-06 | Зовнішнє джерело | `.savin-source-link`, `history-source-card`, `.guz-external-links`, `related-link-grid` | | §4.9, IDS-COMP-03 |
| LOC-07 | Особа | `management-card`, `council-card`, `specialized-person-card`, `supervisor-card`, `staff-card`, `partner-card`, `young-member-card` | | §5 |
| LOC-08 | Локальна навігація | `NcutamNav`, `journal-local-nav`, `breadcrumbs`, `archive-breadcrumbs`, `year-jump`, `alpha-nav` | | §4.12 |
| LOC-09 | Вступ сторінки | `.page-hero .panel`, `archive-hero`, `accessibility-hero`, `guz-hero`, `savin-intro`, `journal-hero-copy` | | §4.4 |
| LOC-10 | UA і EN як два окремі файли | `vacancies`, `dissertations`, `history`, бібліотека, освіта | стилі дублюються; `en/history.astro` — 2111 рядків проти 12 компонентів UA | §4.13 |

## 8. Брейкпоінти (BP)

37 різних медіаумов, 33 різні значення ширини.

| ID | Група | Значення | Де | IDS |
| --- | --- | --- | --- | --- |
| BP-01 | Оболонка | 1120 / 1121px | шапка й меню | §4.12 |
| BP-02 | `site-card-grid` | 1020, 680px | `cards.css` | §4.5 |
| BP-03 | Базові сітки | 1120, 680px | `global.css` | §4.5 |
| BP-04 | `overrides.css` | 900, 560px | тематичні сітки | §4.5 |
| BP-05 | Сторінка Савіна | 600, 720, 960px (`min-width` 600, 960) | `SavinDirectorProfile.astro` | IDS-REF-01, §7.3 |
| BP-06 | Локальні | 374–1200px; найчастіші 900, 560, 860, 760, 720, 680px | сторінки та компоненти | §7.4 |

## 9. Типи контейнерів (CNT)

| ID | Ширина | Клас | Де | IDS |
| --- | --- | --- | --- | --- |
| CNT-01 | `min(100% - 32px, 1180px)` | `.container` | більшість сторінок | §4.4 |
| CNT-02 | `max-width: 1180px` | `*-page` | аспірантура, доступність, пошук, мапа сайту, адміністрування | §4.4 |
| CNT-03 | `min(1160px, 100% - 40px)` | `.archive-container` | архів дисертацій | §4.4 |
| CNT-04 | 1080px | `.founder-page-container` | `/founder/` | §4.4 |
| CNT-05 | 1120px / 1240px | `.exam-page`, `.postgraduate-page` | окремі сторінки аспірантури | §4.4 |
| CNT-06 | 900–980px | локальні | статті, документи, новини | §4.4 |
| CNT-07 | Ширина тексту | `72ch`–`86ch` (найчастіше `83ch`) | окремі сторінки та компоненти | §4.4 |

Радіуси: `999px` і `var(--radius)` домінують; ще близько двадцяти локальних значень (8–30px).

## 10. Інтерактивні стани (STA)

| ID | Стан | Реалізація | Зауваження | IDS |
| --- | --- | --- | --- | --- |
| STA-01 | Посилання `:hover` | `global.css` | колір і підкреслення | §4.12 |
| STA-02 | Картка `:hover`, `:focus-visible` | `site-card--interactive`, `translateY(-6px)` | без `prefers-reduced-motion` | §4.6 |
| STA-03 | Локальний `:hover` зі зсувом −3/−4px | `nav-card`, `document-card`, `license-doc-card`, `summary-card`, `history-education-card` | більшість без окремого `:focus-visible` | §4.6 |
| STA-04 | Фокус | 2–3px `outline` кольорів `--accent`, `--accent-dark`, `--accent-soft`, `--gold` | без спільного правила; решта — типовий фокус браузера | §4.12 |
| STA-05 | Вибраний стан | `.active`, `.is-active`, `[aria-pressed]`, `[aria-expanded]` | кілька угод про назви | §4.12 |
| STA-06 | Збільшення зображення | `NewsCard*`, `HomeNewsBlock`, `EditorialNews` | лише `EditorialNews` враховує зменшення руху | §4.12 |
| STA-07 | Плавна прокрутка | `html { scroll-behavior: smooth }` | без умови зменшення руху | §4.12 |
