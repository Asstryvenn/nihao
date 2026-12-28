"""Шаг 1. OpenAlex (CC0): вузы Китая и самые цитируемые авторы с ORCID в каждом из них. Кладёт json в папку-аргумент."""
import json,sys,time,urllib.request,urllib.parse,pathlib
D=pathlib.Path(sys.argv[1]);D.mkdir(parents=True,exist_ok=True)
def get(p,**q):
    u='https://api.openalex.org/'+p+'?'+urllib.parse.urlencode(q,safe=':,|>')
    for i in range(4):
        try:
            r=urllib.request.urlopen(urllib.request.Request(u,headers={'User-Agent':'edu-directory/1.0'}),timeout=60);j=json.load(r);j['left']=r.headers.get('x-ratelimit-remaining');return j
        except Exception as e:
            if getattr(e,'code',0)==429:raise SystemExit('лимит на сегодня')
            time.sleep(2+i*3)
    return None
f=D/'inst.json'
if not f.exists():
    a=[]
    for t in range(1,3):
        j=get('institutions',**{'filter':'country_code:CN,type:education','sort':'works_count:desc','per-page':100,'page':t,'select':'id,ror,display_name,display_name_alternatives,works_count,homepage_url'});a+=j['results'];print(t,len(a),j['left'])
    f.write_text(json.dumps(a,ensure_ascii=False))
I=json.loads(f.read_text());print(len(I),[x['display_name'] for x in I[:200]])
