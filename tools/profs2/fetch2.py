"""Шаг 2. Для каждого вуза берём авторов с ORCID, затем в ORCID (публичные записи, CC0) проверяем: сейчас ли человек работает в этом вузе и профессор ли он.
Запуск: python3 fetch2.py ПАПКА. Можно прерывать, продолжит с того же места."""
import json,sys,time,urllib.request,urllib.parse,pathlib,re,threading
from concurrent.futures import ThreadPoolExecutor
D=pathlib.Path(sys.argv[1]);A=D/'auth';A.mkdir(exist_ok=True);UA='edu-directory/1.0'
NO=re.compile('Military|Air Force|Army|National University of Defense|Academy of Sciences|China Academy|Shenzhen International Graduate|Shanghai Medical College of Fudan|Chinese Academy')
I=[x for x in json.loads((D/'inst.json').read_text()) if not NO.search(x['display_name'])][:165]
def get(u,h={}):
    for i in range(5):
        try:
            r=urllib.request.urlopen(urllib.request.Request(u,headers={'User-Agent':UA,**h}),timeout=60);return json.load(r)
        except Exception as e:
            c=getattr(e,'code',0)
            if c in(404,409,410):return {}
            time.sleep(2+i*4)
    return None
for x in I:
    k=x['id'].split('/')[-1];f=A/(k+'.json')
    if f.exists():continue
    q=urllib.parse.urlencode({'filter':f'last_known_institutions.id:{k},has_orcid:true,works_count:30-700','sort':'cited_by_count:desc','per-page':100,'select':'id,orcid,display_name,works_count,cited_by_count,summary_stats,topics,last_known_institutions'},safe=':,')
    j=get('https://api.openalex.org/authors?'+q)
    if not j or 'results' not in j:print('нет',x['display_name']);continue
    f.write_text(json.dumps([{**{y:a[y] for y in('id','orcid','display_name','works_count','cited_by_count')},'h':a['summary_stats']['h_index'],'tp':[(t['display_name'],t['field']['display_name'],t['subfield']['display_name'],t['count']) for t in (a['topics'] or [])[:8]],'inst':x['display_name']} for a in j['results']],ensure_ascii=False));time.sleep(.12)
C=[];seen=set()
for f in sorted(A.glob('*.json')):
    if f.exists():
        for a in json.loads(f.read_text()):
            if a['orcid'] not in seen:seen.add(a['orcid']);C.append(a)
print('кандидатов',len(C),flush=True)
E=D/'emp.jsonl';done={json.loads(l)['o'] for l in E.open()} if E.exists() else set()
lock=threading.Lock();gate=threading.Lock();last=[0.]
def wait():
    with gate:
        d=last[0]+.11-time.time()
        if d>0:time.sleep(d)
        last[0]=time.time()
H={'Accept':'application/json'}
V=lambda x:(x or {}).get('value') if isinstance(x,dict) else x
def one(a):
    try:one1(a)
    except Exception as e:print('сбой',a['orcid'],repr(e)[:90],flush=True)
def one1(a):
    o=a['orcid'].split('/')[-1]
    if o in done:return
    wait();j=get(f'https://pub.orcid.org/v3.0/{o}/employments',H)
    if j is None:return
    em=[]
    for g in j.get('affiliation-group') or []:
        for s in g['summaries']:
            s=s['employment-summary'];em.append([(s.get('organization') or {}).get('name') or '',s.get('department-name') or '',s.get('role-title') or '',V((s.get('start-date') or {}).get('year')),V((s.get('end-date') or {}).get('year')),V((s.get('source') or {}).get('source-name')) or ''])
    r={'o':o,'e':em}
    if any(re.search(r'prof|教授|박',e[2],re.I) and not e[4] for e in em):
        wait();p=get(f'https://pub.orcid.org/v3.0/{o}/person',H) or {};n=p.get('name') or {}
        r|={'gn':V(n.get('given-names')),'fn':V(n.get('family-name')),'cn':V(n.get('credit-name')),'on':[z['content'] for z in (p.get('other-names') or {}).get('other-name',[])],'em':[z['email'] for z in (p.get('emails') or {}).get('email',[])],'ur':[[z.get('url-name'),V(z.get('url'))] for z in (p.get('researcher-urls') or {}).get('researcher-url',[])],'kw':[z['content'] for z in (p.get('keywords') or {}).get('keyword',[])]}
    with lock:
        with E.open('a') as f:f.write(json.dumps(r,ensure_ascii=False)+'\n')
        done.add(o)
        if len(done)%500==0:print(len(done),flush=True)
with ThreadPoolExecutor(8) as ex:list(ex.map(one,C))
print('готово',len(done))
