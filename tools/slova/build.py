"""site/data/pics/<тема>.json и pics.json (список тем). Запись: [китайский, пиньинь, ru, en, kk, 2 знака md5, файл на Commons]"""
import json,pathlib,re,hashlib,urllib.parse,collections
import opencc
from pypinyin import lazy_pinyin,Style
H=pathlib.Path(__file__).parent; R=H.parents[1]; cc=opencc.OpenCC('t2s')
TH=[('zveri','Animals','Животные','Жануарлар',['mammals','dog','cat','horse'],2400),('pticy','Birds','Птицы','Құстар',['birds'],2300),('ryby','Fish and sea life','Рыбы и море','Балықтар мен теңіз',['fish'],1500),('gady','Reptiles and frogs','Ящерицы, змеи, лягушки','Бауырымен жорғалаушылар',['reptiles','amphib'],900),('nasek','Insects','Насекомые','Жәндіктер',['insects'],1100),('rast','Plants','Растения','Өсімдіктер',['plants1','flower','tree','fruit','veg'],2600),('griby','Mushrooms','Грибы','Саңырауқұлақтар',['fungi'],320),
('eda','Food and drinks','Еда и напитки','Тамақ пен сусын',['dish','food','dessert','drink','spice','cheese'],2300),('odezhda','Clothes','Одежда','Киім',['clothes','textile','jewel'],900),('dom','Home and things','Дом и вещи','Үй мен заттар',['furniture','container','room','kitchen','tool','toy','music','game'],2000),('tehnika','Technology','Техника','Техника',['device','phone'],2200),('transp','Transport','Транспорт','Көлік',['vehicle','car','plane','ship'],1500),('raboty','Jobs','Профессии','Мамандықтар',['job'],420),('sport','Sport and dance','Спорт и танцы','Спорт пен би',['sport','sport2','martial','dance'],800),
('goroda','Countries and cities','Страны и города','Елдер мен қалалар',['country','capital','bigcity','city','flag','currency'],2900),('kitai','China','Китай','Қытай',['cnprov','cncity','cnsight','heritcn'],400),('priroda','Mountains, rivers, islands','Горы, реки, острова','Таулар, өзендер, аралдар',['mountain','volcano','river','lake','island','waterfall','desert','park','landform','weather'],3600),('zdania','Buildings and museums','Здания и музеи','Ғимараттар мен мұражайлар',['museum','bridge','castle','palace','tower','skyscraper','stadium','airport','univ','station','buildtype','temple','zoo','park2'],3000),('kamni','Stones and materials','Камни и материалы','Тастар мен материалдар',['mineral','element','rock','material'],900),('kosmos','Space','Космос','Ғарыш',['moon','planet'],160)]
BR=re.compile(r'секс|порн|эрот|фалло|пенис|вагин|фетиш|проститу|стрипт|презерв|мастурб|оргаз|гоккун|нуди|бордел|бомб(?!ей)|гранат[аы]\b|граната |гранатом|миномёт|автомат Кал|пистолет|винтовк|пулем|\bтанк|линкор|линейн\w+ корабл|эсмин|миноносц|крейсер|авианос|подводн\w+ лодк|торпед|истребит|бомбардир|ракета-|баллистич|нацис|свастик|концентрац|концлаг|тюрьм|казн|гильотин|виселиц|убийц|пытк|кинжал|мушкет|револьвер|штык|боев\w+ машин|бронетранс|бронеавт|пушк|гаубиц|зенитн|ядерн|атомн\w+ бомб|пиво|вино\b|вина\b|водка|виски|\bром\b|коктейл|ликёр|\bджин\b|бренди|коньяк|текила|сак[эе]\b|абсент|самогон|вермут|шампанск|настойк|граппа|портвейн|кокаин|героин|мариху|конопл|каннаб|сигар|табак|кальян|курительн|опиум|наркот|Тайван|Китайская Республика|Холокост|геноцид|гроб|труп|рабств|хараки|самоуб|унитаз|туалет|клизм|глист|гей-|лесбий|БДСМ|кляп|плётк|розги|скотобой',re.I)
BZ=re.compile('陰莖|阴茎|性|乳房|裸|炸|槍|枪|炮|戰艦|战舰|驱逐舰|驅逐艦|巡洋舰|潛艇|潜艇|航空母舰|坦克|導彈|导弹|鱼雷|手榴|酒|烟|煙|毒品|大麻|妓|刑|尸|血吸|纳粹|台湾|臺灣|中华民国|中華民國|核|戰鬥|战斗|轰炸|轟炸|攻击机|步兵|機槍')
BF=re.compile(r'map|karte|locat|logo|coat_of|flag_of|escudo|wappen|diagram|chart|nude|naked|\.svg|\.tiff?$|\.pdf|\.djvu|\.gif|\.ogv|\.webm|\.stl|\.xcf|signature|skull|skelet|corpse|dead|roadkill|carcass',re.I)
SHOW=['eda','dom','odezhda','zveri','rast','goroda','transp','tehnika','raboty','sport','priroda','zdania','kitai','pticy','ryby','nasek','gady','griby','kamni','kosmos']
seen=set();names=set();out=[];tot=0;hsk=set()
for n in ('hsk3_words','hsk3_words_5','hsk3_words_7'): hsk|={w[0] for w in json.loads((R/f'site/data/{n}.json').read_text('utf8'))}
(R/'site/data/pics').mkdir(exist_ok=True)
for k,en,ru,kk,src,cap in TH:
    A=[]
    for s in src:
        f=H/'raw'/(s+'.json')
        if not f.exists(): continue
        for q,(n,img,zh,r,e,z) in json.loads(f.read_text()).items():
            if q in seen: continue
            fn=urllib.parse.unquote(img).replace(' ','_'); zh=cc.convert(zh)
            if not re.fullmatch(r'[\u4e00-\u9fff·]{1,9}',zh) or not re.search('[а-яё]',r,re.I) or re.search(r'[A-Za-z]{4,}',r) or len(r)>42: continue
            if BR.search(r) or BR.search(e) or BZ.search(zh) or BF.search(fn): continue
            if not re.search(r'\.(jpe?g|png)$',fn,re.I): continue
            seen.add(q); A.append([n+(60 if zh in hsk else 0),zh,r[0].upper()+r[1:] if k in('goroda','kitai','priroda','zdania','kosmos') else r[0].lower()+r[1:] if r[:2]!=r[:2].upper() and k not in('dom','tehnika','transp') else r,e,z,fn])
    A.sort(key=lambda x:-x[0]); B=[]
    for n,zh,r,e,z,fn in A:
        if zh in names: continue
        names.add(zh); r,e,z=(re.sub(r'\s*\u2014\s*',' - ',t) for t in (r,e,z)); B.append([zh,' '.join(lazy_pinyin(zh.replace('·',''),style=Style.TONE)),r,e,z if re.search('[а-яәіңғүұқөһ]',z,re.I) else '',hashlib.md5(fn.encode()).hexdigest()[:2],fn])
        if len(B)>=cap: break
    (R/f'site/data/pics/{k}.json').write_text(json.dumps(B,ensure_ascii=False,separators=(',',':')),'utf8'); tot+=len(B); out.append([k,en,ru,kk,len(B),(lambda z:z[5]+'|'+z[6])(B[{'eda':2,'rast':1,'odezhda':1}.get(k,0)])])
    print(k,len(A),len(B),(R/f'site/data/pics/{k}.json').stat().st_size//1000,'КБ |',', '.join(x[0]+' '+x[2] for x in B[:6]),'|',', '.join(x[2] for x in B[-4:]),'| kk',sum(bool(x[4]) for x in B))
out.sort(key=lambda x:SHOW.index(x[0])); (R/'site/data/pics.json').write_text(json.dumps(out,ensure_ascii=False,separators=(',',':')),'utf8'); print('всего',tot)
