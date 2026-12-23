"""tools/profs.txt -> site/data/profs.json. Second argument: folder with saved official pages, then every email, surname and topic word is checked."""
import json,sys,re,pathlib
R=pathlib.Path(__file__).resolve().parent.parent;P=pathlib.Path(sys.argv[1]) if len(sys.argv)>1 else None
out=[];src=pg='';bad=[]
for l in (R/'tools/profs.txt').read_text().splitlines():
    if not l or l[0]=='#':continue
    if l[0]=='@':
        _,src,k=l.split();pg=(P/(k+'.txt')).read_text().replace('(at)','@') if P else '';continue
    f=(l.split('|')+['']*4)[:10];u,n,zh,t,un,fd,tp,em,_,site=f
    if P:
        low=re.sub(r'\s+',' ',pg).lower();w=n.lower().split()
        if em and em.lower() not in low:bad.append((n,'email'))
        if not zh and not(w[-1] in low and w[0] in low.replace('-','')):bad.append((n,'name'))
        for x in tp.split(';'):
            m=[y for y in re.findall(r'[a-z]{4,}',x.lower()) if y[:5] not in low]
            if m:bad.append((n,'topic',x,m))
    out.append(dict(id=u+'-'+re.sub(r'[^a-z]+','-',n.lower()),u=u,n=n,zh=zh,t=t,un=un,f=fd,tp=[x for x in tp.split(';') if x],em=em,src=src,site=site))
(R/'site/data/profs.json').write_text(json.dumps(out,ensure_ascii=False,separators=(',',':')))
print(len(out),'professors',len({x['u'] for x in out}),'universities');[print('CHECK',*b) for b in bad]
