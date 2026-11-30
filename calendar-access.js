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
  function untilMidnight(now = new Date()) {
    const start = now.getTime();
    if (!Number.isFinite(start)) return 60000;
    const today = dateKey(now);
    // Find the first millisecond of the next Helsinki day, including 23/25-hour DST days.
    let low = start, high = start + 26 * 60 * 60 * 1000;
    while (high - low > 1) {
      const middle = Math.floor((low + high) / 2);
      if (dateKey(new Date(middle)) === today) low = middle;
      else high = middle;
    }
    return high - start;
  }
  return {dateKey, localHost, available, untilMidnight};
})();
