// Small HTTP helpers shared by the Worker routes.
export const json = (data, status = 200) => new Response(JSON.stringify(data), { status, headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' } });
export async function readJson(request, limit = 200000) {
  if (!request.headers.get('content-type')?.startsWith('application/json')) throw httpError(415, 'Cần nội dung JSON.');
  const raw = await request.text();
  if (raw.length > limit) throw httpError(413, 'Nội dung quá lớn.');
  try { return JSON.parse(raw); } catch { throw httpError(400, 'Không đọc được dữ liệu.'); }
}
export function httpError(status, message) { const e = new Error(message); e.status = status; return e; }
export const monthKey = (date = new Date()) => new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Ho_Chi_Minh', year: 'numeric', month: '2-digit' }).format(date);
