"""Read the supplied photographs locally. Output numerical evidence only.
Coordinates are pixel centres in EXIF orientation. Positive y goes down.
"""
from pathlib import Path
import numpy as np
from PIL import Image, ImageOps
from scipy.ndimage import map_coordinates
from scipy.optimize import minimize

sheets = Path(__file__).resolve().parents[2] / "babbage-papers/pictures/A"
centres = {
    41: [(73,772,56),(224,773,55),(328,737,54),(457,760,79),(73,772,79),
         (224,773,80),(224,773,64),(316,853,45),(414,892,21),(558,827,14)],
    46: [(785,326,81),(936,285,80),(1029,221,58),(1160,202,81),
         (791,831,82),(937,864,82),(1040,927,58),(1167,940,81),
         (665,335,62),(903,382,42),(1083,502,44)],
    48: [(701,500,80),(854,499,81),(776,329,88),(881,402,46),(673,402,46)]
}
for n, pts in centres.items():
    a = np.asarray(ImageOps.exif_transpose(Image.open(sheets / f"A-{n:03}.jpg")))[:,:,0]
    theta = np.arange(360)*np.pi/180
    for x,y,r in pts:
        def cost(p):
            xx, yy, rr = p
            return map_coordinates(a,[yy+rr*np.sin(theta),xx+rr*np.cos(theta)],order=1,cval=225).mean()
        res = minimize(cost,(x,y,r),bounds=[(x-3,x+3),(y-3,y+3),(r-2,r+2)],
                       method="Powell",options={"xtol":.01})
        print(n,x,y,res.x.round(2))
    if n in (41,48):
        x,y,r = (73,772,44) if n==41 else (701,500,39)
        t = np.arange(-90,90,.5)*np.pi/180
        u = np.arange(r-8,r+9)[:,None]
        trace = map_coordinates(a,[y+u*np.sin(t),x+u*np.cos(t)],order=1).mean(axis=0)
        print("right half, harmonics 4 to 11",np.abs(np.fft.rfft(trace-trace.mean()))[4:12].round())
