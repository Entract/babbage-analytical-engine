"""What the parts would weigh that a carry lifts. Babbage put them at about 50 pounds (Bromley, TR 166, page 13, after Sketch Book S3, page 91).
The volume of each body comes from its outlines and heights in model.json; pieces that lie in each other are counted once. The metal is not known, so three are tried.
python -X utf8 weigh.py      writes weigh.json"""
import json
from shapely.geometry import Polygon
from shapely.ops import unary_union
from shapely.validation import make_valid

METAL = {'steel': 7.85, 'brass': 8.4, 'bronze': 8.8}          # grams for a cubic centimetre
LIFTED = {'W': 'pin on the guide (his n, w)', 'pin0': 'loose pin in the wheel that stands at nine', 'M': 'toothed sector'}      # in every storey; a wheel has two loose pins, but only one of them stands in the chain
STOREYS = 40                                                  # as many as the engine for which he drew it was to have
m = json.load(open('model.json', encoding='utf8')); CC, POUND = 2.54**3, 453.592

def volume(solids):
    "cubic inches, layer by layer between all heights where something begins or ends"
    p = [(s['z'][0], s['z'][1], q if (q := Polygon(s['outline'], s['holes'])).is_valid else make_valid(q)) for s in solids]; cuts = sorted({z for a, b, _ in p for z in (a, b)})
    return sum((b-a)*unary_union([q for z0, z1, q in p if z0 < (a+b)/2 < z1]).area for a, b in zip(cuts, cuts[1:]) if b-a > 1e-6)

v = {k: volume(m['bodies'][k]['solids']) for k in LIFTED}; one = sum(v.values()); out = {'cubic inches': {k: round(x, 3) for k, x in v.items()}, 'storeys': STOREYS, 'pounds': {}, 'his estimate': 50}
for k, x in v.items(): print(f'{LIFTED[k]:44s} {x:6.3f} cubic inches, {x*CC*METAL["brass"]/1000:.3f} kg in brass')
for name, d in METAL.items(): lb = one*CC*d*STOREYS/POUND; out['pounds'][name] = round(lb, 1); print(f'{STOREYS} storeys in {name:6s} {lb*POUND/1000:5.1f} kg = {lb:.0f} pounds')
json.dump(out, open('weigh.json', 'w', encoding='utf8'), indent=1); print('Babbage: around 50 pounds')
