# DS-WP2 — покриття маршрутів і шаблонів

Стан коду: `09cf7c3fff9c79a35497f057880b2e64b1b124d6`. Маршрути взято з локальної збірки: 540 HTML-файлів, із них 539 сторінок (файл підтвердження власності сайту не перевірявся). Віднесення маршрутів до типів IDS §5 зроблено аудитором за URL; класифікація §5 має статус PROPOSED.

## 1. Фактичне покриття

| Рівень перевірки | Обсяг | Що означає |
| --- | --- | --- |
| Автоматичні вимірювання | 539 маршрутів × 360, 768, 1024, 1440 px | DOM, переповнення, контраст, довжина рядка, порожні зони, структура |
| Скриншоти | 48 маршрутів (24 UA + 24 EN) × 4 ширини = 192 кадри (§3) | сторінки довші за 5000 px обрізано знизу |
| Візуальна оцінка | підмножина кадрів, переглянутих оглядовими аркушами, та окремі кадри X01–X13 (§5) | **не** всі 192 кадри і не всі сторінки |
| Tab-обхід | 20 маршрутів (19 UA + 1 EN) × 360 і 1440 px, до 90 зупинок (§4) | видимість фокуса, не логічність порядку |

Вибірковий візуальний аудит не є суцільною перевіркою сайту.

| Тип IDS §5 | Маршрути (UA + EN) | Шаблони | Автоматичні вимірювання | Скриншоти (маршрути / кадри) | Tab-обхід |
| --- | --- | --- | --- | --- | --- |
| 1. Головна | 2 (1 + 1) | 1 | 2 | 2 / 8 | 2 |
| 2. Новини | 61 (32 + 29) | 6 | 61 | 4 / 16 | 1 |
| 3. Наукові відділи | 26 (13 + 13) | 2 | 26 | 4 / 16 | 1 |
| 4. Персональні сторінки співробітників | 180 (90 + 90) | 1 | 180 | 4 / 16 | 1 |
| 5. Історичні сторінки (включно з історією та засновником) | 8 (4 + 4) | 4 | 8 | 6 / 24 | 3 |
| 6. Наукові публікації | 80 (40 + 40) | 9 | 80 | 8 / 32 | 3 |
| 7. Адміністративні та організаційні | 120 (62 + 58) | 26 | 120 | 12 / 48 | 4 |
| 8. Освіта й аспірантура | 28 (14 + 14) | 14 | 28 | 4 / 16 | 4 |
| 9. Каталоги та архіви | 20 (10 + 10) | 4 | 20 | 4 / 16 | 1 |
| Службові (поза типологією IDS) | 14 (7 + 7) | 7 | 14 | 0 / 0 | 0 |
| **Разом** | **539** | **74** | **539** | **48 / 192** | **20** |

## 2. Реєстр шаблонів і репрезентативна вибірка

У стовпці «Скриншоти» — ідентифікатори кадрів окремо для UA та EN; кожен діапазон із чотирьох номерів належить одному маршруту (360, 768, 1024, 1440 px). Поіменно маршрути наведено в §3–§5.

### 1. Головна

| Шаблон (без префікса `/en`) | Маршрути | Скриншоти | Додатково |
| --- | --- | --- | --- |
| `/` | 2 | UA S001–S004; EN S005–S008 | Tab, X12 |

### 2. Новини

| Шаблон (без префікса `/en`) | Маршрути | Скриншоти | Додатково |
| --- | --- | --- | --- |
| `/l/en/news/` | 1 | — | — |
| `/l/ua/calendar_g/` | 1 | — | — |
| `/l/ua/news/` | 1 | — | — |
| `/news/` | 2 | UA S009–S012; EN S013–S016 | Tab |
| `/news/[...slug]/` | 36 | UA S017–S020; EN S021–S024 | — |
| `/news/tags/[tag]/` | 20 | — | — |

### 3. Наукові відділи

| Шаблон (без префікса `/en`) | Маршрути | Скриншоти | Додатково |
| --- | --- | --- | --- |
| `/departments/` | 2 | UA S025–S028; EN S029–S032 | Tab |
| `/departments/[id]/` | 24 | UA S033–S036; EN S037–S040 | X10 |

### 4. Персональні сторінки співробітників

| Шаблон (без префікса `/en`) | Маршрути | Скриншоти | Додатково |
| --- | --- | --- | --- |
| `/people/[id]/` | 180 | UA S041–S044, S049–S052; EN S045–S048, S053–S056 | Tab |

### 5. Історичні сторінки (включно з історією та засновником)

| Шаблон (без префікса `/en`) | Маршрути | Скриншоти | Додатково |
| --- | --- | --- | --- |
| `/founder/` | 2 | — | — |
| `/history/` | 2 | UA S057–S060; EN S061–S064 | Tab |
| `/history/directors/guz/` | 2 | UA S073–S076; EN S077–S080 | Tab |
| `/history/directors/savin/` | 2 | UA S065–S068; EN S069–S072 | Tab |

### 6. Наукові публікації

| Шаблон (без префікса `/en`) | Маршрути | Скриншоти | Додатково |
| --- | --- | --- | --- |
| `/journal/` | 2 | UA S081–S084; EN S085–S088 | Tab, X02 |
| `/journal/for-authors/` | 2 | — | X01 |
| `/library/` | 2 | UA S089–S092; EN S093–S096 | Tab |
| `/library/history-publications/` | 2 | — | — |
| `/library/monographs/` | 2 | UA S105–S108; EN S109–S112 | — |
| `/library/multivolume-editions/` | 2 | — | — |
| `/library/scientific-books/` | 2 | UA S097–S100; EN S101–S104 | Tab |
| `/library/scientific-books/letter/[code]/` | 64 | — | X09 |
| `/library/textbooks/` | 2 | — | — |

### 7. Адміністративні та організаційні

| Шаблон (без префікса `/en`) | Маршрути | Скриншоти | Додатково |
| --- | --- | --- | --- |
| `/director-election/` | 2 | — | — |
| `/director-election/2026/` | 2 | — | — |
| `/director-election/2026/[...slug]/` | 42 | — | — |
| `/documents/postdoc/regulations-2022-2023/` | 1 | — | — |
| `/documents/postdoc/regulations/` | 1 | — | — |
| `/documents/postdoc/resolution-164/` | 1 | — | — |
| `/documents/postdoc/resolution-260/` | 1 | — | — |
| `/management/` | 2 | UA S113–S116; EN S117–S120 | Tab |
| `/ncutam/` | 2 | UA S129–S132; EN S133–S136 | Tab |
| `/ncutam/[section]/` | 12 | UA S137–S140; EN S141–S144 | Tab, X03, X06 |
| `/ncutam/activity/` | 2 | — | — |
| `/ncutam/activity/[...slug]/` | 18 | — | — |
| `/ncutam/activity/[category]/` | 8 | — | — |
| `/ncutam/activity/media/` | 2 | — | — |
| `/ncutam/documents/reports/` | 2 | — | — |
| `/ncutam/members/former/` | 2 | — | — |
| `/ncutam/members/in-memoriam/` | 2 | — | — |
| `/regulations/` | 2 | UA S145–S148; EN S149–S152 | X04 |
| `/scientific-cooperation/` | 2 | — | — |
| `/scientific-council/` | 2 | UA S121–S124; EN S125–S128 | — |
| `/site-administration/` | 2 | — | — |
| `/specialized-councils/` | 2 | — | — |
| `/strategy/` | 2 | — | — |
| `/tender/` | 2 | — | — |
| `/vacancies/` | 2 | UA S153–S156; EN S157–S160 | Tab |
| `/young-scientists/` | 2 | — | — |

### 8. Освіта й аспірантура

| Шаблон (без префікса `/en`) | Маршрути | Скриншоти | Додатково |
| --- | --- | --- | --- |
| `/doctoral/` | 2 | — | — |
| `/education/` | 2 | UA S161–S164; EN S165–S168 | Tab, X07 |
| `/license-and-regulations/` | 2 | — | X08 |
| `/nmr/` | 2 | — | — |
| `/postgraduate/` | 2 | UA S169–S172; EN S173–S176 | Tab |
| `/postgraduate/accreditation/` | 2 | — | — |
| `/postgraduate/admission/` | 2 | — | — |
| `/postgraduate/admission/exam-2026/` | 2 | — | — |
| `/postgraduate/program/` | 2 | — | Tab |
| `/postgraduate/research-topics/` | 2 | — | — |
| `/postgraduate/schedule/` | 2 | — | — |
| `/postgraduate/students/` | 2 | — | — |
| `/postgraduate/supervisors/` | 2 | — | — |
| `/trust-box/` | 2 | — | Tab |

### 9. Каталоги та архіви

| Шаблон (без префікса `/en`) | Маршрути | Скриншоти | Додатково |
| --- | --- | --- | --- |
| `/defended-dissertations/` | 2 | UA S177–S180; EN S181–S184 | Tab |
| `/dissertations/` | 2 | — | — |
| `/dissertations/archive/` | 2 | UA S185–S188; EN S189–S192 | — |
| `/dissertations/archive/[year]/` | 14 | — | — |

### Службові (поза типологією IDS)

| Шаблон (без префікса `/en`) | Маршрути | Скриншоти | Додатково |
| --- | --- | --- | --- |
| `/accessibility/` | 2 | — | — |
| `/achievements/` | 2 | — | — |
| `/events/` | 2 | — | — |
| `/identity/` | 2 | — | — |
| `/search/` | 2 | — | — |
| `/services/` | 2 | — | X11 |
| `/sitemap/` | 2 | — | X05 |

## 3. Реєстр маршрутів зі скриншотами

48 маршрутів (24 UA + 24 EN), 192 кадри. Параметри: Chrome 158.0.8127.109 у фоновому режимі, локальна збірка, зовнішню мережу заблоковано; JPEG з якістю 72, `deviceScaleFactor` 1, мобільна емуляція для ширини менше 600 px; початкова висота вікна 900 px, далі висота вікна дорівнює висоті сторінки, але не більше 5000 px, і перед кадром пауза 600 мс. Позначка † — сторінка вища за 5000 px, нижню частину не знято.

Наявність кадру не означає, що його переглянуто візуально (див. §1).

| Маршрут | Мова | 360 px | 768 px | 1024 px | 1440 px |
| --- | --- | --- | --- | --- | --- |
| `/` | UA | S001 † | S002 † | S003 † | S004 † |
| `/en/` | EN | S005 † | S006 † | S007 † | S008 † |
| `/news/` | UA | S009 † | S010 † | S011 † | S012 † |
| `/en/news/` | EN | S013 † | S014 † | S015 † | S016 † |
| `/news/2026/2026-03-19-iutam-committee/` | UA | S017 | S018 | S019 | S020 |
| `/en/news/2026/2026-03-19-iutam-committee/` | EN | S021 | S022 | S023 | S024 |
| `/departments/` | UA | S025 † | S026 | S027 | S028 |
| `/en/departments/` | EN | S029 † | S030 | S031 | S032 |
| `/departments/01-dynamics-stability/` | UA | S033 | S034 | S035 | S036 |
| `/en/departments/01-dynamics-stability/` | EN | S037 | S038 | S039 | S040 |
| `/people/babeshko/` | UA | S041 † | S042 | S043 | S044 |
| `/en/people/babeshko/` | EN | S045 † | S046 | S047 | S048 |
| `/people/bogdanova/` | UA | S049 | S050 | S051 | S052 |
| `/en/people/bogdanova/` | EN | S053 | S054 | S055 | S056 |
| `/history/` | UA | S057 † | S058 † | S059 † | S060 † |
| `/en/history/` | EN | S061 † | S062 † | S063 † | S064 † |
| `/history/directors/savin/` | UA | S065 † | S066 | S067 | S068 |
| `/en/history/directors/savin/` | EN | S069 † | S070 | S071 | S072 |
| `/history/directors/guz/` | UA | S073 † | S074 † | S075 † | S076 † |
| `/en/history/directors/guz/` | EN | S077 † | S078 † | S079 † | S080 † |
| `/journal/` | UA | S081 † | S082 † | S083 † | S084 † |
| `/en/journal/` | EN | S085 † | S086 † | S087 † | S088 † |
| `/library/` | UA | S089 | S090 | S091 | S092 |
| `/en/library/` | EN | S093 | S094 | S095 | S096 |
| `/library/scientific-books/` | UA | S097 † | S098 † | S099 † | S100 † |
| `/en/library/scientific-books/` | EN | S101 † | S102 † | S103 † | S104 † |
| `/library/monographs/` | UA | S105 † | S106 † | S107 † | S108 |
| `/en/library/monographs/` | EN | S109 † | S110 † | S111 † | S112 |
| `/management/` | UA | S113 | S114 | S115 | S116 |
| `/en/management/` | EN | S117 | S118 | S119 | S120 |
| `/scientific-council/` | UA | S121 † | S122 † | S123 | S124 |
| `/en/scientific-council/` | EN | S125 † | S126 † | S127 | S128 |
| `/ncutam/` | UA | S129 | S130 | S131 | S132 |
| `/en/ncutam/` | EN | S133 | S134 | S135 | S136 |
| `/ncutam/members/` | UA | S137 † | S138 † | S139 † | S140 † |
| `/en/ncutam/members/` | EN | S141 † | S142 † | S143 † | S144 † |
| `/regulations/` | UA | S145 | S146 | S147 | S148 |
| `/en/regulations/` | EN | S149 | S150 | S151 | S152 |
| `/vacancies/` | UA | S153 † | S154 † | S155 † | S156 † |
| `/en/vacancies/` | EN | S157 † | S158 † | S159 † | S160 † |
| `/education/` | UA | S161 † | S162 | S163 | S164 |
| `/en/education/` | EN | S165 † | S166 | S167 | S168 |
| `/postgraduate/` | UA | S169 | S170 | S171 | S172 |
| `/en/postgraduate/` | EN | S173 | S174 | S175 | S176 |
| `/defended-dissertations/` | UA | S177 † | S178 † | S179 † | S180 † |
| `/en/defended-dissertations/` | EN | S181 † | S182 † | S183 † | S184 † |
| `/dissertations/archive/` | UA | S185 † | S186 † | S187 † | S188 † |
| `/en/dissertations/archive/` | EN | S189 † | S190 † | S191 † | S192 † |

## 4. Реєстр маршрутів із Tab-обходом

20 маршрутів (19 UA + 1 EN). Параметри: ширини 360 і 1440 px, висота вікна 900 px; кожна пара «маршрут і ширина» — окреме завантаження; CSS-переходи вимкнено доданим стилем; 90 натискань Tab. «Зупинки» — записані фокусовані елементи; повторні після замикання кола не відокремлювалися, а на сторінках із більшою кількістю елементів обхід не повний. Контуром вважався `outline` на самому елементі, на його `::after` або на найближчому контейнері `article`, `li`, `div`. Контраст контуру та логічність порядку цим обходом не оцінювалися.

| Маршрут | Мова | Зупинки, 360 px | Зупинки, 1440 px | Без контуру | Прихований фокус |
| --- | --- | --- | --- | --- | --- |
| `/` | UA | 89 | 89 | 0 | 0 |
| `/en/` | EN | 89 | 89 | 0 | 0 |
| `/news/` | UA | 90 | 90 | 0 | 0 |
| `/departments/` | UA | 88 | 88 | 0 | 0 |
| `/people/babeshko/` | UA | 88 | 88 | 0 | 0 |
| `/history/` | UA | 90 | 89 | 0 | 0 |
| `/history/directors/savin/` | UA | 87 | 89 | 0 | 0 |
| `/history/directors/guz/` | UA | 88 | 88 | 0 | 0 |
| `/journal/` | UA | 90 | 89 | 0 | 0 |
| `/library/` | UA | 87 | 89 | 0 | 0 |
| `/library/scientific-books/` | UA | 90 | 90 | 0 | 0 |
| `/management/` | UA | 87 | 89 | 0 | 0 |
| `/ncutam/` | UA | 88 | 88 | 0 | 0 |
| `/ncutam/members/` | UA | 90 | 90 | 0 | 0 |
| `/education/` | UA | 88 | 88 | 0 | 0 |
| `/postgraduate/` | UA | 88 | 88 | 0 | 0 |
| `/postgraduate/program/` | UA | 90 | 89 | 0 | 0 |
| `/defended-dissertations/` | UA | 89 | 89 | 0 | 0 |
| `/trust-box/` | UA | 88 | 88 | 0 | 0 |
| `/vacancies/` | UA | 90 | 90 | 0 | 0 |

## 5. Окремі кадри

Ширина 1440 px, висота кадру не більше 3000 px; X13 — крупний план (масштаб 2) фокуса на перемикачі.

| Кадр | Маршрут | Мова |
| --- | --- | --- |
| X01 | `/journal/for-authors/` | UA |
| X02 | `/journal/` | UA |
| X03 | `/ncutam/members/` | UA |
| X04 | `/regulations/` | UA |
| X05 | `/sitemap/` | UA |
| X06 | `/ncutam/governance/` | UA |
| X07 | `/education/` | UA |
| X08 | `/license-and-regulations/` | UA |
| X09 | `/library/scientific-books/letter/u0047/` | UA |
| X10 | `/departments/01-dynamics-stability/` | UA |
| X11 | `/services/` | UA |
| X12 | `/` | UA |
| X13 | `/defended-dissertations/` | UA |
