import { allowedNewsTags, allowedNewsTagsEn, newsTagTranslations } from '../utils/newsTags';

export interface SiteRoute {
  uk: string;
  en: string;
  titleUk: string;
  titleEn: string;
  sectionUk: string;
  sectionEn: string;
  includeInHtmlSitemap?: boolean;
}

export const siteRoutes: SiteRoute[] = [
  { uk: '/', en: '/en/', titleUk: 'Головна сторінка', titleEn: 'Home page', sectionUk: 'Головна', sectionEn: 'Home' },
  { uk: '/news/', en: '/en/news/', titleUk: 'Новини', titleEn: 'News', sectionUk: 'Головна', sectionEn: 'Home' },
  { uk: '/achievements/', en: '/en/achievements/', titleUk: 'Наукові здобутки', titleEn: 'Research Achievements', sectionUk: 'Головна', sectionEn: 'Home' },
  { uk: '/achievements/2026/', en: '/en/achievements/2026/', titleUk: 'Наукова діяльність Інституту — 2026', titleEn: 'Scientific activity of the Institute — 2026', sectionUk: 'Головна', sectionEn: 'Home' },
  { uk: '/events/', en: '/en/events/', titleUk: 'Календар подій', titleEn: 'Events calendar', sectionUk: 'Головна', sectionEn: 'Home' },
  { uk: '/#contacts', en: '/en/#contacts', titleUk: 'Контакти', titleEn: 'Contacts', sectionUk: 'Головна', sectionEn: 'Home' },

  { uk: '/history/', en: '/en/history/', titleUk: 'Історія і сучасність', titleEn: 'History and present', sectionUk: 'Про інститут', sectionEn: 'About the Institute' },
  { uk: '/history/directors/savin/', en: '/en/history/directors/savin/', titleUk: 'Гурій Миколайович Савін', titleEn: 'Hurii Mykolaiovych Savin', sectionUk: 'Про інститут', sectionEn: 'About the Institute' },
  { uk: '/history/directors/guz/', en: '/en/history/directors/guz/', titleUk: 'Олександр Миколайович Гузь', titleEn: 'Oleksandr M. Guz', sectionUk: 'Про інститут', sectionEn: 'About the Institute' },
  { uk: '/founder/', en: '/en/founder/', titleUk: 'Засновник інституту', titleEn: 'Founder of the Institute', sectionUk: 'Про інститут', sectionEn: 'About the Institute' },
  { uk: '/regulations/', en: '/en/regulations/', titleUk: 'Статут', titleEn: 'Statute', sectionUk: 'Про інститут', sectionEn: 'About the Institute' },
  { uk: '/identity/', en: '/en/identity/', titleUk: 'Логотип і візуальна ідентичність', titleEn: 'Logo and visual identity', sectionUk: 'Про інститут', sectionEn: 'About the Institute' },
  { uk: '/strategy/', en: '/en/strategy/', titleUk: 'Стратегія розвитку', titleEn: 'Development strategy', sectionUk: 'Про інститут', sectionEn: 'About the Institute' },
  { uk: '/director-election/', en: '/en/director-election/', titleUk: 'Архів виборів директора', titleEn: 'Director elections archive', sectionUk: 'Про інститут', sectionEn: 'About the Institute' },
  { uk: '/director-election/2026/', en: '/en/director-election/2026/', titleUk: 'Вибори директора 2026', titleEn: 'Director election 2026', sectionUk: 'Про інститут', sectionEn: 'About the Institute' },
  { uk: '/director-election/2026/regulations/', en: '/en/director-election/2026/regulations/', titleUk: 'Нормативна база та офіційні оголошення', titleEn: 'Regulations and official announcements', sectionUk: 'Про інститут', sectionEn: 'About the Institute' },
  { uk: '/director-election/2026/regulations/announcement/', en: '/en/director-election/2026/regulations/announcement/', titleUk: 'Оголошення Президії НАН України', titleEn: 'NAS Presidium competition announcement', sectionUk: 'Про інститут', sectionEn: 'About the Institute' },
  { uk: '/director-election/2026/regulations/nas-statute/', en: '/en/director-election/2026/regulations/nas-statute/', titleUk: 'Вибори керівника у Статуті НАН України', titleEn: 'Director elections in NAS Statute', sectionUk: 'Про інститут', sectionEn: 'About the Institute' },
  { uk: '/director-election/2026/regulations/resolution-998/', en: '/en/director-election/2026/regulations/resolution-998/', titleUk: 'Постанова Кабінету Міністрів № 998', titleEn: 'Cabinet Resolution No. 998', sectionUk: 'Про інститут', sectionEn: 'About the Institute' },
  { uk: '/director-election/2026/regulations/language-requirements/', en: '/en/director-election/2026/regulations/language-requirements/', titleUk: 'Підтвердження володіння державною мовою', titleEn: 'Ukrainian-language proficiency', sectionUk: 'Про інститут', sectionEn: 'About the Institute' },
  { uk: '/director-election/2026/documents/', en: '/en/director-election/2026/documents/', titleUk: 'Документи Інституту та робочі органи', titleEn: 'Institute election documents', sectionUk: 'Про інститут', sectionEn: 'About the Institute' },
  { uk: '/director-election/2026/documents/order-124/', en: '/en/director-election/2026/documents/order-124/', titleUk: 'Наказ № 124 від 15.04.2026', titleEn: 'Order No. 124 of 15 April 2026', sectionUk: 'Про інститут', sectionEn: 'About the Institute' },
  { uk: '/director-election/2026/documents/organizing-committee/', en: '/en/director-election/2026/documents/organizing-committee/', titleUk: 'Положення про організаційний комітет', titleEn: 'Organizing committee regulations', sectionUk: 'Про інститут', sectionEn: 'About the Institute' },
  { uk: '/director-election/2026/documents/election-commission/', en: '/en/director-election/2026/documents/election-commission/', titleUk: 'Положення про виборчу комісію', titleEn: 'Election commission regulations', sectionUk: 'Про інститут', sectionEn: 'About the Institute' },
  { uk: '/director-election/2026/documents/committee-minutes/', en: '/en/director-election/2026/documents/committee-minutes/', titleUk: 'Протоколи організаційного комітету', titleEn: 'Organizing committee minutes', sectionUk: 'Про інститут', sectionEn: 'About the Institute' },
  { uk: '/director-election/2026/candidates/', en: '/en/director-election/2026/candidates/', titleUk: 'Кандидати на посаду директора', titleEn: 'Candidates for director', sectionUk: 'Про інститут', sectionEn: 'About the Institute', includeInHtmlSitemap: true },
  { uk: '/director-election/2026/candidates/programme/', en: '/en/director-election/2026/candidates/programme/', titleUk: 'Передвиборча програма В. М. Назаренка', titleEn: 'Election programme of V. M. Nazarenko', sectionUk: 'Про інститут', sectionEn: 'About the Institute', includeInHtmlSitemap: true },
  { uk: '/director-election/2026/voting/', en: '/en/director-election/2026/voting/', titleUk: 'Організація голосування та виборці', titleEn: 'Voting arrangements and electorate', sectionUk: 'Про інститут', sectionEn: 'About the Institute', includeInHtmlSitemap: true },
  { uk: '/director-election/2026/voting/notice/', en: '/en/director-election/2026/voting/notice/', titleUk: 'Оголошення про дату, час і місце голосування', titleEn: 'Voting date, time and venue', sectionUk: 'Про інститут', sectionEn: 'About the Institute', includeInHtmlSitemap: true },
  { uk: '/director-election/2026/voting/delegates/', en: '/en/director-election/2026/voting/delegates/', titleUk: 'Порядок обрання делегатів', titleEn: 'Election of delegates', sectionUk: 'Про інститут', sectionEn: 'About the Institute', includeInHtmlSitemap: true },
  { uk: '/director-election/2026/voting/voters/', en: '/en/director-election/2026/voting/voters/', titleUk: 'Загальний список виборців 2026 року', titleEn: 'Historical 2026 voter roll', sectionUk: 'Про інститут', sectionEn: 'About the Institute', includeInHtmlSitemap: false },
  { uk: '/director-election/2026/voting/observers/', en: '/en/director-election/2026/voting/observers/', titleUk: 'Акредитація спостерігачів', titleEn: 'Observer accreditation', sectionUk: 'Про інститут', sectionEn: 'About the Institute', includeInHtmlSitemap: true },
  { uk: '/director-election/2026/results/', en: '/en/director-election/2026/results/', titleUk: 'Результати виборів директора 2026', titleEn: 'Director election results 2026', sectionUk: 'Про інститут', sectionEn: 'About the Institute', includeInHtmlSitemap: true },
  { uk: '/director-election/2026/results/commission-protocol/', en: '/en/director-election/2026/results/commission-protocol/', titleUk: 'Протокол виборчої комісії', titleEn: 'Election commission protocol', sectionUk: 'Про інститут', sectionEn: 'About the Institute', includeInHtmlSitemap: true },
  { uk: '/director-election/2026/results/staff-meeting/', en: '/en/director-election/2026/results/staff-meeting/', titleUk: 'Рішення зборів наукових працівників', titleEn: 'Research staff meeting decision', sectionUk: 'Про інститут', sectionEn: 'About the Institute', includeInHtmlSitemap: true },
  { uk: '/director-election/2026/results/document-submission/', en: '/en/director-election/2026/results/document-submission/', titleUk: 'Направлення документів до НАН України', titleEn: 'Forwarding election records to NAS', sectionUk: 'Про інститут', sectionEn: 'About the Institute', includeInHtmlSitemap: true },
  { uk: '/scientific-cooperation/', en: '/en/scientific-cooperation/', titleUk: 'Співпраця та партнерство', titleEn: 'Cooperation and partnerships', sectionUk: 'Про інститут', sectionEn: 'About the Institute' },
  { uk: '/tender/', en: '/en/tender/', titleUk: 'Закупівлі та тендери', titleEn: 'Procurement and tenders', sectionUk: 'Про інститут', sectionEn: 'About the Institute' },
  { uk: '/vacancies/', en: '/en/vacancies/', titleUk: 'Вакансії', titleEn: 'Vacancies', sectionUk: 'Про інститут', sectionEn: 'About the Institute' },

  { uk: '/management/', en: '/en/management/', titleUk: 'Дирекція', titleEn: 'Management', sectionUk: 'Структура', sectionEn: 'Structure' },
  { uk: '/departments/', en: '/en/departments/', titleUk: 'Наукові відділи', titleEn: 'Research departments', sectionUk: 'Структура', sectionEn: 'Structure' },
  { uk: '/scientific-council/', en: '/en/scientific-council/', titleUk: 'Вчена рада', titleEn: 'Scientific Council', sectionUk: 'Структура', sectionEn: 'Structure' },
  { uk: '/specialized-councils/', en: '/en/specialized-councils/', titleUk: 'Спеціалізовані ради', titleEn: 'Specialized Academic Councils', sectionUk: 'Структура', sectionEn: 'Structure' },
  { uk: '/young-scientists/', en: '/en/young-scientists/', titleUk: 'Рада молодих вчених', titleEn: 'Council of Young Scientists', sectionUk: 'Структура', sectionEn: 'Structure' },
  { uk: '/services/', en: '/en/services/', titleUk: 'Служби інституту', titleEn: 'Institute services', sectionUk: 'Структура', sectionEn: 'Structure' },

  { uk: '/education/', en: '/en/education/', titleUk: 'Огляд розділу', titleEn: 'Section overview', sectionUk: 'Освітньо-наукова діяльність', sectionEn: 'Education and research training' },
  { uk: '/postgraduate/', en: '/en/postgraduate/', titleUk: 'Аспірантура', titleEn: 'Postgraduate studies', sectionUk: 'Освітньо-наукова діяльність', sectionEn: 'Education and research training' },
  { uk: '/doctoral/', en: '/en/doctoral/', titleUk: 'Докторантура', titleEn: 'Doctoral studies', sectionUk: 'Освітньо-наукова діяльність', sectionEn: 'Education and research training' },
  { uk: '/dissertations/', en: '/en/dissertations/', titleUk: 'Захист дисертацій', titleEn: 'Dissertation defences', sectionUk: 'Освітньо-наукова діяльність', sectionEn: 'Education and research training' },
  { uk: '/dissertations/archive/', en: '/en/dissertations/archive/', titleUk: 'Історичний архів дисертацій у картках', titleEn: 'Historical dissertation archive research cards', sectionUk: 'Освітньо-наукова діяльність', sectionEn: 'Education and research training' },
  { uk: '/dissertations/archive/2015/', en: '/en/dissertations/archive/2015/', titleUk: 'Картки дисертацій — архівна папка 2015', titleEn: 'Dissertation cards — archive folder 2015', sectionUk: 'Освітньо-наукова діяльність', sectionEn: 'Education and research training' },
  { uk: '/dissertations/archive/2016/', en: '/en/dissertations/archive/2016/', titleUk: 'Картки дисертацій — архівна папка 2016', titleEn: 'Dissertation cards — archive folder 2016', sectionUk: 'Освітньо-наукова діяльність', sectionEn: 'Education and research training' },
  { uk: '/dissertations/archive/2017/', en: '/en/dissertations/archive/2017/', titleUk: 'Картки дисертацій — архівна папка 2017', titleEn: 'Dissertation cards — archive folder 2017', sectionUk: 'Освітньо-наукова діяльність', sectionEn: 'Education and research training' },
  { uk: '/dissertations/archive/2018/', en: '/en/dissertations/archive/2018/', titleUk: 'Картки дисертацій — архівна папка 2018', titleEn: 'Dissertation cards — archive folder 2018', sectionUk: 'Освітньо-наукова діяльність', sectionEn: 'Education and research training' },
  { uk: '/dissertations/archive/2019/', en: '/en/dissertations/archive/2019/', titleUk: 'Картки дисертацій — архівна папка 2019', titleEn: 'Dissertation cards — archive folder 2019', sectionUk: 'Освітньо-наукова діяльність', sectionEn: 'Education and research training' },
  { uk: '/dissertations/archive/2020/', en: '/en/dissertations/archive/2020/', titleUk: 'Картки дисертацій — архівна папка 2020', titleEn: 'Dissertation cards — archive folder 2020', sectionUk: 'Освітньо-наукова діяльність', sectionEn: 'Education and research training' },
  { uk: '/dissertations/archive/2021/', en: '/en/dissertations/archive/2021/', titleUk: 'Картки дисертацій — архівна папка 2021', titleEn: 'Dissertation cards — archive folder 2021', sectionUk: 'Освітньо-наукова діяльність', sectionEn: 'Education and research training' },
  { uk: '/defended-dissertations/', en: '/en/defended-dissertations/', titleUk: 'Каталог захищених дисертацій', titleEn: 'Catalogue of defended dissertations', sectionUk: 'Освітньо-наукова діяльність', sectionEn: 'Education and research training' },
  { uk: '/license-and-regulations/', en: '/en/license-and-regulations/', titleUk: 'Ліцензії та Положення', titleEn: 'Licences and regulations', sectionUk: 'Освітньо-наукова діяльність', sectionEn: 'Education and research training' },
  { uk: '/trust-box/', en: '/en/trust-box/', titleUk: 'Скринька довіри', titleEn: 'Trust box', sectionUk: 'Освітньо-наукова діяльність', sectionEn: 'Education and research training' },
  { uk: '/nmr/', en: '/en/nmr/', titleUk: 'Науково-методична рада', titleEn: 'Scientific and Methodological Council', sectionUk: 'Освітньо-наукова діяльність', sectionEn: 'Education and research training' },

  { uk: '/postgraduate/admission/', en: '/en/postgraduate/admission/', titleUk: 'Вступникам до аспірантури', titleEn: 'Admission to postgraduate studies', sectionUk: 'Аспірантура', sectionEn: 'Postgraduate studies' },
  { uk: '/postgraduate/admission/exam-2026/', en: '/en/postgraduate/admission/exam-2026/', titleUk: 'Відеозаписи вступного іспиту 2026', titleEn: '2026 entrance examination recordings', sectionUk: 'Аспірантура', sectionEn: 'Postgraduate studies', includeInHtmlSitemap: false },
  { uk: '/postgraduate/program/', en: '/en/postgraduate/program/', titleUk: 'Освітньо-наукова програма', titleEn: 'Educational and scientific programme', sectionUk: 'Аспірантура', sectionEn: 'Postgraduate studies' },
  { uk: '/postgraduate/accreditation/', en: '/en/postgraduate/accreditation/', titleUk: 'Акредитація', titleEn: 'Accreditation', sectionUk: 'Аспірантура', sectionEn: 'Postgraduate studies' },
  { uk: '/postgraduate/schedule/', en: '/en/postgraduate/schedule/', titleUk: 'Розклад занять аспірантів', titleEn: 'Postgraduate class schedule', sectionUk: 'Аспірантура', sectionEn: 'Postgraduate studies' },
  { uk: '/postgraduate/students/', en: '/en/postgraduate/students/', titleUk: 'Аспіранти', titleEn: 'Postgraduate students', sectionUk: 'Аспірантура', sectionEn: 'Postgraduate studies' },
  { uk: '/postgraduate/supervisors/', en: '/en/postgraduate/supervisors/', titleUk: 'Викладачі і наукові керівники', titleEn: 'Teachers and research supervisors', sectionUk: 'Аспірантура', sectionEn: 'Postgraduate studies' },
  { uk: '/postgraduate/research-topics/', en: '/en/postgraduate/research-topics/', titleUk: 'Відповідність тем аспірантів науковій діяльності керівників', titleEn: 'Alignment of postgraduate topics with supervisors’ research activities', sectionUk: 'Аспірантура', sectionEn: 'Postgraduate studies' },

  { uk: '/library/', en: '/en/library/', titleUk: 'Бібліотека', titleEn: 'Library', sectionUk: 'Публікації', sectionEn: 'Publications' },
  { uk: '/library/monographs/', en: '/en/library/monographs/', titleUk: 'Монографії співробітників Інституту', titleEn: 'Monographs by Institute researchers', sectionUk: 'Публікації', sectionEn: 'Publications' },
  { uk: '/library/multivolume-editions/', en: '/en/library/multivolume-editions/', titleUk: 'Фундаментальні багатотомні видання', titleEn: 'Fundamental multivolume editions', sectionUk: 'Публікації', sectionEn: 'Publications' },
  { uk: '/library/textbooks/', en: '/en/library/textbooks/', titleUk: 'Підручники та навчальні посібники', titleEn: 'Textbooks and teaching aids', sectionUk: 'Публікації', sectionEn: 'Publications' },
  { uk: '/library/history-publications/', en: '/en/library/history-publications/', titleUk: 'Історичні видання про Інститут', titleEn: 'Historical publications about the Institute', sectionUk: 'Публікації', sectionEn: 'Publications' },
  { uk: '/library/scientific-books/', en: '/en/library/scientific-books/', titleUk: 'Наукові монографії та довідкові видання', titleEn: 'Scientific monographs and reference editions', sectionUk: 'Публікації', sectionEn: 'Publications' },
  { uk: '/journal/', en: '/en/journal/', titleUk: 'Журнал «Прикладна механіка»', titleEn: 'Prykladna Mekhanika', sectionUk: 'Публікації', sectionEn: 'Publications' },
  { uk: '/journal/for-authors/', en: '/en/journal/for-authors/', titleUk: 'Підготовка рукопису', titleEn: 'Manuscript preparation', sectionUk: 'Публікації', sectionEn: 'Publications' },

  { uk: '/ncutam/', en: '/en/ncutam/', titleUk: 'НКУТПМ', titleEn: 'NCUTAM', sectionUk: 'НКУТПМ', sectionEn: 'NCUTAM' },
  { uk: '/ncutam/about/', en: '/en/ncutam/about/', titleUk: 'Про Комітет', titleEn: 'About', sectionUk: 'НКУТПМ', sectionEn: 'NCUTAM' },
  { uk: '/ncutam/governance/', en: '/en/ncutam/governance/', titleUk: 'Керівництво і Президія', titleEn: 'Governance', sectionUk: 'НКУТПМ', sectionEn: 'NCUTAM' },
  { uk: '/ncutam/members/', en: '/en/ncutam/members/', titleUk: 'Члени', titleEn: 'Members', sectionUk: 'НКУТПМ', sectionEn: 'NCUTAM' },
  { uk: '/ncutam/members/former/', en: '/en/ncutam/members/former/', titleUk: 'Колишні члени Комітету', titleEn: 'Former Committee members', sectionUk: 'НКУТПМ', sectionEn: 'NCUTAM', includeInHtmlSitemap: false },
  { uk: '/ncutam/activity/', en: '/en/ncutam/activity/', titleUk: 'Діяльність', titleEn: 'Activities', sectionUk: 'НКУТПМ', sectionEn: 'NCUTAM' },
  { uk: '/ncutam/activity/meetings/', en: '/en/ncutam/activity/meetings/', titleUk: 'Загальні збори', titleEn: 'General Meetings', sectionUk: 'НКУТПМ', sectionEn: 'NCUTAM', includeInHtmlSitemap: false },
  { uk: '/ncutam/activity/conferences/', en: '/en/ncutam/activity/conferences/', titleUk: 'Конференції', titleEn: 'Conferences', sectionUk: 'НКУТПМ', sectionEn: 'NCUTAM', includeInHtmlSitemap: false },
  { uk: '/ncutam/activity/initiatives/', en: '/en/ncutam/activity/initiatives/', titleUk: 'Експертні ініціативи', titleEn: 'Expert initiatives', sectionUk: 'НКУТПМ', sectionEn: 'NCUTAM', includeInHtmlSitemap: false },
  { uk: '/ncutam/activity/international/', en: '/en/ncutam/activity/international/', titleUk: 'Міжнародна діяльність', titleEn: 'International activity', sectionUk: 'НКУТПМ', sectionEn: 'NCUTAM', includeInHtmlSitemap: false },
  { uk: '/ncutam/activity/media/', en: '/en/ncutam/activity/media/', titleUk: 'Медіа про НКУТПМ', titleEn: 'NCUTAM in the media', sectionUk: 'НКУТПМ', sectionEn: 'NCUTAM', includeInHtmlSitemap: false },
  { uk: '/ncutam/documents/', en: '/en/ncutam/documents/', titleUk: 'Документи', titleEn: 'Documents', sectionUk: 'НКУТПМ', sectionEn: 'NCUTAM' },
  { uk: '/ncutam/documents/reports/', en: '/en/ncutam/documents/reports/', titleUk: 'Річні звіти', titleEn: 'Annual reports', sectionUk: 'НКУТПМ', sectionEn: 'NCUTAM', includeInHtmlSitemap: false },
  { uk: '/ncutam/iutam/', en: '/en/ncutam/iutam/', titleUk: 'IUTAM', titleEn: 'IUTAM', sectionUk: 'НКУТПМ', sectionEn: 'NCUTAM' },
  { uk: '/ncutam/news/', en: '/en/ncutam/news/', titleUk: 'Новини НКУТПМ', titleEn: 'NCUTAM news', sectionUk: 'НКУТПМ', sectionEn: 'NCUTAM' },

  { uk: '/sitemap/', en: '/en/sitemap/', titleUk: 'Карта сайту', titleEn: 'Sitemap', sectionUk: 'Службові сторінки', sectionEn: 'Service pages' },
  { uk: '/search/', en: '/en/search/', titleUk: 'Пошук', titleEn: 'Search', sectionUk: 'Службові сторінки', sectionEn: 'Service pages' },
  { uk: '/accessibility/', en: '/en/accessibility/', titleUk: 'Політика доступності', titleEn: 'Accessibility policy', sectionUk: 'Службові сторінки', sectionEn: 'Service pages' },
  { uk: '/site-administration/', en: '/en/site-administration/', titleUk: 'Адміністрація сайту', titleEn: 'Site administration', sectionUk: 'Службові сторінки', sectionEn: 'Service pages' }
];

export const ukrainianStaticPaths = new Set(siteRoutes.map((route) => route.uk));
export const englishStaticPaths = new Set(siteRoutes.map((route) => route.en));

export function normalizeSitePath(pathname: string, base = '') {
  let path = pathname || '/';

  if (base && path === base) {
    path = '/';
  } else if (base && path.startsWith(`${base}/`)) {
    path = path.slice(base.length);
  }

  path = path.replace(/\/index\.html$/, '/');

  const [pathOnly, hash = ''] = path.split('#');
  const withLeadingSlash = pathOnly.startsWith('/') ? pathOnly : `/${pathOnly}`;
  const normalizedPath = withLeadingSlash.endsWith('/') ? withLeadingSlash : `${withLeadingSlash}/`;

  return hash ? `${normalizedPath}#${hash}` : normalizedPath;
}

function decodePathSegment(segment: string) {
  try {
    return decodeURIComponent(segment);
  } catch {
    return segment;
  }
}

function getNewsTag(path: string, prefix: '/news/tags/' | '/en/news/tags/') {
  if (!path.startsWith(prefix)) {
    return undefined;
  }

  const tag = path.slice(prefix.length, -1);
  return tag ? decodePathSegment(tag) : undefined;
}

function getEnglishNewsTagPath(path: string) {
  const ukrainianTag = getNewsTag(path, '/news/tags/');

  if (!ukrainianTag || !allowedNewsTags.includes(ukrainianTag as (typeof allowedNewsTags)[number])) {
    return undefined;
  }

  return `/en/news/tags/${encodeURIComponent(newsTagTranslations[ukrainianTag as (typeof allowedNewsTags)[number]])}/`;
}

function getUkrainianNewsTagPath(path: string) {
  const englishTag = getNewsTag(path, '/en/news/tags/');

  if (!englishTag) {
    return undefined;
  }

  const tagIndex = allowedNewsTagsEn.indexOf(englishTag);
  const ukrainianTag = allowedNewsTags[tagIndex];

  return ukrainianTag ? `/news/tags/${encodeURIComponent(ukrainianTag)}/` : undefined;
}

const ukrainianNcutamActivityDetail = /^\/ncutam\/activity\/(meetings|conferences|initiatives|international)\/.+\/$/;
const englishNcutamActivityDetail = /^\/en\/ncutam\/activity\/(meetings|conferences|initiatives|international)\/.+\/$/;

export function getEnglishPath(pathname: string, base = '') {
  const path = normalizeSitePath(pathname, base);
  const route = siteRoutes.find((item) => item.uk === path);

  if (route) {
    return route.en;
  }

  if (/^\/departments\/[^/]+\/$/.test(path) || /^\/people\/[^/]+\/$/.test(path)) {
    return `/en${path}`;
  }

  if (ukrainianNcutamActivityDetail.test(path)) {
    return `/en${path}`;
  }

  const englishNewsTagPath = getEnglishNewsTagPath(path);

  if (englishNewsTagPath) {
    return englishNewsTagPath;
  }

  if (/^\/news\/tags\/[^/]+\/$/.test(path)) {
    return '/en/news/';
  }

  if (/^\/news\/(?!tags\/).+\/$/.test(path) && path !== '/news/') {
    return `/en${path}`;
  }

  return '/en/';
}

export function getUkrainianPath(pathname: string, base = '') {
  const path = normalizeSitePath(pathname, base);
  const route = siteRoutes.find((item) => item.en === path);

  if (route) {
    return route.uk;
  }

  if (/^\/en\/departments\/[^/]+\/$/.test(path) || /^\/en\/people\/[^/]+\/$/.test(path)) {
    return path.replace(/^\/en/, '');
  }

  if (englishNcutamActivityDetail.test(path)) {
    return path.replace(/^\/en/, '');
  }

  const ukrainianNewsTagPath = getUkrainianNewsTagPath(path);

  if (ukrainianNewsTagPath) {
    return ukrainianNewsTagPath;
  }

  if (/^\/en\/news\/tags\/[^/]+\/$/.test(path)) {
    return '/news/';
  }

  if (/^\/en\/news\/(?!tags\/).+\/$/.test(path) && path !== '/en/news/') {
    return path.replace(/^\/en/, '');
  }

  return '/';
}

export function hasEnglishAlternative(pathname: string, base = '') {
  const path = normalizeSitePath(pathname, base);
  return (
    ukrainianStaticPaths.has(path) ||
    /^\/departments\/[^/]+\/$/.test(path) ||
    /^\/people\/[^/]+\/$/.test(path) ||
    ukrainianNcutamActivityDetail.test(path) ||
    Boolean(getEnglishNewsTagPath(path)) ||
    (/^\/news\/(?!tags\/).+\/$/.test(path) && path !== '/news/')
  );
}

export function hasUkrainianAlternative(pathname: string, base = '') {
  const path = normalizeSitePath(pathname, base);
  return (
    englishStaticPaths.has(path) ||
    /^\/en\/departments\/[^/]+\/$/.test(path) ||
    /^\/en\/people\/[^/]+\/$/.test(path) ||
    englishNcutamActivityDetail.test(path) ||
    Boolean(getUkrainianNewsTagPath(path)) ||
    (/^\/en\/news\/(?!tags\/).+\/$/.test(path) && path !== '/en/news/')
  );
}

export function groupRoutesBySection(language: 'uk' | 'en') {
  const sections = new Map<string, Array<[string, string]>>();

  for (const route of siteRoutes.filter((item) => item.includeInHtmlSitemap !== false)) {
    const section = language === 'uk' ? route.sectionUk : route.sectionEn;
    const title = language === 'uk' ? route.titleUk : route.titleEn;
    const href = language === 'uk' ? route.uk : route.en;

    if (!sections.has(section)) {
      sections.set(section, []);
    }

    sections.get(section)?.push([title, href]);
  }

  return Array.from(sections, ([title, links]) => ({ title, links }));
}
