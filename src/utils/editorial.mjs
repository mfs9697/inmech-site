const calendar = new Intl.DateTimeFormat('sv-SE', {
  timeZone: 'Europe/Kyiv', year: 'numeric', month: '2-digit', day: '2-digit'
});

export function kyivDay(now = new Date()) {
  return calendar.format(now);
}

export function activeOn(window, day) {
  return Boolean(window && window.start <= day && day <= window.end);
}

export function chronological(a, b) {
  return b.data.date - a.data.date || (a.id < b.id ? -1 : a.id > b.id ? 1 : 0);
}

export function homeSelection(entries, day) {
  const ordered = [...entries].sort(chronological);
  const focus = ordered.filter(entry => activeOn(entry.data.focus, day))
    .sort((a, b) => a.data.focus.priority - b.data.focus.priority || chronological(a, b)).slice(0, 2);
  return { focus, latest: ordered.filter(entry => !focus.includes(entry)).slice(0, 4) };
}

export function publicationDate(date, en) {
  return date.toLocaleDateString(en ? 'en-GB' : 'uk-UA', {
    day: '2-digit', month: 'long', year: 'numeric', timeZone: 'UTC'
  });
}

export function accessDescription(period, en) {
  const format = new Intl.DateTimeFormat(en ? 'en-US' : 'uk-UA', {
    day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC'
  });
  const display = day => format.format(new Date(day)).replace(/ р\.$/, ' року');
  const start = display(period.start);
  const end = display(period.end);
  return en
    ? `The confirmed period of free access for the Institute is from ${start} through ${end}, inclusive. During this period, authentication is automatic through the Institute’s registered IP addresses.`
    : `Безкоштовний доступ для Інституту надано з ${start} до ${end} включно. У цей період авторизація здійснюється автоматично за зареєстрованими IP-адресами Інституту.`;
}

/** Select at most one active temporary quick-access entry. */
export function selectHomeHighlight(entries, day) {
  return entries.filter(entry => activeOn(entry, day)).sort((a, b) =>
    a.priority - b.priority || b.start.localeCompare(a.start) || a.id.localeCompare(b.id)
  )[0] ?? null;
}
