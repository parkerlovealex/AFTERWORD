// AFTERWORD public pages — Journal-inspired, server-rendered and intentionally lightweight.
import { esc, paras, slotHtml, sessionFormats, smartButtonFor, THEME_CSS, THEME_HEAD, THEME_BUTTON } from './lib.js';

const BRAND = 'AFTERWORD';
const TAGLINE = 'Some stories never really end.';
const brandName = (cfg) => { const value = String(cfg?.site_name || '').trim(); return !value || value.toUpperCase() === 'VELVET' ? BRAND : value; };
const siteTagline = (cfg) => { const value = String(cfg?.tagline || '').trim(); return !value || value === 'Stories that stay with you.' ? TAGLINE : value; };
const ageGateTitle = (cfg) => { const value = String(cfg?.age_gate_title || '').trim(); return !value || value === 'A world of stories after dark' ? 'A quieter place for grown-up stories' : value; };

export const READER_CSS = `
:root{color-scheme:light dark;--paper:#fff;--paper-soft:#f7f5f2;--white:#fff;--surface:#f7f5f2;--ink:#191716;--muted:#625b56;--line:#e5e0da;--accent:#782633;--accent-hover:#64202b;--accent-soft:#f7eff0;--focus:#8f3040}
*{box-sizing:border-box}
html{scroll-behavior:smooth;scroll-padding-top:18px}
body{margin:0;background:var(--paper);color:var(--ink);font:19px/1.82 Georgia,"Times New Roman",serif;-webkit-font-smoothing:antialiased}
a{color:var(--accent);text-decoration:none;text-underline-offset:3px}
a:hover{text-decoration:underline}
.skip-link{position:absolute;top:-60px;left:14px;z-index:20;padding:12px 16px;background:var(--accent);color:#fff;font:700 13px system-ui,sans-serif}
.skip-link:focus{top:12px}
.reader-header{display:flex;align-items:center;justify-content:space-between;gap:14px;max-width:1120px;min-height:72px;margin:auto;padding:12px 24px;border-bottom:1px solid var(--line);font:12px system-ui,sans-serif}
.reader-util{display:flex;justify-content:flex-end;max-width:1120px;margin:auto;padding:8px 24px 0}
@media(max-width:520px){.reader-util{padding-inline:16px}}
.reader-brand{color:var(--ink);font:700 18px Georgia,"Times New Roman",serif;letter-spacing:.18em;white-space:nowrap}
.reader-brand:hover{color:var(--accent);text-decoration:none}
.reader-title{overflow:hidden;max-width:52vw;color:var(--muted);text-overflow:ellipsis;white-space:nowrap;text-align:center}
.reader-library{display:inline-flex;align-items:center;justify-content:center;min-height:44px;color:var(--ink)}
.progress{height:3px;background:var(--line)}
.progress span{display:block;height:100%;background:var(--accent)}
.reader-main{width:calc(100% - 40px);max-width:720px;margin-left:auto;margin-right:auto;padding:42px 0 58px}
.reader-kicker,.reader-meta,.reading-tools,.reader-footer,.font-controls{font-family:system-ui,-apple-system,"Segoe UI",sans-serif}
.reader-kicker{margin:0 0 13px;color:var(--accent);font-size:10px;font-weight:750;letter-spacing:.17em;text-transform:uppercase}
.reader-title-block h1{max-width:18ch;margin:0 0 12px;font-family:Georgia,"Times New Roman",serif;font-size:42px;font-size:clamp(34px,6vw,54px);font-weight:400;line-height:1.08;letter-spacing:-.035em;text-wrap:balance}
.reader-meta{margin:0 0 27px;color:var(--muted);font-size:12px;line-height:1.6}
.reading-tools{display:flex;align-items:center;justify-content:space-between;gap:12px;margin:0 0 27px;padding:11px 0 13px;border-block:1px solid var(--line);color:var(--muted);font-size:10px;font-weight:700;letter-spacing:.12em}
.font-controls{display:flex;gap:7px}
.font-controls button{width:44px;min-width:44px;min-height:44px;padding:7px 10px;border:1px solid var(--line);border-radius:2px;background:#fff;color:var(--ink);font:650 13px system-ui,sans-serif;cursor:pointer}
.font-controls button[aria-pressed=true]{border-color:var(--accent);color:var(--accent);background:var(--accent-soft)}
.reading-copy{max-width:66ch;margin:auto}
.reading-copy p{margin:0 0 1.38em}
.reading-copy p:first-child:first-letter{color:var(--accent);font-size:1.18em;font-weight:700}
.ad,.adn{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:6px;overflow:hidden;margin:22px 0;padding:10px;border:1px solid var(--line);background:var(--paper-soft)}
.adn:has(>div[id^="container-"]:empty),.ad:not(:has(iframe)),.stk:not(:has(iframe)){display:none}
.adl,.sbl{color:var(--accent);font:750 10px system-ui,sans-serif;letter-spacing:.12em;text-transform:uppercase}
.adsz,.sbd{color:var(--muted);font:11px system-ui,sans-serif}
.stk{position:fixed;bottom:env(safe-area-inset-bottom,0);left:50%;z-index:5;width:min(320px,calc(100vw - 24px));min-height:50px;transform:translateX(-50%);background:#fff}
body:has(.stk iframe) .reader-main{padding-bottom:112px}
.sb{margin:28px 0}
.sbtn,.next{display:block;margin-top:9px;padding:14px 16px;border-radius:2px;font:700 13px/1.4 system-ui,sans-serif;text-align:center}
.sbtn.coral,.next{background:var(--accent);color:#fff}
.sbtn.coral:hover,.next:hover{background:var(--accent-hover);text-decoration:none}
.sbtn.outline{border:1px solid var(--accent);color:var(--accent)}
.sbtn.dark{border:1px solid var(--line);background:var(--paper-soft);color:var(--ink)}
.sbd{margin:7px 0 0;line-height:1.5}
.next{margin:30px 0 8px;padding:16px 18px;text-align:left}
.next b,.next span{display:block}
.next b{font-size:14px}
.next span{margin-top:5px;font-size:10px;letter-spacing:.1em;opacity:.86}
.prev{display:block;min-height:44px;padding:14px;text-align:center;color:var(--muted);font:13px system-ui,sans-serif}
.rel{margin:34px 0}
.rel a{display:block;margin:0;padding:14px 0;border-top:1px solid var(--line);color:var(--ink)}
.rel b{font:400 20px/1.3 Georgia,"Times New Roman",serif}
.meta{color:var(--muted);font:11px system-ui,sans-serif}
.reader-footer{padding:24px 16px 34px;border-top:1px solid var(--line);color:var(--muted);font-size:11px;text-align:center}
:focus-visible{outline:2px solid var(--focus);outline-offset:3px}
@media(max-width:520px){body{font-size:18px}.reader-header{min-height:64px;padding-inline:16px}.reader-brand{font-size:16px;letter-spacing:.14em}.reader-title{max-width:34vw;font-size:11px}.reader-main{width:calc(100% - 36px);max-width:720px;margin-left:auto;margin-right:auto;padding:30px 0 44px}.reader-title-block h1{font-size:clamp(32px,9vw,43px)}.reading-tools{align-items:center}.reader-footer{padding-bottom:max(30px,env(safe-area-inset-bottom))}}
@media(prefers-reduced-motion:reduce){html{scroll-behavior:auto}*,*::before,*::after{transition:none!important;animation:none!important;scroll-behavior:auto!important}}
${THEME_CSS}
`;

const FS_SCRIPT = `<script>function setReaderSize(n){document.body.style.fontSize=n+'px';document.querySelectorAll('[data-fs]').forEach(b=>b.setAttribute('aria-pressed',String(Number(b.dataset.fs)===n)));try{localStorage.setItem('afterword-reader-size',String(n))}catch(e){}}try{const n=Number(localStorage.getItem('afterword-reader-size'));if([17,19,23].includes(n))setReaderSize(n)}catch(e){}</script>`;

export function partRoute(slug, n) { return n <= 1 ? `/story/${slug}/` : `/story/${slug}/part-${n}/`; }

export async function storyPage(env, story, part, slots, globals, related, cfg = {}) {
  const n = part.page_number;
  const P = 'P0' + n;
  const brand = brandName(cfg);
  const smart = n === 1 ? await smartButtonFor(env, 'P01-SMART-01') : n === 6 ? await smartButtonFor(env, 'P06-SMART-02') : n === 7 ? await smartButtonFor(env, 'P07-SMART-03') : '';
  const pct = Math.round((n / 7) * 100);
  let rel = '';
  if (n === 7 && related && related.length) {
    rel = `<section class="rel" aria-label="More stories"><p class="reader-kicker">KEEP READING</p>` + related.map((r) => `<a href="${partRoute(r.slug, 1)}"><b>${esc(r.title)}</b><br><span class="meta">${esc(r.category_name || '')} · 7 parts</span></a>`).join('') + `</section>`;
  }
  const nextHref = n < 7 ? partRoute(story.slug, n + 1) : (related && related.length ? partRoute(related[0].slug, 1) : '/stories/');
  const nextBtn = `<a class="next" href="${nextHref}"><b>${n < 7 ? 'CONTINUE TO PART 0' + (n + 1) : 'DISCOVER YOUR NEXT STORY'}</b><span>${n < 7 ? 'NEXT IN THIS SEVEN-PART STORY' : 'EXPLORE THE AFTERWORD LIBRARY'}</span></a>`;
  const prev = n > 1 ? `<a class="prev" href="${partRoute(story.slug, n - 1)}">← Previous part</a>` : `<a class="prev" href="/stories/">Return to the library</a>`;
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><link rel="icon" href="/favicon.svg" type="image/svg+xml"><meta name="theme-color" content="#fcfbf9">${THEME_HEAD}<title>${esc(part.heading)} — ${esc(story.title)} · ${esc(brand)}</title><meta name="description" content="${esc(story.description)}"><meta name="robots" content="noindex,follow"><style>${READER_CSS}</style></head><body>` +
    `<a class="skip-link" href="#main">Skip to story</a><header class="reader-header"><a class="reader-brand" href="/" aria-label="${esc(brand)} home">${esc(brand)}</a><span class="reader-title">${esc(story.title)} · ${n} of 7</span><a class="reader-library" href="/stories/">Library</a></header><div class="progress" role="progressbar" aria-label="Story progress" aria-valuemin="1" aria-valuemax="7" aria-valuenow="${n}" aria-valuetext="Part ${n} of 7"><span style="width:${pct}%"></span></div><div class="reader-util">${THEME_BUTTON}</div><main id="main" class="reader-main">` +
    `<div class="reader-title-block"><p class="reader-kicker">${esc(brand)} · PART 0${n} / 07</p><h1>${esc(part.heading)}</h1><p class="reader-meta">${esc(story.title)} · ${esc(story.category_name || 'An Afterword story')}${story.author_name ? ` · By ${esc(story.author_name)}` : ''}</p></div>` +
    `<div class="reading-tools"><span>READING SIZE</span><div class="font-controls"><button type="button" data-fs="17" aria-label="Small text" aria-pressed="false" onclick="setReaderSize(17)">A−</button><button type="button" data-fs="19" aria-label="Default text" aria-pressed="true" onclick="setReaderSize(19)">A</button><button type="button" data-fs="23" aria-label="Large text" aria-pressed="false" onclick="setReaderSize(23)">A+</button></div></div>` +
    `<article class="reading-copy">${paras(part.section_1)}${slotHtml(slots[P + '-IN-01'])}${paras(part.section_2)}${slotHtml(slots[P + '-IN-02'])}${paras(part.section_3)}</article>` +
    slotHtml(slots[P + '-BOTTOM']) + smart + rel + `${nextBtn}${prev}</main>` +
    `<footer class="reader-footer">${esc(brand)} · ${esc(siteTagline(cfg))} · Adults 18+ only</footer>` +
    slotHtml(slots[P + '-STICKY']) + sessionFormats([...Object.values(slots || {}), ...(globals || [])]) + FS_SCRIPT +
    `</body></html>`;
}

export const SITE_CSS = `
:root{color-scheme:light dark;--paper:#fcfbf9;--white:#fff;--ink:#191716;--text:#302c29;--muted:#625b56;--muted-soft:#756d67;--line:#e5e0da;--accent:#782633;--accent-hover:#64202b;--accent-soft:#f7eff0;--focus:#8f3040;--surface:#f7f5f2;--bg:var(--paper);--bg2:var(--white);--card:var(--white);--card2:var(--surface);--tx:var(--ink);--tx2:var(--text);--mu:var(--muted);--ac:var(--accent);--ach:var(--accent-hover);--bd:var(--line);--ads:var(--surface);--deep:var(--surface)}
*{box-sizing:border-box}
html{scroll-behavior:smooth;scroll-padding-top:18px}
body{margin:0;background:var(--paper);color:var(--ink);font:16px/1.65 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;-webkit-font-smoothing:antialiased}
a{color:var(--accent);text-decoration:none;text-underline-offset:3px}
a:hover{text-decoration:underline}
button,input,select,textarea{font:inherit}
button{min-height:44px;cursor:pointer}
button,a,input,select,textarea{touch-action:manipulation}
.skip-link{position:absolute;top:-60px;left:14px;z-index:100;padding:12px 16px;background:var(--accent);color:#fff;font-size:13px;font-weight:750}
.skip-link:focus{top:12px}
.wrap{width:calc(100% - 48px);max-width:1120px;margin-left:auto;margin-right:auto}
.site-header{background:var(--white);border-bottom:1px solid var(--line)}
.menu-btn{display:inline-flex;align-items:center;justify-content:center;width:44px;height:44px;flex:none;border:1px solid var(--line);border-radius:2px;background:var(--white);color:var(--ink);cursor:pointer}
.menu-btn:hover{border-color:var(--accent);color:var(--accent)}
.menu-btn:focus-visible{outline:2px solid var(--focus);outline-offset:3px}
.menu-panel{border-bottom:1px solid var(--line);background:var(--paper)}
.menu-panel[hidden]{display:none}
.menu-in{width:calc(100% - 48px);max-width:1120px;margin-left:auto;margin-right:auto;padding:6px 0 14px}
.menu-nav a{display:block;padding:12px 0;border-bottom:1px solid var(--line);color:var(--ink);font:600 13px system-ui,sans-serif;letter-spacing:.08em;text-transform:uppercase}
.menu-nav a:hover{color:var(--accent);text-decoration:none}
.menu-foot{display:flex;align-items:center;justify-content:space-between;padding-top:12px}
.menu-label{font:600 13px system-ui,sans-serif;letter-spacing:.08em;text-transform:uppercase;color:var(--muted)}
@media(max-width:760px){.site-in.head-in{flex-direction:row;align-items:center;padding:0;gap:28px}}
@media(max-width:480px){.menu-in{width:calc(100% - 30px)}}
.site-in{display:flex;align-items:center;justify-content:space-between;gap:28px;width:calc(100% - 48px);max-width:1120px;min-height:82px;margin-left:auto;margin-right:auto}
.logo{display:flex;flex-direction:column;gap:3px;flex:none;color:var(--ink);font:700 23px/1 Georgia,"Times New Roman",serif;letter-spacing:.17em;white-space:nowrap}
.logo small{color:var(--muted);font:650 8px/1.5 system-ui,sans-serif;letter-spacing:.16em}
.logo:hover{color:var(--accent);text-decoration:none}
nav.main{display:flex;align-items:center;justify-content:flex-end;gap:0;min-width:0}
nav.main a{display:inline-flex;align-items:center;min-height:44px;padding:0 1px;border-bottom:1px solid transparent;color:var(--text);font-size:11px;font-weight:700;letter-spacing:.08em;text-transform:uppercase;white-space:nowrap}
nav.main a+a{margin-left:18px}
nav.main a:hover,nav.main a:focus-visible{border-color:var(--accent);color:var(--accent);text-decoration:none}
main.wrap{padding-top:clamp(30px,5vw,58px);padding-bottom:48px}
.meta{color:var(--muted);font-size:11px;line-height:1.55}
.eyebrow,.cat,.catl{color:var(--accent);font-size:10px;font-weight:750;letter-spacing:.16em;text-transform:uppercase}
.home-intro{display:flex;align-items:center;justify-content:space-between;gap:18px;padding:0 0 14px;border-bottom:1px solid var(--ink);color:var(--muted);font-size:10px;font-weight:700;letter-spacing:.13em;text-transform:uppercase}
.home-intro p{margin:0;text-align:right}
.lead-story{max-width:860px;padding:clamp(32px,6vw,68px) 0 clamp(36px,6vw,64px);border-bottom:1px solid var(--line)}
.lead-meta{display:flex;flex-wrap:wrap;gap:8px 14px;margin-bottom:18px;color:var(--accent);font-size:10px;font-weight:750;letter-spacing:.14em;text-transform:uppercase}
.lead-meta span+span:before{display:inline-block;width:3px;height:3px;margin:0 12px 2px 0;border-radius:50%;background:var(--muted);content:""}
.lead-story h1{max-width:17ch;margin:0 0 18px;font-family:Georgia,"Times New Roman",serif;font-size:58px;font-size:clamp(42px,7vw,78px);font-weight:400;line-height:.99;letter-spacing:-.045em;overflow-wrap:anywhere;text-wrap:balance}
.lead-excerpt{max-width:60ch;margin:0;color:var(--text);font:400 19px/1.55 Georgia,"Times New Roman",serif;font-size:clamp(17px,2.1vw,21px)}
.lead-byline{margin:22px 0 18px;color:var(--muted);font-size:10px;font-weight:700;letter-spacing:.1em;text-transform:uppercase}
.read-link{display:inline-flex;align-items:center;gap:12px;min-height:44px;color:var(--accent);font-size:12px;font-weight:800;letter-spacing:.08em;text-transform:uppercase}
.read-link span{font-size:17px;transition:transform .18s ease}
.read-link:hover{text-decoration:none}
.read-link:hover span{transform:translateX(4px)}
.home-layout{display:grid;grid-template-columns:minmax(0,1.7fr) minmax(230px,.8fr);gap:clamp(34px,6vw,78px);padding-top:40px}
.section{min-width:0;margin:0 0 48px}
.section-heading{display:flex;align-items:baseline;justify-content:space-between;gap:16px;margin:0 0 18px;padding:0 0 12px;border-bottom:1px solid var(--line)}
.section-heading h2{margin:4px 0 0;font-family:Georgia,"Times New Roman",serif;font-size:30px;font-size:clamp(25px,3.4vw,34px);font-weight:400;line-height:1.12;letter-spacing:-.025em}
.section-heading>a{flex:none;color:var(--accent);font-size:10px;font-weight:750;letter-spacing:.08em;text-transform:uppercase}
.story-list{display:block}
.story-item{padding:22px 0 24px;border-bottom:1px solid var(--line)}
.story-item:first-child{padding-top:5px}
.story-item .catl{display:block;margin-bottom:8px;font-size:9px}
.story-item h3{max-width:28ch;margin:0 0 8px;font:400 clamp(23px,3vw,31px)/1.15 Georgia,"Times New Roman",serif;letter-spacing:-.02em;overflow-wrap:anywhere}
.story-item h3 a{color:var(--ink)}
.story-item h3 a:hover{color:var(--accent);text-decoration:none}
.story-item p{max-width:64ch;margin:0;color:var(--text);font-size:14px;line-height:1.65}
.card-foot{display:flex;flex-wrap:wrap;gap:6px 12px;margin-top:12px;color:var(--muted);font-size:9px;font-weight:700;letter-spacing:.08em;text-transform:uppercase}
.card-foot span+span:before{display:inline-block;width:3px;height:3px;margin:0 9px 2px 0;border-radius:50%;background:#aaa19a;content:""}
.home-sidebar{min-width:0}
.side-section{padding:0 0 28px;margin:0 0 28px;border-bottom:1px solid var(--line)}
.side-section:last-child{border-bottom:0}
.side-title{display:flex;align-items:center;gap:12px;margin:0 0 16px;color:var(--muted);font-size:10px;font-weight:750;letter-spacing:.14em;text-transform:uppercase}
.side-title:after{height:1px;flex:1;background:var(--line);content:""}
.about-name{margin:0 0 9px;font:400 27px/1.1 Georgia,"Times New Roman",serif}
.about-copy{margin:0;color:var(--text);font:400 14px/1.65 Georgia,"Times New Roman",serif}
.side-story{padding:12px 0;border-top:1px solid var(--line)}
.side-story:first-of-type{border-top:0;padding-top:0}
.side-story a{color:var(--ink);font:400 19px/1.25 Georgia,"Times New Roman",serif}
.side-story a:hover{color:var(--accent);text-decoration:none}
.side-story p{margin:5px 0 0;color:var(--muted);font-size:10px}
.page-intro{max-width:740px;margin:0 0 34px}
.page-intro h1{margin:9px 0 12px;font-family:Georgia,"Times New Roman",serif;font-size:48px;font-size:clamp(38px,6vw,62px);font-weight:400;line-height:1.02;letter-spacing:-.04em;overflow-wrap:anywhere;text-wrap:balance}
.page-intro p.sub,.sub{max-width:60ch;margin:0;color:var(--muted);font-size:15px;line-height:1.7}
.grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,260px),1fr));gap:0 34px}
.card{min-width:0}
.chips{display:flex;flex-wrap:wrap;gap:8px}
.chip{display:inline-flex;align-items:center;min-height:42px;padding:8px 13px;border:1px solid var(--line);background:var(--white);color:var(--text);font-size:11px;font-weight:650}
.chip:hover{border-color:var(--accent);color:var(--accent);text-decoration:none}
.ad,.adn{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:6px;overflow:hidden;margin:20px 0;padding:10px;border:1px solid var(--line);background:var(--surface)}
.adn:has(>div[id^="container-"]:empty){display:none}
.ad:not(:has(iframe)),.stk:not(:has(iframe)){display:none}
.adl{color:var(--accent);font-size:10px;font-weight:750;letter-spacing:.12em;text-transform:uppercase}
.adsz{color:var(--muted);font-size:11px}
.stk{position:fixed;bottom:env(safe-area-inset-bottom,0);left:50%;z-index:50;width:min(320px,calc(100vw - 24px));min-height:50px;transform:translateX(-50%);background:#fff}
.disc{margin:20px 0 26px;padding:16px 18px;border:1px solid var(--line);border-left:3px solid var(--accent);background:var(--white);color:var(--text);font-size:13px;line-height:1.65}
.prof{padding:18px 0 22px;border-bottom:1px solid var(--line)}
.mono{display:flex;align-items:center;justify-content:center;width:52px;height:52px;margin-bottom:12px;border:1px solid var(--accent);border-radius:50%;color:var(--accent);font:400 25px Georgia,"Times New Roman",serif}
.prof h3{margin:0 0 5px;font:400 24px/1.2 Georgia,"Times New Roman",serif}
.prof p{color:var(--text);font-size:13px;line-height:1.6}
.pbtn{display:flex;align-items:center;justify-content:center;min-height:46px;margin-top:12px;padding:11px 14px;border:1px solid var(--accent);color:var(--accent);font-size:12px;font-weight:750;text-align:center}
.pbtn:hover,.pbtn.pri{background:var(--accent);color:#fff;text-decoration:none}
.pbtn.dark{border-color:var(--line);background:var(--surface);color:var(--ink)}
.opens{margin-top:6px;color:var(--muted);font-size:10px;text-align:center}
.pager{display:flex;flex-wrap:wrap;justify-content:center;gap:10px;margin:34px 0}
.pager a{display:inline-flex;align-items:center;justify-content:center;min-height:44px;padding:9px 18px;border:1px solid var(--line);color:var(--ink);font-size:12px;font-weight:700}
.pager a:hover{border-color:var(--accent);color:var(--accent);text-decoration:none}
footer.site{margin-top:30px;padding:28px 0 max(34px,env(safe-area-inset-bottom));border-top:1px solid var(--line);color:var(--muted);font-size:11px;line-height:1.9;text-align:center}
footer.site strong{color:var(--ink);font:700 14px Georgia,"Times New Roman",serif;letter-spacing:.13em}
footer.site a{color:var(--text);text-decoration:underline;text-decoration-color:#bdb5ae;text-underline-offset:3px}
.search-form{display:flex;align-items:end;gap:10px;max-width:620px;margin:24px 0 34px}
.search-form .row{flex:1;margin:0}
.search-form label{display:block;margin-bottom:7px;color:var(--text);font-size:12px;font-weight:700}
input[type=search],input[type=text],input[type=email],input[type=password],input[type=number],select,textarea{width:100%;min-height:46px;padding:11px 13px;border:1px solid #cfc8c0;border-radius:2px;background:#fff;color:var(--ink);font-size:16px;line-height:1.4}
textarea{min-height:100px;resize:vertical}
input:focus-visible,select:focus-visible,textarea:focus-visible,button:focus-visible,a:focus-visible{outline:2px solid var(--focus);outline-offset:3px}
form .row{margin:0 0 17px}
form label{display:block;margin-bottom:7px;color:var(--text);font-size:13px;font-weight:700}
form .help{margin-top:5px;color:var(--muted);font-size:12px;line-height:1.5}
.req{color:var(--accent)}
.btn{display:inline-flex;align-items:center;justify-content:center;min-height:48px;padding:12px 20px;border:1px solid var(--accent);background:var(--accent);color:#fff;font-size:12px;font-weight:800;letter-spacing:.06em;cursor:pointer}
.btn:hover{border-color:var(--accent-hover);background:var(--accent-hover);color:#fff;text-decoration:none}
table{width:100%;border-collapse:collapse;font-size:13px}
th,td{padding:11px 10px;border-bottom:1px solid var(--line);text-align:left;vertical-align:top}
th{color:var(--muted);font-weight:750}
tr:hover td{background:rgba(0,0,0,.025)}
.gate{width:calc(100% - 36px);max-width:560px;margin:8vh auto 0;padding:clamp(28px,6vw,56px) clamp(18px,4vw,36px);border:1px solid var(--line);border-top:3px solid var(--accent);background:#fff;text-align:center}
.gate .logo{display:flex;align-items:center;font-size:30px}
.gate h1{margin:24px 0 14px;font-family:Georgia,"Times New Roman",serif;font-size:42px;font-size:clamp(34px,6vw,50px);font-weight:400;line-height:1.08;letter-spacing:-.035em}
.gate p{color:var(--text);font-size:14px;line-height:1.7}
.gate form{margin-top:24px}
.gate .btn{width:100%;margin-top:10px}
.gate .exit{display:flex;align-items:center;justify-content:center;width:100%;min-height:46px;margin-top:10px;padding:10px;border:1px solid var(--line);color:var(--text);font-size:13px}
.gate .exit:hover{border-color:var(--accent);color:var(--accent);text-decoration:none}
.admin-top{display:flex;align-items:center;flex-wrap:wrap;gap:10px 16px;padding:22px 0 12px}
.admin-top .logo{font-size:20px}
.admin-top .meta{margin:0}
.admin-top>a:not(.logo){font-size:12px}
.anav{display:flex;flex-wrap:wrap;gap:7px;margin:12px 0 30px;padding:12px 0;border-block:1px solid var(--line)}
.anav a{display:inline-flex;align-items:center;min-height:42px;padding:7px 12px;border:1px solid var(--line);color:var(--text);font-size:11px;font-weight:700}
.anav a:hover{border-color:var(--accent);color:var(--accent);text-decoration:none}
.admin-main{padding-bottom:36px}
.admin-main>h1{margin:0 0 24px;font-family:Georgia,"Times New Roman",serif;font-size:36px;font-size:clamp(30px,4vw,42px);font-weight:400;line-height:1.12}
.admin-main h2{margin:34px 0 14px;font:400 24px Georgia,"Times New Roman",serif}
.admin-main form{max-width:820px}
.admin-main button:not(.btn){min-height:44px;padding:8px 14px;border:1px solid var(--line);background:var(--surface);color:var(--ink)}
.admin-main textarea.code{min-height:130px;font:12px/1.5 ui-monospace,SFMono-Regular,Consolas,monospace}
.admin-main table{margin:12px 0 24px}
.ok{margin:12px 0;padding:11px 14px;border:1px solid #b9d5c0;background:#f0f8f2;color:#245332}
.err{margin:12px 0;padding:11px 14px;border:1px solid #e2b9b5;background:#fff3f1;color:#7a2821}
body:has(.stk iframe) main.wrap{padding-bottom:110px}
@media(min-width:900px){.grid{grid-template-columns:repeat(2,minmax(0,1fr))}}
@media(max-width:760px){.site-in{align-items:flex-start;flex-direction:column;gap:7px;padding:14px 0 8px}.logo{font-size:21px}nav.main{width:100%;justify-content:flex-start;flex-wrap:wrap;gap:0 17px;padding-top:5px;border-top:1px solid var(--line)}nav.main a{min-height:40px;font-size:10px}nav.main a+a{margin-left:0}.wrap{width:calc(100% - 36px);max-width:1120px}main.wrap{padding-top:30px}.home-intro{align-items:flex-start;flex-direction:column;gap:6px}.home-intro p{text-align:left}.home-layout{grid-template-columns:1fr;gap:16px;padding-top:30px}.home-sidebar{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:22px 28px}.side-section{margin:0}.lead-story{padding-top:36px}.section{margin-bottom:38px}.search-form{align-items:stretch;flex-direction:column}.search-form .btn{width:100%}.admin-main{padding-bottom:30px}}
@media(max-width:480px){.wrap,.site-in{width:calc(100% - 30px)}.lead-story h1{font-size:clamp(40px,12vw,56px)}.home-sidebar{grid-template-columns:1fr}.story-item{padding:19px 0 21px}.story-item h3{font-size:25px}.section-heading{align-items:flex-start}.section-heading h2{font-size:27px}.gate{margin-top:5vh}}
@media(prefers-reduced-motion:reduce){html{scroll-behavior:auto}*,*::before,*::after{transition:none!important;animation:none!important;scroll-behavior:auto!important}}
${THEME_CSS}
`;

export function siteShell(cfg, title, body, slots, globals) {
  const brand = brandName(cfg);
  const tagline = siteTagline(cfg);
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><link rel="icon" href="/favicon.svg" type="image/svg+xml"><meta name="theme-color" content="#fcfbf9">${THEME_HEAD}<title>${esc(title)} · ${esc(brand)}</title><meta name="robots" content="noindex,follow"><meta name="51ccd9502d035bffcc4a157dc0b065c25e4328eb" content="51ccd9502d035bffcc4a157dc0b065c25e4328eb"><link rel="stylesheet" href="/assets/site.css?v=7"></head><body>` +
    `<a class="skip-link" href="#main">Skip to content</a><header class="site-header"><div class="site-in head-in"><a class="logo" href="/" aria-label="${esc(brand)} home"><span>${esc(brand)}</span><small>AN INDEPENDENT FICTION JOURNAL</small></a><button type="button" class="menu-btn" data-menu-toggle aria-expanded="false" aria-controls="site-menu" aria-label="Open menu"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><line x1="4" x2="20" y1="6" y2="6"/><line x1="4" x2="20" y1="12" y2="12"/><line x1="4" x2="20" y1="18" y2="18"/></svg></button></div></header><div class="menu-panel" id="site-menu" hidden><div class="menu-in"><nav class="menu-nav" aria-label="Menu"><a href="/stories/">Stories</a><a href="/categories/">Categories</a><a href="/meet-people/">Meet People</a><a href="/call-me/">Call Me</a><a href="/search/">Search</a></nav><div class="menu-foot"><span class="menu-label">Theme</span>${THEME_BUTTON}</div></div></div>` +
    `<main id="main" class="wrap">${body}</main>` +
    `<footer class="site"><div class="wrap"><strong>${esc(brand)}</strong><br>${esc(tagline)}<br>Adults 18+ only · <a href="/18-plus/">Age notice</a> · Privacy · Terms · Content policy<br>Sponsored sections are advertising provided by our partners.</div></footer>` +
    slotHtml(slots && slots['H-STICKY'] ? slots['H-STICKY'] : (slots || {})['MP05-STICKY'] || (slots || {})['CM05-STICKY'] || (slots || {})['L-STICKY']) +
    sessionFormats([...Object.values(slots || {}), ...(globals || [])]) +
    `</body></html>`;
}

export function storyCard(s) {
  const minutes = Number(s.reading_time_minutes || 25);
  return `<article class="story-item"><span class="catl">${esc(s.category_name || 'FROM THE JOURNAL')}</span><h3><a href="${partRoute(s.slug, 1)}">${esc(s.title)}</a></h3><p>${esc(s.description)}</p><div class="card-foot"><span>7 parts</span><span>${esc(minutes)} min read</span>${s.author_name ? `<span>By ${esc(s.author_name)}</span>` : ''}</div></article>`;
}

export async function homePage(env, cfg, slots, globals) {
  const featured = await env.DB.prepare(`SELECT s.*, c.name AS category_name, a.name AS author_name FROM stories s LEFT JOIN categories c ON c.id=s.category_id LEFT JOIN authors a ON a.id=s.author_id WHERE s.status='published' ORDER BY s.featured DESC, s.published_at DESC LIMIT 1`).first();
  const latest = await env.DB.prepare(`SELECT s.*, c.name AS category_name, a.name AS author_name FROM stories s LEFT JOIN categories c ON c.id=s.category_id LEFT JOIN authors a ON a.id=s.author_id WHERE s.status='published' ORDER BY s.published_at DESC LIMIT 8`).all();
  const cats = await env.DB.prepare('SELECT * FROM categories ORDER BY sort_order').all();
  const picks = await env.DB.prepare(`SELECT s.*, c.name AS category_name, a.name AS author_name FROM stories s LEFT JOIN categories c ON c.id=s.category_id LEFT JOIN authors a ON a.id=s.author_id WHERE s.status='published' AND s.featured=1 ORDER BY s.published_at DESC LIMIT 4`).all();
  const brand = brandName(cfg);
  let b = `<div class="home-intro"><span>AN INDEPENDENT FICTION JOURNAL</span><p>Stories for a slower moment</p></div>`;
  if (featured) {
    b += `<section class="lead-story" aria-labelledby="featured-title"><div class="lead-meta"><span>Latest story</span><span>${esc(featured.category_name || 'The journal')}</span></div><h1 id="featured-title">${esc(featured.title)}</h1><p class="lead-excerpt">${esc(featured.description)}</p><p class="lead-byline">${esc(featured.author_name || brand + ' Editors')} · Seven parts · ${esc(featured.reading_time_minutes || 25)} min read</p><a class="read-link" href="${partRoute(featured.slug, 1)}">Read the first part <span aria-hidden="true">→</span></a></section>`;
  } else {
    b += `<section class="lead-story"><div class="lead-meta"><span>Welcome to ${esc(brand)}</span><span>The fiction journal</span></div><h1>Some stories never really end.</h1><p class="lead-excerpt">A considered collection of seven-part fiction. Find a quiet moment, choose a story and begin.</p><a class="read-link" href="/stories/">Explore the journal <span aria-hidden="true">→</span></a></section>`;
  }
  b += slotHtml(slots['H01-HERO']);
  const recent = (latest.results || []).filter((s) => !featured || s.id !== featured.id).slice(0, 6);
  const editorPicks = (picks.results || []).filter((s) => !featured || s.id !== featured.id).slice(0, 4);
  b += `<div class="home-layout"><div class="home-feed"><section class="section" aria-labelledby="latest-heading"><div class="section-heading"><div><span class="eyebrow">THE LATEST</span><h2 id="latest-heading">More to read</h2></div><a href="/stories/">All stories →</a></div><div class="story-list">${recent.map(storyCard).join('') || '<p class="sub">New stories are on their way. Please visit again soon.</p>'}</div></section>`;
  b += slotHtml(slots['H02-LATEST']) + `</div><aside class="home-sidebar" aria-label="About the journal and editor selections"><section class="side-section"><h2 class="side-title">A note about us</h2><p class="about-name">${esc(brand)}</p><p class="about-copy">${esc(siteTagline(cfg))} A small home for character-led fiction, intimate moments and stories told in seven parts.</p></section>`;
  if (editorPicks.length) {
    b += `<section class="side-section"><h2 class="side-title">Editor's selections</h2>${editorPicks.map((s) => `<article class="side-story"><a href="${partRoute(s.slug, 1)}">${esc(s.title)}</a><p>${esc(s.category_name || 'Fiction')} · 7 parts</p></article>`).join('')}</section>`;
  }
  if ((cats.results || []).length) {
    b += `<section class="side-section"><h2 class="side-title">Browse by feeling</h2><div class="chips">${(cats.results || []).map((c) => `<a class="chip" href="/categories/${esc(c.slug)}/">${esc(c.name)}</a>`).join('')}</div></section>`;
  }
  b += `</aside></div>`;
  b += slotHtml(slots['H03-CATEGORY']) + slotHtml(slots['H04-POPULAR']) + slotHtml(slots['H05-EDITOR']) + slotHtml(slots['H06-AUTHOR']) + slotHtml(slots['H07-FOOTER']);
  return siteShell(cfg, 'Stories and fiction', b, slots, globals);
}

export async function listingPage(env, cfg, slots, globals, opts = {}) {
  const page = Math.max(1, parseInt(opts.page || '1', 10) || 1);
  const per = 12, off = (page - 1) * per;
  let where = "s.status='published'", binds = [];
  if (opts.categoryId) { where += ' AND s.category_id=?'; binds.push(opts.categoryId); }
  if (opts.q) { where += ' AND (s.title LIKE ? OR s.description LIKE ?)'; binds.push('%' + opts.q + '%', '%' + opts.q + '%'); }
  const rows = await env.DB.prepare(`SELECT s.*, c.name AS category_name, a.name AS author_name FROM stories s LEFT JOIN categories c ON c.id=s.category_id LEFT JOIN authors a ON a.id=s.author_id WHERE ${where} ORDER BY s.published_at DESC LIMIT ? OFFSET ?`).bind(...binds, per + 1, off).all();
  const list = rows.results || [];
  const hasNext = list.length > per;
  const cards = list.slice(0, per);
  let b = `<div class="page-intro"><span class="eyebrow">THE COLLECTION</span><h1>${esc(opts.title || 'Stories')}</h1><p class="sub">${esc(opts.sub || 'Every story is told in seven parts. Find a quiet moment and begin.')}</p></div>`;
  b += slotHtml(slots['L01-TOP']);
  b += `<div class="story-list">`;
  cards.forEach((story, i) => {
    b += storyCard(story);
    if (i === 3) b += slotHtml(slots['L02-FEED-01']);
    if (i === 9) b += slotHtml(slots['L03-FEED-02']);
  });
  b += `</div>`;
  if (!cards.length) b += `<p class="sub">No stories here yet.</p>`;
  b += slotHtml(slots['L04-BOTTOM']);
  const base = opts.base || '/stories/';
  b += `<nav class="pager" aria-label="Story pages">${page > 1 ? `<a href="${base}?page=${page - 1}">← Newer</a>` : ''}${hasNext ? `<a href="${base}?page=${page + 1}">Older →</a>` : ''}</nav>`;
  return siteShell(cfg, opts.title || 'Stories', b, slots, globals);
}

export async function meetPage(env, cfg, slots, globals) {
  const rows = await env.DB.prepare(`SELECT p.*, l.slug AS link_slug FROM meet_profiles p LEFT JOIN managed_links l ON l.id=p.managed_link_id WHERE p.status='published' ORDER BY p.sort_order LIMIT 12`).all();
  const brand = brandName(cfg);
  let b = `<div class="page-intro"><span class="eyebrow">PARTNER DIRECTORY</span><h1>Meet People</h1><p class="sub">Profiles supplied by our advertising partners.</p></div><div class="disc"><strong>Sponsored content.</strong> The profiles below are provided by our advertising partners. ${esc(brand)} does not operate a dating service and stores no photos. Tapping a profile opens the partner's website.</div>`;
  b += slotHtml(slots['MP01-TOP']);
  b += `<div class="grid">`;
  (rows.results || []).forEach((p, i) => {
    b += `<article class="card prof"><div class="mono" aria-hidden="true">${esc((p.display_name || '?').charAt(0))}</div><h3>${esc(p.display_name)}</h3><p class="meta">${esc(p.age)} · ${esc(p.city)}</p><p>${esc(p.introduction)}</p><a class="pbtn" href="/go/${esc(p.link_slug || '')}?p=MP-${esc(p.id)}" rel="sponsored noopener" target="_blank">View partner profile</a><p class="opens">Sponsored · Opens partner platform</p></article>`;
    if (i === 3) b += slotHtml(slots['MP02-FEED-01']);
    if (i === 9) b += slotHtml(slots['MP03-FEED-02']);
  });
  b += `</div>` + slotHtml(slots['MP04-BOTTOM']);
  return siteShell(cfg, 'Meet People — Sponsored', b, slots, globals);
}

export async function callPage(env, cfg, slots, globals) {
  const rows = await env.DB.prepare(`SELECT p.*, lv.slug AS vslug, lw.slug AS wslug, lm.slug AS mslug FROM call_profiles p LEFT JOIN managed_links lv ON lv.id=p.video_link_id LEFT JOIN managed_links lw ON lw.id=p.voice_link_id LEFT JOIN managed_links lm ON lm.id=p.message_link_id WHERE p.status='published' ORDER BY p.sort_order LIMIT 12`).all();
  const brand = brandName(cfg);
  let b = `<div class="page-intro"><span class="eyebrow">PARTNER DIRECTORY</span><h1>Call Me</h1><p class="sub">Calling and messaging options provided by our partners.</p></div><div class="disc"><strong>Sponsored content.</strong> Calls and messages happen on our partner's platform, not on ${esc(brand)}. ${esc(brand)} provides no calling service. Each button opens the partner's website.</div>`;
  b += slotHtml(slots['CM01-TOP']);
  b += `<div class="grid">`;
  (rows.results || []).forEach((p, i) => {
    const btn = (on, slug, label, cls, act) => on && slug ? `<a class="pbtn ${cls}" href="/go/${esc(slug)}?p=CM-${act}-${esc(p.id)}" rel="sponsored noopener" target="_blank">${label}</a><p class="opens">Opens partner platform</p>` : '';
    b += `<article class="card prof"><div class="mono" aria-hidden="true">${esc((p.display_name || '?').charAt(0))}</div><h3>${esc(p.display_name)}</h3><p class="meta">${esc(p.age)} · ${esc(p.city)}</p><p>${esc(p.introduction)}</p>` +
      btn(p.video_enabled, p.vslug, 'Video Call', 'pri', 'VIDEO') + btn(p.voice_enabled, p.wslug, 'Voice Call', '', 'VOICE') + btn(p.message_enabled, p.mslug, 'Message', 'dark', 'MESSAGE') + `</article>`;
    if (i === 3) b += slotHtml(slots['CM02-FEED-01']);
    if (i === 9) b += slotHtml(slots['CM03-FEED-02']);
  });
  b += `</div>` + slotHtml(slots['CM04-BOTTOM']);
  return siteShell(cfg, 'Call Me — Sponsored', b, slots, globals);
}

export function ageGatePage(cfg, next) {
  const safeNext = typeof next === 'string' && next.startsWith('/') && !next.startsWith('//') ? next : '/';
  const brand = brandName(cfg);
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><link rel="icon" href="/favicon.svg" type="image/svg+xml"><meta name="theme-color" content="#fcfbf9">${THEME_HEAD}<title>18+ · ${esc(brand)}</title><meta name="51ccd9502d035bffcc4a157dc0b065c25e4328eb" content="51ccd9502d035bffcc4a157dc0b065c25e4328eb"><link rel="stylesheet" href="/assets/site.css?v=7"></head><body><main class="gate"><div class="gate-tools">${THEME_BUTTON}</div><p class="logo"><span>${esc(brand)}</span><small>AN INDEPENDENT FICTION JOURNAL</small></p><p class="eyebrow">AN ADULT READING EXPERIENCE</p><h1>${esc(ageGateTitle(cfg))}</h1><p>${esc(cfg.age_gate_copy || 'This website contains adult-oriented fictional content and is intended exclusively for adults aged 18 or older.')}</p><form method="post" action="/18-plus/"><input type="hidden" name="next" value="${esc(safeNext)}"><button class="btn" type="submit">I am 18 or older — Enter</button></form><a class="exit" href="https://www.google.com" rel="noopener noreferrer">I am under 18 — Leave</a><p class="meta" style="margin-top:20px">By continuing, you confirm that you meet the applicable age requirement. Privacy · Terms · Content policy.</p></main></body></html>`;
}

export function hasAgeCookie(request) {
  const raw = request.headers.get('Cookie') || '';
  return raw.split(';').some((part) => part.trim() === 'vage=1');
}
