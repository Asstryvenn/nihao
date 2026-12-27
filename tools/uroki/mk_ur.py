import json,re,sys
S,SITE=sys.argv[1:3]; W=json.load(open(SITE+'/data/hsk3_words.json')); WM={}
for w in W: WM.setdefault(w[0],w)
EX={l.split('=')[0]:l.split('=')[1].split('|') for l in open(S+'/hsk/ex.txt').read().split('\n') if '=' in l}
NM={'安娜','李明','小明','李华','小丽','王小雨','小雨','北京','西安'}
def seg(t):
    o=[];i=0
    while i<len(t):
        for k in range(min(5,len(t)-i),0,-1):
            x=t[i:i+k]
            if (x in WM or x in EX) and not(t[i:i+k+1] in EX): o.append((x,WM[x][4] if x in WM and x not in EX else 0)); i+=k; break
        else:
            if re.match(r'[\u4e00-\u9fff]',t[i]): o.append((t[i],99))
            i+=1
    return o
U={};cur=None
for ln,l in enumerate(sum([open(f'{S}/hsk/l{i}.txt').read().split('\n') for i in(1,2,3)],[])):
    l=l.strip()
    if not l: continue
    if l[0]=='#': cur=U[l[1:]]=dict(d=[],t=[],q=[],w=dict(l=[])); continue
    k,_,r=l.partition(' '); p=[x.strip() for x in r.split('|')]
    if k in 'AB': assert len(p)==4,l; cur['d'].append([k]+p)
    elif k=='T': assert len(p)==4,l; cur['t'].append(p)
    elif k=='?': cur['q'].append([p[0],int(p[1])])
    elif k=='W': cur['w']['k']=p[0].split(' ')[0]; cur['w']['f']=p[0].split(' ')[1] if ' ' in p[0] else ''
    elif k=='P': cur['w']['p']=p; assert len(p)==3,l
    elif k=='L': cur['w']['l'].append(p); assert len(p)==3,l
    elif k=='K': cur['w']['h']=p[0].split()
    elif k=='S': cur['w']['s']=p; assert len(p)==4,l
    elif k=='N': cur['n']=p
    else: raise SystemExit(l)
from collections import Counter
hi={};unk=Counter();badK=[]
for k,u in U.items():
    L=int(k[0]); c=Counter()
    for t in [x[1] for x in u['d']]+[x[0] for x in u['t']]+[x[0] for x in u['q']]+[u['w']['s'][0]]:
        for w,l in seg(t):
            if l==99: unk[w+'@'+k]+=1
            elif l>L: c[w+str(l)]+=1
    hi[k]=c; badK+=[(k,w) for w in u['w']['h'] if w not in WM]
    assert len(u['d'])>=4 and len(u['t'])>=3 and len(u['q'])==3 and len(u['w']['l'])==3,k
    if re.search('[—–]',json.dumps(u,ensure_ascii=False)): print('dash',k)
    miss=[w for w in u['w']['h'] if w not in u['w']['s'][0]]; 
    if len(miss)>2: print('helper not in sample',k,miss)
print(len(U)); print('above level:',{k:list(v) for k,v in hi.items() if v}); print('unknown',list(unk)); print('helpers not in dict',badK)

def py(x): return EX[x][0] if x in EX else WM[x][1]
def tk(t):
    o=[];last=0
    i=0
    for w,l in seg(t):
        j=t.index(w,i)
        if j>i: o.append(t[i:j])
        o.append(w+'='+(py(w) if l!=99 else '?')); i=j+len(w)
    if i<len(t): o.append(t[i:])
    for a,b in(('去=qù/过=guò','去=qù/过=guo'),('重=chóng','重=zhòng'),('我=wǒ/只=zhī/想','我=wǒ/只=zhǐ/想'),('/只=zhī/穿','/只=zhǐ/穿'),('也=yě/可以=kěyǐ/还=hái/。','也=yě/可以=kěyǐ/还=huán/。')):
        r='/'.join(o).replace(a,b); o=r.split('/')
    return '/'.join(o)
ALL=[]
for u in U.values():
    for x in u['d']: ALL.append(x[1]); x[1]=tk(x[1])
    for x in u['t']+u['q']+[u['w']['s']]: ALL.append(x[0]); x[0]=tk(x[0])
U['x']={k:v for k,v in EX.items()}
json.dump(ALL,open(S+'/hsk/all.json','w'),ensure_ascii=False)
json.dump(U,open(SITE+'/data/uroki.json','w'),ensure_ascii=False,separators=(',',':'))
