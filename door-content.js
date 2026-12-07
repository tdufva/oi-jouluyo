const doorContent = (() => {
  const total = 24;
  const repo = 'https://github.com/tdufva/oi-jouluyo';
  const number = day => String(day).padStart(2, '0');
  const path = day => `luukut/${number(day)}.json`;
  const text = value => typeof value === 'string' ? value.trim() : '';

  function httpsUrl(value) {
    try {
      const url = new URL(value);
      return url.protocol === 'https:' && !url.username && !url.password ? url : null;
    } catch {
      return null;
    }
  }

  function youtubeId(value) {
    value = text(value);
    if (/^[\w-]{11}$/.test(value)) return value;
    const url = httpsUrl(value);
    if (!url) return '';
    const host = url.hostname.replace(/^(www\.|m\.)/, '');
    let id;
    if (host === 'youtu.be') id = url.pathname.split('/')[1];
    if (host === 'youtube.com' || host === 'youtube-nocookie.com') {
      id = url.searchParams.get('v') || url.pathname.match(/^\/(?:embed|shorts|live)\/([\w-]+)/)?.[1];
    }
    return id && /^[\w-]{11}$/.test(id) ? id : '';
  }

  function video(value, locale) {
    const id = youtubeId(value);
    const language = locale === 'sv' ? 'sv' : 'fi';
    if (id) return {
      provider: 'YouTube',
      url: `https://www.youtube.com/watch?v=${id}&hl=${language}`,
      embed: `https://www.youtube-nocookie.com/embed/${id}?autoplay=1&hl=${language}`,
    };
    const url = httpsUrl(text(value));
    if (!url || url.port || !['nrk.no', 'www.nrk.no'].includes(url.hostname)) return null;
    const match = url.pathname.match(/^\/video\/(?:embed\/|(?:[a-z0-9-]+\/)+[a-z0-9-]+_)([a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12})\/?$/i);
    if (!match) return null;
    url.hostname = 'www.nrk.no';
    url.search = ''; url.hash = '';
    return {provider: 'NRK', url: url.href, embed: `https://www.nrk.no/video/embed/${match[1].toLowerCase()}`};
  }

  function appleMusicUrl(value) {
    value = text(value);
    if (value.startsWith('<')) {
      const frame = value.match(/^<iframe\b[\s\S]*?\ssrc\s*=\s*(?:"([^"]+)"|'([^']+)')[\s\S]*?>\s*<\/iframe>$/i);
      if (!frame) return null;
      value = (frame[1] || frame[2]).replace(/&amp;/g, '&');
    }
    const url = httpsUrl(value);
    if (!url || url.port || !['music.apple.com', 'geo.music.apple.com', 'embed.music.apple.com'].includes(url.hostname)) return null;
    if (!/^\/[a-z]{2}\/(?:album|song|playlist)\/[^/]+(?:\/[^/]+)?\/?$/i.test(url.pathname)) return null;
    url.hash = '';
    url.searchParams.delete('autoplay');
    return url;
  }
  function appleMusic(value, locale) {
    const url = appleMusicUrl(value);
    if (!url) return '';
    url.hostname = 'music.apple.com';
    if (locale === 'fi' || locale === 'sv') url.searchParams.set('l', locale);
    return url.href;
  }
  function appleMusicEmbed(value, locale) {
    const url = appleMusicUrl(value);
    if (!url) return '';
    url.hostname = 'embed.music.apple.com';
    if (locale === 'fi' || locale === 'sv') url.searchParams.set('l', locale);
    return url.href;
  }

  // A deliberately small inline format; quoted prose is emphasized and raw HTML stays text.
  function formatInline(value) {
    const input = text(value);
    const escape = fragment => String(fragment).replace(/[&<>"']/g, character => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[character]));
    const tokens = /\[([^\]\n]+)\]\(([^)\s]+)\)|\*\*([^*\n]+)\*\*|\*([^*\n]+)\*|”([^”]+)”|“([^”]+)”|"([^"]+)"|«([^»]+)»/g;
    let result = '', end = 0;
    for (const match of input.matchAll(tokens)) {
      result += escape(input.slice(end, match.index));
      if (match[1] !== undefined) {
        const url = httpsUrl(match[2]);
        result += url ? '<a href="' + escape(url.href) + '" target="_blank" rel="noopener noreferrer">' + escape(match[1]) + '</a>' : escape(match[0]);
      } else if (match[3] !== undefined) result += '<strong>' + formatInline(match[3]) + '</strong>';
      else if (match[4] !== undefined) result += '<em>' + formatInline(match[4]) + '</em>';
      else {
        const quoted = match.slice(5).find(part => part !== undefined);
        result += '<em class="door-quote">' + escape(match[0][0]) + formatInline(quoted) + escape(match[0].at(-1)) + '</em>';
      }
      end = match.index + match[0].length;
    }
    return result + escape(input.slice(end));
  }

  function imageUrl(value) {
    value = text(value);
    if (httpsUrl(value)) return httpsUrl(value).href;
    if (!value.startsWith('assets/')) return '';
    const url = new URL(value, document.baseURI);
    const assets = new URL('assets/', document.baseURI);
    return url.origin === assets.origin && url.pathname.startsWith(assets.pathname) ? url.href : '';
  }

  return { total, repo, number, path, text, youtubeId, video, appleMusic, appleMusicEmbed, formatInline, imageUrl };
})();
