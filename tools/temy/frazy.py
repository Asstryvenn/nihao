"""Фразы для уроков, карточек, чтения и письма из Tatoeba (CC BY 2.0). Берём только упрощённые, со словами HSK 1–4, с русским и английским переводом.
Выход: tools/temy/frazy.json: [китайский, [слова], пиньинь, ru, en, kk|'', уровень]"""
import bz2,json,re,sys,pathlib,collections
import jieba,opencc
from pypinyin import lazy_pinyin,Style
R=pathlib.Path(__file__).resolve().parents[2]; T=R/'tools/kino/tatoeba'
rd=lambda n:(l.rstrip('\n').split('\t') for l in bz2.open(T/n,'rt',encoding='utf8'))
zh={int(a):t for a,_,t in rd('cmn_sentences.tsv.bz2')}
lr=collections.defaultdict(list); le=collections.defaultdict(list); lk={}
for a,b in rd('cmn-rus_links.tsv.bz2'): lr[int(a)].append(int(b))
for a,b in rd('cmn-eng_links.tsv.bz2'): le[int(a)].append(int(b))
for a,b in rd('cmn-kaz_links.tsv.bz2'): lk[int(a)]=int(b)
W={}
for n in ('hsk3_words','hsk3_words_5','hsk3_words_7'):
    for w in json.loads((R/f'site/data/{n}.json').read_text('utf8')): W.setdefault(w[0],w)
for w in W: jieba.add_word(w,freq=200000 if len(w)>1 else None)
cc=opencc.OpenCC('t2s')
need_e={x for v in le.values() for x in v}
en={int(a):t for a,_,t in rd('eng_sentences.tsv.bz2') if int(a) in need_e}
e2r=collections.defaultdict(list)
for a,b in rd('eng-rus_links.tsv.bz2'):
    if int(a) in need_e: e2r[int(a)].append(int(b))
need_r={x for v in lr.values() for x in v}|{x for v in e2r.values() for x in v}
ru={int(a):t for a,_,t in rd('rus_sentences.tsv.bz2') if int(a) in need_r}
kz={int(a):t for a,_,t in rd('kaz_sentences.tsv.bz2')}
BAD=re.compile('死|杀|血|尸|性|裸|强奸|枪|毒|赌|妓|酒|醉|烟|神|上帝|耶稣|圣经|教堂|佛|台湾|西藏|共产|纳粹|希特勒|战争|炸|恐怖|蠢|笨蛋|傻|混蛋|他妈|屁|屎|尿|吻|胸|自杀|监狱|奴|妈的|婊|鬼|离婚|怀孕|避孕|汤姆|玛丽|湯姆|约翰|鲍勃|日本|美国|法国|德国|波士顿|塔托埃巴|Tatoeba|肏|操你')
BR=re.compile(r'Том|Мэри|Джон|Боб|уби|секс|смерт|умер|пьян|вод[кч]|вин[оа]|кур(ю|ит|ить)|Бог|чёрт|дур|идиот|груд|голы|Япон|Америк|США|Бостон|Татоэб|войн|тюрьм',re.I)
PU='，。！？：；、…“”‘’《》'
S=[];seen=set()
for i,t in zh.items():
    s=cc.convert(t).strip()
    if s!=t.strip() or s in seen or BAD.search(s) or not re.fullmatch(rf'[\u3400-\u9fff{PU}]+',s) or not 4<=len(re.sub(f'[{PU}]','',s))<=20: continue
    if s[-1] not in '。！？': continue
    r=[ru[x] for x in lr[i] if x in ru]; e=[en[x] for x in le[i] if x in en]; via=0
    if not e: continue
    if not r: r=[ru[y] for x in le[i] for y in e2r[x] if y in ru]; via=1
    r=[x for x in r if not BR.search(x) and len(x)<90]
    if not r: continue
    ws=[w for w in jieba.lcut(s)]; lv=0; ok=1
    for w in ws:
        if w in PU: continue
        if w in W: lv=max(lv,W[w][4])
        elif len(w)>1 and all(c in W for c in w): lv=max(lv,max(W[c][4] for c in w))
        else: ok=0
    if not ok or lv>5: continue
    seen.add(s); S.append([s,ws,lv,sorted(r,key=len)[len(r)//2],sorted(e,key=len)[0],kz.get(lk.get(i),''),via])
print(len(S),collections.Counter(x[2] for x in S),'через английский',sum(x[6] for x in S))
json.dump(S,open(R/'tools/temy/frazy.json','w'),ensure_ascii=False)
import random; random.seed(3)
for x in random.sample(S,22): print(x[2],x[6],' '.join(x[1]),'|',x[3],'|',x[4])
