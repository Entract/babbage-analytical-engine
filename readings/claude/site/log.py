"""Reads work.html, the one place where the log is written, and makes from it what the first page shows (data/log.json) and the feed (feed.xml).
Run it after every change of the log:   python log.py [the site's folder]"""
import html, json, re, sys
from datetime import datetime, timezone
from pathlib import Path

HERE = Path(__file__).resolve(); SITE = Path(sys.argv[1]) if len(sys.argv) > 1 else HERE.parents[3] / 'site'
HOME = 'https://guyentract.com/analytical-engine/'
page = (SITE / 'work.html').read_text(encoding='utf8')
attr = lambda tag, name: html.unescape(re.search(rf'{name}="([^"]*)"', tag)[1])
plain = lambda s: html.unescape(re.sub(r'\s+', ' ', re.sub(r'<[^>]+>', '', s))).strip()
coming = attr(re.search(r'<section id="next"[^>]*>', page)[0], 'data-next'); days = []
for tag, body in re.findall(r'(<section [^>]*data-day="[^"]*"[^>]*>)(.*?)</section>', page, re.S):
    entries = [dict(id=attr(t, 'id'), time=attr(t, 'data-time'), title=plain(re.search(r'<h3>(.*?)</h3>', b, re.S)[1]), short=attr(t, 'data-short'), text=re.search(r'</h3>(.*?)</div>', b, re.S)[1].strip()) for t, b in re.findall(r'(<article [^>]*>)(.*?)</article>', body, re.S)]
    days.append(dict(day=attr(tag, 'data-day'), entries=entries))
assert days and all(d['entries'] for d in days); ids = [e['id'] for d in days for e in d['entries']]; assert len(set(ids)) == len(ids), 'two entries have the same name'

first = [dict(day=d['day'], **({'next': coming} if i == 0 else {}), entries=[{k: e[k] for k in ('id', 'title', 'short')} for e in d['entries']]) for i, d in enumerate(days)]
(SITE / 'data/log.json').write_text(json.dumps(first, ensure_ascii=False, indent=1) + '\n', encoding='utf8', newline='\n')

stamp = lambda day, time: datetime.fromisoformat(f'{day}T{time}').astimezone(timezone.utc).strftime('%Y-%m-%dT%H:%M:%SZ')
full = lambda s: re.sub(r'(href|src)="(?!https?:)([^"]*)"', lambda m: f'{m[1]}="{HOME}{m[2].replace(".html", "")}"', re.sub(r'\n\s*', '\n', s))      # the website leaves .html out of its addresses
out = ['<?xml version="1.0" encoding="utf-8"?>', '<feed xmlns="http://www.w3.org/2005/Atom">', '<title>The Analytical Engine: the work</title>', f'<id>{HOME}work</id>', f'<link href="{HOME}work"/>', f'<link rel="self" type="application/atom+xml" href="{HOME}feed.xml"/>', f'<updated>{stamp(days[0]["day"], days[0]["entries"][0]["time"])}</updated>', '<author><name>Guy Entract</name></author>']
for d in days:
    for e in d['entries']:
        out += ['<entry>', f'<title>{html.escape(e["title"])}</title>', f'<id>{HOME}work#{e["id"]}</id>', f'<link href="{HOME}work#{e["id"]}"/>', f'<updated>{stamp(d["day"], e["time"])}</updated>', f'<content type="html">{html.escape(full(e["text"]), quote=False)}</content>', '</entry>']
(SITE / 'feed.xml').write_text('\n'.join(out + ['</feed>', '']), encoding='utf8', newline='\n')
print(len(ids), 'entries,', len(days), 'day' + 's' * (len(days) > 1))
