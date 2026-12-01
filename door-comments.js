const doorComments = (() => {
  const words = {
    fi: {
      heading: 'Keskustellaan luukusta', intro: 'Mitä kirja tai tämä tulkinta sinussa herätti? Voit kirjoittaa suomeksi tai ruotsiksi.',
      name: 'Nimimerkki', message: 'Kommentti', send: 'Lähetä kommentti', sending: 'Lähetetään…',
      note: 'Et tarvitse tiliä tai sähköpostiosoitetta. Nimimerkki ja kommentti näkyvät muille hyväksymisen jälkeen. Älä kirjoita viestiin yksityisiä tietoja.',
      loading: 'Ladataan keskustelua…', empty: 'Tässä luukussa ei vielä ole kommentteja. Aloita keskustelu!',
      queued: 'Kiitos kommentistasi! Se odottaa hyväksyntää ennen julkaisemista.', more: 'Näytä lisää kommentteja',
      unavailable: 'Keskustelua ei juuri nyt saatu ladattua.', retry: 'Yritä uudelleen',
      failed: 'Kommenttia ei saatu lähetettyä. Tekstisi on tallessa tässä kentässä; yritä uudelleen.',
      rate: 'Olet lähettänyt kommentteja lyhyen ajan sisällä. Kokeile hetken kuluttua uudelleen.',
      wait: 'Odota pieni hetki ennen lähettämistä.', closed: 'Tämän luukun keskustelu avautuu luukun mukana.',
      invalid: 'Kirjoita 2–40 merkin nimimerkki ja 3–3000 merkin kommentti.',
    },
    sv: {
      heading: 'Vi pratar om luckan', intro: 'Vilka tankar väckte boken eller den här tolkningen? Skriv gärna på svenska eller finska.',
      name: 'Signatur', message: 'Kommentar', send: 'Skicka kommentar', sending: 'Skickar…',
      note: 'Du behöver inget konto eller någon e-postadress. Signaturen och kommentaren visas för andra efter godkännande. Skriv inte privata uppgifter i meddelandet.',
      loading: 'Laddar diskussionen…', empty: 'Den här luckan har inga kommentarer ännu. Börja gärna samtalet!',
      queued: 'Tack för din kommentar! Den väntar på godkännande innan den publiceras.', more: 'Visa fler kommentarer',
      unavailable: 'Diskussionen kunde inte laddas just nu.', retry: 'Försök igen',
      failed: 'Kommentaren kunde inte skickas. Din text finns kvar i fältet; försök igen.',
      rate: 'Du har skickat kommentarer med korta mellanrum. Försök igen om en stund.',
      wait: 'Vänta en liten stund innan du skickar.', closed: 'Diskussionen öppnas samtidigt som luckan.',
      invalid: 'Skriv en signatur på 2–40 tecken och en kommentar på 3–3000 tecken.',
    },
  };
  let configuration;
  let mounted;
  const drafts = new Map();
  const escape = value => String(value).replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]));
  const key = day => `ohelga-comment-draft:2026:${day}`;

  function section(lang) {
    const t = words[lang] || words.fi;
    return `<section class="door-comments" id="door-comments" aria-labelledby="door-comments-title" hidden>
      <div class="comment-emblem" aria-hidden="true"><i></i><i></i><i></i></div>
      <h3 id="door-comments-title">${t.heading}</h3><p>${t.intro}</p>
      <p class="comments-load-status" role="status">${t.loading}</p>
      <ol class="comment-list" aria-label="${t.message}"></ol>
      <button class="comments-more" type="button" hidden>${t.more}</button>
      <form class="comment-form">
        <label>${t.name}<input name="nickname" autocomplete="nickname" minlength="2" maxlength="40" required></label>
        <label>${t.message}<textarea name="body" rows="4" minlength="3" maxlength="3000" required></textarea></label>
        <label class="comment-trap" aria-hidden="true">Website<input name="website" tabindex="-1" autocomplete="off"></label>
        <p class="comment-note">${t.note}</p>
        <button type="submit">${t.send}</button><p class="comment-send-status" role="status" aria-live="polite"></p>
      </form>
    </section>`;
  }

  async function config() {
    if (!configuration) configuration = fetch('comments-config.json', {cache: 'no-cache'}).then(response => {
      if (!response.ok) throw new Error('configuration');
      return response.json();
    }).then(value => {
      if (!value.enabled) return null;
      const url = new URL(value.endpoint);
      if (url.protocol !== 'https:' || !/^[a-z0-9]+\.supabase\.co$/.test(url.hostname) || url.username || url.password) throw new Error('configuration');
      return value;
    }).catch(() => { configuration = undefined; return null; });
    return configuration;
  }

  function unmount() {
    if (!mounted) return;
    mounted.save();
    mounted.abort.abort();
    mounted.observer?.disconnect();
    mounted = undefined;
  }

  function restore(day) {
    if (drafts.has(day)) return drafts.get(day);
    try { return JSON.parse(sessionStorage.getItem(key(day)) || 'null') || {}; } catch { return {}; }
  }

  async function mount(day, lang) {
    unmount();
    const root = document.getElementById('door-comments');
    if (!root || !Number.isInteger(day) || !calendarAccess.available(day)) return;
    const t = words[lang] || words.fi;
    const form = root.querySelector('form');
    const status = root.querySelector('.comment-send-status');
    const loadStatus = root.querySelector('.comments-load-status');
    const list = root.querySelector('.comment-list');
    const more = root.querySelector('.comments-more');
    const submit = form.querySelector('button');
    const abort = new AbortController();
    const draft = restore(day);
    form.elements.nickname.value = String(draft.nickname || '').slice(0, 40);
    form.elements.body.value = String(draft.body || '').slice(0, 3000);
    let requestId = draft.requestId || crypto.randomUUID();
    let ticket, cursor, busy = false, started = false, submittedText = draft.submittedText;
    const shown = new Set();
    const save = () => {
      const currentText = JSON.stringify([form.elements.nickname.value.trim(), form.elements.body.value.trim()]);
      if (submittedText && submittedText !== currentText) { requestId = crypto.randomUUID(); submittedText = undefined; }
      const value = {nickname: form.elements.nickname.value, body: form.elements.body.value, requestId, submittedText};
      drafts.set(day, value);
      try { sessionStorage.setItem(key(day), JSON.stringify(value)); } catch {}
    };
    const state = {abort, save};
    mounted = state;
    form.addEventListener('input', save);
    const settings = await config();
    if (mounted !== state || abort.signal.aborted || !root.isConnected || !settings) return;
    root.hidden = false;

    async function request(method, body) {
      const url = new URL(settings.endpoint);
      url.searchParams.set('day', day);
      if (method === 'GET' && cursor) url.searchParams.set('after', cursor);
      const response = await fetch(url, {method, signal: abort.signal, cache: 'no-store',
        headers: {'apikey': settings.publishableKey, ...(body ? {'Content-Type': 'application/json'} : {})},
        body: body ? JSON.stringify(body) : undefined,
      });
      const result = await response.json();
      if (!response.ok) throw Object.assign(new Error('request'), {code: result.error, status: response.status});
      return result;
    }

    async function load() {
      more.disabled = true;
      loadStatus.textContent = t.loading;
      try {
        const result = await request('GET');
        if (mounted !== state) return;
        ticket = result.ticket;
        for (const comment of result.comments || []) {
          if (shown.has(comment.id)) continue;
          shown.add(comment.id);
          const item = document.createElement('li');
          item.className = 'reader-comment';
          const date = new Date(comment.created_at);
          const when = Number.isFinite(date.getTime()) ? new Intl.DateTimeFormat(lang === 'sv' ? 'sv-FI' : 'fi-FI', {dateStyle: 'medium', timeStyle: 'short', timeZone: 'Europe/Helsinki'}).format(date) : '';
          item.innerHTML = `<div class="comment-byline"><strong>${escape(comment.nickname)}</strong><time datetime="${escape(comment.created_at)}">${escape(when)}</time></div><p></p>`;
          item.querySelector('p').textContent = comment.body;
          list.append(item);
        }
        cursor = result.cursor;
        more.hidden = !result.more;
        more.textContent = t.more;
        loadStatus.textContent = shown.size ? '' : t.empty;
      } catch (error) {
        if (error.name === 'AbortError' || mounted !== state) return;
        loadStatus.textContent = error.status === 403 ? t.closed : t.unavailable;
        more.hidden = false;
        more.textContent = t.retry;
      } finally { more.disabled = false; }
    }
    more.onclick = load;
    form.onsubmit = async event => {
      event.preventDefault();
      if (busy) return;
      const nickname = form.elements.nickname.value.trim(), body = form.elements.body.value.trim();
      if (nickname.length < 2 || body.length < 3) { status.textContent = t.invalid; return; }
      submittedText = JSON.stringify([nickname, body]);
      save(); busy = true; submit.disabled = true; submit.textContent = t.sending;
      try {
        if (!ticket) await load();
        if (!ticket) throw new Error('ticket');
        await request('POST', {day, nickname, body, language: lang, request_id: requestId, ticket, website: form.elements.website.value});
        if (mounted !== state) return;
        status.textContent = t.queued;
        form.elements.body.value = '';
        requestId = crypto.randomUUID(); submittedText = undefined; save();
      } catch (error) {
        if (error.name === 'AbortError' || mounted !== state) return;
        status.textContent = error.status === 429 ? t.rate : error.code === 'too_fast' ? t.wait : error.status === 403 ? t.closed : error.status === 400 ? t.invalid : t.failed;
        if (error.code === 'ticket_expired') ticket = undefined;
      } finally { busy = false; submit.disabled = false; submit.textContent = t.send; }
    };
    const start = () => { if (!started) { started = true; state.observer?.disconnect(); load(); } };
    if (typeof IntersectionObserver === 'undefined') start();
    else {
      state.observer = new IntersectionObserver(entries => {if (entries.some(entry => entry.isIntersecting)) start();}, {root: document.getElementById('book-modal'), rootMargin: '250px'});
      state.observer.observe(root);
    }
  }
  return {section, mount, unmount};
})();
