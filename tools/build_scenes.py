"""Новые диалоги: tools/dialogi/new.txt -> site/data/scenes.json (первые 6 сцен не трогаем). Нужен pypinyin."""
import json,re
from pathlib import Path
from pypinyin import pinyin,Style
R=Path(__file__).resolve().parent; P=R.parent/'site/data'; F=json.loads((P/'foto.json').read_text('utf-8'))['w']; W={w[0]:w[1] for w in json.loads((P/'hsk3_words.json').read_text('utf-8'))}
W.update({'阿丽娜':'Ālìnà','王明':'Wáng Míng','小林':'Xiǎo Lín','哈萨克斯坦':'Hāsàkèsītǎn','哈萨克语':'Hāsàkèyǔ','阿拉木图':'Ālāmùtú','俄语':'Éyǔ','多长':'duō cháng','一条':'yì tiáo','一张':'yì zhāng','一次':'yí cì','一斤':'yì jīn','一直':'yìzhí','一个':'yí gè','为主':'wéi zhǔ','为例':'wéi lì','都得':'dōu děi','上课':'shàngkè','你好':'nǐ hǎo','您好':'nín hǎo','观点':'guāndiǎn','具体':'jùtǐ','饮食':'yǐnshí','片面':'piànmiàn'})
FX={}
for l in (R/'dialogi/py.txt').read_text('utf-8').splitlines():
    if l[0]=='+':
        for w in l[1:].split(): FX[w]=''.join(x[0] for x in pinyin(w,style=Style.TONE))
    else: a,b=l.split('='); FX[a]=b
KO={l.split('|')[0]:l.split('|')[1:] for l in (R/'dialogi/old_kk.txt').read_text('utf-8').splitlines()}
old=json.loads((P/'scenes.json').read_text('utf-8')); old=[x for x in old if x['id'] in KO]; out=[];bad=[]
PC=str.maketrans('，。？！：；“”、','.'*0+',.?!:;“”,')
def py(t):
    o='';i=0
    while i<len(t):
        for n in range(min(6,len(t)-i),0,-1):
            w=t[i:i+n]
            if w in FX: o+=' '+FX[w]; i+=n; break
            if n>1 and w in W: o+=' '+(W[w] if w in('王明','小林','多长','一条','一张','一次','一斤','一个','为主','为例','都得','你好','您好') else W[w].replace(' ','')); i+=n; break
        else:
            c=t[i]
            if '\u4e00'<=c<='\u9fff': o+=' '+pinyin(t[max(0,i-1):i+2] if False else c,style=Style.TONE)[0][0] if not (m:=pinyin(t,style=Style.TONE,errors=lambda x:list(x))) or len(m)!=len(t) else ' '+m[i][0]
            else: o+=c.translate(PC)
            i+=1
    o=re.sub(r'\s+([,.?!:;”])',r'\1',o.strip()); o=re.sub(r'\s*“\s*',' “',o); o=re.sub(r'([,.?!:;])(?=\w)',r'\1 ',o)
    return re.sub(r'(^|[.?!] )(\w)',lambda m:m[1]+m[2].upper(),o)
for l in (R/'dialogi/new.txt').read_text('utf-8').splitlines():
    a=l.split('|')
    if l.startswith('#'):
        if a[2] not in F: bad.append(a)
        out.append(dict(id=a[0][1:],t=a[3],e=a[4],k=a[5],img='w/'+F.get(a[2],''),l=int(a[1]),s=[])); continue
    if len(a)!=5: bad.append(l); continue
    out[-1]['s'].append([a[0],a[1],py(a[1]),a[2],a[3],a[4]])
for x in old:
    k=KO[x['id']]; x['k']=k[0]
    if len(k)-1!=len(x['s']): bad.append((x['id'],len(k)-1,len(x['s'])))
    for r,t in zip(x['s'],k[1:]): del r[5:]; r.append(t)
al=sorted(old+out,key=lambda s:s['l']); json.dump(al,open(P/'scenes.json','w'),ensure_ascii=False,separators=(',',':'))
print(len(al),sum(len(s['s']) for s in al),'ошибок',bad)
