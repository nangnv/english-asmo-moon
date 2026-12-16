import test from 'node:test'; import assert from 'node:assert/strict';
import worker, { runScheduled, CRONS } from '../src/server.js';
import { createD1 } from '../scripts/d1-local.mjs';
import { initialState, dayKey } from '../src/core.js';
import { verifyAccessJwt } from '../src/server/auth.js';
import { earnedBags, drawReward, isoWeek } from '../src/rewards.js';
import { BANK } from '../src/server/assets.js';

const TODAY = dayKey();
const preview = (extra = {}) => ({ LOCAL_PREVIEW: '1', DB: createD1(), ...extra });
const call = (env, path, { method = 'GET', body, role = 'child', headers = {} } = {}) => worker.fetch(new Request('https://moonie.test' + path, { method, headers: { 'x-preview-role': role, ...(body ? { 'Content-Type': 'application/json' } : {}), ...headers }, ...(body ? { body: JSON.stringify(body) } : {}) }), env);
function studiedState(days = [TODAY]) {
  const s = initialState();
  s.sessions = days.map(date => ({ date, count: 8, correct: 6, seconds: 600, label: 'Luyện hằng ngày', mode: 'daily', completed: true }));
  return s;
}
function withFetch(handler, fn) { const original = globalThis.fetch; const calls = []; globalThis.fetch = async (url, init) => { calls.push({ url: String(url), body: init?.body ? JSON.parse(init.body) : null }); return handler(String(url), init); }; return fn(calls).finally(() => { globalThis.fetch = original; }); }
const ok = data => new Response(JSON.stringify(data), { headers: { 'content-type': 'application/json' } });

test('page is served with the Moonie brand', async () => {
  const r = await worker.fetch(new Request('https://moonie.test/'), {});
  assert.equal(r.status, 200); assert.ok((await r.text()).includes('Moonie English'));
});

test('Worker-level Access identity is accepted only for the configured audience', async () => {
  const env = { ACCESS_AUD: 'aud1', FAMILY_EMAILS: 'moon@example.com:child', DB: createD1() };
  const ctx = aud => ({ access: { aud, getIdentity: async () => ({ email: 'moon@example.com' }) } });
  assert.deepEqual(await (await worker.fetch(new Request('https://moonie.test/api/me'), env, ctx('aud1'))).json(), { email: 'moon@example.com', role: 'child' });
  assert.equal((await worker.fetch(new Request('https://moonie.test/api/me'), env, ctx('other'))).status, 401);
});

test('API refuses to run without Cloudflare Access configured or a token', async () => {
  assert.equal((await worker.fetch(new Request('https://moonie.test/api/state'), { DB: createD1() })).status, 503);
  assert.equal((await worker.fetch(new Request('https://moonie.test/api/state'), { DB: createD1(), ACCESS_TEAM_DOMAIN: 'fam.cloudflareaccess.com', ACCESS_AUD: 'aud1' })).status, 401);
});

test('Access JWT is verified by signature, audience, issuer, expiry and family email', async () => {
  const { publicKey, privateKey } = await crypto.subtle.generateKey({ name: 'RSASSA-PKCS1-v1_5', modulusLength: 2048, publicExponent: new Uint8Array([1, 0, 1]), hash: 'SHA-256' }, true, ['sign', 'verify']);
  const jwk = { ...(await crypto.subtle.exportKey('jwk', publicKey)), kid: 'k1' };
  const b64 = x => Buffer.from(typeof x === 'string' ? x : JSON.stringify(x)).toString('base64url');
  const sign = async claims => { const head = b64({ alg: 'RS256', kid: 'k1' }) + '.' + b64(claims); const sig = await crypto.subtle.sign('RSASSA-PKCS1-v1_5', privateKey, new TextEncoder().encode(head)); return head + '.' + Buffer.from(sig).toString('base64url'); };
  const env = { ACCESS_TEAM_DOMAIN: 'fam-jwt.cloudflareaccess.com', ACCESS_AUD: 'aud1', FAMILY_EMAILS: 'bo@example.com:parent,moon@example.com:child', DB: createD1() };
  const fetcher = async () => ok({ keys: [jwk] });
  const good = { aud: ['aud1'], iss: 'https://fam-jwt.cloudflareaccess.com', exp: Math.floor(Date.now() / 1000) + 600, email: 'Bo@Example.com' };
  assert.equal((await verifyAccessJwt(await sign(good), env, { fetcher })).email, 'Bo@Example.com');
  await assert.rejects(verifyAccessJwt(await sign({ ...good, aud: ['other'] }), env, { fetcher }), { status: 401 });
  await assert.rejects(verifyAccessJwt(await sign({ ...good, exp: 1 }), env, { fetcher }), { status: 401 });
  const forged = (await sign(good)).replace(/\.[^.]+$/, '.' + Buffer.from('x'.repeat(256)).toString('base64url'));
  await assert.rejects(verifyAccessJwt(forged, env, { fetcher }), { status: 401 });
  await withFetch(fetcher, async () => {
    const me = await worker.fetch(new Request('https://moonie.test/api/me', { headers: { 'cf-access-jwt-assertion': await sign(good) } }), env);
    assert.deepEqual(await me.json(), { email: 'bo@example.com', role: 'parent' });
    const stranger = await worker.fetch(new Request('https://moonie.test/api/me', { headers: { 'cf-access-jwt-assertion': await sign({ ...good, email: 'x@example.com' }) } }), env);
    assert.equal(stranger.status, 403);
  });
});

test('progress sync: child writes, parent reads, stale devices get 409, parents cannot write', async () => {
  const env = preview();
  const state = studiedState();
  let r = await call(env, '/api/state', { method: 'PUT', body: { state, baseUpdatedAt: 0 } });
  assert.equal(r.status, 200); const { updatedAt } = await r.json();
  r = await call(env, '/api/state', { role: 'parent' });
  const got = await r.json(); assert.equal(got.updatedAt, updatedAt); assert.equal(got.state.sessions.length, 1);
  r = await call(env, '/api/state', { method: 'PUT', body: { state, baseUpdatedAt: 0 } });
  assert.equal(r.status, 409); assert.equal((await r.json()).current.updatedAt, updatedAt);
  r = await call(env, '/api/state', { method: 'PUT', role: 'parent', body: { state, baseUpdatedAt: updatedAt } });
  assert.equal(r.status, 403);
  r = await call(env, '/api/state', { method: 'PUT', body: { state: { ...state, xp: -5 }, baseUpdatedAt: updatedAt } });
  assert.equal(r.status, 400);
});

test('milestones map to bag tiers', () => {
  const week = ['2026-12-14', '2026-12-15', '2026-12-16', '2026-12-17', '2026-12-18'];
  const tiers = earnedBags(studiedState(week), '2026-12-18').map(b => b.reason);
  assert.ok(tiers.includes('bronze:2026-12-18')); assert.ok(tiers.includes('silver:' + isoWeek('2026-12-18')));
  assert.deepEqual(earnedBags(studiedState(['2026-12-17']), '2026-12-18'), []);
  assert.equal(isoWeek('2026-12-31'), '2026-W53'); assert.equal(isoWeek('2027-01-04'), '2027-W01');
});

test('bag draws respect the weekly food cap and avoid repeating the last item', () => {
  assert.deepEqual(drawReward({ tier: 'silver', foodThisWeek: 0, lastItem: 'burger', rng: () => 0 }), { kind: 'food', item: 'fried-chicken' });
  const capped = drawReward({ tier: 'diamond', foodThisWeek: 2, cap: 2, rng: () => 0 });
  assert.equal(capped.kind, 'sticker'); assert.ok(capped.capped);
  assert.equal(drawReward({ tier: 'bronze', rng: () => 0.9 }).kind, 'sticker');
});

test('opening a bag works once, notifies parents, and only parents move it through the ledger', async () => {
  const env = preview({ TELEGRAM_BOT_TOKEN: 't' });
  await env.DB.prepare('INSERT INTO telegram_chats (chat_id, role, name, linked_at) VALUES (?, ?, ?, ?)').bind('111', 'parent', 'Bố', 1).run();
  await call(env, '/api/state', { method: 'PUT', body: { state: studiedState(), baseUpdatedAt: 0 } });
  await withFetch(async () => ok({ ok: true }), async calls => {
    let r = await call(env, '/api/rewards');
    const { ready } = await r.json(); assert.equal(ready[0].reason, 'bronze:' + TODAY);
    r = await call(env, '/api/rewards/open', { method: 'POST', body: { reason: ready[0].reason } });
    assert.equal(r.status, 200); const { reward } = await r.json();
    assert.ok(calls.some(c => c.url.endsWith('/sendMessage') && c.body.chat_id === '111'));
    assert.equal((await call(env, '/api/rewards/open', { method: 'POST', body: { reason: ready[0].reason } })).status, 409);
    if (reward.kind === 'food') {
      assert.equal((await call(env, '/api/rewards/' + reward.id, { method: 'POST', body: { action: 'approve' } })).status, 403);
      r = await call(env, '/api/rewards/' + reward.id, { method: 'POST', role: 'parent', body: { action: 'approve' } });
      assert.equal((await r.json()).reward.status, 'approved');
    }
  });
});

test('AI is metered and stops at the monthly budget without calling the API', async () => {
  const env = preview({ ANTHROPIC_API_KEY: 'k', AI_MONTHLY_USD: '1' });
  await withFetch(async () => ok({ content: [{ type: 'thinking', thinking: '' }, { type: 'text', text: 'Gợi ý: tìm từ đồng nghĩa.' }], usage: { input_tokens: 1000, output_tokens: 200 }, stop_reason: 'end_turn' }), async calls => {
    const r = await call(env, '/api/coach', { method: 'POST', body: { action: 'hint', questionId: 'pdf-1' } });
    assert.equal(r.status, 200); assert.match((await r.json()).text, /đồng nghĩa/);
    const sent = calls[0].body; assert.equal(sent.model, 'claude-haiku-5-5');
    const input = JSON.parse(sent.messages[0].content); assert.equal(input.answer, undefined); assert.equal(input.explanation, undefined);
    const usage = await env.DB.prepare('SELECT * FROM ai_usage').first(); assert.equal(usage.input_tokens, 1000);
  });
  await env.DB.prepare('UPDATE ai_usage SET usd = 5').run();
  await withFetch(async () => { throw Error('should not call'); }, async calls => {
    const r = await call(env, '/api/coach', { method: 'POST', body: { action: 'chat', messages: [{ role: 'user', text: 'Hi' }] } });
    assert.equal(r.status, 503); assert.match((await r.json()).error, /ngân sách/); assert.equal(calls.length, 0);
  });
});

test('generation rejects reading questions without a passage', async () => {
  const env = preview({ ANTHROPIC_API_KEY: 'k' });
  const questions = Array.from({ length: 4 }, () => ({ prompt: 'Who?', choices: ['a', 'b', 'c', 'd'], answer: 0, explanation: 'x', passage: '' }));
  await withFetch(async () => ok({ content: [{ type: 'text', text: JSON.stringify({ questions }) }], usage: {} }), async () => {
    assert.equal((await call(env, '/api/coach', { method: 'POST', body: { action: 'generate', category: 'reading' } })).status, 502);
  });
});

test('cross-origin writes are rejected', async () => {
  const r = await call(preview(), '/api/state', { method: 'PUT', body: {}, headers: { Origin: 'https://evil.test' } });
  assert.equal(r.status, 403);
});

test('Telegram webhook checks the secret, links chats by code, and limits parent actions', async () => {
  const env = preview({ TELEGRAM_BOT_TOKEN: 't', TELEGRAM_WEBHOOK_SECRET: 's3cret', PARENT_LINK_CODE: 'parent-123', CHILD_LINK_CODE: 'child-456' });
  const hook = (update, secret = 's3cret') => worker.fetch(new Request('https://moonie.test/telegram/webhook', { method: 'POST', headers: { 'Content-Type': 'application/json', 'x-telegram-bot-api-secret-token': secret }, body: JSON.stringify(update) }), env);
  const msg = (chat, text) => ({ message: { chat: { id: chat, type: 'private' }, from: { first_name: 'A' }, text } });
  await withFetch(async () => ok({ ok: true }), async calls => {
    assert.equal((await hook(msg(1, '/start'), 'wrong')).status, 403);
    await hook(msg(1, '/lienket parent-123')); await hook(msg(2, '/lienket child-456')); await hook(msg(3, '/lienket nope'));
    const roles = (await env.DB.prepare('SELECT chat_id, role FROM telegram_chats ORDER BY chat_id').all()).results;
    assert.deepEqual(roles.map(r => [r.chat_id, r.role]), [['1', 'parent'], ['2', 'child']]);
    await hook(msg(2, '/tran 9'));
    const cap = await env.DB.prepare("SELECT value FROM settings WHERE key = 'weekly_food_cap'").first(); assert.equal(cap, null);
    await hook(msg(1, '/tran 3'));
    assert.equal((await env.DB.prepare("SELECT value FROM settings WHERE key = 'weekly_food_cap'").first()).value, '3');
    await hook({ callback_query: { id: 'q', data: 'rw:approve:x', message: { chat: { id: 2 }, message_id: 5 } } });
    assert.match(calls.at(-1).body.text, /Chỉ bố mẹ/);
  });
});

test('evening nudge goes to Moon only on days without study; daily summary goes to parents', async () => {
  const env = preview({ TELEGRAM_BOT_TOKEN: 't' });
  await env.DB.prepare('INSERT INTO telegram_chats (chat_id, role, name, linked_at) VALUES (?, ?, ?, ?), (?, ?, ?, ?)').bind('1', 'parent', '', 1, '2', 'child', '', 1).run();
  const yesterday = dayKey(new Date(Date.now() - 86400000));
  await call(env, '/api/state', { method: 'PUT', body: { state: studiedState([yesterday]), baseUpdatedAt: 0 } });
  await withFetch(async () => ok({ ok: true }), async calls => {
    await runScheduled(CRONS.nudge, env); assert.deepEqual(calls.map(c => c.body.chat_id), ['2']);
    await runScheduled(CRONS.daily, env); assert.equal(calls.at(-1).body.chat_id, '1'); assert.match(calls.at(-1).body.text, /chưa học/);
  });
});

test('bank is bundled for the Worker', () => { assert.ok(BANK.length >= 40); });
