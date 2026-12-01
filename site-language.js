const siteLanguage = (() => {
  const supported = value => value === 'fi' || value === 'sv';
  function initial() {
    const linked = new URLSearchParams(location.search).get('lang');
    if (supported(linked)) return linked;
    try {
      const saved = localStorage.getItem('on-lang');
      if (supported(saved)) return saved;
    } catch {}
    const preferences = [...(navigator.languages || []), navigator.language];
    return preferences.map(value => String(value || '').trim().toLowerCase().split(/[-_]/)[0])
      .find(supported) || 'fi';
  }
  function choose(lang) {
    if (!supported(lang)) return;
    try { localStorage.setItem('on-lang', lang); } catch {}
    const next = new URL(location.href);
    next.searchParams.set('lang', lang);
    history.replaceState(null, '', next.pathname + next.search + next.hash);
  }
  return {initial, choose};
})();
