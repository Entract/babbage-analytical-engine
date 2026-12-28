"""Rebuild or check the public reading guide from the catalogue and observations.

Use python -B evidence.py SITE. Pass --write to regenerate the page.
No external requests. Study size counts the copies available for reading.
"""
from argparse import ArgumentParser
from html import escape as e
import json
from pathlib import Path
import re

HERE=Path(__file__).parent
MUSEUM='https://collection.sciencemuseumgroup.org.uk/documents/'


def read(site):
    catalogue=json.loads((site/'data/catalogue.json').read_bytes())
    views=json.loads((site/'data/study.json').read_bytes())
    records={r['n'][4:]:r for r in catalogue}
    meta=json.loads((HERE/'guide.json').read_bytes())
    assert len(records)==1467 and len(views)==451
    for name,ids in views.items():
        assert records[name]['state']=='listed'
        assert ids==sorted(set(ids))
        assert all(type(i)==int and 1<=i<=records[name]['images'] for i in ids)
    assert sum(map(len,views.values()))==927
    assert sum(r['images']-len(views.get(k,[])) for k,r in records.items())==6538
    assert sum(len(v)==records[k]['images'] for k,v in views.items())==447
    assert sum(r['images'] for r in records.values() if r['state']=='rights')==0
    assert set(meta['dates'])=={k for k,r in records.items() if 'dateValue' in r}
    for ref,(day,reason) in meta['dates'].items():
        assert day==records[ref]['dateValue']
        view=int(re.search(r'view (\d+)',reason)[1])
        assert view in views[ref]
    for g in meta['routes']:
        assert re.fullmatch('[a-z]+',g['slug'])
        for name,i,label in g['sources']:
            if i:
                assert i in views[name], (g['title'],name,i)
            else:
                assert records[name]['state'] in ('elsewhere','rights')
            assert label and re.fullmatch(r'[A-Z](?:/\d+)+',name)
    assert len(set(q['slug'] for q in meta['routes']))==len(meta['routes'])==12
    return records,meta


def make(site):
    records,meta=read(site)

    def museum(key,title):
        return f'<a href="{MUSEUM}{records[key]["uid"]}">{e(title)}</a>'

    def archive(key,title):
        assert key in records
        return f'<a href="archive.html#ref={key}">{e(title)}</a>'

    def route(g):
        rows=[]
        for key,view,label in g['sources']:
            where='View '+str(view) if view else 'Record'
            rows.append(f'<li>{archive(key,key)} <span>{where}</span> {museum(key,label)}</li>')
        return ('<details id="'+g['slug']+'"><summary>'+e(g['title'])+'</summary>'
                '<div class="papertrail"><p>'+e(g['note'])+'</p><ul>'+'\n'.join(rows)+'</ul></div></details>')

    def day(ref,stamp,reading):
        note=e(records[ref]['date'])
        anchor='date-'+ref.replace('/','-')
        return (f'<details id="{anchor}"><summary><span>{e(ref)}</span><b>{note}</b><span>{stamp}</span></summary>'
                f'<p>{e(reading)} {museum(ref,"Museum record")} · {archive(ref,"Index entry")}</p></details>')

    return f"""<!doctype html>
<html lang="en-GB">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Finding the drawings · The Analytical Engine</title>
<meta name="description" content="A drawing filed under another number, two dates on one sheet and a notebook numbered twice. Follow the evidence for reconstructing Babbage’s engine.">
<link rel="canonical" href="https://guyentract.com/analytical-engine/evidence">
<link rel="icon" href="favicon.svg" type="image/svg+xml">
<meta property="og:image" content="https://guyentract.com/analytical-engine/pictures/share.jpg">
<meta name="theme-color" content="#e9e9e2">
<link rel="preload" href="fonts/old-standard.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="css/site.css">
<link rel="stylesheet" href="css/papers.css">
<link rel="stylesheet" href="css/evidence.css">
<script type="module" src="js/evidence.js"></script>
</head>
<body class="folio evidence">
<a class="skip" href="#content">Skip to content</a>
<header class="mast"><a href="./">The Analytical Engine</a>
<nav aria-label="Pages"><a href="drawings.html">Drawings</a><a href="multiply.html">Machines</a><a href="work.html">Work</a><a href="notes.html">Notes</a><a href="archive.html">Archive</a></nav></header>
<main id="content">
  <div class="front">
    <div><p class="rubric">A guide to the papers &nbsp; / &nbsp; 28 December 2026</p>
      <h1>Finding the drawings</h1>
      <p>Drawing 28 seemed to be missing. It had a number, a date and a title. The photograph turned up under drawing 27.</p>
    </div>
    <a class="engraving" href="drawings.html#plate-08"><img src="pictures/small/plate-08.webp" width="900" alt="The wheels of the mill in the plates published in 1889"><span>Plate VIII &nbsp; · &nbsp; The published drawing</span></a>
  </div>
  <nav class="chapter-nav" aria-label="On this page">
    <a href="#guides">Follow the clues</a><a href="#dates">Conflicting dates</a><a href="#enquire">Still missing</a><a href="archive.html">Search all 1,467 records →</a>
  </nav>
  <section id="guides" class="guide-chapter">
    <div><p class="rubric">Twelve paths through the archive</p><h2>One number leads to another</h2>
      <p>Open a subject. Follow a reference to our index or the description to the museum. View numbers count the photographs from one in the museum’s April 2025 export. The museum’s own viewer may show them in a different order.</p>
      <p>The numbers on the pages are a better guide. The early sketch book called Volume I in an index of subjects appears in the catalogue as {museum("S/1/13","XIII")}. Three references lead to the right pages there. You can check the reasoning below.</p>
      <p><a href="turns.html">See two extra turns</a> in an 1837 division or <a href="divide.html">follow the selector</a> through the experiments of 1840.</p></div>
    <div class="trail-list">
      {chr(10).join(route(g) for g in meta['routes'])}
    </div>
  </section>
  <section id="dates" class="guide-chapter">
    <div><p class="rubric">Reading the inscription</p><h2>Which date?</h2>
      <p>For 664 records the export gives a single day both in words and in a separate date field. Twelve disagree. The other 803 entries fall outside that comparison. Open a row to compare each pair with our reading of the photograph.</p>
      <p>There is an extra clue in the tool notebook. The last of the twelve gives a weekday. 20 September 1857 was a Sunday. 20 November was a Friday. Two of the other pencil dates are still difficult to read.</p>
      <p><a href="archive.html#trail=dates">See the twelve in the catalogue</a></p></div>
    <div class="date-list">
      <div class="key"><span>Record</span><span>Written date</span><span>Date field</span></div>
      {chr(10).join(day(ref,*info) for ref,info in meta['dates'].items())}
    </div>
  </section>
  <section id="enquire" class="guide-chapter">
    <div><p class="rubric">Photographs and permissions</p><h2>Still to find</h2>
      <p>We know where to look for two drawings that the export lists without an open image licence. We have asked the museum about research access to {museum("A/042","Sketch 13")}, the {museum("A/053","centres for Sketch 14")} and the small additional sheet mentioned there. The library’s reply could help us place the locks and the shafts.</p>
      <p>One further record questions whether {museum("S/1/11","Sketch Book XI")} reached the collection. We count that separately.</p>
      <p><a href="archive.html#trail=first">The five outstanding references from our first survey</a></p></div>
    <div>
      <h3>58 records with no photograph of their own</h3>
      <p>After allowing for groups, unused numbers, the doubtful volume and four sheets under parent records, we checked the remaining records against the museum pages. Four could be followed elsewhere.</p>
      <ul class="findings">
        <li>{archive("A/028","A/028")} is the second photograph of {museum("A/027","A/027")} in the export. The number is written at the top left.</li>
        <li>{archive("W/002/1","W/002/1")} and {archive("W/002/2","W/002/2")} share the five photographs of {museum("W/002","W/002")}.</li>
        <li>{archive("W/003","W/003")} points to the lists {museum("R/003","R/003")} and {museum("R/004","R/004")}.</li>
      </ul>
      <h3>54 still without a located image</h3>
      <p>Of these, four concern Charles Babbage’s Analytical Engine directly. We are looking for {museum("A/143","a general arrangement")}, {museum("D/015","a later frame and selectors")}, {museum("L/003","a program")} and {museum("X/010","a sheet on the carry")}.</p>
      <p>Another 34 concern Difference Engine No. 1, thirteen concern No. 2, one concerns Henry’s mill and two concern the universal machine tool. A group can describe one drawing on several sheets. A missing image does not tell us that a drawing is lost.</p>
      <p><a href="archive.html#trail=gaps">Check the 54 references</a> &nbsp;·&nbsp; <a href="archive.html#trail=elsewhere">The four to follow elsewhere</a></p>
    </div>
  </section>
  <section id="trial" class="guide-chapter">
    <div><p class="rubric">What we have examined</p><h2>Start with the plan</h2>
      <p>For our 1840 experiment we first confined the test to eleven views, including the {museum("A/082","plan")}, {museum("A/083","elevation")} and {museum("A/084","supplement")}. We wrote down the contact test before reopening the later objections and worked examples. We had already encountered some of the objections in the archive.</p>
      <p><a href="divide.html#sources">What changed after the test?</a></p></div>
    <div>
      <h3>How much is available?</h3>
      <p>The 1,467 records in this collection list 7,467 photographs. We have 927 study copies across 451 records. For another 6,538 views we have small previews to help locate a page. The remaining two are the subjects of the enquiry above. These totals count views, including details and reverses. They cannot tell us how many drawings have survived or how many inscriptions we can read.</p>
      <p>Our <a href="archive.html">index</a> can show the size of copy available for research. This tells us where to look next. Most photographs still await a close reading.</p>
      <p>Titles and dates are CC0. Other catalogue text © The Board of Trustees of the Science Museum, <a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a>. See the <a href="https://coimages.sciencemuseumgroup.org.uk/datasets/index.html">Science Museum Group dataset</a> and each record for individual terms. This guide links to the museum. Its illustration comes from the public-domain plates published in 1889.</p>
      <p><a href="https://github.com/Entract/babbage-analytical-engine/blob/main/reports/analytical-engine-sources.md">Source notes and further leads</a> &nbsp;·&nbsp; <a href="#content">Back to the top ↑</a></p>
    </div>
  </section>
</main>
</body>
</html>
"""


if __name__=='__main__':
    args=ArgumentParser(description=__doc__)
    args.add_argument('site',type=Path)
    args.add_argument('--write',action='store_true')
    a=args.parse_args()
    page=make(a.site)
    out=a.site/'evidence.html'
    if a.write:
        out.write_text(page,encoding='utf-8',newline='\n')
    assert out.read_text(encoding='utf-8')==page
    print('Twelve trails and twelve dated comparisons match the guide.')
