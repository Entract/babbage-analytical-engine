"""Identify every closed four-connected white area at a stated threshold, without joining dashes."""
from profiles import read
from scipy import ndimage as ndi
import numpy as np
from pathlib import Path
im=read(11)
lab,n=ndi.label(im>196)
areas=np.bincount(lab.ravel())
objects=ndi.find_objects(lab)
def cells():
    for k,(rows,cols) in enumerate(objects,1):
        if k==1:continue  # reaches all paper edges
        a,b,c,d=cols.start,rows.start,cols.stop,rows.stop
        m=lab[rows,cols]==k
        # first pixel on the widest row (pick a real interior point)
        y=m.sum(1).argmax()
        xx=np.where(m[y])[0]
        x=xx[len(xx)//2]
        yield k,areas[k],x+a,y+b,(a,b,c-1,d-1)

groups=[
("2 4 6 7","Metal","clamp around slot R, fastener and thin leaf base"),
("3 5","Gap","fastener hole or screwdriver slot in R, may be occupied"),
("8","Metal","outer flank of K cam"),
("9 12 13","Metal","K boss, key, shaft end"),
("11 25","Open","hidden side of K against cam follower P"),
("15","Gap","daylight bounded by P and K contours"),
("16 17 19 26 31","Metal","E head, stop and spring tips, level near blade uncertain"),
("18 21","Open","indistinct meeting of leaf and tab"),
("20 23","Gap","between leaves and E rim at leaf level"),
("22 24 32","Metal","T plunger, internal holes unresolved"),
("27 28 29 30 39 42","Metal","E concentric sleeve shoulders or spindle, running fit open"),
("33","Metal","west tongue at E, inside P fork"),
("34 36","Metal","Q boss and spindle"),
("35 37 48","Metal","T link and pivot at C shoulder"),
("38 43","Metal","P boss and spindle"),
("40","Metal","E fork, swept over W member"),
("41","Open","thin cut at T return"),
("44 47 52","Metal","broad shoulder on C, separated from working teeth"),
("45","Gap","small link drilling on T, possible pin"),
("46 56","Metal","P jaw arms above F, depth and attachment uncertain"),
("51","Metal","C sector at height of 13a C tooth, only raised into mesh for advance"),
("53","Gap","daylight outside F rim below P"),
("54","Gap","space inside E fork, W tab enters at another height"),
("57 58 59 78","Metal","C spindle, key and sliding sleeve"),
("60 71 73 74 76","Open","W bridge against E fork or F tooth, depth cannot be resolved by this boundary"),
("61 62 69 72 77 79 87 102 104 108 115 132 133 136 137 138","Metal","point of F locking band, upper X section, gap between successive points on this level"),
("63","Metal","W guide end on rod axis"),
("64","Metal","rim around U, F eye or wire flange"),
("66","Metal","axial wire end U in guide, see 12"),
("65 67 68 70 146 147 148","Metal","L bearing bridge, bushings or post ends, clearances unresolved"),
("75","Metal","ear of W assembly, depth uncertain"),
("81 103","Metal","F concentric hub/boss"),
("82 90 92 95","Open","C and L interleaved teeth, flank void or addendum at different heights"),
("83 98","Open","beside W-facing end of internal F rim at left, pocket or undercut"),
("85 86","Metal","F key or axle"),
("89 97 106 110 112 116","Open","Q or P against left F rim at lock level"),
("94 96 100","Metal","D hub, key or shaft end"),
("101","Metal","G wheel at F gear level, hub enclosed separately in actual mechanism"),
("105","Mark","printed page number"),
("109 113 134","Open","F and G meshing boundary"),
("119 126 131","Metal","L hub and shaft"),
("120","Open","junction of D rim and dog"),
("121 122","Metal","opposed B and D drive or stop projections"),
("135","Metal","small B pinion, excluding central hub"),
("139 140","Open","B and F teeth overlaid in projection"),
("145","Metal","B end fitting below transverse slot")]
by_id={int(k):(decision,meaning) for ids,decision,meaning in groups for k in ids.split()}
def write():
    path=Path('regions.md')
    heading='## Closed white cells'
    intro=path.read_text(encoding='utf-8').split(heading)[0].rstrip()
    rows=[intro,'',heading,'',
      'Each seed is a pixel index in the unchanged plan. Area is in pixels. Four-neighbour white components above grey 196, no dilating or closing. Cell 1 reaches the paper edge and can leak through broken strokes. A seed denotes the visible patch, excluding any islands. A blank interior can be the top of solid metal. Open means a depth or material assignment remains unresolved, not a cut through the part.','',
      '| Cell | Seed x,y | Area | Reading | Level or reason |','|---:|---|---:|---|---|']
    for k,size,x,y,bounds in cells():
        if k not in by_id:assert size<=20
        decision,meaning=by_id.get(k,('Open','tiny ink or scan closure, no independent part inferred'))
        rows.append(f'| {k} | {x},{y} | {size} | {decision} | {meaning} |')
    path.write_text('\n'.join(rows)+'\n',encoding='utf-8')
    print(n-1,'enclosed areas')
if __name__=='__main__':write()
