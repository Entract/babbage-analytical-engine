"""The drawings page: every sheet as a picture, and both readings as lines that belong to parts.
   python -X utf8 sheets.py [OUT]      (OUT is site)"""
import gzip
from pathlib import Path
import json, os, sys
from PIL import Image
from shapely.geometry import LineString
R = os.path.abspath(os.path.join(os.path.dirname(__file__), '../../..')).replace('\\', '/')+'/'; OUT = sys.argv[1] if len(sys.argv) > 1 else R+'site/'
BOOK, PAGE, SECOND = R+'readings/codex/book-1889/', R+'readings/claude/site/inputs/', R+'readings/codex/reading-codex/plates-1-10/parts.json.gz'
BIG = 'Traced by Astra, and measured by Claude without seeing that tracing.'
SHEETS = [
 dict(id='plan-25', set='engine', file=R+'readings/codex/book-1889/plan-25.jpg', colour=1, title='The whole engine from above', no='General Plan 25', date='6 August 1840', text='The mill stands around the large ring. The store stands along the rack on the right. Babbage had this plan printed in Paris.', read='Its lines are the chalk on the floor of this site. The scale comes from the three feet drawn at the bottom.', credit='Photograph by ArnoldReinhold, Wikimedia Commons, CC BY 4.0', link='https://commons.wikimedia.org/wiki/File:Babbage_Analytical_Engine_Plan_1840_CHM.agr.jpg'),
 dict(id='plate-11', set='carriage', title='The carriage from above', no='Plate 11', date='4 December 1836', text='One storey, for one digit. The carry wheel is in the middle. Towards the top of the sheet are the warning and the row of pins, on the right the toothed sector and the long pinion. The wheels on the left count.', read='Traced by Claude and by Astra, each without seeing the other’s lines, and then compared. The inside of the box with the counterweight is still open.'),
 dict(id='plate-13a', set='carriage', title='The carriage from the side, left half', no='Plate 13', date='4 December 1836', text='The same mechanism cut from top to bottom, one storey for each digit. It gives the heights that can’t be seen from above.', read='Astra traced the cut faces, and both measured the heights.'),
 dict(id='plate-13b', set='carriage', title='The carriage from the side, right half', no='Plate 13', date='4 December 1836', text='The carry wheel cut open, and the warning on the right. The fold of the book runs between the two halves.', read='Astra traced the cut faces, and both measured the heights.'),
 dict(id='plate-12', set='carriage', title='The chain of pins', no='Plate 12', date='4 December 1836', text='Seven storeys of the pins that carry through a row of nines. Where the pins stand in line, each one lifts the next.', read='Compared with the other plates, not traced yet.'),
 dict(id='plate-01', set='wheels', title='A number wheel from above', no='Plate 1', date='1837', text='Forty teeth on the rim, two for each digit, and the figures 0 to 9 twice round. Two arms on the shaft push two lugs inside the wheel. The numbers beside the shaft say how far it is raised or lowered to reach a wheel.', read=BIG),
 dict(id='plate-02', set='wheels', title='The wheels on their shaft', no='Plate 2', date='10 May 1837', text='Four wheels to a storey, cut open. How far the shaft is raised or lowered decides which of the four its arms push.', read=BIG),
 dict(id='plate-03', set='wheels', title='The frame', no='Plate 3', date='10 May 1837', text='Plates, uprights and thin rings, without the wheels.', read=BIG),
 dict(id='plate-04', set='wheels', title='Frame and wheels together', no='Plate 4', date='10 May 1837', text='The wheels of Plate 2 in the frame of Plate 3. A column like this holds four numbers, one digit of each in every storey.', read=BIG),
 dict(id='plate-05', set='wheels', title='The top, with the sign', no='Plate 5', date='10 May 1837', text='The upper end of a column. A rod beside it lifts the arms of the top wheels by themselves. We take those for the wheels that hold the sign, plus or minus.', read=BIG),
 dict(id='plate-06', set='wheels', title='The top again, without letters', no='Plate 6', date='1837', text='The same parts once more. There are four wheels at the top here instead of two, and we don’t know what the second pair is for.', read=BIG),
 dict(id='plate-07', set='wheels', title='The top again, with letters', no='Plate 7', date='1837', text='The letters connect this sheet with Plates 2 to 5. Here too there are four wheels at the top.', read=BIG),
 dict(id='plate-08', set='hand', title='The long wheels from above', no='Plate 8', date='April 1837', text='The large wheel holds a digit. The two small ones take it off, and the two long ones at the bottom hand it on, either to another number or one place up.', read=BIG),
 dict(id='plate-09', set='hand', title='Set to hand a number on', no='Plate 9', date='April 1837', text='The same wheels from the side. The long wheels S are down, so every digit crosses over at its own height.', read=BIG),
 dict(id='plate-10', set='hand', title='Set to move it by one place', no='Plate 10', date='1837 or 1838', text='The long wheels S are raised by about half an inch and now reach the storey above. In one direction every digit moves up one place, in the other it moves down.', read=BIG+' A copy with Babbage’s letters is dated April 1838. Bromley counts the sheet among those of 1837.'),
]
# Plates 1 to 10: the second reader's parts, in plain words. (name, what it does, letter, group)
N = {
 'J': ('Pinion J', 'Twenty teeth, loose on its shaft. Raised or lowered, it reaches one of the four wheels in a storey. In its middle position it touches none of them.', 'J', 'small'),
 'J-shaft': ('Shaft of the pinions J', 'It raises all the pinions J at once and lets each of them turn by itself.', '′J', 'small'),
 'G': ('Pinion G', 'The same as J, on the other side. When a number is handed on, one of the two takes it off a wheel and the other brings it to its new place.', 'G', 'small'),
 'G-shaft': ('Shaft of the pinions G', 'It raises all the pinions G at once and lets each of them turn by itself.', '′G', 'small'),
 'L-fine': ('Long wheel L, fine teeth', 'Twenty-eight teeth, about three inches long, so that the pinion J stays in touch with them at every height.', 'L', 'longl'),
 'L-broad': ('Long wheel L, coarse teeth', 'Twenty-eight again, but larger. Here the two long wheels touch each other, and the number crosses over.', 'L', 'longl'),
 'L-web': ('Long wheel L, inside', 'A tube with a web in it. Fourteen holes go through the web, one for every two teeth.', 'L', 'longl'),
 'L-shaft': ('Shaft of the long wheels L', 'It carries an arm with two pegs in every storey. A mark beside it says + .55 inch. In our model there is only room for 0.52, so we raise it by half an inch. Then its pegs stand in two of the fourteen holes.', '′L', 'longl'),
 'L-pin': ('Cross pin', 'It goes through the shaft of L and holds a collar.', '', 'longl'),
 'L-foot': ('Long wheel L, lower end', 'Coarse teeth at the lower end as well. The wheel S of the storey below reaches them when it is raised.', 'L', 'longl'),
 'L-dogs': ('Arm with two pegs', 'It is fixed to the shaft of L. When its pegs stand in two of the fourteen holes, the long wheel can only turn with its shaft.', 'a', 'longl'),
 'L-pegs': ('Pegs', 'Two pointed pegs, opposite each other.', 'a', 'longl'),
 'S-fine': ('Long wheel S, fine teeth', 'Twenty-eight teeth, about three inches long. The pinion G stays in touch with them at every height.', 'S', 'longs'),
 'S-broad': ('Long wheel S, coarse teeth', 'Twenty-eight larger teeth. When S is down they touch the wheel L of the same storey. When it is raised they touch the one above.', 'S', 'longs'),
 'S-web': ('Long wheel S, inside', 'A tube with a web in it.', 'S', 'longs'),
 'S-shaft': ('Shaft of the long wheels S', 'The long wheels S turn on it.', '′S', 'longs'),
 'S-pin': ('Cross pin', 'It goes through the shaft of S and holds a collar.', '', 'longs'),
 'S-runner': ('Foot of the long wheel S', 'With this foot it rests on its support.', '', 'longs'),
 'b1': ('Lifting post', 'Two posts carry the support of the long wheels S, and raise it.', 'b', 'lift'), 'b2': ('Lifting post', 'Two posts carry the support of the long wheels S, and raise it.', 'b', 'lift'),
 'b1-bush': ('Collar on the lifting post', 'It holds the support.', '', 'lift'), 'b2-bush': ('Collar on the lifting post', 'It holds the support.', '', 'lift'),
 'carrier': ('Support of the long wheels S', 'A plate between the two posts. When they rise, every wheel S rises with it, and all the digits can move one place.', 'c', 'lift'),
 'A8': ('Number wheel', 'Forty teeth, two for each digit. Four of them stand in every storey, so the column holds four numbers.', 'A', 'wheel'),
 'A1': ('Number wheel', 'Forty teeth, two for each digit. The figures 0 to 9 go round it twice.', 'A', 'wheel'),
 'lock': ('Locking teeth', 'Twenty three-cornered teeth. A wedge between them can hold the wheel at its digit. The wedge is not drawn on these plates.', '', 'lock'),
 'dog': ('Lugs inside the wheel', 'Two lugs, half a turn apart. The arms on the shaft push them.', 'b', 'wheel'),
 'shaft': ('Shaft', 'Raised or lowered, it chooses which of the four wheels in every storey its arms push. Turning, it brings those wheels to nought.', '′A', 'arms'),
 'key': ('Key', 'Because of the key, the arms turn with the shaft.', 'c', 'arms'),
 'sleeve': ('Tube of the arms', 'It sits on the shaft and turns with it.', '', 'arms'),
 'arms': ('Arms', 'Two arms, half a turn apart. They push the lugs of a wheel until it stands at nought. Every digit it turns back on the way is handed on through its teeth.', 'a', 'arms'),
 'frame': ('Framing plate', 'There is one between every two storeys. It carries the wheels and the uprights.', 'F', 'frame'),
 'bridge': ('Middle plate', 'It carries the wheels in the middle of a storey.', 'd', 'frame'),
 'upper': ('Thin plate', 'It keeps two neighbouring wheels apart and leaves room in the middle for the arms.', 'c', 'frame'), 'lower': ('Thin plate', 'It keeps two neighbouring wheels apart and leaves room in the middle for the arms.', 'e', 'frame'),
 'post-': ('Upright', 'It holds the plates of a storey together.', 'h', 'frame'), 'post+': ('Upright', 'It holds the plates of a storey together.', 'h', 'frame'),
 'tube-': ('Spacers', 'Tubes on the upright that keep the plates at their distance.', 'h', 'frame'), 'tube+': ('Spacers', 'Tubes on the upright that keep the plates at their distance.', 'h', 'frame'),
 'B': ('Rod for the sign', 'It raises the arms of the top wheels by themselves.', 'B', 'sign'),
 'D': ('Arm on the rod', 'It passes the lift of the rod on to the tube of the top arms.', 'D', 'sign'),
 'D-pin': ('Pin', 'It holds the arm on its rod.', '', 'sign'),
 'E': ('Collar with a groove', 'The arm on the rod takes hold of it.', 'E', 'sign'),
 'H': ('Tube of the top arms', 'It slides on the shaft by itself.', 'H', 'sign'),
 'H-pin': ('Small round mark', 'A pin or a screw, seen from its end. What it holds is not clear.', '', 'sign'),
}
def pack(points):
    q = [(round(2*x), round(2*y)) for x, y in points]; o = [*q[0]]
    for (a, b), (c, d) in zip(q, q[1:]):
        if (a, b) != (c, d): o += [c-a, d-b]
    return o
def thin(points, closed=False):
    if closed: points = [*points, points[0]]
    return list(LineString(points).simplify(.3).coords) if len(points) > 2 else points
def strokes(points, closed, kinds):       # kinds: one per edge. 0 as drawn, 1 dashed, 2 no ink to be seen, so this piece of the line is ours
    n = len(points); e = n if closed else n-1; k = list(kinds)
    i = 0
    while i < e:                          # gaps of a few pixels in the ink belong to the line beside them
        j = i
        while j < e and k[j] == k[i]: j += 1
        if k[i] == 2 and i > 0 and sum(abs(points[(m+1) % n][0]-points[m][0])+abs(points[(m+1) % n][1]-points[m][1]) for m in range(i, j)) < 9: k[i:j] = [k[i-1]]*(j-i)
        i = j
    out, i = [], 0
    while i < e:
        j = i
        while j < e and k[j] == k[i]: j += 1
        run = [points[m % n] for m in range(i, j+1)]
        if any(p != run[0] for p in run): out.append([k[i], pack(thin(run))])
        i = j
    return out
def sheet(id, w, h, parts, **more):
    d = dict(w=w, h=h, parts=[p for p in parts if p['s'] or p['f']], **more); f = OUT+f'data/sheets/{id}.json'; json.dump(d, open(f, 'w', encoding='utf8'), ensure_ascii=False, separators=(',', ':')); print(id, (w, h), len(d['parts']), 'parts', os.path.getsize(f)//1000, 'kB')
for d in ('data/sheets', 'pictures/sheets', 'pictures/small'): os.makedirs(OUT+d, exist_ok=True)
# ---- the pictures
for s in SHEETS:
    im = Image.open(s.pop('file', BOOK+s['id']+'.png')); im = im.convert('RGB' if s.get('colour') else 'L'); s['w'], s['h'] = im.size
    im.convert('RGB').save(OUT+f'pictures/sheets/{s["id"]}.webp', quality=80 if s.get('colour') else 72, method=6); k = min(1, (1500 if s['id'] == 'plan-25' else 900)/im.width, 1100/im.height); im.resize((round(im.width*k), round(im.height*k)), Image.LANCZOS).convert('RGB').save(OUT+f'pictures/small/{s["id"]}.webp', quality=74, method=6)
# ---- Plates 1 to 10
two = json.load(gzip.open(SECOND))
for n in range(1, 11):
    parts = []
    for p in two['parts']:
        name, text, letter, group = N[p['id']]; S, F = [], []
        for o in p['outlines']:
            if int(o['plate']) != n: continue
            q, m = o['xy'], len(o['xy']); kinds = [0]*(m if o['closed'] else m-1)
            for a, b in o['dashed_edges']: kinds[a:b] = [1]*(b-a)
            for a, b in o['unreadable_edges']: kinds[a:b] = [2]*(b-a)
            S += strokes(q, o['closed'], kinds[:m if o['closed'] else m-1])
            if o['closed'] and o['kind'] in ('section', 'belt', 'outer', 'key', 'boss', 'island', 'hole', 'aperture'): F.append(pack(thin(q, True)))
        parts.append(dict(id=p['id'], n=name, t=text, l=letter, g=group, s=S, f=F))
    w, h = two['plates'][str(n)]['pixels']; sheet(f'plate-{n:02d}', w, h, parts)
# ---- Plate 11, first reading, and the second one as thin lines over it
P = json.load(open(PAGE+'parts.json', encoding='utf8')); G = dict(carry='wheel', wires='pins', warn='warn', sector='sector', pinions='longs', drive='small'); parts = []
where = {k: v for k, v in (('sure', ''), ('likely', 'What it is for is likely, not certain.'), ('part', 'Not all of it is understood yet.'))}
for p in P['parts']:
    S, F = [], []; dash = 1 if p.get('shape') == 'dashed' else 0
    for s in p['solids']:
        if not s.get('side'): S.append([dash, pack(thin(s['outline'], True))])
        S += [[dash, pack(thin(h, True))] for i, h in enumerate(s['holes']) if i not in (s.get('hside') or [])]; F.append([pack(thin(q, True)) for q in (s['outline'], *s['holes'])])
    S += [[dash, pack(thin(l['points'], l.get('closed')))] for l in p['lines']]; S += [[2, pack(q)] for kind, q in p['set'] if kind == 'line' and len(q) > 1]
    parts.append(dict(id=p['id'], n=p['name'], t=' '.join(t for t in (p['what'], p.get('job') or '', where[p['sure']]) if t), l=p.get('letter') or '', g=G[p['group']], s=S, f=F))
L = json.load(open(PAGE+'letters.json', encoding='utf8')); second = [pack(thin(r)) for s in json.load(open(PAGE+'second.json', encoding='utf8')) for r in s['runs'] if len(r) > 1]
sheet('plate-11', P['width'], P['height'], parts, second=second, letters=L)
# ---- Plate 13: outlines of the second reader, joined to the parts of the first
V = json.load(open(PAGE+'side.json', encoding='utf8')); H = json.load(open(PAGE+'heights.json', encoding='utf8')); names = {p['id']: p for p in P['parts']}
for id in ('plate-13a', 'plate-13b'):
    by = {}
    for o in [*V['outlines'], *V['lines']]:
        if o['plate'] != id: continue
        q, m, closed = o['xy'], len(o['xy']), 'cut' in o; r = by.setdefault(o.get('part') or '', dict(s=[], f=[]))
        for a, b, kind in o['runs']: r['s'].append([kind, pack(thin([q[i % m] for i in range(a, b+1)]))])
        if closed: r['f'].append(pack(thin(q, True)))
    parts = [dict(id=k or 'frame', n=names[k]['name'] if k else 'Framing plate', t=names[k]['what'] if k else 'One lies over every storey. The shafts and the bearing tubes go through it.', l=(names[k].get('letter') or '') if k else '', g=G[names[k]['group']] if k else 'frame', **v) for k, v in by.items()]
    im = Image.open(BOOK+id+'.png'); sheet(id, *im.size, parts)
json.dump(SHEETS, open(OUT+'data/sheets.json', 'w', encoding='utf8'), ensure_ascii=False, indent=1)
print(sum(os.path.getsize(OUT+'pictures/sheets/'+f) for f in os.listdir(OUT+'pictures/sheets'))//1000, 'kB of sheets,', sum(os.path.getsize(OUT+'pictures/small/'+f) for f in os.listdir(OUT+'pictures/small'))//1000, 'kB of small ones')
