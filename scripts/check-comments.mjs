import assert from 'node:assert/strict';
import {createHandler} from '../infrastructure/comments/handler.mjs';

const publishable = 'sb_publishable_test', serverSecret = 'server-only-test-key';
let clock = Date.parse('2026-12-01T10:00:00Z'), calls = [], failure;
const handler = createHandler({now: () => clock, env: name => ({
  SUPABASE_URL: 'https://test.supabase.co',
  SUPABASE_PUBLISHABLE_KEYS: JSON.stringify({default: publishable}),
  SUPABASE_SECRET_KEYS: JSON.stringify({default: serverSecret}),
}[name]), fetch: async (url, options) => {
  assert.equal(url, 'https://test.supabase.co/rest/v1/rpc/ohelga_comments');
  assert.equal(options.headers.apikey, serverSecret);
  assert.equal(options.headers.Authorization, undefined);
  const body = JSON.parse(options.body); calls.push(body);
  if (failure) return Response.json({message: failure}, {status: 400});
  return Response.json(body.p_action === 'list' ? {comments: [], more: false, cursor: null} : {queued: true});
}});
function request(path = '?day=1', {method = 'GET', body, headers = {}} = {}) {
  return new Request('https://test.supabase.co/functions/v1/ohelga-comments' + path, {method,
    headers: {apikey: publishable, Origin: 'https://ohelga.blog', ...(body !== undefined ? {'Content-Type': 'application/json'} : {}), ...headers},
    body: body === undefined ? undefined : typeof body === 'string' ? body : JSON.stringify(body),
  });
}
assert.equal((await handler(request('', {method: 'OPTIONS', headers: {apikey: ''}}))).status, 204);
assert.equal((await handler(request('?day=1', {headers: {apikey: 'wrong'}}))).status, 401);
assert.equal((await handler(request('?day=1', {headers: {Origin: 'https://evil.example'}}))).status, 403);
assert.equal((await handler(request('?day=0'))).status, 400);
assert.equal((await handler(request('?day=1&after=invalid'))).status, 400);
assert.equal(calls.length, 0);
const response = await handler(request());
assert.equal(response.status, 200);
assert.equal(response.headers.get('Cache-Control'), 'no-store');
assert.equal(response.headers.get('Access-Control-Allow-Origin'), 'https://ohelga.blog');
const {ticket} = await response.json();
const body = {day: 1, nickname: 'Lukija', body: 'Jouluyön lukutervehdys!', language: 'fi', request_id: crypto.randomUUID(), ticket, website: '', status: 'approved', token: 'attacker-input'};
assert.equal((await handler(request('', {method: 'POST', body}))).status, 400);
clock += 2000;
const accepted = await handler(request('', {method: 'POST', body, headers: {'x-forwarded-for': '192.0.2.1'}}));
assert.equal(accepted.status, 202);
assert.deepEqual(await accepted.json(), {queued: true});
assert.equal(calls.at(-1).p_action, 'submit');
assert.match(calls.at(-1).p_payload.fingerprint, /^[0-9a-f]{64}$/);
assert.ok(!JSON.stringify(calls.at(-1)).includes('192.0.2.1'));
assert.equal(calls.at(-1).p_payload.status, undefined);
assert.equal(calls.at(-1).p_payload.token, undefined);
assert.equal(calls.at(-1).p_payload.ticket, undefined);
for (const patch of [{day: 2}, {nickname: 'a'}, {body: 'a'}, {body: 'a'.repeat(3001)}, {language: 'en'}, {request_id: 'wrong'}, {ticket: ticket.slice(0, -2) + 'ab'}]) {
  const count = calls.length;
  assert.equal((await handler(request('', {method: 'POST', body: {...body, ...patch}}))).status, 400);
  assert.equal(calls.length, count);
}
const count = calls.length;
assert.equal((await handler(request('', {method: 'POST', body: {...body, website: 'bot.example'}}))).status, 200);
assert.equal(calls.length, count, 'The honeypot does not store a comment');
assert.equal((await handler(request('', {method: 'POST', body: 'invalid-json'}))).status, 400);
assert.equal((await handler(request('', {method: 'POST', body: 'x'.repeat(18001)}))).status, 413);
failure = 'rate_limited';
assert.equal((await handler(request('', {method: 'POST', body}))).status, 429);
failure = 'locked';
assert.equal((await handler(request('?day=2'))).status, 403);
assert.equal((await handler(request('', {method: 'POST', body}))).status, 403);
failure = 'internal details must not leave the server';
const failed = await handler(request());
assert.equal(failed.status, 503);
assert.deepEqual(await failed.json(), {error: 'unavailable'});
failure = undefined;
clock += 7200001;
const expired = await handler(request('', {method: 'POST', body}));
assert.equal(expired.status, 400);
assert.deepEqual(await expired.json(), {error: 'ticket_expired'});
assert.equal((await handler(request('/moderate', {method: 'POST', body: {action: 'approve', id: crypto.randomUUID()}}))).status, 401);
failure = 'unauthorized';
assert.equal((await handler(request('/moderate', {method: 'POST', body: {action: 'queue', token: 'wrong-but-long-enough-token-for-check'}}))).status, 401);
console.log('Guest submission, signed tickets, size/field limits, honeypot, rate/locked errors, moderator authentication and private error handling verified.');
