// AFTERWORD — single Worker: public site, /go/ redirect + click tracking, admin. The legacy Worker name remains unchanged to preserve deployment resources.
import { getConfig, slotsFor, globalSlots, cacheVersion, uid, nowIso, html, esc } from './lib.js';
import { SITE_CSS, storyPage, homePage, listingPage, meetPage, callPage, ageGatePage, hasAgeCookie, siteShell, storyCard } from './public.js';
import { handleAdmin } from './admin.js';

async function goRedirect(env, slug, request) {
  const url = new URL(request.url);
  const link = await env.DB.prepare(`SELECT l.*, p.status AS pub_status FROM managed_links l LEFT JOIN publishers p ON p.id=l.publisher_id WHERE l.slug=?`).bind(slug).first();
  if (!link || link.status === 'blocked') return html('<h1>Link unavailable</h1>', 404);
  if (link.status !== 'active' || (link.pub_status && link.pub_status !== 'active')) return html('<h1>This link is no longer active</h1>', 410);
  let dest;
  try { dest = new URL(link.destination_url); } catch { return html('<h1>Link unavailable</h1>', 404); }
  if (dest.protocol !== 'https:') return html('<h1>Link unavailable</h1>', 404);
  if (link.allowed_hostname && dest.hostname !== link.allowed_hostname) return html('<h1>Link unavailable</h1>', 404);
  const placement = (url.searchParams.get('p') || '').replace(/[^A-Za-z0-9-]/g, '').slice(0, 48);
  await env.DB.prepare('INSERT INTO click_events(id,event_id,link_id,placement_id,publisher_id,campaign_id,page_type,event_time) VALUES(?,?,?,?,?,?,?,?)')
    .bind(uid('clk'), crypto.randomUUID(), link.id, placement, link.publisher_id, link.campaign_id, link.link_type, nowIso()).run();
  return new Response(null, { status: 302, headers: { Location: dest.toString(), 'Cache-Control': 'no-store' } });
}

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    const path = url.pathname;
    try {
      if (path === '/assets/site.css') return new Response(SITE_CSS, { headers: { 'Content-Type': 'text/css; charset=utf-8', 'Cache-Control': 'public, max-age=31536000, immutable', 'X-Content-Type-Options': 'nosniff' } });
      if (path === '/robots.txt') return new Response('User-agent: *\nDisallow: /\n', { headers: { 'Content-Type': 'text/plain' } });
      const FAVICON_SVG = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><style>.a{fill:#782633}.bd{fill:#FCFBF9;stroke:#782633}@media (prefers-color-scheme:dark){.a{fill:#d18b96}.bd{fill:#211f1d;stroke:#d18b96}}</style><rect class="bd" x="2" y="2" width="60" height="60" rx="9" stroke-width="2.5"/><text class="a" x="32" y="46" font-family="Georgia,Times New Roman,serif" font-size="40" text-anchor="middle">A</text></svg>';
      if (path === '/favicon.svg' || path === '/favicon.ico') return new Response(FAVICON_SVG, { headers: { 'content-type': 'image/svg+xml; charset=utf-8', 'cache-control': 'public, max-age=604800, immutable' } });
            if (path === '/51ccd9502d035bffcc4a.txt') return new Response('51ccd9502d035bffcc4a157dc0b065c25e4328eb', { headers: { 'Content-Type': 'text/plain' } });
      if (path.startsWith('/go/')) return await goRedirect(env, decodeURIComponent(path.slice(4).replace(/\/$/, '')), request);
      if (path.startsWith('/admin')) return await handleAdmin(request, env, path.replace(/\/$/, '') || '/admin');

      if (path === '/18-plus' || path === '/18-plus/') {
        if (request.method === 'POST') {
          const f = await request.formData();
          const next = String(f.get('next') || '/');
          const safe = next.startsWith('/') && !next.startsWith('//') ? next : '/';
          return new Response(null, { status: 302, headers: { Location: safe, 'Set-Cookie': 'vage=1; Max-Age=2592000; Path=/; SameSite=Lax' } });
        }
        const cfg = await getConfig(env);
        if (hasAgeCookie(request)) return Response.redirect(url.origin + (url.searchParams.get('next') || '/'), 302);
        return html(ageGatePage(cfg, url.searchParams.get('next') || '/'));
      }

      // Age gate for everything public below this line
      if (!hasAgeCookie(request)) return Response.redirect(url.origin + '/18-plus/?next=' + encodeURIComponent(path + url.search), 302);

      const cfg = await getConfig(env);
      const globals = await globalSlots(env);

      if (path === '/' || path === '') {
        const slots = await slotsFor(env, 'home');
        return html(await homePage(env, cfg, slots, globals), 200, { 'Cache-Control': 'public, max-age=0, s-maxage=60' });
      }
      if (path === '/stories' || path === '/stories/') {
        const slots = await slotsFor(env, 'listing');
        return html(await listingPage(env, cfg, slots, globals, { page: url.searchParams.get('page') || '1' }), 200, { 'Cache-Control': 'public, max-age=0, s-maxage=60' });
      }
      if (path === '/categories' || path === '/categories/') {
        const cats = await env.DB.prepare('SELECT c.*, (SELECT COUNT(*) FROM stories s WHERE s.category_id=c.id AND s.status=\'published\') AS n FROM categories c ORDER BY c.sort_order').all();
        const body = `<div class="page-intro"><span class="eyebrow">FIND YOUR MOOD</span><h1>Browse the shelves</h1><p class="sub">A collection arranged by feeling, theme and point of view.</p></div><div class="grid">${(cats.results || []).map((c) => `<article class="story-item category-item"><span class="catl">THE COLLECTION</span><h3><a href="/categories/${esc(c.slug)}/">${esc(c.name)}</a></h3><p>${esc(c.description)}</p><div class="card-foot"><span>${c.n} ${c.n === 1 ? 'story' : 'stories'}</span></div></article>`).join('')}</div>`;
        const slots = await slotsFor(env, 'listing');
        return html(siteShell(cfg, 'Categories', body, slots, globals));
      }
      const catMatch = path.match(/^\/categories\/([a-z0-9-]+)\/?$/);
      if (catMatch) {
        const cat = await env.DB.prepare('SELECT * FROM categories WHERE slug=?').bind(catMatch[1]).first();
        if (!cat) return html(siteShell(cfg, 'Not found', '<h1>Not found</h1><p class="sub">That shelf is empty.</p>', {}, globals), 404);
        const slots = await slotsFor(env, 'listing');
        return html(await listingPage(env, cfg, slots, globals, { page: url.searchParams.get('page') || '1', categoryId: cat.id, title: cat.name, sub: cat.description, base: `/categories/${cat.slug}/` }));
      }
      if (path === '/search' || path === '/search/') {
        const q = (url.searchParams.get('q') || '').slice(0, 80);
        const slots = await slotsFor(env, 'listing');
        let body = `<div class="page-intro"><span class="eyebrow">THE AFTERWORD JOURNAL</span><h1>Find a story</h1><p class="sub">Search by title or a word that stays with you.</p></div><form class="search-form" method="get" action="/search/"><div class="row"><label for="q">Search stories</label><input type="search" id="q" name="q" value="${esc(q)}" maxlength="80" autocomplete="off"></div><button class="btn" type="submit">Search</button></form>`;
        if (q) {
          const rows = await env.DB.prepare(`SELECT s.*, c.name AS category_name, a.name AS author_name FROM stories s LEFT JOIN categories c ON c.id=s.category_id LEFT JOIN authors a ON a.id=s.author_id WHERE s.status='published' AND (s.title LIKE ? OR s.description LIKE ?) ORDER BY s.published_at DESC LIMIT 24`).bind('%' + q + '%', '%' + q + '%').all();
          body += `<section class="section" aria-labelledby="search-results-heading"><div class="section-heading"><h2 id="search-results-heading">Results for “${esc(q)}”</h2></div><div class="story-list">${(rows.results || []).map(storyCard).join('') || '<p class="sub">Nothing matched. Try another title or word.</p>'}</div></section>`;
        }
        return html(siteShell(cfg, 'Search', body, slots, globals));
      }
      if (path === '/meet-people' || path === '/meet-people/') {
        const slots = await slotsFor(env, 'meet');
        return html(await meetPage(env, cfg, slots, globals), 200, { 'Cache-Control': 'public, max-age=0, s-maxage=60' });
      }
      if (path === '/call-me' || path === '/call-me/') {
        const slots = await slotsFor(env, 'call');
        return html(await callPage(env, cfg, slots, globals), 200, { 'Cache-Control': 'public, max-age=0, s-maxage=60' });
      }
      const storyMatch = path.match(/^\/story\/([a-z0-9-]+)(?:\/part-(\d+))?\/?$/);
      if (storyMatch) {
        const slug = storyMatch[1];
        const n = storyMatch[2] ? parseInt(storyMatch[2], 10) : 1;
        if (n < 1 || n > 7) return html(siteShell(cfg, 'Not found', '<h1>Not found</h1>', {}, globals), 404);
        // Edge cache: story pages are the byte-critical surface; cache per URL + version.
        const version = await cacheVersion(env);
        const cache = caches.default;
        const cacheKey = new Request(url.origin + path + '?v=8-' + version, { method: 'GET' });
        const hit = await cache.match(cacheKey);
        if (hit) return hit;
        const story = await env.DB.prepare(`SELECT s.*, c.name AS category_name, a.name AS author_name FROM stories s LEFT JOIN categories c ON c.id=s.category_id LEFT JOIN authors a ON a.id=s.author_id WHERE s.slug=? AND s.status='published'`).bind(slug).first();
        if (!story) return html(siteShell(cfg, 'Not found', '<h1>Not found</h1><p class="sub">That story is not on the shelf.</p>', {}, globals), 404);
        const part = await env.DB.prepare('SELECT * FROM story_parts WHERE story_id=? AND page_number=?').bind(story.id, n).first();
        if (!part) return html(siteShell(cfg, 'Not found', '<h1>Not found</h1><p class="sub">That part is missing.</p>', {}, globals), 404);
        const related = n === 7 ? (await env.DB.prepare(`SELECT s.slug, s.title, c.name AS category_name FROM stories s LEFT JOIN categories c ON c.id=s.category_id WHERE s.status='published' AND s.id<>? ORDER BY s.published_at DESC LIMIT 3`).bind(story.id).all()).results : [];
        const slots = await slotsFor(env, 'p0' + n);
        const body = await storyPage(env, story, part, slots, globals, related, cfg);
        const res = html(body, 200, { 'Cache-Control': 'public, max-age=0', 'CDN-Cache-Control': 'max-age=3600' });
        ctx.waitUntil(cache.put(cacheKey, res.clone()));
        return res;
      }
      return html(siteShell(cfg, 'Not found', '<h1>Not found</h1><p class="sub">That page does not exist.</p>', {}, globals), 404);
    } catch (err) {
      return html('<h1>Something went wrong</h1><p>Please try again in a moment.</p>', 500);
    }
  },
};
