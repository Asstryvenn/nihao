"""Слова с картинками из Wikidata (CC0): понятие с китайским, русским и английским названием и фото на Commons. По одному запросу, с паузами."""
import json,urllib.request,urllib.parse,time,pathlib,sys
D=pathlib.Path(__file__).parent/'raw'
# имя: (условие, сколько языков Википедии минимум)
Q={
'mammals':('?x wdt:P171* wd:Q7377',12),'birds':('?x wdt:P171* wd:Q5113',22),'fish':('?x wdt:P171* wd:Q127282',12),'reptiles':('?x wdt:P171* wd:Q10811',14),'amphib':('?x wdt:P171* wd:Q10908',14),'insects':('?x wdt:P171* wd:Q1390',14),
'plants1':('?x wdt:P171* wd:Q25314',28),'fungi':('?x wdt:P171* wd:Q764',16),
'food':('?x (wdt:P31|wdt:P279)/wdt:P279* wd:Q2095',9),'dish':('?x (wdt:P31|wdt:P279)/wdt:P279* wd:Q746549',7),'drink':('?x (wdt:P31|wdt:P279)/wdt:P279* wd:Q40050',9),'fruit':('?x (wdt:P31|wdt:P279)/wdt:P279* wd:Q3314483',5),'veg':('?x (wdt:P31|wdt:P279)/wdt:P279* wd:Q11004',5),
'clothes':('?x (wdt:P31|wdt:P279)/wdt:P279* wd:Q11460',7),'furniture':('?x (wdt:P31|wdt:P279)/wdt:P279* wd:Q14745',6),'tool':('?x (wdt:P31|wdt:P279)/wdt:P279* wd:Q39546',8),'music':('?x (wdt:P31|wdt:P279)/wdt:P279* wd:Q34379',10),'vehicle':('?x wdt:P279* wd:Q42889',9),'toy':('?x (wdt:P31|wdt:P279)/wdt:P279* wd:Q11422',7),'device':('?x wdt:P279* wd:Q1183543',12),'container':('?x wdt:P279* wd:Q987767',8),
'job':('?x wdt:P31 wd:Q28640',10),'job2':('?x wdt:P279* wd:Q12737077',14),'sport':('?x wdt:P31 wd:Q31629',9),'sport2':('?x wdt:P279* wd:Q349',12),
'country':('?x wdt:P31 wd:Q3624078',20),'capital':('?x wdt:P31 wd:Q5119',30),'bigcity':('?x wdt:P31 wd:Q1549591',45),'city':('?x wdt:P31 wd:Q515',55),'cncity':('?x wdt:P17 wd:Q148; wdt:P31 wd:Q748149',8),'cnprov':('?x wdt:P31 wd:Q1615742',10),
'mountain':('?x wdt:P31 wd:Q8502',18),'volcano':('?x wdt:P31/wdt:P279* wd:Q8072',18),'river':('?x wdt:P31 wd:Q4022',28),'lake':('?x wdt:P31 wd:Q23397',20),'island':('?x wdt:P31 wd:Q23442',28),'waterfall':('?x wdt:P31 wd:Q34038',10),'desert':('?x wdt:P31 wd:Q8514',14),'park':('?x wdt:P31 wd:Q46169',14),
'museum':('?x wdt:P31/wdt:P279* wd:Q33506',18),'bridge':('?x wdt:P31/wdt:P279* wd:Q12280',14),'castle':('?x wdt:P31 wd:Q23413',12),'palace':('?x wdt:P31 wd:Q16560',12),'tower':('?x wdt:P31/wdt:P279* wd:Q12518',14),'skyscraper':('?x wdt:P31 wd:Q11303',12),'stadium':('?x wdt:P31/wdt:P279* wd:Q483110',18),'airport':('?x wdt:P31/wdt:P279* wd:Q1248784',20),'univ':('?x wdt:P31 wd:Q3918',30),'station':('?x wdt:P31 wd:Q55488',12),
'buildtype':('?x wdt:P279* wd:Q41176',14),'room':('?x wdt:P279* wd:Q180516',7),'heritcn':('?x wdt:P17 wd:Q148; wdt:P1435 wd:Q9259',5),'cnsight':('?x wdt:P17 wd:Q148; wdt:P31/wdt:P279* wd:Q570116',4),
'mineral':('?x wdt:P31 wd:Q12089225',16),'element':('?x wdt:P31 wd:Q11344',30),'rock':('?x wdt:P279* wd:Q8063',12),'planet':('?x wdt:P31/wdt:P279* wd:Q17362350',20),'moon':('?x wdt:P31/wdt:P279* wd:Q2537',20),'weather':('?x wdt:P279* wd:Q11663',8),'landform':('?x wdt:P279* wd:Q271669',14),
'dog':('?x wdt:P31 wd:Q39367',8),'cat':('?x wdt:P31 wd:Q43577',6),'horse':('?x wdt:P31 wd:Q1160573',8),'dino':('?x wdt:P171* wd:Q430',16),
'car':('?x wdt:P31 wd:Q3231690',10),'plane':('?x wdt:P31/wdt:P279* wd:Q15056993',16),'ship':('?x wdt:P279* wd:Q11446',10),'phone':('?x wdt:P31 wd:Q19723451',12),'festival':('?x wdt:P31/wdt:P279* wd:Q1445650',14),'dance':('?x (wdt:P31|wdt:P279)/wdt:P279* wd:Q11639',9),'flag':('?x wdt:P31 wd:Q186516',18),'currency':('?x wdt:P31 wd:Q8142',18),'material':('?x wdt:P279* wd:Q214609',14),'textile':('?x wdt:P279* wd:Q28823',7),'jewel':('?x wdt:P279* wd:Q161439',5),'kitchen':('?x wdt:P279* wd:Q3773693',4),'shape':('?x wdt:P279* wd:Q815741',10),'color':('?x wdt:P31 wd:Q1075',10),'game':('?x (wdt:P31|wdt:P279)/wdt:P279* wd:Q131436',10),'martial':('?x (wdt:P31|wdt:P279)/wdt:P279* wd:Q11417',7),'park2':('?x wdt:P31/wdt:P279* wd:Q194195',9),'zoo':('?x wdt:P31 wd:Q43501',10),'temple':('?x wdt:P31/wdt:P279* wd:Q44539',12),'tree':('?x wdt:P279* wd:Q10884',4),'flower':('?x (wdt:P31|wdt:P279)/wdt:P279* wd:Q506',4),'spice':('?x (wdt:P31|wdt:P279)/wdt:P279* wd:Q42527',5),'cheese':('?x wdt:P279* wd:Q10943',8),'dessert':('?x (wdt:P31|wdt:P279)/wdt:P279* wd:Q182940',4)}
names=sys.argv[1:] or list(Q)
for k in names:
    f=D/(k+'.json')
    if f.exists(): continue
    c,n=Q[k]
    P='PREFIX wd: <http://www.wikidata.org/entity/> PREFIX wdt: <http://www.wikidata.org/prop/direct/> PREFIX wikibase: <http://wikiba.se/ontology#> PREFIX rdfs: <http://www.w3.org/2000/01/rdf-schema#> '
    q=P+f'''SELECT DISTINCT ?x ?n ?img ?zh ?zc ?ru ?en ?kk WHERE {{ {c} . ?x wikibase:sitelinks ?n . FILTER(?n >= {n}) ?x wdt:P18 ?img . ?x rdfs:label ?ru . FILTER(LANG(?ru)="ru") ?x rdfs:label ?en . FILTER(LANG(?en)="en") OPTIONAL {{ ?x rdfs:label ?zc . FILTER(LANG(?zc)="zh-hans") }} OPTIONAL {{ ?x rdfs:label ?zh . FILTER(LANG(?zh)="zh") }} OPTIONAL {{ ?x rdfs:label ?kk . FILTER(LANG(?kk)="kk") }} }} LIMIT 9000'''
    for t in range(3):
        try:
            r=urllib.request.urlopen(urllib.request.Request('https://qlever.dev/api/wikidata',data=urllib.parse.urlencode({'query':q}).encode(),headers={'User-Agent':'edu-directory/1.0','Accept':'application/sparql-results+json'}),timeout=70)
            b=json.load(r)['results']['bindings']; o={}
            for x in b:
                g=lambda a:x.get(a,{}).get('value','')
                if g('zc') or g('zh'): o.setdefault(g('x').split('/')[-1],[int(g('n')),g('img').split('FilePath/')[-1],g('zc') or g('zh'),g('ru'),g('en'),g('kk')])
            f.write_text(json.dumps(o,ensure_ascii=False)); print(k,len(o),flush=True); break
        except Exception as e:
            print(k,'ошибка',str(e)[:70],flush=True); time.sleep(20 if '429' in str(e) else 6)
    time.sleep(2.5)
print('готово',flush=True)
