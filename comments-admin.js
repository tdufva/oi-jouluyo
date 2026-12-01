(() => {
  const $ = id => document.getElementById(id);
  let token, loading = false;
  async function api(body) {
    const response = await fetch('/editor-api/comments', {method: 'POST', cache: 'no-store',
      headers: {'Content-Type': 'application/json', 'X-Editor-Token': token}, body: JSON.stringify(body)});
    const result = await response.json();
    if (!response.ok) throw new Error(result.error || 'Yhteys ei onnistunut.');
    return result;
  }
  async function refresh() {
    if (loading) return;
    loading = true; $('moderation-refresh').disabled = true;
    $('moderation-status').textContent = 'Ladataan kommentteja…';
    try {
      const {comments} = await api({action: 'queue', status: $('moderation-filter').value});
      const fragment = document.createDocumentFragment();
      for (const comment of comments) {
        const article = document.createElement('article'); article.className = 'moderation-card';
        const title = document.createElement('h2'); title.textContent = `Luukku ${comment.day} · ${comment.nickname}`;
        const info = document.createElement('p'); info.className = 'hint';
        info.textContent = new Intl.DateTimeFormat('fi-FI', {dateStyle: 'medium', timeStyle: 'short', timeZone: 'Europe/Helsinki'}).format(new Date(comment.created_at));
        const text = document.createElement('p'); text.className = 'moderation-body'; text.textContent = comment.body;
        const actions = document.createElement('div'); actions.className = 'moderation-actions';
        for (const [action, label] of [['approve', 'Hyväksy ja julkaise'], ['reject', comment.status === 'approved' ? 'Piilota' : 'Hylkää'], ['hold', 'Palauta odottamaan']]) {
          if ((action === 'approve' && comment.status === 'approved') || (action === 'reject' && comment.status === 'rejected') || (action === 'hold' && comment.status === 'pending')) continue;
          const button = document.createElement('button'); button.type = 'button'; button.textContent = label;
          button.onclick = async () => {
            actions.querySelectorAll('button').forEach(item => {item.disabled = true;});
            try {
              await api({action, id: comment.id});
              await refresh();
              $('moderation-status').textContent = action === 'approve' ? 'Kommentti julkaistiin.' : action === 'reject' ? 'Kommentti piilotettiin. Voit palauttaa sen Hylätyt-näkymästä.' : 'Kommentti palautettiin odottamaan.';
            } catch (error) {
              $('moderation-status').textContent = error.message;
              actions.querySelectorAll('button').forEach(item => {item.disabled = false;});
            }
          };
          actions.append(button);
        }
        article.append(title, info, text, actions); fragment.append(article);
      }
      $('moderation-list').replaceChildren(fragment);
      $('moderation-status').textContent = comments.length ? `${comments.length} ${comments.length === 1 ? 'kommentti' : 'kommenttia'}${comments.length === 100 ? ' · uusimmat 100' : ''}.` : 'Ei kommentteja tässä näkymässä.';
    } catch (error) { $('moderation-status').textContent = error.message; }
    finally { loading = false; $('moderation-refresh').disabled = false; }
  }
  $('moderation-refresh').onclick = refresh;
  $('moderation-filter').onchange = refresh;
  (async () => {
    try {
      const response = await fetch('/editor-api/status', {cache: 'no-store'});
      const result = await response.json();
      if (!response.ok || result.service !== 'ohelga-editor') throw new Error('local');
      token = result.token; $('moderation').hidden = false;
      $('moderation-connection').textContent = 'Yhdistetty tämän Macin ylläpitoon.';
      $('moderation-connection').dataset.connected = 'true';
      await refresh();
    } catch {
      $('moderation-connection').textContent = 'Avaa kommenttien hyväksyntä tämän Macin paikallisesta näkymästä.';
      $('moderation-help').hidden = false;
    }
  })();
})();
