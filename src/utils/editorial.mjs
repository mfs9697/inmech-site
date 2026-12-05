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
