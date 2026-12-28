// The non-continuous contacts. Positive L movement drives M in the
// opposite direction. These cuts and locks are trial constructions.
import {mod,rad} from './flanks.mjs';
const {abs,acos,asin,atan2,cos,max,min,round,sin,sqrt}=Math;
export const clamp=(v,l,h)=>max(l,min(h,v));
export const overlap=(a,b)=>min(a[1],b[1])-max(a[0],b[0]);

// L is a sector of an annulus. M has open radial slots, all the same depth.
// The angle beta is measured opposite to M's clockwise coordinate. Every
// ray inside a paddle goes from the near intersection with M to L's tip.
// The far intersection lies beyond L. At the two extremes in angle we
// need the tip on one side of centre and the near intersection on the other.
export function indexer({d=2.61,reach=.985,radius=1.77,floor=1.55,
                        width=.28,slots=20,gap=5.75,ends=2,spacing=162}={}){
  if(!(d>radius&&d>reach&&reach>0&&floor>0&&radius>floor&&d-reach>floor&&
       radius*radius+reach*reach<d*d&&width>0&&width<2*reach&&
       [1,2].includes(ends)&&Number.isInteger(slots)&&slots>=2&&gap>0&&gap<180/slots))
    throw RangeError('Bad paddle or groove dimensions');
  const pitch=360/slots,half=asin(width/(2*reach))/rad;
  const entry=acos(min(1,(d*d+reach*reach-radius*radius)/(2*d*reach)))/rad;
  const beta=(t,r)=>atan2(r*sin(t*rad),d-r*cos(t*rad))/rad;
  const extreme=beta(entry,reach);
  const inner=t=>d*cos(t*rad)-sqrt(max(0,radius*radius-(d*sin(t*rad))**2));
  if(entry+half>=90||entry>=acos(reach/d)/rad)throw RangeError('Non-monotone paddle');
  const offsets=ends===1?[0]:[0,spacing];
  if(ends===2&&!(spacing>=2*(entry+half)&&spacing<=360-2*(entry+half)))
    throw RangeError('Overlapping paddle strokes');
  function silhouette(t){
    if(reach+radius<=d||abs(t)>entry+half+1e-10)return null;
    const a=clamp(t-half,-entry,entry), b=clamp(t+half,-entry,entry);
    return [beta(a,a>0?inner(a):reach),beta(b,b<0?inner(b):reach)];
  }
  function contact(angle,m){
    let t,v,end=0;
    for(const delta of offsets){
      t=mod(angle+delta+180,360)-180;
      v=silhouette(t);
      if(v)break;
      end++;
    }
    if(!v)return null;
    // In the frame of the rotating wheel find the nearest actual slot.
    const j=round(((v[0]+v[1])/2+m)/pitch-.5), center=(j+.5)*pitch;
    const low=center-gap-v[0],high=center+gap-v[1];
    return {end,slot:mod(j,slots),t,beta:v,low,high};
  }
  return {d,reach,radius,floor,width,slots,gap,pitch,half,ends,offsets,entry,extreme,
          silhouette,contact};
}

// A tapered axial blade fits between radial faces in a ring. As the blade
// enters, its half angle increases from zero to the half width minus play.
// Outside the mouth it lands on solid metal. No capture is then possible.
export function seating(angle,pitch,mouth,depth,play=.0001){
  if(!(pitch>0&&mouth>play&&play>=0&&2*mouth<pitch&&depth>=0&&depth<=1))
    throw RangeError('Bad lock');
  const slot=round(angle/pitch),z=slot*pitch;
  if(abs(angle-z)>mouth+1e-8)throw Error('Lock strikes the rim, away from a notch');
  const room=mouth-(mouth-play)*depth;
  return {slot,low:z-room,high:z+room};
}

// Two opposed pegs (two zero positions) and a single sweeping pin on the
// same radius. Select by bringing the pin into their plane at the start.
// In reflected coordinates the arm always travels towards decreasing angle.
export const peg={track:1.26,radius:.061,pin:.068,overtravel:2};
export function sweeper(angle,sense=-1,{track,radius,pin,overtravel}=peg){
  const clearance=2*asin((radius+pin)/(2*track))/rad;
  const start=162+overtravel+clearance,end=clearance;
  if(![1,-1].includes(sense)||!(clearance>0&&start+clearance<180&&overtravel>=0))
    throw RangeError('Bad sweep');
  const j=round((start+sense*angle-90)/180);
  function limits(arm){
    const front=arm-end-180*j,back=arm+clearance-180*(j+1);
    return sense<0?{low:back,high:front}:{low:-front,high:-back};
  }
  const {low,high}=limits(start);
  if(angle<low-1e-8||angle>high+1e-8)throw Error('Pin fouls a zero peg on entering');
  return {start,end,sense,clearance,j,limits};
}
