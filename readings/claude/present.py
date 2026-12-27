"""Which teeth of each wheel are really drawn? For every tooth place: how much of the average outline has ink within 2 pixels, solid or dashed.
python -X utf8 present.py"""
import json, numpy as np
from ink import *
from scipy import ndimage as nd
W = json.load(open('wheels.json')); a = plate('11'); near = nd.maximum_filter(a,5)
if __name__ == '__main__':
    for k,w in W.items():
        o = np.array(w['outline']); N = w['teeth']; row = []
        for i in range(N):
            t = np.radians(w['middle']+(o[:,0]+i)*360/N); r = o[:,1]*(1+w['c2']*np.cos(2*t)+w['s2']*np.sin(2*t)); v = at(near,w['cx']+r*np.cos(t),w['cy']+r*np.sin(t)) > .35; row.append(int(round(100*v.mean())))
        print(k,N,'first middle',round(w['middle'],2),row)
