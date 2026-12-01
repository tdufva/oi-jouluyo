import assert from 'node:assert/strict';
import {createHandler} from '../infrastructure/comments/handler.mjs';
import {solveChallenge} from '../infrastructure/comments/vendor/altcha-lib/pow.js';
import {deriveKey} from '../infrastructure/comments/vendor/altcha-lib/algorithms/web/pbkdf2.js';

const publishable = 'sb_publishable_test', serverSecret = 'server-only-test-key';
let clock = Date.now(), calls = [], failure;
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
  return Response.json(body.p_action === 'list' ? {comments: [], more: false, cursor: null} : {published: true});
}});
function request(path = '?day=1', {method = 'GET', body, headers = {}} = {}) {
  return new Request('https://test.supabase.co/functions/v1/ohelga-comments' + path, {method,
    headers: {apikey: publishable, Origin: 'https://ohelga.blog', ...(body !== undefined ? {'Content-Type': 'application/json'} : {}), ...headers},
    body: body === undefined ? undefined : typeof body === 'string' ? body : JSON.stringify(body),
  });
}
const post = body => request('', {method: 'POST', body, headers: {'x-forwarded-for': '192.0.2.1'}});
assert.equal((await handler(request('', {method: 'OPTIONS', headers: {apikey: ''}}))).status, 204);
assert.equal((await handler(request('?day=1', {headers: {apikey: 'wrong'}}))).status, 401);
assert.equal((await handler(request('?day=1', {headers: {Origin: 'https://evil.example'}}))).status, 403);
assert.equal((await handler(request('?day=0'))).status, 400);
assert.equal((await handler(request('?day=1&after=invalid'))).status, 400);
assert.equal((await handler(request('/captcha?day=1', {headers: {apikey: 'wrong'}}))).status, 401);
assert.equal(calls.length, 0);
const response = await handler(request());
assert.equal(response.status, 200);
assert.equal(response.headers.get('Cache-Control'), 'no-store');
assert.equal(response.headers.get('Access-Control-Allow-Origin'), 'https://ohelga.blog');
const body = {day: 1, nickname: 'Lukija', body: 'Jouluyön lukutervehdys!', language: 'fi', request_id: crypto.randomUUID(), website: '', status: 'approved', token: 'attacker-input'};
const missing = await handler(post(body));
assert.equal(missing.status, 400);
assert.deepEqual(await missing.json(), {error: 'captcha_required'});
const challenge = await (await handler(request('/captcha?day=1'))).json();
const challengeAgain = await (await handler(request('/captcha?day=1'))).json();
assert.notEqual(challenge.signature, challengeAgain.signature, 'Every challenge is unique');
assert.equal(challenge.parameters.data.day, 1);
assert.equal(challenge.parameters.algorithm, 'PBKDF2/SHA-256');
const solution = await solveChallenge({challenge, deriveKey});
assert.ok(solution);
body.captcha = btoa(JSON.stringify({challenge, solution}));
const accepted = await handler(post(body));
assert.equal(accepted.status, 201);
assert.deepEqual(await accepted.json(), {published: true});
assert.equal(calls.at(-1).p_action, 'submit');
assert.equal(calls.at(-1).p_payload.captcha_hash, challenge.signature);
assert.match(calls.at(-1).p_payload.fingerprint, /^[0-9a-f]{64}$/);
assert.ok(!JSON.stringify(calls.at(-1)).includes('192.0.2.1'));
assert.equal(calls.at(-1).p_payload.status, undefined);
assert.equal(calls.at(-1).p_payload.token, undefined);
for (const patch of [{day: 2}, {nickname: 'a'}, {body: 'a'}, {body: 'a'.repeat(3001)}, {language: 'en'}, {request_id: 'wrong'}, {captcha: 'not-base64'}, {captcha: btoa(JSON.stringify({test: true}))}]) {
  const count = calls.length;
  assert.equal((await handler(post({...body, ...patch}))).status, 400);
  assert.equal(calls.length, count);
}
for (const changed of [
  {challenge: {...challenge, signature: '0'.repeat(64)}, solution},
  {challenge, solution: {...solution, counter: solution.counter + 1}},
  {challenge: {...challenge, parameters: {...challenge.parameters, cost: 1}}, solution},
]) {
  assert.equal((await handler(post({...body, captcha: btoa(JSON.stringify(changed))}))).status, 400);
}
const count = calls.length;
assert.equal((await handler(post({...body, website: 'bot.example'}))).status, 200);
assert.equal(calls.length, count, 'The honeypot does not store a comment');
assert.equal((await handler(request('', {method: 'POST', body: 'invalid-json'}))).status, 400);
assert.equal((await handler(request('', {method: 'POST', body: 'x'.repeat(18001)}))).status, 413);
failure = 'rate_limited';
assert.equal((await handler(post(body))).status, 429);
failure = 'captcha_reused';
assert.equal((await handler(post(body))).status, 400);
failure = 'locked';
assert.equal((await handler(request('?day=2'))).status, 403);
assert.equal((await handler(post(body))).status, 403);
failure = 'internal details must not leave the server';
const failed = await handler(request());
assert.equal(failed.status, 503);
assert.deepEqual(await failed.json(), {error: 'unavailable'});
failure = undefined;
clock += 5 * 60 * 1000 + 1;
assert.deepEqual(await (await handler(post(body))).json(), {error: 'captcha_invalid'});
assert.equal((await handler(request('/moderate', {method: 'POST', body: {action: 'approve', id: crypto.randomUUID()}}))).status, 401);
failure = 'unauthorized';
assert.equal((await handler(request('/moderate', {method: 'POST', body: {action: 'queue', token: 'wrong-but-long-enough-token-for-check'}}))).status, 401);
console.log('Real ALTCHA generation/solution, missing/forged/expired proof rejection, auto-publication, replay/rate errors, size limits and private moderation verified.');
