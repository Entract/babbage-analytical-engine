"""Read the transcribed rows. All numbers used as coefficients and answers
are rationals. Destructive store, adjacent table and algebraic interpretations
are separate trials. Python 3.10+, standard library only.
"""
import json
import re
from collections import Counter
from fractions import Fraction as F
from math import factorial, prod
from pathlib import Path
from random import Random

HERE = Path(__file__).resolve().parent


def read(path):
    return json.loads(path.read_text(encoding="utf-8-sig"))


def dump(path, obj):
    path.write_text(json.dumps(obj, default=str, ensure_ascii=False, indent=2, allow_nan=False) + '\n', encoding='utf8')


def source(t, seed):
    names = t['initial'].split()
    rng = Random(1837 + seed)
    puzzle = t['check']
    values = {s: F(rng.randrange(1, 38), rng.randrange(2, 14))
              for s in dict.fromkeys(names + [f'{f}{i}' for f in 'fgh' for i in range(3)]) if s != '.'}
    if puzzle == 'radius':
        values.update(P=F(288), dP=F(72), Q=F(168), dQ=F(344), ddQ=F(224), dddQ=F(48), B=F(27,80))
    if puzzle == 'linear2':
        s, eta = F(1,3), F(2+seed,7)
        values.update(p=1+eta**2, dp=1+eta**2, q=s*eta, dq=eta, r=(1-s)*eta, dr=eta)
    if puzzle == 'ratios':
        s = F(3+seed, 2)
        values.update(P=F(2), m=s**2, dm=1+2*s, ddm=F(2), n=F(1), dn=F(3), ddn=F(2))
    start = {i:values[x] for i,x in enumerate(names,1) if x!='.'}
    return start, values


def parse(word):
    to, expr = word.split('=')
    terms = re.findall(r'(\*-|[+*/-]?)(\d+|c|@\w+)',expr)
    assert ''.join(op+term for op,term in terms)==expr,word
    return [int(i) if i!='c' else i for i in to.split(',')], [
        (op,int(i) if i.isdigit() else i) for op,i in terms]


def play(t, initial, values, mode='adjacent'):
    """One simultaneous update per ink row. The first operand may already
    have been sent to the mill. A different operation ends its lifetime."""
    v=initial.copy()
    last, held = None, None
    trace, cleared, reused, missed, writing = [], [], [], [], []
    for k,row in enumerate(t['rows'],1):
        writes = {}
        reads=set()
        jobs=[parse(word) for word in row.split()]
        first=jobs[0][1]
        a=first[0][1] if len(first)==2 and first[1][0] in ('*','*-') else None
        same=a is not None and last==a
        if not same:
            held=v.get(a)
        for dest,terms in jobs:
            acc=F(0)
            for op,col in terms:
                if isinstance(col,str) and col.startswith('@'):
                    val=values[col[1:]]
                elif same and mode=='adjacent' and col==a:
                    val=held
                    if k not in reused:
                        reused.append(k)
                else:
                    reads.add(col)
                    val=v.get(col)
                    if col not in v and [k,col] not in missed:
                        missed.append([k,col])
                if val is None or acc is None or op=='/' and not val:
                    acc=None
                elif op=='*': acc*=val
                elif op=='*-': acc*=-val
                elif op=='/': acc/=val
                elif op=='-': acc-=val
                else: acc+=val
            for d in dest:
                assert d not in writes
                writes[d]=acc
        keep=t.get('giveRestore',{}).get(str(k),[])
        if isinstance(keep,int):
            keep=[keep]
        if mode!='labels':
            for j in reads-set(keep):
                if j in v:
                    del v[j]
                    cleared.append([k,j])
        for j in writes.keys() & v.keys():
            if writes[j]!=v[j]:
                writing.append([k,j])
        v.update(writes)
        last=a
        trace.append(writes)
    return dict(end=v, trace=trace, empty=missed, retained=reused, overwrites=writing, cleared=cleared)


def mat(v,n):
    return [[v[1+i*(n+1)+j] for j in range(n+1)] for i in range(n)]


def solve(rows):
    # Independent reference, pivot and normalise a column at a time.
    q=[r[:-1]+[-r[-1]] for r in rows]
    for j in range(len(q)):
        m=next(i for i in range(j,len(q)) if q[i][j])
        q[j],q[m]=q[m],q[j]
        q[j]=[x/q[j][j] for x in q[j]]
        for i,r in enumerate(q):
            if i!=j:
                q[i]=[x-r[j]*y for x,y in zip(r,q[j])]
    return [r[-1] for r in q]


def residual(t,v0,v):
    name=t['check']
    n=4 if name=='pivot4' else 3
    x=solve(mat(v0,n))[:-1]+[F(1)]
    if name=='sum3': dest=[[1,2,3],[5,6,7]]
    if name=='pivot3': dest=[[1,2,4],[5,6,8]]
    if name=='pivot4': dest=[[16,17,18,20],[6,7,8,10],[1,2,3,5]]
    q=[[v[j] for j in slots] for slots in dest]
    assert solve(q)==x[:-1]
    return [sum(a*b for a,b in zip(row,x)) for row in q]


def card_check(t,v0,q):
    # Replay the variable pairs in *their own* order. Complement on a
    # transfer between two store columns, no complement across the mill.
    cardset=t['variableCards']
    if not cardset: return
    store=v0.copy()
    for k,(row,cards) in enumerate(zip(t['rows'],cardset,strict=True)):
        operands=[]
        for pair in cards.split():
            a,b=map(int,pair.split('>'))
            if a:
                value=store.pop(a)
                if len(operands)<2:
                    operands.append(value)
                if b:
                    assert b not in store, (k,b)
                    store[b]=-value
            else:
                x,y=operands
                if '*' in row: z=x*y
                elif '/' in row: z=-y/x
                else: z=x-y
                assert b not in store and z==q['trace'][k][b],(k,b,z,row)
                store[b]=z
        for j,w in q['trace'][k].items():
            assert store[j]==w
    assert sum(len(c.split()) for c in cardset)==t['cardCount']


def zero_test(t,start,v,vals):
    # Apply the same written 33 operations to the exchanged columns.
    x=solve(mat(start,3))
    assert all(v[i]==0 for i in [2,6,10])
    assert all(v[k]*x[1]+v[k+2]*x[2]+v[k+3]==0 for k in (1,5,9))
    after=play(t,{j:v[j] for j in range(1,13)},vals)
    tmp=after['end']
    assert all(tmp[j]==0 for j in (1,2,5,6,9,10))
    return [-tmp[k+1]/tmp[k] for k in (3,7,11)],x[-1]


def verify(t,start,f,q):
    v=q['end']
    name=t['check']
    def grab(*ids):
        return [v[i] for i in ids]
    if name=='solve2':
        sol=solve(mat(start,2))
        return (grab(3),sol[:1]) if len(t['rows'])==7 else (grab(7,5),sol)
    if name=='solve3':
        return grab(5),solve(mat(start,3))[:1]
    if name=='ratio':
        return grab(3),[f['b']/f['a']]
    if name=='mean':
        a,b,c,d=start.values()
        return grab(9),[(a*b+c*d)/(a+c)]
    if name=='polydiv':
        # Multiply the quotient by the linear factor, through order 6.
        return [v[k+7]*f['a']+(v[k+6]*f['b'] if k else F(0))
                for k in range(7)], [start[i] for i in range(8,15)]
    if name in ('reduceX','reduceY'):
        x,y=solve(mat(start,2))
        if name=='reduceX':return [v[2]/v[1]],[x]
        return [v[3]/v[2]],[y]
    if name in ('sum3','pivot3','pivot4'):
        r=residual(t,start,v)
        return r,[F(0)]*len(r)
    if name=='zero3':
        z,expected=zero_test(t,start,v,f)
        return z,[expected]*3
    if name.startswith('cards'):
        n=int(name[-1])
        eq=[[start[h]]+[start[7-n+5*i+j-1] for j in range(n)] for i,h in enumerate(t['pivots'])]
        card_check(t,start,q)
        if t['output']=='22=z':
            return [v[22]],solve(eq)[1:]
        reduced=[[v[k] for k in t['results'][i:i+n]] for i in range(0,n*(n-1),n)]
        recovered=solve(reduced)
        return recovered,solve(eq)[1:]
    if name=='rec1':
        return grab(3),[(f['u0']*f['f0']+f['g0'])*f['f1']+f['g1']]
    if name=='rec2':
        u2=f['u1']*f['f0']+f['u0']*f['g0']+f['h0']
        u3=u2*f['f1']+f['u1']*f['g1']+f['h1']
        return grab(4,5,6),[u3,u3,u2]
    if name=='ratios':
        def term(a,j):
            return f[a]+j*f['d'+a]+j*(j-1)//2*f['dd'+a]
        expected=[f['P']*prod(term('m',j)/term('n',j) for j in range(i)) for i in range(1,5)]
        if len(t['rows'])==38:
            return [q['trace'][k][8] for k in (1,13,25,37)],expected
        return grab(17,18,19,20),expected
    if name=='linear2':
        a,b=f['g'],f['f']
        expect=[]
        for i in range(3):
            p,r,s=[f[c]+i*f['d'+c] for c in 'pqr']
            a,b=b,(p*b-r*a)/s
            expect.append(b)
        return [q['trace'][i][j] for i,j in [(3,15),(10,14),(17,17)]],expect
    if name in ('conv6','conv7','products'):
        def multiply(i,j):
            return f['A'+str(i)]*f['a'+str(j)]
        coeff=[sum(multiply(i,k-i) for i in range(k+1)) for k in range(7 if name=='conv7' else 6)]
        if name=='conv6':return grab(13,18,7,3,9,2),coeff
        if name=='conv7':return grab(1),coeff[-1:]
        return [q['trace'][k][13+k] for k in range(21)], [multiply(i,j) for i in range(6) for j in range(6-i)]
    if name=='radius':
        # Direct term from the factorial formula on the cover, n=6 and a=1.
        def coeff(p):
            n=6
            return (-1)**(p+1)*F((n+2*p)*n**(n-2+2*p),factorial(n+p)*factorial(p)*2**(n-1+2*p))
        return [(-1)**i*q['trace'][k][dest[-1]] for i,(k,dest) in enumerate(zip([1,5,10,16,22,28],t['placements']))], [coeff(p) for p in range(1,7)]
    raise ValueError(name)

def advance(t,seed):
    """Use negative carriages. Read each old difference once, accumulate on
    one carriage and start the next on a second. Rerun with other numbers."""
    n=t['degree']
    old=[F(i) for i in t['initial'].split()]
    def target(x):
        return F(x)**n + (2*x+3 if n==2 else 0)
    if seed:
        def target(x):
            return sum(F(k+seed,k+2)*x**k for k in range(n+1))
        layer=[target(x) for x in range(n+1)]
        old=[]
        while layer:
            old.insert(0,layer[0])
            layer=[b-a for a,b in zip(layer,layer[1:])]
    rows=[]
    results=[]
    for step in range(1,t['cycles']+1):
        car=[-old[0],F(0),F(0)]
        new=[car[0]]
        rows.append(car.copy())
        prev=0
        for j in range(1,n+1):
            car[prev]-=old[j]
            new.append(car[prev])
            if j<n:
                other=1 if prev==0 else 0
                car[other]=-old[j]
            rows.append(car.copy())
            if j<n:
                nxt=3-prev-other
                car[nxt]=car[other]
                car[prev]=car[other]=F(0)
                prev=nxt
                rows.append(car.copy())
        old=new
        result=(-1)**step*new[-1]
        assert result==target(step)
        results.append(result)
    assert len(rows)==len(t['rows'])
    discrep=[]
    if not seed:
        for i,(r,s) in enumerate(zip(rows,t['rows']),1):
            for j,(a,b) in enumerate(zip(r,s.split(),strict=True),1):
                if b!='.' and (a is None or a%1000!=int(b)):
                    discrep.append([i,j,str(a),b])
        assert [int(r*(-1)**k%1000) for k,r in enumerate(results,1)]==list(map(int,t['results']))
    if seed==0:
        assert discrep==([[30,2,'369','469']] if n==4 else [])
        assert [x for x in t['results']]==[t['rows'][k*2*n-1].split()[1 if n==3 else 2] for k in range(1,5)]
    data={'terms':results,'carriageMismatches':discrep, 'trace':rows}
    if not seed and n==4:
        def more(r):
            new=r[:]
            terms=[]
            for _ in range(2):
                new=[new[0]]+[x+y for x,y in zip(new,new[1:])]
                terms.append(new[-1])
            return terms
        raw=old.copy()
        raw[2]=F(t['exception']['store'])
        raw[3]=F(t['rows'][29].split()[1])
        data['continueFromStore']=more(raw)
        data['continueFromArithmetic']=more(old)
        assert data['continueFromStore']==[725,1514]
        assert data['continueFromArithmetic']==[625,1296]
    return data


def outline(seed):
    # No five-row schedule on the page. A cycle of adjacent pairs is
    # one possible interpretation, not the missing set of cards.
    rng=Random(513+seed)
    eq=[[F(rng.randrange(1,38),rng.randrange(2,14)) for _ in range(6)] for i in range(5)]
    expected=solve(eq)[-1]
    trace=[]
    for i in range(4):
        eq=[[a[i]*y-b[i]*x for x,y in zip(a,b)] for a,b in zip(eq,eq[1:]+eq[:1])]
        trace.append(eq)
    assert all(-r[-1]/r[-2]==expected for r in eq)
    return dict(v=expected,trial='cyclic neighbours supplied here',trace=trace)


def loop(t,seed):
    a=[F(i+1,3+i+seed) for i in range(4)]
    b=[F(11-i,i+2+seed) for i in range(4)]
    big=small=total=counter=0
    trace=[]
    terms=[]
    for k,row in enumerate(t['rows'],1):
        if row.startswith('T,C='):
            assert counter==0 and row==f'T,C={total}+1'
            total+=1
            counter=total
            s=F(0)
            trace.append(total)
        elif row.startswith('m='):
            move=t['letterMoves'].get(str(k),(0,0))
            big+=move[0]
            small+=move[1]
            assert row==f'm={"ABCD"[big]}*{"abcd"[small]}'
            m=a[big]*b[small]
            trace.append(m)
        elif row.startswith('s='):
            s+=m
            trace.append(s)
        else:
            assert row==f'C={counter}-1'
            counter-=1
            trace.append(counter)
            if counter:
                assert k in t['Yback']
            else:
                assert k in t['Zback']
                terms.append(s)
    assert terms==[sum(a[j]*b[i-j] for j in range(i+1)) for i in range(4)]
    return dict(terms=terms,nextCounter=counter,trace=trace)


def check(t,seed):
    kind=t['check']
    if kind=='difference':
        return 'carriages',advance(t,seed)
    if kind=='outline5':
        return 'outline',outline(seed)
    if kind=='cardloop':
        return 'card groups',loop(t,seed)
    v,f=source(t,seed)
    bare=play(t,v,f,'destructive')
    actual=play(t,v,f,'adjacent')
    report={'start':v,'destructiveEmpty':bare['empty'],
            'adjacentTableRows':actual['retained'],'stillEmpty':actual['empty'],
            'overwrittenWhileLive':actual['overwrites']}
    status='adjacent table' if actual['retained'] else 'explicit'
    if kind=='products':
        # The second L/013 grid does not restore all the factors it names.
        # Evaluate the written products with *their original labels*.
        report['destructivePrefix']=actual['trace'][:actual['empty'][0][0]-1]
        actual['trace']=[play({'rows':[s]},v,f)['trace'][0] for s in t['rows']]
        status='partial products'
    elif kind=='mean':
        actual=play(t,v,f,'labels')
        status='keep originals'
    else:
        assert not actual['empty'],actual['empty']
    a,b=verify(t,v,f,actual)
    assert a==b,(kind,a,b)
    report.update(result=a,trace=actual['trace'])
    if kind=='radius' and seed==0:
        assert a[-1]==F(-177147,157696000)
    if kind=='solve2':
        assert bare['empty'][0]==[2,5]
        assert not actual['empty']
    return status,report


def chain(july):
    # Carry exactly the reduced coefficients across sheets.
    parts=['019','020'] if july else ['021','022']
    tables=[t for part in parts for t in read(HERE/('L-'+part+'.json'))['tables']]
    _,vals=source(read(HERE/'L-019.json')['tables'][0],5)
    start={i:vals[x] for i,x in enumerate(tables[0]['initial'].split(),1) if x!='.'}
    roots=solve([[start[h]]+[start[2+5*i+j] for j in range(4)]
                 for i,h in enumerate(tables[0]['pivots'])])
    for n,t in zip((4,3,2),tables):
        q=play(t,start,vals)
        assert not q['empty']
        card_check(t,start,q)
        v=q['end']
        if n>2:
            start={key:v[key] for key in t['results']}
    if july:
        z=v[22]
    else:
        z=-v[5]/v[4]
    assert z==roots[-1]
    return z


def main():
    sheets=sorted(HERE.glob('L-*.json'))
    docs=[read(p) for p in sheets]
    pictures=[p for d in docs for p in d['pictures']]
    assert len(set(pictures))==len(pictures)==86 and len(sheets)==27
    results={}
    counts=Counter()
    for doc in docs:
        for index,t in enumerate(doc['tables'],1):
            key=doc['number']+'#'+str(index)
            speed=1 if t['check']=='radius' else 5
            for seed in range(speed):
                try:
                    status,report=check(t,seed)
                except Exception:
                    print('Failed',key,seed)
                    raise
                if seed==0:
                    results[key]=dict(status=status,rows=len(t['rows']),runs=speed,**report)
                    counts[status]+=1
    chains={'July':chain(True),'August':chain(False)}
    assert chains['July']==chains['August']
    dump(HERE/'results.json',dict(samples='First trial shown. Row numbers begin at one.',chains=chains,tables=results))
    print(len(results),'tables or outlines,',sum(x['rows'] for x in results.values()),'rows,',
          sum(x['runs'] for x in results.values()),'runs',dict(counts))
    print('Last variable',chains)
    for k,v in results.items():
        gaps=v.get('destructiveEmpty',[])
        if gaps or v.get('carriageMismatches'):
            print(k,' '.join(f'{a}/v{b}' for a,b in gaps),v.get('carriageMismatches',''))


if __name__=='__main__':
    main()
