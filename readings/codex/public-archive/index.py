"""Export only the public catalogue metadata. Python 3.11+, no network or private photos."""
import argparse
from collections import Counter
import hashlib
import json
from pathlib import Path
import re

EXPORT = 'smg_document_records_all_09_04_2025.json'
DIGEST = '33e7bd6d1c77ba4934e84af218fe7508c9ccb65eb9b447c6572b5d44f48d43c6'
LICENCE = 'CC BY-NC-SA 4.0'

def records(path):
    """Stream the pinned top-level array, including records that straddle a chunk."""
    dec = json.JSONDecoder()
    with path.open(encoding='utf-8-sig') as file:
        buf = file.read(1048576).lstrip()
        assert buf[0] == '['
        ix = 1
        while True:
            while ix < len(buf) and buf[ix] in ' \t\r\n,':
                ix += 1
            if ix < len(buf) and buf[ix] == ']':
                assert not buf[ix+1:].strip() and not file.read(1)
                return
            try:
                row, ix = dec.raw_decode(buf, ix)
            except ValueError:
                more = file.read(1048576)
                if not more:
                    raise
                buf = buf[ix:] + more
                ix = 0
                continue
            yield row


def reference(row):
    ids = row.get('identifier') or []
    return next((i['value'] for i in ids if i.get('primary')), ids[0].get('value', '') if ids else '')


def key(ref):
    return [(0, int(x)) if x.isdigit() else (1, x) for x in ref.split('/')]


def status(r, children):
    if r['restricted']:
        return 'rights'
    if r['images']:
        return 'listed'
    if children[r['n']]:
        return 'group'
    if r['n'] in ('BAB/F/067/1', 'BAB/F/067/2', 'BAB/F/071/1', 'BAB/F/071/2'):
        return 'parent'
    if r['title'].startswith(('No sheet', 'Number no longer in use')):
        return 'unused'
    if r['n'] == 'BAB/S/1/11':
        return 'absent'
    return 'enquire'



def catalogue(path):
    with path.open('rb') as f:
        if hashlib.file_digest(f,'sha256').hexdigest()!=DIGEST:
            raise ValueError(f'Check version. Expected {EXPORT}')
    raw={}
    for count,doc in enumerate(records(path),1):
        ref=reference(doc)
        if ref=='BAB' or ref.startswith('BAB/'):
            if ref in raw:
                raise ValueError(ref)
            raw[ref]=doc
    assert count==77409 and len(raw)==1467
    refs={d['@admin']['uid']:n for n,d in raw.items()}
    assert len(refs)==len(raw)
    output=[]
    for n in sorted(raw,key=key):
        doc=raw[n]
        parents=[refs[p['@admin']['uid']] for p in doc.get('parent',[])]
        assert len(parents)<=1
        images=doc.get('multimedia') or []
        licences=[i['legal']['rights'] for i in images]
        count=sum(len(r)==1 and r[0].get('licence')==LICENCE for r in licences)
        dates=doc.get('creation',{}).get('date',[])
        date=next((d['value'] for a in dates for d in a.get('note',[])), dates[0].get('value','') if dates else '')
        output.append(dict(n=n,uid=doc['@admin']['uid'],title=doc['summary']['title'],date=date,
                           parent=parents[0] if parents else '',images=count,restricted=len(images)-count))
    children=Counter(r['parent'] for r in output)
    for row in output:
        row['state']=status(row,children)
    verify(output)
    return output


def verify(rows):
    assert len(rows)==len({r['n'] for r in rows})==len({r['uid'] for r in rows})==1467
    by_ref={r['n']:r for r in rows}
    assert Counter(r['state'] for r in rows)==dict(listed=1270,rights=2,group=124,parent=4,unused=8,absent=1,enquire=58)
    assert sum(r['images'] for r in rows)==7465 and sum(r['restricted'] for r in rows)==2
    for row in rows:
        assert set(row)=={'n','uid','title','date','parent','images','restricted','state'}
        assert re.fullmatch(r'aa[0-9]+',row['uid'])
        assert not row['parent'] or row['parent'] in by_ref
        assert '://' not in str(row) and 'jpg' not in row['title'].lower()
    for n in ('BAB/A/093','BAB/A/094'):
        assert by_ref[n]['state']=='group'
        assert [r['images'] for r in rows if r['parent']==n]==[1,1]
    assert {r['n'] for r in rows if r['restricted']}=={'BAB/A/042','BAB/A/053'}
    for series,count in [('F',2202),('S',4110),('P',49)]:
        assert sum(r['images'] for r in rows if r['n'].startswith('BAB/'+series+'/'))==count


if __name__=='__main__':
    args=argparse.ArgumentParser(description=__doc__)
    args.add_argument('index',type=Path)
    args.add_argument('--export',type=Path,help='Rebuild from the complete museum JSON')
    a=args.parse_args()
    if a.export:
        rows=catalogue(a.export)
        lines=[json.dumps(r,ensure_ascii=False,separators=(',',':')) for r in rows]
        a.index.write_text('[\n'+',\n'.join(lines)+'\n]\n',encoding='utf-8',newline='\n')
    verify(json.loads(a.index.read_text(encoding='utf-8')))
    print('Verified 1,467 records and 7,467 photograph references.')
