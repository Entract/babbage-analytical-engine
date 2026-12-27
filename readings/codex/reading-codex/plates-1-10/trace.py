"""Run with python -B trace.py from plates-1-10, then python -B audit.py."""
from readings import *
from plans import gears

def register():
    for i,axis,other in [('J','J','L'),('G','G','S')]:
        part(i,'loose transfer pinion '+i,i,i,'select one register or idle','A or '+other,other+' or A',
             'both axial ends, V and slot lines on exposed upper end')
        part(i+'-shaft','selector spindle '+i,"'"+i,i,'lift together, let the pinions turn separately','control omitted',i)
    for i,axis in [('L','J'),('S','G')]:
        part(i+'-fine','long working teeth of '+i,i,i,'constant mesh',axis,i+' web','no end bevel established')
        part(i+'-broad','wide-pitch end teeth of '+i,i,i,'cross to the other long pinion',i+' web','S' if i=='L' else 'L',
             'no bevel shown in the X at the ends')
        part(i+'-web','connecting web and sleeve of '+i,i,i,'tie the courses together',i+' fine teeth',i+' end course')
        part(i+'-shaft','spindle of '+i,"'"+i,i,'coupling spindle' if i=='L' else 'rises in bearings')
        part(i+'-pin','transverse pin at '+i,None,i,'register a collar on the shaft',conf='end in elevation and two dashed sides in plan')
    part('L-foot','other wide end of L','L','L','pick up S one place below','S raised','L-fine',
         'none shown','count and phase not independently visible in plan')
    parts['L-foot']['teeth']=dict(count=None,all_round=None,clockwise_tip_degrees=None,
        qualification='Second end in elevation only. Would need 28 in the same pitch for the described step. No separate view of its teeth.')
    part('L-dogs','two-ended coupling arm','a, a','L','temporarily couple free wheels to shaft','L-shaft','L-pegs')
    part('L-pegs','two opposed pointed pegs','a, a','L','enter opposite holes','L-dogs','L-web','points up, openings flare underneath')
    part('S-runner','foot below long sleeve',None,'S','bear on lifting bridge','carrier','S-web',conf='pin section. Fastening uncertain')
    for ax in ('b1','b2'):
        part(ax,'lifting post '+ax,'E / b',ax,'raise support of S','control omitted','carrier')
        part(ax+'-bush','stepped collar on '+ax,None,ax,'hold c on lifting post',ax,'carrier',bevel='top shoulder')
    part('carrier','support between the two posts','c','S','lift S as one set','b1 b2','S-runner')
    part('A8','figure wheel in the transfer plan','A','A','one visible rim for positions 1 to 4','arms or J or G','J or G',
         '3 below, 2 above. 1 and 4 straight in section')
    part('A1','figure wheel in detail','A','A','numeral ring, web and journal','arms or transfer','transfer or lock',
         '3 below, 2 above. 1 and 4 straight in section')
    part('lock','triangular lock crown',None,'A','register the numeral divisions','lock omitted','A1')
    part('dog','two inward lugs','b','A','take the sweep','arms','A1')
    part('shaft','reducing spindle',"A / 'A",'A','give off by turning towards zero','unshown drive','key')
    part('key','feather down spindle','c','A','turn zero sleeves','shaft','sleeve or H')
    part('sleeve','hub of opposed zero fingers',None,'A','turn with central spindle','key','arms')
    part('arms','opposed zero fingers',"a, a′",'A','sweep lugs','sleeve','dog')
    part('frame','main plate','F','A','carry journal and uprights')
    part('bridge','middle bearing plate','d','A','journal between 3 and 2')
    for i,j in [('upper','c'),('lower','e')]:
        part(i,'thin separating ring '+i,j,'A','divide paired rims and pass fingers inside')
    for label in ['-','+']:
        a='h'+label
        part('post'+label,'upright '+label,'h',a,'fix the subframe to F')
        part('tube'+label,'spacers about upright '+label,'h',a,'set the intermediate plates')
    part('B','auxiliary lift rod','B','B','move the sign selector separately','control omitted','D')
    part('D','arm on sign rod','D','B','transfer vertical motion','B','E')
    part('D-pin','cross pin in head of B',None,'B','pin the arm to the rod')
    part('E','grooved threaded collar','E','A','take up arm D','D','H')
    part('H','independent sleeve','H','A','move the upper pair of fingers','E and feather','arms')
    part('H-pin','end view in central head',None,'A','small securing pin or mark at key',conf='uncertain, do not pin sliding sleeve to shaft')
register()
gears()
from sections import read_section
for p in (2,4,3,5,6,7):read_section(p)
from transfer import read_train
for p in (9,10):read_train(p)
from second import more
more()
export()
