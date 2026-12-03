import json
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]

def q(s): return "'" + str(s).replace("'", "''") + "'"
out = []
# config
for k, v in [('site_name','AFTERWORD'), ('tagline','Some stories never really end.'), ('cache_version','1'),
             ('age_gate_title','A quieter place for grown-up stories'),
             ('age_gate_copy','This website contains adult-oriented fictional content and is intended exclusively for adults aged 18 or older.')]:
    out.append(f"INSERT OR REPLACE INTO config(key,value) VALUES({q(k)},{q(v)});")
# categories
cats = [('Contemporary Romance','contemporary-romance','Modern love, desire and second chances.','classic'),
        ('Romantic Suspense','romantic-suspense','Attraction with a thread of danger.','statement'),
        ('Mystery & Desire','mystery-desire','Secrets first. Answers later.','journal'),
        ('Gothic Fiction','gothic-fiction','Old houses, long shadows, slow longing.','minimal'),
        ('Psychological Fiction','psychological-fiction','The mind is the most intimate room.','serial'),
        ('Historical Romance','historical-romance','Love letters from other centuries.','journal'),
        ('Relationship Drama','relationship-drama','Real people, complicated hearts.','statement'),
        ('LGBTQ+ Adult Fiction','lgbtq-fiction','Every kind of love, told well.','typographic')]
for i,(n,s,d,t) in enumerate(cats):
    out.append(f"INSERT OR IGNORE INTO categories(id,name,slug,description,treatment,sort_order) VALUES({q('cat-'+s)},{q(n)},{q(s)},{q(d)},{q(t)},{i});")
# publishers (placeholders — owner renames when wiring real networks)
for pid, name, typ in [('pub-a','Publisher A','smartlink'), ('pub-b','Publisher B','smartlink'), ('pub-c','Publisher C','dating_partner')]:
    out.append(f"INSERT OR IGNORE INTO publishers(id,name,publisher_type,status,created_at) VALUES({q(pid)},{q(name)},{q(typ)},'active',datetime('now'));")
# ad slots registry
slots = []
def S(key, page, fmt, pos, cap=None):
    slots.append((key, page, fmt, pos, cap))
for p in ['P01','P02','P03','P04','P05','P06','P07']:
    S(f'{p}-TOP', p.lower(), 'display', 'top')
    S(f'{p}-IN-01', p.lower(), 'native', 'after_section_1')
    S(f'{p}-IN-02', p.lower(), 'native', 'after_section_2')
    S(f'{p}-BOTTOM', p.lower(), 'display', 'bottom')
    S(f'{p}-STICKY', p.lower(), 'sticky', 'viewport_bottom')
S('P01-SOCIAL','p01','social_bar','overlay',1); S('P01-POP','p01','popunder','interaction',1)
S('P02-PUSH','p02','in_page_push','after_section_2',1)
S('INT-SESSION','global','interstitial','next_part_navigation',1)
for k, f, pos in [('H01-HERO','display','after_hero'),('H02-LATEST','native','after_latest'),('H03-CATEGORY','display','after_categories'),
                  ('H04-POPULAR','native','after_popular'),('H05-EDITOR','display','after_editor'),('H06-AUTHOR','native','after_authors'),
                  ('H07-FOOTER','display','before_footer'),('H-STICKY','sticky','viewport_bottom'),('H-SOCIAL','social_bar','overlay')]:
    S(k, 'home', f, pos, 1 if f=='social_bar' else None)
for pre, page in [('L','listing'), ('MP','meet'), ('CM','call')]:
    S(f'{pre}01-TOP' if pre!='L' else 'L01-TOP', page, 'display', 'top')
    S(f'{pre}02-FEED-01' if pre!='L' else 'L02-FEED-01', page, 'native', 'after_card_4')
    S(f'{pre}03-FEED-02' if pre!='L' else 'L03-FEED-02', page, 'native', 'after_card_10')
    S(f'{pre}04-BOTTOM' if pre!='L' else 'L04-BOTTOM', page, 'display', 'before_pagination')
    S(f'{pre}05-STICKY' if pre!='L' else 'L-STICKY', page, 'sticky', 'viewport_bottom')
    S(f'{pre}06-SOCIAL' if pre!='L' else 'L-SOCIAL', page, 'social_bar', 'overlay', 1)
for key, page, fmt, pos, cap in slots:
    capsql = str(cap) if cap else 'NULL'
    out.append(f"INSERT OR IGNORE INTO ad_slots(id,slot_key,page_type,format,position_key,session_cap,created_at) VALUES({q('slot-'+key.lower())},{q(key)},{q(page)},{q(fmt)},{q(pos)},{capsql},datetime('now'));")
# managed links + smartlink buttons (demo destinations — owner replaces in admin)
btns = [('P01-SMART-01','smart-01','pub-a','Premium Stories — Partner Offer','coral',1),
        ('P06-SMART-02','smart-02','pub-b','Continue the Night — Partner Offer','outline',2),
        ('P07-SMART-03','smart-03','pub-c','Meet Your Next Story — Partner Offer','dark',3)]
for placement, slug, pub, label, style, order in btns:
    out.append(f"INSERT OR IGNORE INTO managed_links(id,slug,publisher_id,destination_url,allowed_hostname,link_type,status,created_at,updated_at) VALUES({q('link-'+slug)},{q(slug)},{q(pub)},'https://example.com/{slug}','example.com','story_smartlink','active',datetime('now'),datetime('now'));")
    out.append(f"INSERT OR IGNORE INTO smartlink_buttons(id,placement_id,button_label,description,publisher_id,managed_link_id,style_variant,enabled,sort_order) VALUES({q('btn-'+slug)},{q(placement)},{q(label)},'Sponsored. Opens our partner\u2019s website.',{q(pub)},{q('link-'+slug)},{q(style)},1,{order});")
# sample Meet People profiles (DEMO data — replace with the publisher's real feed)
meet = [('Sofia',27,'Lisbon','Bookshop romantic who believes in slow evenings and long conversations.'),
        ('Amara',31,'London','Gallery curator. Ask me about the painting I cannot stop thinking about.'),
        ('Elena',29,'Madrid','Flamenco on Fridays, quiet museums on Sundays.'),
        ('Priya',26,'Mumbai','Film editor who falls for good dialogue first.'),
        ('Nadia',33,'Dubai','Architect. I design rooms; I am still designing my love story.'),
        ('Clara',28,'Paris','Pastry chef — my love language is a warm croissant at midnight.'),
        ('Yuki',30,'Tokyo','Jazz pianist looking for someone who listens between the notes.'),
        ('Ingrid',35,'Stockholm','Sailor in summer, novelist in winter.')]
for i,(n,a,c,intro) in enumerate(meet):
    slug = f'meet-demo-{i+1}'
    out.append(f"INSERT OR IGNORE INTO managed_links(id,slug,publisher_id,destination_url,allowed_hostname,link_type,status,created_at,updated_at) VALUES({q('link-'+slug)},{q(slug)},'pub-c','https://example.com/{slug}','example.com','meet_profile','active',datetime('now'),datetime('now'));")
    out.append(f"INSERT OR IGNORE INTO meet_profiles(id,display_name,age,city,introduction,publisher_id,managed_link_id,source_reference,age_verified_at,sort_order,status,created_at,updated_at) VALUES({q('meet-'+str(i+1))},{q(n)},{a},{q(c)},{q(intro)},'pub-c',{q('link-'+slug)},'DEMO — replace with publisher feed',datetime('now'),{i},'published',datetime('now'),datetime('now'));")
# sample Call Me profiles (DEMO data)
call = [('Sofia',27,'Lisbon','Warm voice, unhurried conversation. Evenings are my favourite.'),
        ('Amara',31,'London','Witty, calm, and a wonderful listener.'),
        ('Elena',29,'Madrid','Stories, laughter, and a little mystery.'),
        ('Priya',26,'Mumbai','Soft-spoken film lover; midnight calls welcome.'),
        ('Nadia',33,'Dubai','Confident, kind, endlessly curious about people.'),
        ('Clara',28,'Paris','French accent, Paris stories, zero rush.')]
for i,(n,a,c,intro) in enumerate(call):
    ids = {}
    for action in ['video','voice','message']:
        slug = f'call-demo-{i+1}-{action}'
        ids[action] = 'link-' + slug
        out.append(f"INSERT OR IGNORE INTO managed_links(id,slug,publisher_id,destination_url,allowed_hostname,link_type,status,created_at,updated_at) VALUES({q(ids[action])},{q(slug)},'pub-c','https://example.com/{slug}','example.com','call_{action}','active',datetime('now'),datetime('now'));")
    out.append(f"INSERT OR IGNORE INTO call_profiles(id,display_name,age,city,introduction,publisher_id,video_link_id,video_enabled,voice_link_id,voice_enabled,message_link_id,message_enabled,source_reference,age_verified_at,sort_order,status,created_at,updated_at) VALUES({q('call-'+str(i+1))},{q(n)},{a},{q(c)},{q(intro)},'pub-c',{q(ids['video'])},1,{q(ids['voice'])},1,{q(ids['message'])},1,'DEMO — replace with publisher feed',datetime('now'),{i},'published',datetime('now'),datetime('now'));")
(ROOT / 'db' / 'seed.sql').write_text('\n'.join(out) + '\n', encoding='utf-8')
print(f"seed.sql: {len(out)} statements")
