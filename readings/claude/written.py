"""The numbers beside the axes. The old print of Plates 11 and 13 with letters (see letters.py; the side view is scan 55) has numbers beside each axis: how far it rises and falls from its place of rest
(Bromley says so on scan 10). Read by eye from the enlarged scan; those of D, E and G stand on both sheets, with the same values. Here they are held against the heights measured on Plate 13.
Those were measured and committed (d361f9e, cb064a8) before the numbers were known.
python -X utf8 written.py  ->  written.json"""
import json
H = json.load(open('heights.json',encoding='utf-8'))['parts']; z = lambda k: (H[k]['z0'],H[k]['z1']); mid = lambda k: sum(z(k))/2; rows = []
def say(what, written, ours, near): rows.append(dict(what=what,written=written,ours=round(ours,2),fits=abs(abs(float(written.split()[-1]))-ours) <= near)); print('fits ' if rows[-1]['fits'] else 'DOES NOT FIT',f"{what}: written {written}, measured {ours:.3f}")
say('Room for the sector to rise, up to the framing plate','\u2212 .6',z('plate_over')[0]-z('C_drum')[1],.05)
play = z('W_upper_lug')[0]-z('E_fork')[1]; say('How far the fixed pin goes up with the warning, which rises .65','+ .6',.65-play,.05)
arm = mid('F_finger'); say('From the two arms down to the middle row of inner teeth','\u2212 .225',arm-mid('F_ring_B'),.08); say('From the two arms down to the bottom row','\u2212 .4',arm-mid('F_ring_C'),.08); say('From the two arms up to the comb','+ .225',mid('F_ring_A')-arm,.08)
# what follows from them
lift = .6; c0,c1 = z('C_teeth')[0]+lift,z('C_cover')[1]+lift; w0,w1 = z('S_big'); print(f"lifted by .6 the sector stands from {c0:.2f} to {c1:.2f}, the coarse wheel it has to turn from {w0:.2f} to {w1:.2f}: covered {'all of it' if c0 <= w0 and c1 >= w1 else 'only in part'}")
for d,row in ((.225,'F_ring_A'),(-.225,'F_ring_B'),(-.4,'F_ring_C')): a0,a1 = z('F_finger'); r0,r1 = z(row); print(f"arms moved by {d:+}: {100*max(0,min(a1+d,r1)-max(a0+d,r0))/(a1-a0):.0f} percent of their thickness in {row}")
r0,r1 = z('F_cam_side'); t0,t1 = z('F_cam_hub'); print(f"carry lever, moved by .29: blocks r from {r0:.2f} to {r1:.2f}, so the top of arm c at rest between {r0-.29:.2f} and {r0:.2f}; slanted arms t from {t0:.2f} to {t1:.2f}, so the underside of arm d at rest between {t1:.2f} and {t1+.29:.2f}")
print(f"counting sector: nine digits of the carry wheel turn the small wheel by {9*18*40/22:.1f} degrees, 30 steps of 9.86 degrees are {30*9.86:.1f}")
json.dump(dict(rows=rows,play=round(play,3),sector=[round(v,3) for v in (c0,c1,w0,w1)]),open('written.json','w',encoding='utf-8'),ensure_ascii=False,indent=1)
