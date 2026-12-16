// Family sign-in through Cloudflare Access. With Access enabled on the Worker, Cloudflare hands the Worker
// a verified identity in ctx.access; with a classic Access application it sends a signed JWT header, which is
// verified here. Either way the email maps to a role from FAMILY_EMAILS. Nothing trusts the browser.
import { httpError } from './http.js';

let jwks = { team: '', keys: null, at: 0 };
const b64url = s => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/').padEnd(Math.ceil(s.length / 4) * 4, '=')), c => c.charCodeAt(0));
const decode = part => JSON.parse(new TextDecoder().decode(b64url(part)));

export function familyRoles(env) {
  // FAMILY_EMAILS="moon@example.com:child,bo@example.com:parent"
  return Object.fromEntries(String(env.FAMILY_EMAILS || '').split(',').map(x => x.trim().toLowerCase().split(':')).filter(([e, r]) => e && ['child', 'parent'].includes(r)));
}

async function signingKeys(env, fetcher) {
  if (jwks.team === env.ACCESS_TEAM_DOMAIN && jwks.keys && Date.now() - jwks.at < 3600000) return jwks.keys;
  const res = await fetcher(`https://${env.ACCESS_TEAM_DOMAIN}/cdn-cgi/access/certs`);
  if (!res.ok) throw httpError(503, 'Chưa kiểm tra được đăng nhập. Thử lại sau.');
  jwks = { team: env.ACCESS_TEAM_DOMAIN, keys: (await res.json()).keys || [], at: Date.now() };
  return jwks.keys;
}

export async function verifyAccessJwt(token, env, { fetcher = fetch, now = Date.now() } = {}) {
  const parts = String(token || '').split('.');
  if (parts.length !== 3) throw httpError(401, 'Cần đăng nhập.');
  let header, claims;
  try { header = decode(parts[0]); claims = decode(parts[1]); } catch { throw httpError(401, 'Phiên đăng nhập không hợp lệ.'); }
  if (header.alg !== 'RS256') throw httpError(401, 'Phiên đăng nhập không hợp lệ.');
  const jwk = (await signingKeys(env, fetcher)).find(k => k.kid === header.kid);
  if (!jwk) throw httpError(401, 'Phiên đăng nhập không hợp lệ.');
  const key = await crypto.subtle.importKey('jwk', jwk, { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' }, false, ['verify']);
  const ok = await crypto.subtle.verify('RSASSA-PKCS1-v1_5', key, b64url(parts[2]), new TextEncoder().encode(parts[0] + '.' + parts[1]));
  const aud = [].concat(claims.aud || []);
  if (!ok || !aud.includes(env.ACCESS_AUD) || claims.iss !== `https://${env.ACCESS_TEAM_DOMAIN}` || !(claims.exp * 1000 > now)) throw httpError(401, 'Phiên đăng nhập hết hạn hoặc không hợp lệ.');
  return claims;
}

// Returns {email, role}. LOCAL_PREVIEW=1 (only `npm run dev`) lets the preview pick a role with a header.
export async function currentUser(request, env, opts = {}, ctx) {
  if (env.LOCAL_PREVIEW === '1') {
    const role = request.headers.get('x-preview-role') === 'parent' ? 'parent' : 'child';
    return { email: role + '@preview.local', role };
  }
  if (!env.ACCESS_AUD) throw httpError(503, 'Máy chủ chưa cấu hình đăng nhập gia đình.');
  let email = '';
  if (ctx?.access && ctx.access.aud === env.ACCESS_AUD && typeof ctx.access.getIdentity === 'function') email = (await ctx.access.getIdentity())?.email || '';
  if (!email) {
    if (!env.ACCESS_TEAM_DOMAIN) throw httpError(401, 'Cần đăng nhập.');
    email = (await verifyAccessJwt(request.headers.get('cf-access-jwt-assertion'), env, opts)).email || '';
  }
  email = String(email).toLowerCase(); const role = familyRoles(env)[email];
  if (!role) throw httpError(403, 'Tài khoản này chưa được gia đình cho phép.');
  return { email, role };
}
