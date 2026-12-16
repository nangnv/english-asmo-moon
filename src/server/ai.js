// Claude calls with a hard monthly budget. Every call is metered into D1 before the next one is allowed.
// Raw HTTP keeps the Worker dependency-free (see AGENTS.md); request shape follows the Messages API.
import { httpError, monthKey } from './http.js';

export const MODELS = {
  fast: 'claude-haiku-5-5',   // hints, explanations, daily practice, short feedback
  smart: 'claude-sonnet-5-5', // weekly report, monthly profile, writing assessment
};
// USD per million tokens (Anthropic price list, 2026-11).
export const PRICES = { 'claude-haiku-5-5': [0.10, 0.50], 'claude-sonnet-5-5': [2, 10] };
export const DEFAULT_BUDGET_USD = 8;

export const costOf = (model, input, output) => { const [i, o] = PRICES[model] || [5, 25]; return (input * i + output * o) / 1e6; };
export const budgetOf = env => Number(env.AI_MONTHLY_USD) > 0 ? Number(env.AI_MONTHLY_USD) : DEFAULT_BUDGET_USD;

export async function monthSpend(db, month = monthKey()) {
  const row = await db.prepare('SELECT COALESCE(SUM(usd),0) AS usd FROM ai_usage WHERE month = ?').bind(month).first();
  return Number(row?.usd || 0);
}

async function record(db, model, usage) {
  const month = monthKey(), usd = costOf(model, usage.input_tokens || 0, usage.output_tokens || 0);
  await db.prepare('INSERT INTO ai_usage (month, model, input_tokens, output_tokens, usd) VALUES (?, ?, ?, ?, ?) ON CONFLICT(month, model) DO UPDATE SET input_tokens = input_tokens + excluded.input_tokens, output_tokens = output_tokens + excluded.output_tokens, usd = usd + excluded.usd')
    .bind(month, model, usage.input_tokens || 0, usage.output_tokens || 0, usd).run();
  return usd;
}

// onThreshold(fraction) fires once per call when spend crosses 50% or 80% of the budget.
export async function callClaude(env, { tier = 'fast', system, messages, maxTokens = 2000, effort = 'low', schema, fetcher = fetch, onThreshold }) {
  if (!env.ANTHROPIC_API_KEY) throw httpError(503, 'Gia sư AI chưa được cấu hình. Bài luyện có sẵn vẫn hoạt động.');
  const budget = budgetOf(env), before = await monthSpend(env.DB);
  if (before >= budget) throw httpError(503, 'AI đã dùng hết ngân sách tháng này. Bài luyện có sẵn vẫn hoạt động bình thường.');
  const model = MODELS[tier];
  const body = { model, max_tokens: maxTokens, system, messages, output_config: { effort, ...(schema ? { format: { type: 'json_schema', schema } } : {}) } };
  const res = await fetcher('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: { 'content-type': 'application/json', 'x-api-key': env.ANTHROPIC_API_KEY, 'anthropic-version': '2026-10-21' },
    body: JSON.stringify(body), signal: AbortSignal.timeout(55000),
  });
  if (!res.ok) {
    if (res.status === 429) throw httpError(429, 'AI đang bận. Đợi một phút rồi thử lại nhé.');
    if (res.status === 401 || res.status === 403) throw httpError(503, 'Phụ huynh cần kiểm tra lại API key của AI.');
    if (res.status === 402 || res.status === 400 && /credit/i.test(await res.text().catch(() => ''))) throw httpError(503, 'Tài khoản AI hết tín dụng. Phụ huynh cần nạp thêm; bài có sẵn vẫn dùng được.');
    throw httpError(502, 'Chưa kết nối được AI. Thử lại sau nhé.');
  }
  const data = await res.json();
  const spent = await record(env.DB, model, data.usage || {});
  for (const f of [0.5, 0.8]) if (before < f * budget && before + spent >= f * budget) await onThreshold?.(f, before + spent, budget);
  if (data.stop_reason === 'refusal') throw httpError(422, 'AI không trả lời câu này. Con thử hỏi cách khác nhé.');
  const text = (data.content || []).filter(b => b.type === 'text').map(b => b.text).join('\n').trim();
  if (!text) throw httpError(502, 'AI chưa có câu trả lời. Thử lại nhé.');
  return { text, model, usd: spent };
}
