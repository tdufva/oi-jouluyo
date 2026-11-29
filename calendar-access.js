const calendarAccess = (() => {
  const year = 2026;
  const formatter = new Intl.DateTimeFormat('en', {
    timeZone: 'Europe/Helsinki', year: 'numeric', month: '2-digit', day: '2-digit',
  });
  function dateKey(now = new Date()) {
    if (!Number.isFinite(now.getTime())) return 0;
    const parts = Object.fromEntries(formatter.formatToParts(now).map(part => [part.type, part.value]));
    return Number(parts.year) * 10000 + Number(parts.month) * 100 + Number(parts.day);
  }
  function localHost(hostname) {
    return ['localhost', '127.0.0.1', '[::1]'].includes(hostname);
  }
  function available(day, now = new Date()) {
    return Number.isInteger(day) && day >= 1 && day <= 24 && dateKey(now) >= year * 10000 + 1200 + day;
  }
  return {dateKey, localHost, available};
})();
