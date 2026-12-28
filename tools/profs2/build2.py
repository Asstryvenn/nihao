"""Шаг 3. Собирает список профессоров: в ORCID человек сам указал, что сейчас работает профессором именно в этом вузе.
Запуск: python3 -I build2.py ПАПКА САЙТ [papers]. С papers сначала докачивает свежие статьи из OpenAlex."""
import json,re,sys,time,unicodedata,urllib.request,urllib.parse,collections,pathlib
D=pathlib.Path(sys.argv[1]);S=pathlib.Path(sys.argv[2]);W='papers' in sys.argv
nz=lambda s:re.sub(r'[^a-z0-9\u4e00-\u9fff]+',' ',re.sub(r"['’]",'',unicodedata.normalize('NFKD',s or '').encode('ascii','ignore').decode().lower()+' '+''.join(re.findall('[\u4e00-\u9fff]+',s or '')))).replace(' the ',' ').replace(' and ',' ').strip().removeprefix('the ')
EN=dict(re.findall(r"(\w+):['\"]([^\"]+?)['\"](?=[,}])",re.search(r"EN=\{(.*?)\}",(S/'js/views.js').read_text())[1]))
EN['xjtu']="Xi'an Jiaotong University"
rows=json.loads((S/'data/unis.json').read_text())['d'];byen={nz(r[0]):r for r in rows};byzh={r[1]:r for r in rows};cur={nz(v):k for k,v in EN.items()}
I=json.loads((D/'inst.json').read_text());inst={}
for x in I:
    al=[x['display_name'],*x.get('display_name_alternatives',[])];r=next((byen[nz(a)] for a in al if nz(a) in byen),None) or next((byzh[a] for a in al if a in byzh),None)
    k=next((cur[nz(a)] for a in al if nz(a) in cur),None)
    if r or k:inst[x['display_name']]=(r,k,{nz(a) for a in al if len(nz(a))>4})
NO=re.compile('Military|Air Force|Army|National University of Defense|Academy of Sciences|China Academy|Academy of Medical|Hospital')
ALL=[(x,al) for n,(r,k,A) in inst.items() if not NO.search(n) for al in A for x in [n]]
AU={}
for f in (D/'auth').glob('*.json'):
    for a in json.loads(f.read_text()):AU[a['orcid'].split('/')[-1]]=a
FD={'Computer Science':'it','Engineering':'eng','Materials Science':'eng','Energy':'eng','Chemical Engineering':'eng','Medicine':'med','Biochemistry, Genetics and Molecular Biology':'med','Immunology and Microbiology':'med','Neuroscience':'med','Health Professions':'med','Nursing':'med','Pharmacology, Toxicology and Pharmaceutics':'med','Dentistry':'med','Agricultural and Biological Sciences':'med','Veterinary':'med','Economics, Econometrics and Finance':'eco','Business, Management and Accounting':'eco','Decision Sciences':'eco','Physics and Astronomy':'phys','Chemistry':'chem','Mathematics':'math','Environmental Science':'env','Earth and Planetary Sciences':'env','Social Sciences':'soc','Psychology':'soc','Arts and Humanities':'soc'}
def rank(r):
    r=' '.join(r.lower().split())
    if re.search(r'visit|adjunct|emerit|honou?rary|guest|post-?doc|student|former|part-?time|兼职|客座|博士后|candidate|co-?advis',r):return None
    if re.search(r'assistant prof|助理教授',r):return 3,'Assistant Professor'
    if re.search(r'assoc\w* (research )?prof|associate(d)? researcher prof|副教授',r):return 2,'Associate Professor'
    if re.search(r'chair prof|讲席教授',r):return 0,'Chair Professor'
    if re.search(r'distinguished prof|特聘教授',r):return 0,'Distinguished Professor'
    if re.search(r'\bprof(essor)?\b|教授',r):return 1,'Professor'
LOW={'of','and','for','the','in','at','on','to','de'}
DP=[(r'statist|mathemat','math it eco phys'),(r'comput|software|artificial|informatic|cyber','it eng math'),(r'physic','phys eng chem'),(r'chemi','chem eng med env'),(r'econom|business|manage|financ','eco soc it env eng math'),(r'medic|hospital|surg|clinic|pharm|nurs|life sci|biolog|biotech|neuro|oncol|health|agri|food|animal|veterin|plant','med chem env eng soc'),(r'material|mechanic|civil|electr|energy|aero|automat|control|engineer','eng it chem phys env math med eco'),(r'environment|earth|geo|ocean|atmosph|water','env eng med chem phys it'),(r'law|educat|psych|language|foreign|histor|philos|sociol|journal','soc med eco it')]
def cap(s):
    s=' '.join((s or '').split());return ' '.join(w.lower() if i and w.lower() in LOW else w.capitalize() if (w.isupper() and len(w)>4) or w.islower() else w for i,w in enumerate(s.split(' ')))
out=[];why=collections.Counter()
for l in (D/'emp.jsonl').open():
    r=json.loads(l);a=AU.get(r['o'])
    if not a or 'gn' not in r:why['не профессор']+=1;continue
    if a['inst'] not in inst:why['вуз не найден']+=1;continue
    row,cid,al=inst[a['inst']];b=None
    for e in r['e']:
        if e[4]:continue
        n=nz(e[0]);k=rank(e[2])
        if k and (n in al or any(len(x)>12 and (n.startswith(x+' ') or n.endswith(' '+x)) for x in al)) and (not b or k<b[0]):b=(k,e)
    if not b: # сам указал другой вуз из списка: берём его
        for e in r['e']:
            k=not e[4] and rank(e[2]);n=nz(e[0])
            if k:
                m=next((x for x,al in ALL if n==al),None)
                if m and (not b or k<b[0]):b=(k,e);row,cid,al=inst[m]
    if not b:
        why['сейчас не здесь']+=1
        if '-v' in sys.argv:print(a['inst'],'|',[(e[0],e[2]) for e in r['e'] if not e[4]][:3])
        continue
    gn,fn=cap(r['gn']),cap(r['fn']);n=f'{gn} {fn}'.strip()
    if not fn or re.search('[^\x00-\u024f]',n):n=a['display_name']
    if not set(nz(n).split())&set(nz(a['display_name']).split()) and nz(n).replace(' ','')!=nz(a['display_name']).replace(' ',''):why['имя']+=1;continue
    zh=next((m[0] for s in [*(r['on'] or []),r['cn'] or '',r['gn'] or ''] if (m:=re.fullmatch('[\u4e00-\u9fff]{2,4}',s.strip()))),'')
    c=collections.Counter()
    for t in a['tp']:c[FD.get(t[1],'soc')]+=t[3]
    if not c:why['нет тем']+=1;continue
    dep=cap(re.sub(r'[\u4e00-\u9fff（）]+','',b[1][1]).strip(' ,;/')) or ''
    ok={f for r,x in DP if re.search(r,dep.lower()) for f in x.split()};top={f for f,k in c.most_common(2)}
    if ok and not ok&top:why['темы не с той кафедры']+=1;continue
    if len(dep)>80:dep=dep[:78].rsplit(' ',1)[0]
    u=cid or row[11];p={'id':'o'+r['o'].replace('-','').lower(),'u':u,'n':n,'t':b[0][1],'un':dep,'f':c.most_common(1)[0][0],'tp':[t[0] for t in a['tp'][:4]],'src':'https://orcid.org/'+r['o'],'h':a['h'],'w':a['works_count'],'a':a['id'].split('/')[-1]}
    if zh:p['zh']=zh
    if not cid:p['ue'],p['ci']=row[0],row[2]
    em=[x for x in r['em'] if re.fullmatch(r'[^@\s]+@[^@\s]+\.\w+',x)]
    if em:p['em']=sorted(em,key=lambda x:not x.endswith('.edu.cn'))[0]
    s=next((x[1] for x in r['ur'] if x[1] and re.match(r'https?://[^/]*\.edu\.cn',x[1])),None)
    if s:p['site']=s
    if r['kw']:p['kw']=[y for x in r['kw'] for y in (z.strip()[:60] for z in re.split('[;,，；]',x)) if len(y)>3][:6]
    out.append(p)
print('вузов найдено',len(inst),'из',len(I),dict(why));print('профессоров',len(out),'вузов',len({p['u'] for p in out}),'email',sum('em' in p for p in out),collections.Counter(p['f'] for p in out),collections.Counter(p['t'] for p in out))
P=D/'papers.json';pap=json.loads(P.read_text()) if P.exists() else {}
if W:
    need=[p['a'] for p in out if p['a'] not in pap];BAD=re.compile(r'^(correction|erratum|corrigendum|retract|editorial|preface|reply|response to|author|expression of concern|table of contents)|<|supplement',re.I)
    for i in range(0,len(need),10):
        g=need[i:i+10];q=urllib.parse.urlencode({'filter':'author.id:'+'|'.join(g)+',type:article,language:en,from_publication_date:2024-06-01,authors_count:<25','sort':'publication_date:desc','per-page':200,'select':'title,publication_year,doi,authorships'},safe=':,|')
        try:j=json.load(urllib.request.urlopen(urllib.request.Request('https://api.openalex.org/works?'+q,headers={'User-Agent':'edu-directory/1.0'}),timeout=60))
        except Exception as e:print('стоп',repr(e));break
        for x in g:pap[x]=[]
        for w in j['results']:
            t=' '.join((w['title'] or '').split())
            if not w['doi'] or BAD.search(t) or not 25<len(t)<190:continue
            for z in w['authorships']:
                k=(z['author']['id'] or '').split('/')[-1]
                if k in g and len(pap[k])<3 and t.lower() not in [y[0].lower() for y in pap[k]]:pap[k].append([t,w['publication_year'],w['doi'].replace('https://doi.org/','')])
        if i%200==0:P.write_text(json.dumps(pap,ensure_ascii=False));print(i,flush=True)
        time.sleep(.1)
    P.write_text(json.dumps(pap,ensure_ascii=False))
for p in out:
    x=pap.get(p.pop('a'))
    if x:p['pp']=x
print('со статьями',sum('pp' in p for p in out))
old=[p for p in json.loads((S/'data/profs.json').read_text()) if not p['id'].startswith('o0')];nm={(p['u'],nz(p['n'])) for p in old}
R={'Chair Professor':0,'Distinguished Professor':0,'Professor':1,'Associate Professor':2,'Assistant Professor':3}
new=[p for p in out if (p['u'],nz(p['n'])) not in nm];new.sort(key=lambda p:(-('em' in p)-('pp' in p),R[p['t']],-p['h']))
# один человек с двумя записями: тот же вуз, имя и хотя бы одна общая тема, оставляем полную
sn={};u2=[]
for p in new:
    k=(p['u'],nz(p['n']))
    if any(set(q['tp'])&set(p['tp']) for q in sn.get(k,[])):continue
    sn.setdefault(k,[]).append(p);u2.append(p)
print('повторы',len(new)-len(u2));new=u2
(D/'profs_new.json').write_text(json.dumps(old+new,ensure_ascii=False,separators=(',',':')));print('итог',len(old),'+',len(new),(D/'profs_new.json').stat().st_size)
