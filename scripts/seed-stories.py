import re
from pathlib import Path

def q(s): return "'" + str(s).replace("'", "''") + "'"
def slugify(s): return re.sub(r'[^a-z0-9]+', '-', s.lower()).strip('-')

ROOT = Path(__file__).resolve().parents[1]

TEMPLATES = {'the-hours-between-us': 'classic', 'letters-never-sent': 'journal'}
FEATURED = {'the-hours-between-us': 1, 'letters-never-sent': 0}
out = []
for path in sorted((ROOT / 'content').glob('*.md')):
    text = path.read_text(encoding='utf-8')
    meta = {}
    for line in text.splitlines():
        m = re.match(r'^(Title|Author|Category|Description|Reading time):\s*(.+)$', line)
        if m: meta[m.group(1)] = m.group(2).strip()
        if line.startswith('## Part'): break
    slug = slugify(meta['Title'])
    cat_slug = slugify(meta['Category'])
    auth_id = 'auth-' + slugify(meta['Author'])
    sty_id = 'sty-' + slug
    mins = int(re.search(r'\d+', meta.get('Reading time', '25')).group())
    out.append(f"INSERT OR IGNORE INTO authors(id,name) VALUES({q(auth_id)},{q(meta['Author'])});")
    parts = re.split(r'^## Part (\d+) — (.+)$', text, flags=re.M)
    # parts: [pre, n1, title1, body1, n2, title2, body2, ...]
    total_words = 0
    part_sql = []
    for i in range(1, len(parts), 3):
        n = int(parts[i]); heading = parts[i+1].strip(); body = parts[i+2]
        sections = [s.strip() for s in re.split(r'^§$', body, flags=re.M)]
        while len(sections) < 3: sections.append('')
        wc = sum(len(s.split()) for s in sections[:3])
        total_words += wc
        part_sql.append(f"INSERT OR REPLACE INTO story_parts(id,story_id,page_number,heading,section_1,section_2,section_3,word_count) VALUES({q('prt-' + slug + '-' + str(n))},{q(sty_id)},{n},{q(heading)},{q(sections[0])},{q(sections[1])},{q(sections[2])},{wc});")
    out.append(f"INSERT OR REPLACE INTO stories(id,title,slug,description,author_id,category_id,cover_template,reading_time_minutes,word_count,status,featured,published_at,created_at,updated_at) VALUES({q(sty_id)},{q(meta['Title'])},{q(slug)},{q(meta['Description'])},{q(auth_id)},{q('cat-' + cat_slug)},{q(TEMPLATES.get(slug, 'classic'))},{mins},{total_words},'published',{FEATURED.get(slug, 0)},datetime('now'),datetime('now'),datetime('now'));")
    out.extend(part_sql)
    print(f"{meta['Title']}: {total_words} words, 7 parts")
(ROOT / 'db' / 'seed-stories.sql').write_text('\n'.join(out) + '\n', encoding='utf-8')
print(f"seed-stories.sql written: {len(out)} statements")
