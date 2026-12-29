"""Проверяет tools/live_lessons.txt и делает черновик: python tools/check_live.py черновик.json [tools/live_lessons_kk.txt]"""
import json,re,sys,random
L=[];cur=None
for n,l in enumerate(open(sys.argv[2] if len(sys.argv)>2 else 'tools/live_lessons.txt',encoding='utf8'),1):
    l=l.rstrip('\n')
    if not l:continue
    k,t=l[0],l[2:].strip()
    if k=='#':
        a=t.split('|');cur={'id':a[0],'s':a[1],'k':a[2],'t':a[3],'d':a[4],'sl':[]};L.append(cur)
    elif k=='!':
        a,t=t.split('|',1);y,no=a.split();cur['sl'].append({'q':1,'gk':[int(y),int(no)],'t':t,'b':[],'s':[]});sl=cur['sl'][-1]
    elif k in '@?': cur['sl'].append({'q':1 if k=='?' else 0,'t':t,'b':[],'s':[]});sl=cur['sl'][-1]
    elif k in 'frzwv':sl['b'].append([k]+[x.strip() for x in re.split(r' \| ',t)] if k!='z' else [k]+[x.strip() for x in re.split(r' \|(?: |$)',t)])
    elif k=='o':
        o=re.split(r'\|(?! \+)(?<!\|x\|)(?!x\|)(?!\))',t);sl['a']=[i for i,x in enumerate(o) if x.startswith('*')];assert len(sl['a'])==1,n;sl['a']=sl['a'][0];sl['o']=[x.lstrip('*') for x in o]
    elif k in 'sch':
        i,x=t.split(' ',1);seg=[int(i),x,1 if k=='c' else 0]
        if k=='h':sl['h']=seg
        elif sl.get('e'):sl['e'].append(seg)
        else:sl['s'].append(seg)
        assert int(i)<=len(sl['b']),(n,l)
    elif k=='u':sl.setdefault('u',[]).append([0,t,0])
    elif k=='e':sl['e']=[[0,t,0]]
    else:raise SystemExit((n,l))
for x in L:
    assert len(x['sl'])==(6 if x['s']=='hsk' else 8),(x['id'],len(x['sl']))
    for s in x['sl']:
        assert len(s.get('u',[]))==2,(x['id'],s['t'])
        if s['q']:assert 'h' in s and 'e' in s and 'o' in s,(x['id'],s['t'])
print(len(L),'уроков',sum(len(s['s'])+len(s.get('e',[]))+(1 if 'h' in s else 0) for x in L for s in x['sl']),'фраз')
json.dump(L,open(sys.argv[1],'w',encoding='utf8'),ensure_ascii=False)
