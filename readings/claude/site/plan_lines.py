"""Babbage's General Plan of 6 August 1840 as lines of chalk, at the size that the engine was to have. For the floor of the Analytical Engine's site.
Source: the lithograph Plan 25 in the Computer History Museum, photographed by ArnoldReinhold (Wikimedia Commons, CC BY 4.0), 3796 x 2557 points. The photograph is straightened by the corners of the paper and scaled by the plan's own scale of three feet.
Black lines and red lines are kept apart. Nothing is drawn by hand. What is too faint to tell from the paper is left out, and so are stains.
Each picture holds, for every millimetre of the floor, how far the nearest edge of a line is: 128 at the edge, more inside, less outside, 6 mm from 0 to 255. So a line stays sharp however close one comes.
python -X utf8 plan_lines.py PHOTO.jpg OUTDIR [PREVIEW.png]"""
import os, sys, json, numpy as np
from PIL import Image
from scipy import ndimage as nd
from scipy.spatial import cKDTree
Image.MAX_IMAGE_PIXELS = None; K = Image.open(sys.argv[1]).width / 3000
CORNERS = K*np.array([(77, 23), (2918, 88), (2960, 1919), (60, 1993)], float)      # of the paper in the photograph, from the upper left round to the lower left
TICKS = K*np.array([(1149, 1582), (1388, 1576), (1624, 1572), (1858, 1567)], float)      # the plan's own scale: 0, 1, 2 and 3 feet
PER, REACH = 2, 3.                                              # points to the millimetre while working; how far from an edge is still told, in millimetres
def homography(src, dst):
    A = []
    for (x, y), (u, v) in zip(src, dst): A += [[x, y, 1, 0, 0, 0, -u*x, -u*y, -u], [0, 0, 0, x, y, 1, -v*x, -v*y, -v]]
    return np.linalg.svd(np.array(A))[2][-1].reshape(3, 3)
def through(H, p): q = np.c_[p, np.ones(len(p))] @ H.T; return q[:, :2]/q[:, 2:]
im = np.asarray(Image.open(sys.argv[1]).convert('RGB')).astype(np.float32)/255
side = np.linalg.norm(np.roll(CORNERS, -1, 0)-CORNERS, axis=1); aspect = (side[1]+side[3])/(side[0]+side[2])
UNIT = np.array([(0, 0), (1, 0), (1, 1), (0, 1)], float); there = homography(CORNERS, UNIT); t = through(there, TICKS); wide = 3*.3048/((t[-1, 0]-t[0, 0])); high = wide*aspect
S, T = round(wide*1000*PER), round(high*1000*PER); q = S/4608
print(f'the sheet would be {wide:.3f} x {high:.3f} m; its feet measure', (np.diff(t[:, 0])*wide/.3048).round(3), '; worked at', S, 'x', T)
back = homography(UNIT, CORNERS); flat = np.empty((T, S, 3), np.float32)
for y in range(0, T, 256):
    X, Y = np.meshgrid((np.arange(S)+.5)/S, (np.arange(y, min(T, y+256))+.5)/T); p = through(back, np.c_[X.ravel(), Y.ravel()])
    for c in range(3): flat[y:y+256, :, c] = nd.map_coordinates(im[..., c], [p[:, 1]-.5, p[:, 0]-.5], order=1, mode='nearest').reshape(X.shape)
Z = round(16*q); paper = np.stack([np.asarray(Image.fromarray(nd.percentile_filter(flat[::Z, ::Z, c], 82, 15)).resize((S, T), Image.BILINEAR)) for c in range(3)], -1)
r = np.clip(flat/np.maximum(paper, .05), 0, 1.2); L = r @ np.array([.3, .5, .2], np.float32); red = r[..., 0]-(r[..., 1]+r[..., 2])/2; del flat, paper
# ---- ink: what is darker than the paper round it, on lines no wider than 14 mm, and up to 36 mm where it is really dark
odd = lambda v: int(round(v*q))//2*2+1; hat = lambda a, k: a-nd.grey_opening(a, size=(odd(k), odd(k)))
D = nd.gaussian_filter(1-np.clip(L, 0, 1), .8*q); ink = np.maximum(hat(D, 17), np.where(D > .42, hat(D, 45), 0)); warm = hat(nd.gaussian_filter(red, 1.*q), 17)
lab, n = nd.label(ink > .085, structure=np.ones((3, 3))); ids = np.arange(n+1); most = nd.maximum(ink, lab, ids); size = np.array([0]+[max(o[0].stop-o[0].start, o[1].stop-o[1].start) for o in nd.find_objects(lab)])/q; area = np.bincount(lab.ravel(), minlength=n+1)/q/q; hue = nd.mean(warm, lab, ids)/np.maximum(nd.mean(ink, lab, ids), 1e-3)
long = (most > .16) & (size >= 26) & (area >= 60); dash = (most > .10) & (size >= 6) & (size < 40) & (area >= 14) & (hue > .115); long[0] = dash[0] = False      # lines and letters; and the short strokes of the dotted outlines, which are red
cy, cx = np.r_[[(0, 0)], np.array(nd.center_of_mass(np.ones_like(lab), lab, ids[1:]))].T/q; dots = np.c_[cx, cy][dash]
row = cKDTree(dots).query(dots, k=3)[0][:, 2]; good = np.zeros(n+1, bool); good[np.flatnonzero(dash)[row < 58]] = True      # a dash has at least two others close by
keep = long | good; mask = nd.binary_dilation(keep[lab], iterations=1); print(n, 'spots of ink,', long.sum(), 'lines and letters and', good.sum(), 'dashes kept')
w = nd.gaussian_filter(warm*mask, 4*q)/np.maximum(nd.gaussian_filter(ink*mask, 4*q), 1e-3); isred = np.clip((w-.105)/.05, 0, 1)
fine = nd.gaussian_filter(1-np.clip(L, 0, 1), .45*q); fine = np.maximum(hat(fine, 17), np.where(D > .42, hat(fine, 45), 0)); peak = nd.gaussian_filter(nd.maximum_filter(fine, odd(7)), 1.2*q); on = mask & (fine > np.maximum(np.where(isred > .5, .52, .46)*peak, np.where(isred > .5, .08, .13)))      # a line ends where it is half as dark as in its middle
# ---- specks: short, away from every line, and for the red ones not in a row with others. What is written stays whole: these places hold words, in millimetres of the finished picture
WORDS = [(300, 10, 566, 72), (1183, 5, 1507, 72), (2338, 5, 2587, 64), (456, 600, 592, 660), (1940, 503, 2085, 568), (443, 1370, 592, 1436), (2257, 738, 2555, 804), (1135, 995, 1490, 1080), (1955, 1005, 2075, 1068), (2310, 1697, 2587, 1766), (632, 1761, 823, 1824), (1735, 1748, 1828, 1814), (1160, 1870, 2020, 2024), (800, 1744, 1745, 1770)]
def clean(on, colour):
    lab, n = nd.label(on & colour, structure=np.ones((3, 3))); ids = np.arange(n+1); box = nd.find_objects(lab); size = np.array([1e9]+[max(o[0].stop-o[0].start, o[1].stop-o[1].start) for o in box])/PER; mid = np.array([(0, 0)]+[((o[1].start+o[1].stop)/2, (o[0].start+o[0].stop)/2) for o in box])/PER
    all_, m = nd.label(on, structure=np.ones((3, 3))); long = np.array([True]+[max(o[0].stop-o[0].start, o[1].stop-o[1].start) >= 24*PER for o in nd.find_objects(all_)]); long[0] = False; far = nd.minimum(nd.distance_transform_edt(~long[all_]), lab, ids)/PER
    little = size < (24 if colour is RED else 13); some = np.flatnonzero(little); near = cKDTree(mid[some]).query_ball_point(mid[some], 24, return_length=True)-1; gone = np.zeros(n+1, bool); gone[some] = (far[some] > 4) & ((near < 2) if colour is RED else True); gone[some] |= size[some] < 2.2
    if colour is WHITE: letters = mid[np.flatnonzero((size >= 12) & (size < 40))]; gone[some] &= cKDTree(letters).query(mid[some])[0] > 17      # an index beside its letter
    for x0, y0, x1, y1 in WORDS: gone &= ~((mid[:, 0] > ORIGIN[0]+x0) & (mid[:, 0] < ORIGIN[0]+x1) & (mid[:, 1] > ORIGIN[1]+y0) & (mid[:, 1] < ORIGIN[1]+y1) & (size > 1.4))
    print(gone.sum(), 'specks left out'); return on & colour & ~gone[lab]
ORIGIN = (.140*S/PER, .078*T/PER); RED, WHITE = isred >= .5, isred < .5; white, rose = clean(on, WHITE), clean(on, RED)
# ---- how far to the nearest edge, one value for every millimetre
X0, X1, Y0, Y1 = .140, 1.0, .078, .918; x0, x1, y0, y1 = (int(round(v/PER))*PER for v in (X0*S, X1*S, Y0*T, Y1*T)); out = []
for name, on in (('white', white), ('red', rose)):
    lab, n = nd.label(on, structure=np.ones((3, 3))); small = np.bincount(lab.ravel()) < 26*q; small[0] = False; on = on & ~small[lab]
    d = (nd.distance_transform_edt(on)-nd.distance_transform_edt(~on)+np.where(on, -.5, .5))/PER; v = np.clip(.5+d/(2*REACH), 0, 1)[y0:y1, x0:x1]; v = v.reshape(v.shape[0]//PER, PER, v.shape[1]//PER, PER).mean((1, 3)); out.append(np.uint8(np.round(v*255)))
    f = os.path.join(sys.argv[2], f'plan-{name}.webp'); Image.fromarray(out[-1]).save(f, quality=72, method=6); print(name, out[-1].shape[::-1], os.path.getsize(f)//1000, 'kB')
info = {'wide': round(float(wide), 4), 'high': round(float(high), 4), 'cut': [round(v/PER/1000, 4) for v in (x0, y0, x1-x0, y1-y0)], 'reach': REACH/1000}; json.dump(info, open(os.path.join(sys.argv[2], 'plan.json'), 'w')); print(info)
if len(sys.argv) > 3:
    e = [np.clip((o.astype(float)/255-.5)*2*REACH/1.+.5, 0, 1)[..., None] for o in out]; Image.fromarray(np.uint8(np.clip(np.array([.20, .235, .28])+e[0]*np.array([.68, .64, .56])+e[1]*np.array([.62, .24, .14]), 0, 1)*255)).save(sys.argv[3])
