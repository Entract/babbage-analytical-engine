"""The ink of one of the plates as lines that stay sharp close up, like plan_lines.py. Every point of the scan holds how far the nearest edge of a line is: 128 at the edge, 8 points from 0 to 255.
python -X utf8 sheet_lines.py PLATE.png OUT.webp [gutter]      With the last word, dark patches that touch the edge of the scan are left out: there the book was bound."""
import sys, os, numpy as np
from PIL import Image
from scipy import ndimage as nd
L = np.asarray(Image.open(sys.argv[1]).convert('L')).astype(np.float32); K = 3; big = np.asarray(Image.fromarray(L).resize((L.shape[1]*K, L.shape[0]*K), Image.BICUBIC)); paper = np.percentile(L, 90); dark = np.clip((paper-big)/(paper-np.percentile(L, .5)), 0, 1)
top = nd.maximum_filter(dark, 5*K); on = dark > np.maximum(.48*top, .16); lab, n = nd.label(on, structure=np.ones((3, 3))); few = np.bincount(lab.ravel()) < 12*K*K; few[0] = False
if 'gutter' in sys.argv: few[np.unique(np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]]))] = True; few[0] = False
on &= ~few[lab]
d = (nd.distance_transform_edt(on)-nd.distance_transform_edt(~on)+np.where(on, -.5, .5))/K; v = np.clip(.5+d/8, 0, 1).reshape(L.shape[0], K, L.shape[1], K).mean((1, 3)); Image.fromarray(np.uint8(np.round(v*255))).save(sys.argv[2], quality=74, method=6); print(v.shape[::-1], os.path.getsize(sys.argv[2])//1000, 'kB')
