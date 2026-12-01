const encoder = new TextEncoder();
const uuid = value => typeof value === 'string' && /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(value);
const dayValid = day => Number.isInteger(day) && day >= 1 && day <= 24;
const errors = {invalid: 400, locked: 403, rate_limited: 429, unauthorized: 401, not_found: 404};
const origins = new Set(['https://ohelga.blog', 'https://www.ohelga.blog', 'http://localhost:4173', 'http://127.0.0.1:4173', 'http://localhost:4174', 'http://127.0.0.1:4174']);

export function createHandler({env, fetch: remoteFetch = fetch, now = Date.now}) {
  const keys = name => {try {return Object.values(JSON.parse(env(name) || '{}'));} catch {return [];}};
  const publicKeys = new Set([...keys('SUPABASE_PUBLISHABLE_KEYS'), env('SUPABASE_ANON_KEY')].filter(Boolean));
  const secret = keys('SUPABASE_SECRET_KEYS')[0] || env('SUPABASE_SERVICE_ROLE_KEY');
  const base = env('SUPABASE_URL');
  const rateDay = new Intl.DateTimeFormat('sv-SE', {timeZone: 'Europe/Helsinki', year: 'numeric', month: '2-digit', day: '2-digit'});
  let signer;
  async function sign(value) {
    signer ||= crypto.subtle.importKey('raw', encoder.encode(secret), {name: 'HMAC', hash: 'SHA-256'}, false, ['sign']);
    return [...new Uint8Array(await crypto.subtle.sign('HMAC', await signer, encoder.encode(value)))].map(value => value.toString(16).padStart(2, '0')).join('');
  }
  async function rpc(action, payload) {
    const response = await remoteFetch(`${base}/rest/v1/rpc/ohelga_comments`, {
      method: 'POST', headers: {'Content-Type': 'application/json', apikey: secret},
      body: JSON.stringify({p_action: action, p_payload: payload}), signal: AbortSignal.timeout(15000),
    });
    const result = await response.json();
    if (!response.ok) throw Object.assign(new Error('database'), {safe: errors[result.message] ? result.message : /^(22|23)/.test(result.code || '') ? 'invalid' : 'unavailable'});
    return result;
  }
  return async request => {
    const origin = request.headers.get('Origin');
    const cors = {'Access-Control-Allow-Origin': origins.has(origin) ? origin : 'https://ohelga.blog',
      'Access-Control-Allow-Headers': 'apikey, Content-Type', 'Access-Control-Allow-Methods': 'GET, POST, OPTIONS', 'Vary': 'Origin'};
    const reply = (value, status = 200) => Response.json(value, {status, headers: {...cors, 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff'}});
    if (origin && !origins.has(origin)) return reply({error: 'origin'}, 403);
    if (request.method === 'OPTIONS') return new Response(null, {status: 204, headers: cors});
    if (!publicKeys.has(request.headers.get('apikey'))) return reply({error: 'unauthorized'}, 401);
    if (!secret || !base) return reply({error: 'unavailable'}, 503);
    try {
      const url = new URL(request.url);
      if (request.method === 'GET') {
        const day = Number(url.searchParams.get('day'));
        const after = url.searchParams.get('after');
        if (!dayValid(day) || (after && !uuid(after))) return reply({error: 'invalid'}, 400);
        const result = await rpc('list', {day, after});
        const ticket = `${now()}.${day}.${crypto.randomUUID()}`;
        return reply({...result, ticket: `${ticket}.${await sign(ticket)}`});
      }
      if (request.method !== 'POST') return reply({error: 'method'}, 405);
      if (!request.headers.get('Content-Type')?.startsWith('application/json')) return reply({error: 'invalid'}, 415);
      if (Number(request.headers.get('Content-Length')) > 18000) return reply({error: 'invalid'}, 413);
      const reader = request.body?.getReader();
      const chunks = []; let size = 0;
      if (reader) while (true) {
        const {done, value} = await reader.read();
        if (done) break;
        size += value.byteLength;
        if (size > 18000) { await reader.cancel(); return reply({error: 'invalid'}, 413); }
        chunks.push(value);
      }
      const bytes = new Uint8Array(size); let offset = 0;
      for (const chunk of chunks) { bytes.set(chunk, offset); offset += chunk.byteLength; }
      const text = new TextDecoder().decode(bytes);
      const body = JSON.parse(text);
      if (!body || typeof body !== 'object' || Array.isArray(body)) return reply({error: 'invalid'}, 400);
      if (url.pathname.endsWith('/moderate')) {
        if (!['queue', 'approve', 'reject', 'hold'].includes(body.action) || typeof body.token !== 'string' || body.token.length < 32 || body.token.length > 200) return reply({error: 'unauthorized'}, 401);
        if (body.action !== 'queue' && !uuid(body.id)) return reply({error: 'invalid'}, 400);
        return reply(await rpc(body.action, {token: body.token, id: body.id, status: body.status}));
      }
      if (!dayValid(body.day) || !uuid(body.request_id) || !['fi', 'sv'].includes(body.language)
          || typeof body.nickname !== 'string' || body.nickname.trim().length < 2 || body.nickname.length > 40
          || typeof body.body !== 'string' || body.body.trim().length < 3 || body.body.length > 3000
          || typeof body.ticket !== 'string') return reply({error: 'invalid'}, 400);
      if (body.website) return reply({queued: true});
      const parts = body.ticket.split('.');
      const payload = parts.slice(0, 3).join('.');
      if (parts.length !== 4 || Number(parts[1]) !== body.day || !uuid(parts[2]) || parts[3] !== await sign(payload)) return reply({error: 'invalid'}, 400);
      const elapsed = now() - Number(parts[0]);
      if (!Number.isFinite(elapsed) || elapsed > 7200000 || elapsed < 0) return reply({error: 'ticket_expired'}, 400);
      if (elapsed < 1500) return reply({error: 'too_fast'}, 400);
      const address = request.headers.get('x-forwarded-for')?.split(',')[0].trim() || 'unknown';
      const fingerprint = await sign(`rate:${rateDay.format(new Date(now()))}:${address}`);
      return reply(await rpc('submit', {day: body.day, nickname: body.nickname, body: body.body,
        language: body.language, request_id: body.request_id, fingerprint}), 202);
    } catch (error) {
      const code = error instanceof SyntaxError ? 'invalid' : error.safe || 'unavailable';
      return reply({error: code}, errors[code] || 503);
    }
  };
}
