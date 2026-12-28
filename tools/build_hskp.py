"""Пробники HSK: тексты из tools/hsk/1..6.txt -> site/data/hskp.json, с проверкой. Запуск: python3 tools/build_hskp.py
Задания написаны нами по структуре нового HSK 3.0, это не официальные билеты."""
import json,re,sys
from pathlib import Path
R=Path(__file__).resolve().parent; S=R.parent/'site'
F=json.loads((S/'data/foto.json').read_text('utf-8'))['w']; bad=[]
NEED={1:dict(G=40,D=20,D1=20,M=20,B=20),2:dict(G=45,D=45,T=15,M=30,B=15,O=15,H=15),3:dict(G=15,D=30,D2=15,T=30,M=30,B=30,P=30,O=15,H=15),4:dict(T=20,D=24,X=10,B=20,S=10,P=14,R=10,O=10,W=2),5:dict(D=20,X=5,B=10,P=10,R=5,W=2),6:dict(L=10,X=7,E=10,B=10,R=5,W=2)}
def opts(s,n,ln):
    q,*o=s.split(';')
    if len(o)!=n or len(set(o))!=n: bad.append((ln,'варианты',o))
    return q,o
def turn(t):  # голос реплики: 0 женский, 1 мужской; роли в интервью
    m=re.split(r'(主持人：|记者：|嘉宾：|受访者：)',t)
    if len(m)<3: return None
    return [[0 if m[i] in('主持人：','记者：') else 1,m[i+1].strip()] for i in range(1,len(m),2)]
def sex(q,o):
    for t in (q.replace('他们','').replace('她们',''),o):
        if '女的' in t or '她' in t: return 0
        if '男的' in t or '他' in t: return 1
    return 1
out={}
for lv in range(1,7):
    n4=4 if lv>3 or 0 else 3; P={}; k=''
    for i,l in enumerate((R/f'hsk/{lv}.txt').read_text('utf-8').splitlines(),1):
        l=l.strip(); ln=f'{lv}:{i}'
        if not l: continue
        if l[0]=='#': k=l[1:].split()[0]; P.setdefault(k,[]); continue
        a=l.split('|')
        if k=='G':
            if a[0] not in F: bad.append((ln,'нет фото',a[0]))
            P[k].append(a)
        elif k in('D','D2'):
            q,o=opts(a[-1],n4,ln); me=q.startswith('问A：'); q=re.sub('^问A?：','',q); s=sex(q,o[0]); f=1-s if not me else s
            P[k].append([[[(f+j)%2,t] for j,t in enumerate(a[:-1])],q,o])
        elif k=='D1': q,o=opts(a[1],3,ln); q=q[2:]; P.setdefault('D1',[]).append([[[sex(q,o[0]),a[0]]],q,o])
        elif k=='T':
            if a[2] not in '+-': bad.append((ln,'знак'))
            P[k].append([a[0],a[1],int(a[2]=='+'),sex(a[1],'')])
        elif k=='M': P[k].append(a)
        elif k=='B':
            q,o=opts(l,4,ln)
            if '__' not in q: bad.append((ln,'нет пропуска'))
            P[k].append([q,o])
        elif k in('P','L'): q,o=opts(a[1],n4,ln); P[k].append([a[0],q,o])
        elif k in('X','R'):
            t=(turn(a[0]) or [[len(P[k])%2,a[0]]]) if k=='X' else a[0]; P[k].append([t,[list(opts(x,4,ln)) for x in a[1:]]])
        elif k=='S': P[k].append(l.split('/')); len(P[k][-1])==3 or bad.append((ln,'части'))
        elif k=='O': P[k].append(l.split('/'))
        elif k=='H': m=re.match(r'(.*)\((.+)\)(.*)',l); P[k].append(list(m.groups()))
        elif k=='E': P[k].append(a); len(a)==4 or bad.append((ln,'предложения'))
        elif k=='W': P[k].append(a)
    if 'D2' in P: pass
    for t,c in NEED[lv].items():
        if len(P.get(t,[]))!=c: bad.append((lv,t,len(P.get(t,[])),'нужно',c))
    out[lv]=P
json.dump(out,open(S/'data/hskp.json','w'),ensure_ascii=False,separators=(',',':'))
print('ошибок',len(bad),bad[:12]); print({l:sum(map(len,p.values())) for l,p in out.items()},(S/'data/hskp.json').stat().st_size)
