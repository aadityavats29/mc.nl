"""One-off content migration (Dec 2026): homepage hero -> IMG_3239 crops, and the
Gallery becomes before/after pairs. Updates an EXISTING database in place
(keeps every other Studio edit). Usage: python3 migrate-2026-12.py data/mc.db"""
import sqlite3, json, sys, re, datetime
DB = sys.argv[1]
now = datetime.datetime.now(datetime.timezone.utc).replace(tzinfo=None).isoformat(timespec='milliseconds') + 'Z'
con = sqlite3.connect(DB)
ts = open('src/data/gallery-pairs.ts', encoding='utf-8').read()
pairs = []
for m in re.finditer(r'\{ id: "([^"]+)", label: "([^"]*)",\s*before: (\{.*?\}),\s*after: (\{.*?\}) \}', ts, re.S):
    def obj(t):
        t = re.sub(r'(?<=[{,] )(\w+):', r'"\1":', t)
        return json.loads(t)
    pairs.append({'id': m.group(1), 'label': m.group(2), 'before': obj(m.group(3)), 'after': obj(m.group(4))})
assert len(pairs) == 14, len(pairs)

def media(id_, w, h, widths, alt, origin, status):
    con.execute("""INSERT OR REPLACE INTO media(id, kind, base, ext, widths, w, h, alt, caption, credit, status,
                   focal_x, focal_y, focal_xm, focal_ym, origin, created_at)
                   VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)""",
                (id_, 'static', '/images/' + id_, 'webp', json.dumps(widths), w, h, alt, '', '', status, 50, 50, 50, 45, origin, now))

hero_alt = 'A client with long, glossy brown layered hair, looking back over her shoulder.'
media('hero-portrait-wide', 2900, 1812, [480, 800, 1200, 1800, 2400], hero_alt, 'Website pages/02. About/Philosophy MC/NEW/IMG_3239.jpeg (landscape crop)', 'ready')
media('hero-portrait-tall', 3200, 4948, [480, 800, 1200, 1800, 2400], hero_alt, 'Website pages/02. About/Philosophy MC/NEW/IMG_3239.jpeg (portrait crop)', 'ready')
for p in pairs:
    for side in ('before', 'after'):
        e = p[side]
        media(e['slug'], e['w'], e['h'], e['widths'], e['alt'], e['source'], 'needs-permission')

def patch(rid, fn):
    row = con.execute('SELECT draft, published FROM records WHERE id = ?', (rid,)).fetchone()
    if not row: print('missing', rid); return
    d = json.loads(row[0]); fn(d)
    pub = None
    if row[1]:
        pub = json.loads(row[1]); fn(pub)
    con.execute('UPDATE records SET draft = ?, published = ?, updated_at = ? WHERE id = ?',
                (json.dumps(d), json.dumps(pub) if pub is not None else None, now, rid))
    print('updated', rid)

def home(d):
    d['hero']['mediaDesktop'] = 'hero-portrait-wide'
    d['hero']['mediaMobile'] = 'hero-portrait-tall'
def gallery(d):
    d['heading'] = 'Before & after'
    d['lede'] = 'Real hair, real clients, no filters: each transformation shown side by side, straight from the Maison Coiffure chair.'
    d['seo']['description'] = 'Before and after: haircuts, curls and colour from Maison Coiffure, with each transformation shown side by side.'
    d['pairs'] = [{'label': p['label'], 'before': p['before']['slug'], 'after': p['after']['slug'], 'visible': True} for p in pairs]
    d['media'] = ['haircut-lob-new', 'ladies-lob', 'gents-texture', 'haircut-layers', 'gents-short', 'philosophy-look']
patch('page:home', home)
patch('page:gallery', gallery)
con.commit(); con.close()
print('migration done')
