"""The toothed wheels of plate 11: centre, number of teeth, angle, and the form of a tooth as the average over all teeth that can be seen.
Every tooth was cut by hand into the wood, so no two are alike. All of them laid on top of each other show what was meant.
python -X utf8 wheels.py"""
import json, sys, numpy as np
from scipy.optimize import minimize
from ink import *
A = plate('11')
# name: centre, teeth, first tooth's angle, radii just inside the root and just outside the tip, angles where the teeth are drawn
W = {'F':     (1424.2, 897.7,40,  6.5,281,325,[(0,360)]),
     'F_lock':(1424.2, 897.7,20,  6.5,238,287,[(0,360)]),
     'G':     (1884.9,1116.3,28, 45.5,188,229,[(36,184),(215,318)]),
     'S_big': (2335.1,1093.3,32,  5.5,276,328,[(0,360)]),
     'S_long':(2335.1,1093.3,32,  5.5,224,267,[(0,360)]),
     'C':     (2064.8, 684.2,20,  2.0,158,207,[(-3,117)]),
     'L_left':( 694.6, 939.7,32, 48.9,238,286,[(43,375)]),
     'P_small':(1148.7,1277.8,22, 8.0,146,184,[(0,360)]),
     'P_big': (1148.7,1277.8,36,  7.8,276,318,[(0,156),(343,360)])}
def inside(t, spans): t = np.asarray(t)%360; return np.any([((t-a)%360) <= (b-a) for a,b in spans],0)
def patch(p, N, r0, r1, spans, nu=121, dr=.5, full=False):
    '''all teeth on top of each other. p: centre, angle of the first tooth, stretch across (cos 2t), slant (sin 2t)'''
    cx, cy, th, c2, s2 = p; u = np.linspace(-.5,.5,nu); r = np.arange(r0,r1,dr); K = np.arange(N); tc = th+K*360/N; ok = inside(tc,spans); K = K[ok]
    t = np.radians(th+(K[:,None]+u[None])*360/N); f = 1+c2*np.cos(2*t)+s2*np.sin(2*t); R = r[:,None,None]*f[None]; V = at(A,cx+R*np.cos(t)[None],cy+R*np.sin(t)[None]); return (u,r,V) if full else V
def cost(p, *a): V = patch(p,*a); m = np.sort(V,1); k = V.shape[1]//5; m = m[:,k:V.shape[1]-k].mean(1) if k else V.mean(1); return -float((nd.gaussian_filter(m,.8)**2).sum())
def fit(name, N=None):
    '''the sharpest pile of teeth. The angle itself doesn't change the sharpness; it comes out of the finished tooth, see middle()'''
    cx,cy,n,th,r0,r1,sp = W[name]; N = N or n; s = np.array([cx,cy,0,0]); g = lambda q: cost((q[0],q[1],th,q[2],q[3]),N,r0,r1,sp,61,1.)
    q = minimize(g,s,method='Nelder-Mead',options=dict(initial_simplex=s+np.r_[np.zeros((1,4)),np.diag([3,3,.006,.006])],xatol=.01,fatol=1e-3,maxiter=160)); q.x = np.r_[q.x[:2],th,q.x[2:]]; return q
def middle(p, N, r0, r1, spans):
    '''the average tooth: its picture, and by how many degrees its middle lies off the assumed angle'''
    u,r,V = patch(p,N,r0,r1,spans,241,.25,True); k = V.shape[1]//5; m = np.sort(V,1)[:,k:V.shape[1]-k].mean(1); half = (len(r)*3)//10; band = m[half:len(r)-half].mean(0)[:-1]
    n = len(band); best = max(range(n),key=lambda i: (np.roll(band,-i)*np.roll(band[::-1],i+1)).sum() if True else 0); return u,r,m,band
if __name__ == '__main__':
    k = sys.argv[1]; cx,cy,N,th,r0,r1,sp = W[k]; q = fit(k); p = q.x; o = {n: round(-fit(k,n).fun,1) for n in (N-1,N+1)}
    json.dump(dict(cx=p[0],cy=p[1],teeth=N,angle=p[2],c2=p[3],s2=p[4],r0=r0,r1=r1,spans=sp,score=-q.fun,others=o),open(f'fit-{k}.json','w'),indent=1)
    print(f"{k:8} centre {p[0]:8.2f} {p[1]:8.2f}  {N} teeth  x/y {200*p[3]:+5.2f}%  skew {200*p[4]:+5.2f}%  sharpness {-q.fun:.1f}, with one tooth less or more {o}",flush=True)
