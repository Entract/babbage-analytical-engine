"""Direct pitch-circle closure. Robinson's numbers are comparison data only.
Run python plan27.py (SciPy). Inches. Angles CCW from +x. One pitch is 1.
"""
from cmath import phase, rect
from math import degrees, radians, pi, tau, sqrt
from scipy.optimize import root, brentq

T=[80,28,40,48,30]
D=[(x+y)/(2*p) for x,y,p in zip(T,T[1:]+T[:1],[10,10,8,10,10])]
def points(v):
    ax,ay,gx,gy,jx,jy=v
    return [complex(ax,ay),complex(gx,gy),1j*D[2],0j,complex(jx,jy)]
def angles(p):
    return [abs(degrees(phase((p[i-1]-z)/(p[(i+1)%len(p)]-z)))) for i,z in enumerate(p)]
def wrap(x): return x-round(x)
def circuit(p,t,start,ray):
    # At contact the signed distances from tooth centres, in pitches, sum
    # to half a pitch modulo one. Propagate a local phase along each edge.
    home=[None]*len(p)
    home[start]=ray*t[start]/tau
    for step in range(len(p)):
        i=(start+step)%len(p)
        j=(i+1)%len(p)
        d=phase(p[j]-p[i])/tau
        value=t[i]*d-home[i]+t[j]*(d+.5)-.5
        if j==start:return wrap(value-home[j]),[u%1 for u in home]
        home[j]=value
def solve(row):
    def constraints(v):
        p=points(v)
        errors=[abs(p[(i+1)%5]-x)-D[i] for i,x in enumerate(p) if i!=2]
        residual,u=circuit(p,T,2,phase(p[1]-p[2])) if row==1 else circuit(p,T,3,-pi/2)
        return errors+[residual,wrap(u[0]) if row==3 else (angles(p)[0]-(50 if row==1 else 50.45))/5]
    # Choose the local assembly visible in the plan. No table of solved angles
    # enters the residual. Search nearby seeds to avoid a modulo discontinuity.
    roots=[]
    for dx in [-.05,0,.05]:
        for dy in [-.05,0,.05]:
            out=root(constraints,[-8.5+dx,3.9+dy,-3.4,5.7,-3.75,1.1],tol=1e-12)
            if max(map(abs,out.fun))<1e-9: roots.append(points(out.x))
    return min(roots,key=lambda p:abs(angles(p)[3]-73.5))
def triangle():
    # Fig 7 and 8: the two smaller pitch diameters 3.5 and 2.5 in, 8 DP.
    teeth=[48,28,20]
    a,b,c=[(teeth[i]+teeth[(i+1)%3])/16 for i in range(3)]
    x=(a*a+c*c-b*b)/(2*a)
    def residual(offset):
        v=rect(1,radians(offset-90))
        return circuit([0j,a*v,complex(x,sqrt(c*c-x*x))*v],teeth,0,-pi/2)[0]
    solutions=[]
    for i in range(1500,2400):
        x1,x2=i/100,(i+1)/100
        if residual(x1)*residual(x2)<=0:
            s=brentq(residual,x1,x2)
            if abs(residual(s))<1e-8:solutions.append(s)
    return solutions
def replay(row,a,l,freeze=True):
    # Diagnostic only. Hold the printed L angle and either take the printed
    # A too, or solve for A again with the mesh exact.
    def eqs(v):
        p=points(v)
        r=circuit(p,T,2,phase(p[1]-p[2])) if row==1 else circuit(p,T,3,-pi/2)
        return [abs(p[(i+1)%5]-x)-D[i] for i,x in enumerate(p) if i!=2]+[
            angles(p)[3]-l, angles(p)[0]-a if freeze else r[0]]
    out=root(eqs,[-8.5,3.9,-3.4,5.7,-3.75,1.1],tol=1e-12)
    assert max(map(abs,out.fun))<1e-9
    p=points(out.x)
    return angles(p), circuit(p,T,2,phase(p[1]-p[2])) if row==1 else circuit(p,T,3,-pi/2)
def main():
    targets=[[50,157.118,93.3231,73.5759,165.9831],
             [50.45,156.9588,93.3426,74.14,165.1086],
             [50.4479,157.1564,93.1731,74.2879,164.9346]]
    for i,tab in enumerate(targets,1):
        p=solve(i)
        print(i,angles(p),'deltas',[round(x-y,8) for x,y in zip(angles(p),tab)])
        ang,(offset,h)=replay(i,tab[0],tab[3])
        print('  fixed A,L. largest angle difference',max(abs(x-y) for x,y in zip(ang,tab)),
              'closure in pitches',offset,'A vertical departure',wrap(h[0]))
        if i==2:print('  fixed L, perfect mesh',replay(i,tab[0],tab[3],False)[0])
    err,u=circuit(p,T,3,-pi/2)
    print('centres',p,'tooth zero in pitches',u)
    for i,z in enumerate(p):
        j=(i+1)%5
        assert abs(abs(z-p[j])-D[i])<1e-9
        d=phase(p[j]-z)/tau
        assert abs(wrap(d*T[i]-u[i]+(d+.5)*T[j]-u[j]-.5))<1e-9
    assert abs(wrap(u[0]))<1e-9
    rack=-2*p[0].real
    print('span (in), pitches, at .3141, depth (in)',rack,rack*10/pi,rack/.3141,5+p[2].imag-p[0].imag)
    print('triangle branches (degrees)',triangle())
    assert abs(rack*10/pi-53.983)<.0005
    assert min(abs(deg-18.78) for deg in triangle())<.005
if __name__=='__main__':main()
