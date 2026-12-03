// AFTERWORD admin — built-in owner login (setup on first visit), module CRUD.
import { esc, uid, nowIso, hashPassword, timingSafeEqual, cookieVal, html, bumpCache, THEME_HEAD, THEME_BUTTON } from './lib.js';

async function sha256hex(text) {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
  return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('');
}
async function sessionEmail(env, request) {
  const tok = cookieVal(request, 'vsess');
  if (!tok) return null;
  const row = await env.DB.prepare('SELECT email,expires FROM admin_sessions WHERE token_hash=?').bind(await sha256hex(tok)).first();
  if (!row || row.expires < Date.now()) return null;
  return row.email;
}
async function audit(env, actor, table, recordId, action) {
  await env.DB.prepare('INSERT INTO admin_audit_log(id,actor,table_name,record_id,action,created_at) VALUES(?,?,?,?,?,?)').bind(uid('log'), actor, table, recordId, action, nowIso()).run();
}
function layout(email, title, body) {
  const nav = [['/admin/', 'Dashboard'], ['/admin/stories', 'Stories'], ['/admin/categories', 'Categories'], ['/admin/meet', 'Meet People'], ['/admin/call', 'Call Me'], ['/admin/smartlinks', 'Smartlink buttons'], ['/admin/slots', 'Ad slots'], ['/admin/links', 'Managed links'], ['/admin/settings', 'Settings']];
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><link rel="icon" href="/favicon.svg" type="image/svg+xml"><meta name="theme-color" content="#fcfbf9">${THEME_HEAD}<title>${esc(title)} · AFTERWORD Admin</title><meta name="robots" content="noindex,nofollow"><link rel="stylesheet" href="/assets/site.css?v=7"></head><body><a class="skip-link" href="#main">Skip to content</a><div class="wrap"><header class="admin-top"><a class="logo" href="/admin/" aria-label="AFTERWORD admin home">AFTERWORD</a>${THEME_BUTTON}<span class="meta">ADMIN${email ? ` · ${esc(email)}` : ''}</span>${email ? '<a href="/admin/logout">Log out</a>' : ''}<a href="/" target="_blank" rel="noopener">View site</a></header>${email ? `<nav class="anav" aria-label="Admin navigation">${nav.map(([h, t]) => `<a href="${h}">${t}</a>`).join('')}</nav>` : ''}<main id="main" class="admin-main"><h1>${esc(title)}</h1>${body}</main></div></body></html>`;
}
const field = (label, name, value, help, opts = {}) => {
  const cleanLabel = String(label).replace(/\s*\*$/, '');
  const required = opts.req ? ' required' : '';
  const marker = opts.req ? ' <span class="req" aria-hidden="true">*</span>' : '';
  const max = opts.max ? `maxlength="${opts.max}"` : '';
  const control = opts.area
    ? `<textarea id="f-${name}" name="${name}" class="${opts.cls || ''}" ${max}${required}>${esc(value ?? '')}</textarea>`
    : opts.select
      ? `<select id="f-${name}" name="${name}"${required}>${opts.select.map(([v, t]) => `<option value="${esc(v)}" ${String(value) === String(v) ? 'selected' : ''}>${esc(t)}</option>`).join('')}</select>`
      : `<input id="f-${name}" type="${opts.type || 'text'}" name="${name}" value="${esc(value ?? '')}" ${max}${required}>`;
  return `<div class="row"><label for="f-${name}">${esc(cleanLabel)}${marker}</label>${control}${help ? `<p class="help">${esc(help)}</p>` : ''}</div>`;
};
const saveBtn = (t) => `<button class="btn" type="submit">${esc(t)}</button>`;

export async function handleAdmin(request, env, path) {
  const url = new URL(request.url);
  const method = request.method;
  const users = await env.DB.prepare('SELECT COUNT(*) AS n FROM admin_users').first();

  if (path === '/admin/setup') {
    if (users.n > 0) return html('Setup is closed.', 403);
    if (method === 'POST') {
      const f = await request.formData();
      const email = String(f.get('email') || '').trim().toLowerCase();
      const pass = String(f.get('password') || '');
      if (!email.includes('@') || pass.length < 14) return html(layout('', 'Create owner account', `<p class="err">Use a valid email and a password of at least 14 characters.</p>` + setupForm()), 400);
      const { hash, salt } = await hashPassword(pass);
      await env.DB.prepare('INSERT INTO admin_users(id,email,pass_hash,pass_salt,role,created_at) VALUES(?,?,?,?,?,?)').bind(uid('usr'), email, hash, salt, 'owner', nowIso()).run();
      return await startSession(env, email, '/admin/');
    }
    return html(layout('', 'Create owner account', `<p class="sub">First visit: create the owner account for this panel. This form disappears once the account exists.</p>` + setupForm()));
  }
  if (users.n === 0) return Response.redirect(url.origin + '/admin/setup', 302);

  if (path === '/admin/login') {
    if (method === 'POST') {
      const ip = request.headers.get('CF-Connecting-IP') || 'unknown';
      const lock = await env.DB.prepare('SELECT fails,locked_until FROM admin_login_fails WHERE ip=?').bind(ip).first();
      if (lock && lock.locked_until > Date.now()) return html(layout('', 'Log in', '<p class="err">Too many failed attempts. Try again in 15 minutes.</p>'), 429);
      const f = await request.formData();
      const email = String(f.get('email') || '').trim().toLowerCase();
      const pass = String(f.get('password') || '');
      const user = await env.DB.prepare('SELECT * FROM admin_users WHERE email=?').bind(email).first();
      let ok = false;
      if (user) { const { hash } = await hashPassword(pass, user.pass_salt); ok = timingSafeEqual(hash, user.pass_hash); }
      if (!ok) {
        const fails = (lock ? lock.fails : 0) + 1;
        const lockedUntil = fails >= 5 ? Date.now() + 15 * 60 * 1000 : 0;
        await env.DB.prepare('INSERT INTO admin_login_fails(ip,fails,locked_until) VALUES(?,?,?) ON CONFLICT(ip) DO UPDATE SET fails=excluded.fails, locked_until=excluded.locked_until').bind(ip, fails, lockedUntil).run();
        return html(layout('', 'Log in', '<p class="err">Email or password is wrong.</p>' + loginForm()), 401);
      }
      await env.DB.prepare('DELETE FROM admin_login_fails WHERE ip=?').bind(ip).run();
      return await startSession(env, email, '/admin/');
    }
    return html(layout('', 'Log in', loginForm()));
  }
  if (path === '/admin/logout') {
    const tok = cookieVal(request, 'vsess');
    if (tok) await env.DB.prepare('DELETE FROM admin_sessions WHERE token_hash=?').bind(await sha256hex(tok)).run();
    return new Response(null, { status: 302, headers: { Location: '/admin/login', 'Set-Cookie': 'vsess=; Max-Age=0; Path=/; HttpOnly; Secure; SameSite=Lax' } });
  }

  const email = await sessionEmail(env, request);
  if (!email) return Response.redirect(url.origin + '/admin/login', 302);
  const f = method === 'POST' ? await request.formData() : null;
  const get = (k, d = '') => (f ? String(f.get(k) ?? d) : d);

  if (path === '/admin/' || path === '/admin') {
    const c = async (sql) => (await env.DB.prepare(sql).first()).n;
    const clicks = await env.DB.prepare('SELECT placement_id, COUNT(*) AS n FROM click_events GROUP BY placement_id ORDER BY n DESC LIMIT 8').all();
    const body = `<table><tr><th>Measure</th><th>Value</th></tr>
      <tr><td>Published stories</td><td>${await c("SELECT COUNT(*) AS n FROM stories WHERE status='published'")}</td></tr>
      <tr><td>Meet People profiles</td><td>${await c("SELECT COUNT(*) AS n FROM meet_profiles WHERE status='published'")}</td></tr>
      <tr><td>Call Me profiles</td><td>${await c("SELECT COUNT(*) AS n FROM call_profiles WHERE status='published'")}</td></tr>
      <tr><td>Total tracked clicks</td><td>${await c('SELECT COUNT(*) AS n FROM click_events')}</td></tr></table>
      <h2>Clicks by placement</h2><table><tr><th>Placement</th><th>Clicks</th></tr>${(clicks.results || []).map((r) => `<tr><td>${esc(r.placement_id)}</td><td>${r.n}</td></tr>`).join('') || '<tr><td colspan="2">No clicks yet.</td></tr>'}</table>`;
    return html(layout(email, 'Dashboard', body));
  }

  if (path === '/admin/stories') {
    if (method === 'POST' && get('action') === 'delete') { await env.DB.prepare('DELETE FROM story_parts WHERE story_id=?').bind(get('id')).run(); await env.DB.prepare('DELETE FROM stories WHERE id=?').bind(get('id')).run(); await audit(env, email, 'stories', get('id'), 'delete'); await bumpCache(env); }
    const rows = await env.DB.prepare('SELECT s.*, c.name AS category_name FROM stories s LEFT JOIN categories c ON c.id=s.category_id ORDER BY s.updated_at DESC').all();
    const body = `<p><a class="btn" href="/admin/story/new">New story</a></p><table><tr><th>Title</th><th>Category</th><th>Status</th><th>Words</th><th></th></tr>${(rows.results || []).map((s) => `<tr><td>${esc(s.title)}</td><td>${esc(s.category_name || '')}</td><td>${esc(s.status)}</td><td>${s.word_count}</td><td><a href="/admin/story/${s.id}">Edit</a></td></tr>`).join('')}</table>`;
    return html(layout(email, 'Stories', body));
  }

  if (path.startsWith('/admin/story/')) {
    const id = path.split('/')[3];
    const isNew = id === 'new';
    const story = isNew ? { id: uid('sty'), title: '', slug: '', description: '', category_id: '', cover_template: 'classic', status: 'draft', featured: 0, reading_time_minutes: 25 } : await env.DB.prepare('SELECT * FROM stories WHERE id=?').bind(id).first();
    if (!story) return html(layout(email, 'Not found', '<p>Story not found.</p>'), 404);
    const parts = {};
    if (!isNew) { const pr = await env.DB.prepare('SELECT * FROM story_parts WHERE story_id=? ORDER BY page_number').bind(id).all(); for (const p of pr.results || []) parts[p.page_number] = p; }
    if (method === 'POST') {
      const t = nowIso();
      await env.DB.prepare('INSERT INTO stories(id,title,slug,description,category_id,cover_template,status,featured,reading_time_minutes,published_at,created_at,updated_at) VALUES(?,?,?,?,?,?,?,?,?,?,?,?) ON CONFLICT(id) DO UPDATE SET title=excluded.title, slug=excluded.slug, description=excluded.description, category_id=excluded.category_id, cover_template=excluded.cover_template, status=excluded.status, featured=excluded.featured, reading_time_minutes=excluded.reading_time_minutes, updated_at=excluded.updated_at')
        .bind(story.id, get('title'), get('slug'), get('description'), get('category_id') || null, get('cover_template'), get('status'), get('featured') === '1' ? 1 : 0, parseInt(get('reading_time_minutes', '25'), 10) || 25, get('status') === 'published' ? t : null, t, t).run();
      let totalWords = 0;
      for (let n = 1; n <= 7; n++) {
        const s1 = get('s' + n + '_1'), s2 = get('s' + n + '_2'), s3 = get('s' + n + '_3');
        const wc = (s1 + ' ' + s2 + ' ' + s3).split(/\s+/).filter(Boolean).length;
        totalWords += wc;
        await env.DB.prepare('INSERT INTO story_parts(id,story_id,page_number,heading,section_1,section_2,section_3,word_count) VALUES(?,?,?,?,?,?,?,?) ON CONFLICT(story_id,page_number) DO UPDATE SET heading=excluded.heading, section_1=excluded.section_1, section_2=excluded.section_2, section_3=excluded.section_3, word_count=excluded.word_count')
          .bind(uid('prt'), story.id, n, get('h' + n), s1, s2, s3, wc).run();
      }
      await env.DB.prepare('UPDATE stories SET word_count=? WHERE id=?').bind(totalWords, story.id).run();
      await audit(env, email, 'stories', story.id, isNew ? 'create' : 'update');
      await bumpCache(env);
      return Response.redirect(url.origin + '/admin/stories', 302);
    }
    const cats = await env.DB.prepare('SELECT id,name FROM categories ORDER BY sort_order').all();
    let body = `<form method="post">${field('Title *', 'title', story.title, 'The public story title.', { req: 1, max: 120 })}
      ${field('Slug *', 'slug', story.slug, 'URL name, e.g. the-hours-between-us. Lowercase letters and hyphens.', { req: 1, max: 80 })}
      ${field('Description', 'description', story.description, 'One or two sentences shown on cards and page 1.', { area: 1, max: 300 })}
      ${field('Category', 'category_id', story.category_id || '', 'The shelf this story belongs to.', { select: [['', '— none —'], ...(cats.results || []).map((c) => [c.id, c.name])] })}
      ${field('Cover template', 'cover_template', story.cover_template, 'Typography-only cover composition.', { select: ['classic', 'statement', 'journal', 'minimal', 'serial', 'typographic'].map((t) => [t, t]) })}
      ${field('Status', 'status', story.status, 'Only published stories appear on the site. A story needs all 7 parts before publishing.', { select: ['draft', 'published', 'archived'].map((t) => [t, t]) })}
      ${field('Reading time (minutes)', 'reading_time_minutes', story.reading_time_minutes, 'Shown on cards, e.g. 25.', { type: 'number' })}
      ${field('Featured', 'featured', story.featured ? '1' : '0', 'Featured stories lead the home page.', { select: [['0', 'No'], ['1', 'Yes']] })}`;
    const names = ['', 'The Introduction', 'The First Encounter', 'The Growing Tension', 'Behind Closed Doors', 'The Turning Point', 'The Finale', 'After Hours'];
    for (let n = 1; n <= 7; n++) {
      const p = parts[n] || {};
      body += `<h2>Part ${n} — ${names[n]}</h2>${field('Part heading', 'h' + n, p.heading || names[n], 'Heading shown at the top of this page.')}
        ${field('Section 1', 's' + n + '_1', p.section_1 || '', 'Opening section. A native ad follows it. Aim for ~230 words per section.', { area: 1 })}
        ${field('Section 2', 's' + n + '_2', p.section_2 || '', 'Middle section. A native ad follows it.', { area: 1 })}
        ${field('Section 3', 's' + n + '_3', p.section_3 || '', 'Closing section of this page. End at a natural pause.', { area: 1 })}`;
    }
    body += saveBtn('Save story') + `</form>`;
    if (!isNew) body += `<form method="post" action="/admin/stories" onsubmit="return confirm('Delete this story and all its parts?')"><input type="hidden" name="action" value="delete"><input type="hidden" name="id" value="${esc(story.id)}"><p style="margin-top:28px"><button type="submit" style="background:none;border:1px solid #6e3438;color:#f0a3a7;border-radius:8px;padding:10px 16px">Delete story</button></p></form>`;
    return html(layout(email, isNew ? 'New story' : 'Edit story', body));
  }

  if (path === '/admin/categories') {
    if (method === 'POST') {
      if (get('action') === 'delete') await env.DB.prepare('DELETE FROM categories WHERE id=?').bind(get('id')).run();
      else await env.DB.prepare('INSERT INTO categories(id,name,slug,description,treatment,sort_order) VALUES(?,?,?,?,?,?) ON CONFLICT(id) DO UPDATE SET name=excluded.name, slug=excluded.slug, description=excluded.description, treatment=excluded.treatment, sort_order=excluded.sort_order').bind(get('id') || uid('cat'), get('name'), get('slug'), get('description'), get('treatment'), parseInt(get('sort_order', '0'), 10) || 0).run();
      await audit(env, email, 'categories', get('id'), 'save'); await bumpCache(env);
      return Response.redirect(url.origin + '/admin/categories', 302);
    }
    const rows = await env.DB.prepare('SELECT * FROM categories ORDER BY sort_order').all();
    let body = `<table><tr><th>Name</th><th>Slug</th><th></th></tr>${(rows.results || []).map((c) => `<tr><td>${esc(c.name)}</td><td>${esc(c.slug)}</td><td><form method="post" style="display:inline"><input type="hidden" name="action" value="delete"><input type="hidden" name="id" value="${esc(c.id)}"><button type="submit">Delete</button></form></td></tr>`).join('')}</table><h2>Add / edit category</h2><form method="post">${field('ID (blank for new; reuse to edit)', 'id', '', 'Use an existing category ID to edit it.')}${field('Name *', 'name', '', '', { req: 1 })}${field('Slug *', 'slug', '', 'e.g. contemporary-romance', { req: 1 })}${field('Description', 'description', '', '', { area: 1 })}${field('Typography treatment', 'treatment', 'classic', '', { select: ['classic', 'statement', 'journal', 'minimal', 'serial', 'typographic'].map((t) => [t, t]) })}${field('Sort order', 'sort_order', '0', '', { type: 'number' })}${saveBtn('Save category')}</form>`;
    return html(layout(email, 'Categories', body));
  }

  if (path === '/admin/meet' || path === '/admin/call') {
    const isMeet = path === '/admin/meet';
    const table = isMeet ? 'meet_profiles' : 'call_profiles';
    const links = await env.DB.prepare("SELECT id,slug,link_type FROM managed_links WHERE status!='blocked' ORDER BY slug").all();
    const linkOpts = [['', '— none —'], ...(links.results || []).map((l) => [l.id, l.slug + ' (' + l.link_type + ')'])];
    if (method === 'POST') {
      if (get('action') === 'delete') { await env.DB.prepare(`DELETE FROM ${table} WHERE id=?`).bind(get('id')).run(); }
      else if (isMeet) {
        await env.DB.prepare('INSERT INTO meet_profiles(id,display_name,age,city,introduction,publisher_id,managed_link_id,source_reference,age_verified_at,sort_order,status,created_at,updated_at) VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?) ON CONFLICT(id) DO UPDATE SET display_name=excluded.display_name, age=excluded.age, city=excluded.city, introduction=excluded.introduction, managed_link_id=excluded.managed_link_id, sort_order=excluded.sort_order, status=excluded.status, updated_at=excluded.updated_at')
          .bind(get('id') || uid('meet'), get('display_name'), parseInt(get('age'), 10) || 18, get('city'), get('introduction'), get('publisher_id') || null, get('managed_link_id') || null, get('source_reference'), nowIso(), parseInt(get('sort_order', '0'), 10) || 0, get('status'), nowIso(), nowIso()).run();
      } else {
        await env.DB.prepare('INSERT INTO call_profiles(id,display_name,age,city,introduction,publisher_id,video_link_id,video_enabled,voice_link_id,voice_enabled,message_link_id,message_enabled,source_reference,age_verified_at,sort_order,status,created_at,updated_at) VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?) ON CONFLICT(id) DO UPDATE SET display_name=excluded.display_name, age=excluded.age, city=excluded.city, introduction=excluded.introduction, video_link_id=excluded.video_link_id, video_enabled=excluded.video_enabled, voice_link_id=excluded.voice_link_id, voice_enabled=excluded.voice_enabled, message_link_id=excluded.message_link_id, message_enabled=excluded.message_enabled, sort_order=excluded.sort_order, status=excluded.status, updated_at=excluded.updated_at')
          .bind(get('id') || uid('call'), get('display_name'), parseInt(get('age'), 10) || 18, get('city'), get('introduction'), get('publisher_id') || null, get('video_link_id') || null, get('video_enabled') === '1' ? 1 : 0, get('voice_link_id') || null, get('voice_enabled') === '1' ? 1 : 0, get('message_link_id') || null, get('message_enabled') === '1' ? 1 : 0, get('source_reference'), nowIso(), parseInt(get('sort_order', '0'), 10) || 0, get('status'), nowIso(), nowIso()).run();
      }
      await audit(env, email, table, get('id'), 'save'); await bumpCache(env);
      return Response.redirect(url.origin + path, 302);
    }
    const pubs = await env.DB.prepare('SELECT id,name FROM publishers ORDER BY name').all();
    const pubOpts = [['', '— none —'], ...(pubs.results || []).map((p) => [p.id, p.name])];
    const rows = await env.DB.prepare(`SELECT * FROM ${table} ORDER BY sort_order`).all();
    let body = `<table><tr><th>Name</th><th>Age</th><th>City</th><th>Status</th><th></th></tr>${(rows.results || []).map((p) => `<tr><td>${esc(p.display_name)}</td><td>${p.age}</td><td>${esc(p.city)}</td><td>${esc(p.status)}</td><td><form method="post" style="display:inline"><input type="hidden" name="action" value="delete"><input type="hidden" name="id" value="${esc(p.id)}"><button type="submit">Delete</button></form></td></tr>`).join('')}</table>`;
    body += `<h2>Add / edit profile</h2><form method="post">${field('ID (blank for new; reuse to edit)', 'id', '', 'Use an existing profile ID to edit it.')}${field('Display name *', 'display_name', '', 'Partner-provided name.', { req: 1, max: 60 })}${field('Age *', 'age', '', 'Substantiated adult age, 18–99.', { req: 1, type: 'number' })}${field('City *', 'city', '', 'Partner-provided city.', { req: 1, max: 80 })}${field('Introduction', 'introduction', '', 'Short, factual. Max 120 characters.', { area: 1, max: 120 })}${field('Publisher', 'publisher_id', '', 'The publisher supplying this profile.', { select: pubOpts })}`;
    if (isMeet) body += field('Profile destination link', 'managed_link_id', '', 'The approved managed link behind the View Profile button.', { select: linkOpts });
    else body += field('Video Call link', 'video_link_id', '', 'Destination for the Video Call button.', { select: linkOpts }) + field('Video Call enabled', 'video_enabled', '1', '', { select: [['1', 'Yes'], ['0', 'No']] }) + field('Voice Call link', 'voice_link_id', '', 'Destination for the Voice Call button.', { select: linkOpts }) + field('Voice Call enabled', 'voice_enabled', '1', '', { select: [['1', 'Yes'], ['0', 'No']] }) + field('Message link', 'message_link_id', '', 'Destination for the Message button.', { select: linkOpts }) + field('Message enabled', 'message_enabled', '1', '', { select: [['1', 'Yes'], ['0', 'No']] });
    body += `${field('Source reference', 'source_reference', '', 'Partner record reference (optional).', { max: 255 })}${field('Sort order', 'sort_order', '0', 'Position in the grid.', { type: 'number' })}${field('Status', 'status', 'published', '', { select: ['draft', 'published', 'paused', 'archived'].map((t) => [t, t]) })}${saveBtn('Save profile')}</form>`;
    return html(layout(email, isMeet ? 'Meet People profiles' : 'Call Me profiles', body));
  }

  if (path === '/admin/smartlinks') {
    const rows = await env.DB.prepare('SELECT b.*, l.slug FROM smartlink_buttons b LEFT JOIN managed_links l ON l.id=b.managed_link_id ORDER BY b.sort_order').all();
    if (method === 'POST') {
      await env.DB.prepare('UPDATE smartlink_buttons SET button_label=?, description=?, managed_link_id=?, campaign_id=?, style_variant=?, enabled=? WHERE id=?')
        .bind(get('button_label'), get('description'), get('managed_link_id') || null, get('campaign_id'), get('style_variant'), get('enabled') === '1' ? 1 : 0, get('id')).run();
      await audit(env, email, 'smartlink_buttons', get('id'), 'update'); await bumpCache(env);
      return Response.redirect(url.origin + '/admin/smartlinks', 302);
    }
    const links = await env.DB.prepare("SELECT id,slug FROM managed_links WHERE link_type='story_smartlink' ORDER BY slug").all();
    const linkOpts = [['', '— none —'], ...(links.results || []).map((l) => [l.id, l.slug])];
    let body = `<p class="sub">Exactly three buttons exist. Their placements are locked: page 1, page 6 and page 7 of every story.</p>`;
    for (const b of rows.results || []) {
      body += `<form method="post" style="border:1px solid var(--bd);border-radius:12px;padding:18px;margin:16px 0"><input type="hidden" name="id" value="${esc(b.id)}"><h2 style="margin-top:0">${esc(b.placement_id)} → /go/${esc(b.slug || '')}</h2>${field('Button label *', 'button_label', b.button_label, 'Public label, max 45 characters.', { req: 1, max: 45 })}${field('Description', 'description', b.description, 'Line under the button, max 120 characters.', { max: 120 })}${field('Destination link', 'managed_link_id', b.managed_link_id || '', 'The managed link this button sends readers to.', { select: linkOpts })}${field('Campaign ID', 'campaign_id', b.campaign_id || '', 'Partner campaign reference (optional).', { max: 64 })}${field('Style', 'style_variant', b.style_variant, '', { select: ['coral', 'outline', 'dark'].map((t) => [t, t]) })}${field('Enabled', 'enabled', b.enabled ? '1' : '0', 'Hidden buttons do not render.', { select: [['1', 'Yes'], ['0', 'No']] })}${saveBtn('Save button')}</form>`;
    }
    return html(layout(email, 'Smartlink buttons', body));
  }

  if (path === '/admin/slots') {
    if (method === 'POST') {
      await env.DB.prepare('UPDATE ad_slots SET code=?, enabled=? WHERE id=?').bind(get('code'), get('enabled') === '1' ? 1 : 0, get('id')).run();
      await audit(env, email, 'ad_slots', get('id'), 'update'); await bumpCache(env);
      return Response.redirect(url.origin + '/admin/slots', 302);
    }
    const rows = await env.DB.prepare('SELECT * FROM ad_slots ORDER BY page_type, slot_key').all();
    let body = `<p class="sub">Paste a network's tag code into a slot to activate it. Empty slots keep their reserved space with an "Advertisement" label. One popunder only — it lives on page 1 (P01-POP).</p>`;
    let lastPage = '';
    for (const s of rows.results || []) {
      if (s.page_type !== lastPage) { body += `<h2>${esc(s.page_type)}</h2>`; lastPage = s.page_type; }
      body += `<form method="post" style="border:1px solid var(--bd);border-radius:12px;padding:16px;margin:12px 0"><input type="hidden" name="id" value="${esc(s.id)}"><strong>${esc(s.slot_key)}</strong> <span class="meta">${esc(s.format)} · ${esc(s.position_key)}${s.session_cap ? ' · max ' + s.session_cap + ' per session' : ''} · code: ${(s.code || '').length} chars</span>${field('Tag code', 'code', s.code, 'The full tag/script code from the ad network.', { area: 1, cls: 'code' })}${field('Enabled', 'enabled', s.enabled ? '1' : '0', '', { select: [['1', 'Yes'], ['0', 'No']] })}${saveBtn('Save ' + s.slot_key)}</form>`;
    }
    return html(layout(email, 'Ad slots', body));
  }

  if (path === '/admin/links') {
    if (method === 'POST') {
      if (get('action') === 'delete') await env.DB.prepare('DELETE FROM managed_links WHERE id=?').bind(get('id')).run();
      else {
        let host = ''; try { host = new URL(get('destination_url')).hostname; } catch {}
        await env.DB.prepare('INSERT INTO managed_links(id,slug,publisher_id,destination_url,allowed_hostname,campaign_id,link_type,status,created_at,updated_at) VALUES(?,?,?,?,?,?,?,?,?,?) ON CONFLICT(id) DO UPDATE SET slug=excluded.slug, destination_url=excluded.destination_url, allowed_hostname=excluded.allowed_hostname, campaign_id=excluded.campaign_id, link_type=excluded.link_type, status=excluded.status, updated_at=excluded.updated_at')
          .bind(get('id') || uid('link'), get('slug'), get('publisher_id') || null, get('destination_url'), host, get('campaign_id'), get('link_type'), get('status'), nowIso(), nowIso()).run();
      }
      await audit(env, email, 'managed_links', get('id'), 'save'); await bumpCache(env);
      return Response.redirect(url.origin + '/admin/links', 302);
    }
    const pubs = await env.DB.prepare('SELECT id,name FROM publishers ORDER BY name').all();
    const rows = await env.DB.prepare('SELECT l.*, p.name AS pub FROM managed_links l LEFT JOIN publishers p ON p.id=l.publisher_id ORDER BY l.slug').all();
    let body = `<table><tr><th>Slug (/go/…)</th><th>Type</th><th>Destination</th><th>Status</th><th></th></tr>${(rows.results || []).map((l) => `<tr><td>${esc(l.slug)}</td><td>${esc(l.link_type)}</td><td style="word-break:break-all">${esc(l.destination_url)}</td><td>${esc(l.status)}</td><td><form method="post" style="display:inline"><input type="hidden" name="action" value="delete"><input type="hidden" name="id" value="${esc(l.id)}"><button type="submit">Delete</button></form></td></tr>`).join('')}</table>`;
    body += `<h2>Add / edit link</h2><form method="post">${field('ID (blank for new; reuse to edit)', 'id', '', '')}${field('Slug *', 'slug', '', 'The /go/ name, e.g. smart-01.', { req: 1 })}${field('Destination URL *', 'destination_url', '', 'Full HTTPS address readers are sent to.', { req: 1 })}${field('Publisher', 'publisher_id', '', '', { select: [['', '— none —'], ...(pubs.results || []).map((p) => [p.id, p.name])] })}${field('Campaign ID', 'campaign_id', '', 'Optional partner campaign reference.')}${field('Link type', 'link_type', 'story_smartlink', '', { select: ['story_smartlink', 'meet_profile', 'call_video', 'call_voice', 'call_message'].map((t) => [t, t]) })}${field('Status', 'status', 'active', 'Disabled links stop redirecting immediately.', { select: ['draft', 'active', 'disabled', 'blocked'].map((t) => [t, t]) })}${saveBtn('Save link')}</form>`;
    return html(layout(email, 'Managed links', body));
  }

  if (path === '/admin/settings') {
    if (method === 'POST') {
      for (const k of ['site_name', 'tagline', 'age_gate_title', 'age_gate_copy']) {
        await env.DB.prepare('INSERT INTO config(key,value) VALUES(?,?) ON CONFLICT(key) DO UPDATE SET value=excluded.value').bind(k, get(k)).run();
      }
      await audit(env, email, 'config', '', 'update'); await bumpCache(env);
      return Response.redirect(url.origin + '/admin/settings', 302);
    }
    const cfgRows = await env.DB.prepare('SELECT key,value FROM config').all();
    const cfg = {}; for (const r of cfgRows.results || []) cfg[r.key] = r.value;
    const currentSiteName = !cfg.site_name || cfg.site_name === 'VELVET' ? 'AFTERWORD' : cfg.site_name;
    const currentTagline = !cfg.tagline || cfg.tagline === 'Stories that stay with you.' ? 'Some stories never really end.' : cfg.tagline;
    const currentAgeGateTitle = !cfg.age_gate_title || cfg.age_gate_title === 'A world of stories after dark' ? 'A quieter place for grown-up stories' : cfg.age_gate_title;
    const body = `<form method="post">${field('Site name', 'site_name', currentSiteName, '')}${field('Tagline', 'tagline', currentTagline, '')}${field('Age gate title', 'age_gate_title', currentAgeGateTitle, '')}${field('Age gate text', 'age_gate_copy', cfg.age_gate_copy || '', '', { area: 1 })}${saveBtn('Save settings')}</form>`;
    return html(layout(email, 'Settings', body));
  }

  return html(layout(email, 'Not found', '<p>That admin page does not exist.</p>'), 404);
}

function setupForm() {
  return `<form method="post">${field('Email *', 'email', '', 'Your owner email for this panel.', { req: 1, type: 'email' })}${field('Password *', 'password', '', 'At least 14 characters. Store it in your password manager.', { req: 1, type: 'password' })}${saveBtn('Create owner account')}</form>`;
}
function loginForm() {
  return `<form method="post">${field('Email *', 'email', '', '', { req: 1, type: 'email' })}${field('Password *', 'password', '', '', { req: 1, type: 'password' })}${saveBtn('Log in')}</form>`;
}
async function startSession(env, email, to) {
  const token = crypto.randomUUID() + crypto.randomUUID();
  await env.DB.prepare('INSERT INTO admin_sessions(token_hash,email,expires) VALUES(?,?,?)').bind(await sha256hex(token), email, Date.now() + 24 * 3600 * 1000).run();
  return new Response(null, { status: 302, headers: { Location: to, 'Set-Cookie': `vsess=${token}; Max-Age=86400; Path=/; HttpOnly; Secure; SameSite=Lax` } });
}
