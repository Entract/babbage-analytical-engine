"""Heights on Plates 9 and 10 (the long pinions, the sliding pinions and the four figure wheels of a cage, from the side).
For a strip of the plate: which horizontal lines cross it, allowing for the slant of the print.
python -X utf8 side8.py"""
import json, numpy as np
from scipy import ndimage as nd
import ink
def lines(p, x0, x1, y0, y1, least=.22):
    '''middles of the horizontal lines between x0 and x1; dashed ones count too, but weaker'''
    A = ink.plate(p); X = np.arange(x0,x1+1); Y = np.arange(y0,y1,.25); best = None
    for s in np.linspace(-.014,.014,29):
        v = np.zeros(len(Y))
        for x in X[::2]: v += np.interp(Y+s*(x-(x0+x1)/2),np.arange(A.shape[0]),A[:,x])
        v /= len(X[::2]); k = (v**2).sum(); best = (k,s,v) if best is None or k > best[0] else best
    _,s,v = best; g = nd.gaussian_filter1d(v,3); i = [j for j in range(2,len(g)-2) if g[j] >= least and g[j] == g[max(0,j-14):j+15].max()]
    out = []
    for j in i:
        m = slice(max(0,j-10),j+11); u = np.clip(v[m]-.08,0,None); out.append((float((Y[m]*u).sum()/u.sum()),float(g[j])))
    return s, out
# strips: plate, what, x from, x to
S = [('09','J, left end',172,205),('09','J, right part',300,440),('09','figure wheels, left',470,520),('09','figure wheels, middle',560,690),('09','figure wheels, right',1190,1210),('09','G, left end',1100,1125),('09','G, right end',1462,1480),
     ('09','L, big teeth left',150,182),('09','S, big teeth right',1487,1522),('10','J, left end',208,235),('10','figure wheels, left',475,505),('10','figure wheels, right',1198,1225),('10','G, right end',1462,1488),('10','L, big teeth left',183,214),('10','S, big teeth right',1480,1515)]
if __name__ == '__main__':
    for p,n,x0,x1 in S:
        s,L = lines(p,x0,x1,1000,1880); print(f"{p} {n:24} slant {s:+.4f}: "+' '.join(f"{y:.1f}({g:.2f})" for y,g in L))
