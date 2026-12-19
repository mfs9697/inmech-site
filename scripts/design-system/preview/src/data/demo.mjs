// Neutral sample text. No personal data and no scientific or historical claims.
export const demo = {
  uk: {
    title: 'IDS Lab: демонстрація примітивів',
    description: 'Локальна сторінка лабораторії дизайн-системи. Не є частиною сайту.',
    notice: 'Локальна лабораторія. Це не сторінка сайту: зразки лише для перевірки вигляду.',
    tones: { neutral: 'Нейтральний', information: 'Інформаційний', heritage: 'Спадщина', emphasis: 'Акцент' },
    sections: {
      card: 'Картка', panel: 'Панель', grid: 'Сітка', header: 'Заголовок розділу',
      measure: 'Текстовий контейнер', candidates: 'Кандидатні значення', unbroken: 'Рядок без пропусків'
    },
    short: 'Короткий зразок.',
    long: 'Довгий зразок тексту потрібен, щоб побачити переноси рядків, висоту блока та вирівнювання сусідніх елементів. Він повторює нейтральні речення без змісту: зразок тексту, зразок тексту, зразок тексту, зразок тексту, зразок тексту, зразок тексту.',
    unbroken: 'Довгийрядокбезжодногопропускудляперевіркипереносівіпереповненнявузькогоекрана0123456789',
    cardTitle: 'Назва зразка',
    longTitle: 'Значно довша назва зразка, яка займає кілька рядків на вузькому екрані',
    action: 'Дія',
    eyebrow: 'Надзаголовок',
    proposed: 'PROPOSED — варіанта ще немає на сайті',
    implemented: 'Клас .text-measure (65ch) є в src/styles; на жодній сторінці сайту ще не застосований',
    measure: {
      title: 'IDS Lab: Text Container (.text-measure)',
      notice: 'Клас .text-measure обмежує ширину колонки до 65ch. Правила переносу й прокручування нижче — лише локальні зразки лабораторії, не частина компонента.',
      wide: 'У широкому батьківському блоці: колонка не ширша за 65ch',
      narrow: 'У вужчому батьківському блоці (320px): вужчий батько зберігається',
      narrower: 'У батьківському блоці вужчому за 65ch (40ch): клас не розширює блок',
      aligned: 'Вирівнювання визначає композиція: обгортка з auto-відступами (локальний зразок)',
      panel: 'Усередині панелі',
      urlHead: 'Довгий URL і DOI без правила переносу (лише клас)',
      urlWrapHead: 'Те саме з локальним правилом overflow-wrap: anywhere',
      url: 'https://example.org/archive/section/subsection/document-with-a-very-long-name-about-nothing-in-particular-0123456789/index.html?query=parameter-without-spaces-0123456789',
      doi: 'DOI 10.0000/example.2026.0123456789.abcdefghijklmnopqrstuvwxyz.0123456789-suffix',
      tableHead: 'Таблиця поза колонкою з прокручуванням у локальній обгортці',
      formulaHead: 'Формула (MathML) у локальній обгортці з прокручуванням',
      cols: ['Колонка 1', 'Колонка 2', 'Колонка 3', 'Колонка 4', 'Колонка 5', 'Колонка 6', 'Колонка 7', 'Колонка 8'],
      cell: 'значення зразка'
    }
  },
  en: {
    title: 'IDS Lab: primitive samples',
    description: 'Local design-system laboratory page. Not a part of the site.',
    notice: 'Local laboratory. This is not a site page: the samples exist only to check appearance.',
    tones: { neutral: 'Neutral', information: 'Information', heritage: 'Heritage', emphasis: 'Emphasis' },
    sections: {
      card: 'Card', panel: 'Panel', grid: 'Grid', header: 'Section header',
      measure: 'Text container', candidates: 'Candidate values', unbroken: 'String without spaces'
    },
    short: 'A short sample.',
    long: 'A long sample is needed to see line wrapping, block height and the alignment of neighbouring elements. It repeats neutral filler without meaning: sample text, sample text, sample text, sample text, sample text, sample text, sample text, sample text.',
    unbroken: 'Anunbrokensamplestringwithoutasinglespacetocheckwrappingandoverflowonanarrowscreen0123456789',
    cardTitle: 'Sample title',
    longTitle: 'A considerably longer sample title that takes several lines on a narrow screen',
    action: 'Action',
    eyebrow: 'Eyebrow',
    proposed: 'PROPOSED — the variant does not exist on the site',
    implemented: 'The .text-measure class (65ch) exists in src/styles; no site page uses it yet',
    measure: {
      title: 'IDS Lab: Text Container (.text-measure)',
      notice: 'The .text-measure class limits a column to 65ch. The wrapping and scrolling rules below are local laboratory samples, not part of the component.',
      wide: 'In a wide parent: the column is no wider than 65ch',
      narrow: 'In a narrower parent (320px): the narrower parent is kept',
      narrower: 'In a parent narrower than 65ch (40ch): the class does not widen the block',
      aligned: 'Alignment is decided by the composition: a wrapper with auto margins (local sample)',
      panel: 'Inside a panel',
      urlHead: 'Long URL and DOI without a wrapping rule (the class only)',
      urlWrapHead: 'The same with the local overflow-wrap: anywhere rule',
      url: 'https://example.org/archive/section/subsection/document-with-a-very-long-name-about-nothing-in-particular-0123456789/index.html?query=parameter-without-spaces-0123456789',
      doi: 'DOI 10.0000/example.2026.0123456789.abcdefghijklmnopqrstuvwxyz.0123456789-suffix',
      tableHead: 'A table outside the column, scrolling in a local wrapper',
      formulaHead: 'A formula (MathML) in a local scrolling wrapper',
      cols: ['Column 1', 'Column 2', 'Column 3', 'Column 4', 'Column 5', 'Column 6', 'Column 7', 'Column 8'],
      cell: 'sample value'
    }
  }
};
