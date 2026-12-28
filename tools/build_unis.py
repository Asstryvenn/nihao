"""Собирает site/data/unis_x.json: полный разбор каждого вуза для страниц #uni-*.
Запуск: python3 tools/build_unis.py ПАПКА_С_ИСТОЧНИКАМИ
Источники: climate NASA POWER (средние 2001-2020), OurAirports (public domain), Wikidata CC0, Wikipedia (год и краткое имя, ссылка),
список Double First-Class 2022 (moe.gov.cn), расходы горожан по провинциям: China Statistical Yearbook 2025, таблица 6-27."""
import csv,json,math,re,sys,collections as C
from pathlib import Path
root=Path(__file__).resolve().parent.parent; S=Path(sys.argv[1])
U=json.loads((root/'site/data/unis.json').read_text('utf-8')); D=U['d']
SM=str.maketrans('學國華東師範業醫藥開門廣廈龍灣書體藝術財經電聯農','学国华东师范业医药开门广厦龙湾书体艺术财经电联农')
def km(x1,y1,x2,y2):
    a,b,c,d=map(math.radians,(y1,x1,y2,x2)); return 12742*math.asin(math.sqrt(math.sin((c-a)/2)**2+math.cos(a)*math.cos(c)*math.sin((d-b)/2)**2))
air=[]
for r in csv.DictReader(open(S/'air.csv',encoding='utf-8')):
    if r['iso_country'] in('CN','HK','MO') and r['iata_code'] and r['scheduled_service']=='yes' and r['type'] in('large_airport','medium_airport','small_airport'):
        air.append([r['iata_code'],re.sub(r' (International )?Airport$','',r['name']).strip(),float(r['longitude_deg']),float(r['latitude_deg']),r['type']=='large_airport'])
ai={a[0]:i for i,a in enumerate(air)}
clim=json.loads((S/'clim.json').read_text()); ck=sorted(clim); ci={k:i for i,k in enumerate(ck)}
cl=[[*(round(x) for x in clim[k]['t'][:12]),*(round(x*30.4) for x in clim[k]['r'][:12])] for k in ck]
disc=json.loads((S/'disc.json').read_text())
z=json.loads((S/'zhwiki.json').read_text())
B=C.defaultdict(list)
for r in csv.DictReader(open(S/'base.csv',encoding='utf-8')): B[r['zh'].translate(SM)].append(r['u'])
W=C.defaultdict(dict)
for r in csv.DictReader(open(S/'wiki.csv',encoding='utf-8')):
    m=re.match(r'https://(\w+)\.wikipedia\.org/wiki/(.+)',r['a']); 
    if m and m[1] in('en','ru'): W[r['u']][m[1]]=m[2]
st={}
for r in csv.DictReader(open(S/'stud.csv',encoding='utf-8')):
    v=[x for k,x in r.items() if k!='u' and x and re.fullmatch(r'\d+(\.0)?',x)]
    if v: st[r['u']]=max(int(float(x)) for x in v)
inc={}
for r in csv.DictReader(open(S/'misc.csv',encoding='utf-8')):
    if r['inc'][:4].isdigit(): inc.setdefault(r['u'],int(r['inc'][:4]))
foto=json.loads((S/'foto.json').read_text()) if (S/'foto.json').exists() else {}
X=[];n=C.Counter()
for r in D:
    en,zh,p,x,y,web,ru,c,l,o,s,code,t,yr=r[:14]; e={}
    big=min(((km(x,y,a[2],a[3]),i) for i,a in enumerate(air))); far=min(((km(x,y,a[2],a[3]),i) for i,a in enumerate(air) if a[4]))
    e['a']=[big[1],round(big[0])]
    if far[1]!=big[1]: e['A']=[far[1],round(far[0])]
    e['c']=ci[c+'|'+p]
    q=(B.get(zh.translate(SM)) or [None])[0]; w=W.get(q,{}) if q else {}
    if z.get(zh): w={**w,'zh':z[zh]['t']}
    if w: e['w']=[w.get(k,'') for k in('en','ru','zh')]; n['wiki']+=1
    if z.get(zh):
        T=z[zh]['e']; m=re.search(r'简称[「“"]?([\u4e00-\u9fff]{2,5}?)[」”"，、,）)。；]',T)
        if m and m[1]!=zh: e['n']=m[1]; n['short']+=1
        if not yr:
            m=re.search(r'(?:创建|创办|成立|始建|建校|创立)(?:于|時間|时间)?[^\d。]{0,4}((?:18|19|20)\d\d)年',T)
            if m: e['y']=int(m[1]); n['yr']+=1
    if not yr and 'y' not in e and q in inc: e['y']=inc[q]; n['yr']+=1
    if q in st and 300<st[q]<200000: e['s']=st[q]; n['stud']+=1
    k=zh if zh in disc['u'] else None
    if k: e['d']=disc['u'][k]; n['disc']+=1
    if code in foto or zh in foto:
        f=foto[code if code in foto else zh]; e['f']=[f[1],f[2],f[0]]; n['foto']+=1
    X.append(e)
miss=[k for k in disc['u'] if k not in {r[1] for r in D}]
out={'x':X,'air':[a[:2]+[round(a[2],2),round(a[3],2)] for a in air],'cl':cl,'dn':disc['n']}
(root/'site/data/unis_x.json').write_text(json.dumps(out,ensure_ascii=False,separators=(',',':')),'utf-8')
print(len(X),len(air),dict(n),'нет в справочнике',miss,(root/'site/data/unis_x.json').stat().st_size)
