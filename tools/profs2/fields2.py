"""Шаг 1б. Добирает учёных по направлениям, которых мало в списке. Запуск: python3 -I fields2.py ПАПКА"""
import json,sys,time,urllib.request,urllib.parse,pathlib
A=pathlib.Path(sys.argv[1])/'auth'
for f,n in {17:6,20:4,14:4,18:2,26:3,33:4,32:2,12:2,31:3,22:2,13:1,23:1}.items():
    for pg in range(1,n+1):
        o=A/f'F{f}_{pg}.json'
        if o.exists():continue
        q=urllib.parse.urlencode({'filter':f'last_known_institutions.country_code:CN,last_known_institutions.type:education,has_orcid:true,works_count:25-600,topics.field.id:{f}','sort':'cited_by_count:desc','per-page':200,'page':pg,'select':'id,orcid,display_name,works_count,cited_by_count,summary_stats,topics,last_known_institutions'},safe=':,')
        try:j=json.load(urllib.request.urlopen(urllib.request.Request('https://api.openalex.org/authors?'+q,headers={'User-Agent':'edu-directory/1.0'}),timeout=60))
        except Exception as e:print(f,pg,repr(e),getattr(e,'read',lambda:b'')()[:300]);break
        r=[]
        for a in j['results']:
            i=next((x for x in a['last_known_institutions'] if x.get('country_code')=='CN' and x.get('type')=='education'),None);t=a['topics'] or []
            if i and str(f) in [x['field']['id'].split('/')[-1] for x in t[:3]]:r.append({**{y:a[y] for y in('id','orcid','display_name','works_count','cited_by_count')},'h':a['summary_stats']['h_index'],'tp':[(x['display_name'],x['field']['display_name'],x['subfield']['display_name'],x['count']) for x in t[:8]],'inst':i['display_name']})
        o.write_text(json.dumps(r,ensure_ascii=False));print(f,pg,len(r));time.sleep(.2)
