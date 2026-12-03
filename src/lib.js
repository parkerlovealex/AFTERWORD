// AFTERWORD shared helpers
// Shared system-aware appearance. System is the default; manual Light/Dark choices persist locally.
export const THEME_CSS = `
:root[data-theme="dark"]{color-scheme:dark;--paper:#171615;--paper-soft:#211f1d;--white:#211f1d;--surface:#24211f;--ink:#f1ece5;--text:#ddd5cd;--muted:#b1a69d;--muted-soft:#a79b91;--line:#393430;--accent:#d18b96;--accent-hover:#e3a3ad;--accent-soft:#38272b;--focus:#e2a2ad}
@media(prefers-color-scheme:dark){:root:not([data-theme="light"]){color-scheme:dark;--paper:#171615;--paper-soft:#211f1d;--white:#211f1d;--surface:#24211f;--ink:#f1ece5;--text:#ddd5cd;--muted:#b1a69d;--muted-soft:#a79b91;--line:#393430;--accent:#d18b96;--accent-hover:#e3a3ad;--accent-soft:#38272b;--focus:#e2a2ad}}
:root[data-theme="light"]{color-scheme:light}
.theme-toggle{display:inline-flex;align-items:center;justify-content:center;gap:6px;min-height:40px;padding:7px 10px;border:1px solid var(--line);border-radius:2px;background:var(--white);color:var(--text);font:700 10px/1.2 system-ui,-apple-system,"Segoe UI",sans-serif;letter-spacing:.045em;white-space:nowrap;cursor:pointer}
.theme-toggle:hover{border-color:var(--accent);color:var(--accent)}
.theme-toggle .theme-symbol{font-size:15px;line-height:1}\n.gate-tools{display:flex;justify-content:flex-end;margin-bottom:12px}
.theme-toggle:focus-visible{outline:2px solid var(--focus);outline-offset:3px}
nav.main .theme-toggle{margin-left:18px}
.reader-header .theme-toggle{flex:none}
.theme-toggle.compact .theme-label{display:inline}
.site-header,.gate,.stk,.font-controls button,input[type=search],input[type=text],input[type=email],input[type=password],input[type=number],select,textarea,.chip{background:var(--white);color:var(--ink);border-color:var(--line)}
.ad,.adn,.disc{background:var(--surface);color:var(--text)}
.gate{background:var(--white)}
@media(max-width:760px){nav.main .theme-toggle{margin-left:0}}
@media(max-width:520px){.theme-toggle.compact{width:42px;padding:7px}.theme-toggle.compact .theme-label{display:none}}
:root[data-theme="dark"] .ok,:root[data-theme="dark"] .err{border-color:#4a5f4d;background:#202b22;color:#c5dfc9}
:root[data-theme="dark"] .err{border-color:#70423f;background:#30201f;color:#f0c4be}
@media(prefers-color-scheme:dark){:root:not([data-theme="light"]) .ok{border-color:#4a5f4d;background:#202b22;color:#c5dfc9}:root:not([data-theme="light"]) .err{border-color:#70423f;background:#30201f;color:#f0c4be}}
:root[data-theme="dark"] tr:hover td{background:rgba(255,255,255,.045)}
@media(prefers-color-scheme:dark){:root:not([data-theme="light"]) tr:hover td{background:rgba(255,255,255,.045)}}
`;
export const THEME_HEAD = `<script>(()=>{const key="afterword-theme",modes=["system","light","dark"],root=document.documentElement;let mode="system";try{const saved=localStorage.getItem(key);if(modes.includes(saved))mode=saved}catch{}const apply=()=>{if(mode==="system")root.removeAttribute("data-theme");else root.setAttribute("data-theme",mode);const dark=mode==="dark"||(mode==="system"&&!!window.matchMedia&&window.matchMedia("(prefers-color-scheme: dark)").matches);const meta=document.querySelector('meta[name="theme-color"]');if(meta)meta.setAttribute("content",dark?"#171615":"#fcfbf9");document.querySelectorAll("[data-theme-toggle]").forEach(button=>{const label=button.querySelector(".theme-label"),symbol=button.querySelector(".theme-symbol");if(label)label.textContent=mode[0].toUpperCase()+mode.slice(1);if(symbol)symbol.textContent=mode==="system"?"◐":mode==="light"?"☼":"☾";button.setAttribute("aria-label","Color theme: "+mode+". Activate to change.");button.title="Color theme: "+mode})};apply();document.addEventListener("click",event=>{const button=event.target.closest("[data-theme-toggle]");if(!button)return;mode=modes[(modes.indexOf(mode)+1)%modes.length];try{if(mode==="system")localStorage.removeItem(key);else localStorage.setItem(key,mode)}catch{}apply()});const media=window.matchMedia?window.matchMedia("(prefers-color-scheme: dark)"):null;if(media){const update=()=>{if(mode==="system")apply()};if(media.addEventListener)media.addEventListener("change",update);else if(media.addListener)media.addListener(update)}document.addEventListener("DOMContentLoaded",apply,{once:true});document.addEventListener("click",e=>{const p=document.getElementById("site-menu");if(!p)return;const b=e.target.closest("[data-menu-toggle]");if(b){p.hidden=!p.hidden;b.setAttribute("aria-expanded",p.hidden?"false":"true");b.setAttribute("aria-label",p.hidden?"Open menu":"Close menu")}else if(!p.hidden&&!p.contains(e.target)){p.hidden=true}});document.addEventListener("keydown",e=>{if(e.key==="Escape"){const p=document.getElementById("site-menu");if(p&&!p.hidden)p.hidden=true}});})();</script>`;
export const THEME_BUTTON = `<button type="button" class="theme-toggle compact" data-theme-toggle aria-label="Color theme: system. Activate to change." title="Color theme: system"><span class="theme-symbol" aria-hidden="true">◐</span><span class="theme-label">System</span></button>`;

export const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
export const nowIso = () => new Date().toISOString();
export const uid = (p) => p + '-' + crypto.randomUUID().slice(0, 13);

export async function getConfig(env) {
  const rows = await env.DB.prepare('SELECT key,value FROM config').all();
  const cfg = {};
  for (const r of rows.results || []) cfg[r.key] = r.value;
  return cfg;
}
export async function cacheVersion(env) {
  try { const v = await env.KV.get('v'); if (v) return v; } catch {}
  return '1';
}
export async function bumpCache(env) {
  const v = String(Date.now());
  try { await env.KV.put('v', v); } catch {}
  await env.DB.prepare("INSERT INTO config(key,value) VALUES('cache_version',?) ON CONFLICT(key) DO UPDATE SET value=excluded.value").bind(v).run();
  return v;
}

// Ad slot rendering. Empty display slots keep their reserved height (spec empty-state);
// empty native renders a slim labelled bar; sticky/social/pop/push/interstitial render
// nothing until a network code is pasted in the admin panel.
export function slotHtml(slot, allSlots) {
  if (!slot) return '';
  const code = (slot.code || '').trim();
  const key = slot.slot_key, fmt = slot.format;
  if (fmt === 'display') return `<div class="ad" data-slot="${key}"><span class="adl">Advertisement</span>${code || '<span class="adsz">300 × 250</span>'}</div>`;
  if (fmt === 'native') return `<div class="adn" data-slot="${key}"><span class="adl">Advertisement</span>${code || '<span class="adsz">Native</span>'}</div>`;
  if (fmt === 'sticky') return code ? `<div class="stk" data-slot="${key}">${code}</div>` : '';
  return ''; // session formats render at body end via sessionFormats()
}
export function sessionFormats(slots) {
  let out = '';
  for (const s of slots || []) {
    const code = (s.code || '').trim();
    if (!code) continue;
    if (['social_bar', 'popunder', 'in_page_push', 'interstitial'].includes(s.format)) out += `<!-- ${s.slot_key} -->${code}`;
  }
  return out;
}
export async function slotsFor(env, pageType) {
  const rows = await env.DB.prepare('SELECT slot_key,format,code,enabled FROM ad_slots WHERE page_type=? AND enabled=1').bind(pageType).all();
  const map = {};
  for (const r of rows.results || []) map[r.slot_key] = r;
  return map;
}
export async function globalSlots(env) {
  const rows = await env.DB.prepare("SELECT slot_key,format,code,enabled FROM ad_slots WHERE page_type='global' AND enabled=1").all();
  return rows.results || [];
}
export function smartButton(btn, slug) {
  if (!btn || !slug) return '';
  const style = ['coral', 'outline', 'dark'].includes(btn.style_variant) ? btn.style_variant : 'coral';
  return `<div class="sb"><span class="sbl">Sponsored</span><a class="sbtn ${style}" href="/go/${esc(slug)}?p=${esc(btn.placement_id)}" rel="sponsored noopener" target="_blank">${esc(btn.button_label)}</a><p class="sbd">${esc(btn.description)}</p></div>`;
}
export async function smartButtonFor(env, placement) {
  const btn = await env.DB.prepare(`SELECT b.*, l.slug AS link_slug FROM smartlink_buttons b LEFT JOIN managed_links l ON l.id=b.managed_link_id WHERE b.placement_id=? AND b.enabled=1 AND (l.id IS NULL OR l.status='active')`).bind(placement).first();
  return btn && btn.link_slug ? smartButton(btn, btn.link_slug) : '';
}
// Password hashing (PBKDF2-SHA256) for the built-in admin login
const enc = new TextEncoder();
export async function hashPassword(password, saltB64) {
  const salt = saltB64 ? Uint8Array.from(atob(saltB64), (c) => c.charCodeAt(0)) : crypto.getRandomValues(new Uint8Array(16));
  const key = await crypto.subtle.importKey('raw', enc.encode(password), 'PBKDF2', false, ['deriveBits']);
  const bits = await crypto.subtle.deriveBits({ name: 'PBKDF2', salt, iterations: 100000, hash: 'SHA-256' }, key, 256);
  const b64 = (buf) => btoa(String.fromCharCode(...new Uint8Array(buf)));
  return { hash: b64(bits), salt: b64(salt) };
}
export function timingSafeEqual(a, b) {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}
export function cookieVal(request, name) {
  const raw = request.headers.get('Cookie') || '';
  for (const part of raw.split(';')) {
    const [k, ...v] = part.trim().split('=');
    if (k === name) return v.join('=');
  }
  return null;
}
export const html = (body, status = 200, extra = {}) => new Response(body, { status, headers: { 'Content-Type': 'text/html; charset=utf-8', ...extra } });
export const paras = (text) => String(text || '').split(/\n\s*\n/).map((p) => p.trim()).filter(Boolean).map((p) => `<p>${esc(p)}</p>`).join('');
