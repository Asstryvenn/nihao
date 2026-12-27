import json,re,sys,html
from collections import Counter,defaultdict
S,OUT=sys.argv[1:3]; J=lambda n:json.load(open(f'{S}/raw/{n}.json'))
E=lambda s:html.escape(s,quote=False)
B=defaultdict(lambda:defaultdict(list)); CAP=130; n=Counter()
def lvl(w): t=sum(map(len,w)); return 0 if t<260 and len(w)<5 else 1 if t<620 else 2
EASY={'Дроби и степени','Уравнения','Множества и неравенства','Показательные уравнения'}
def LV(t,x):
    l=lvl(x['w'])
    if t in EASY: l=min(l,1)
    return 0 if len(x['q'])<60 and t in EASY else l
M=[x for x in J('math2k') if x['ok'] and sum(map(len,x['w']))<=900]
by=defaultdict(list)
for x in M: by[x['t']].append(x)
# near duplicates: the same words with other numbers count once
for t,a in by.items():
    seen=set(); keep=[]
    for x in a:
        k=re.sub(r'[^a-z\\]+','',re.sub(r'\d','',x['q'].lower())+'|'+re.sub(r'\d','',''.join(x['o']).lower()))
        if k in seen and len(k)>40: n['near']+=1; continue
        seen.add(k); keep.append(x)
    for x in keep[:CAP]: B['math'][t].append(dict(q=E(x['q']),o=[E(o) for o in x['o']],w=[E(w) for w in x['w']],l=LV(t,x),c='n'+str(x['i'])))
for x in J('sci2'): B[x['subject']][x['t']].append(dict(q=E(x['q']),o=[E(o) for o in x['o']],w=[E(w) for w in x['w']],l=lvl(x['w']) if len(x['w'])<3 else 1,c='m'+str(x['i'])))
for x in J('own'): B[x['subject']][x['t']].append(dict(q=[E(s) for s in x['q']],o=[[E(s) for s in o] for o in x['o']],w=[[E(s) for s in w] for w in x['w']],l=x['l'],c='o'))
N={}
for s,d in B.items():
    for t in d:
        d[t].sort(key=lambda r:r['l']); N[s+':'+t]=[r['l'] for r in d[t]]
    json.dump(d,open(f'{OUT}/data/bank_{s}.json','w'),ensure_ascii=False,separators=(',',':')); print(s,sum(map(len,d.values())),{t:len(a) for t,a in d.items()})
T=Counter({'web':sum(r['c']!='o' for d in B.values() for a in d.values() for r in a),'own':sum(r['c']=='o' for d in B.values() for a in d.values() for r in a)})
print(T,n); open(f'{OUT}/js/bankn.js','w').write('/* сборка tools/build_bank.py: уровни готовых задач по темам, порядок как в data/bank_*.json */\nconst BNKN='+json.dumps({k:''.join(map(str,v)) for k,v in N.items()},ensure_ascii=False,separators=(',',':'))+';\nconst BNKT='+json.dumps(T)+';\n')
