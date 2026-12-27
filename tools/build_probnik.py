#!/usr/bin/env python3
"""Полные пробники CSCA: 48 задач на 60 минут. Собирает site/data/probnik.json из data/bank_*.json.
Вариант у всех одинаковый, задачи между вариантами не повторяются. Храним ссылки [тема, номер в теме],
поэтому задачи в банке можно только дописывать в конец темы. Готовые варианты при новом запуске не меняются:
чтобы добавить новые, увеличь N и запусти снова."""
import json,random,re,collections,pathlib
D=pathlib.Path(__file__).resolve().parent.parent/'site/data'
N={'math':12,'physics':7,'chem':4}
MIX=(15,22,11)                 # лёгкие, средние, сложные: наше распределение, не официальное
BASE={'Дроби и степени','Уравнения','Теоремы синусов и косинусов','Комбинаторика','Батарейки и электролиз'}  # в программе отдельно не названы
SEC={'math':[
 ['Sets and functions','Множества и функции','Жиындар мен функциялар',['Множества и неравенства','Рациональные неравенства','Функции и логарифмы','Область определения и чётность','Монотонность и область значений','Показательные уравнения','Логарифмическая функция','Степенная функция']],
 ['Trigonometry','Тригонометрия','Тригонометрия',['Тригонометрия','Графики синуса и косинуса']],
 ['Sequences','Последовательности','Тізбектер',['Последовательности','Суммы прогрессий']],
 ['Derivatives and integrals','Производные и интегралы','Туынды мен интеграл',['Производные','Касательная и скорость','Интегралы и площадь']],
 ['Lines, circles, conics','Прямые, окружности, кривые','Түзу, шеңбер, қисықтар',['Прямая и окружность','Эллипс','Гипербола','Парабола и фокус','Кривые второго порядка']],
 ['Vectors and space','Векторы и пространство','Векторлар мен кеңістік',['Векторы и геометрия','Координаты в пространстве','Стереометрия']],
 ['Complex numbers','Комплексные числа','Комплекс сандар',['Комплексные числа']],
 ['Probability and statistics','Вероятность и статистика','Ықтималдық пен статистика',['Вероятность','Статистика','Нормальное распределение']]],
'physics':[
 ['Motion and forces','Движение и силы','Қозғалыс пен күштер',['Кинематика','Свободное падение','Бросок и парабола','Законы Ньютона','Динамика и энергия']],
 ['Energy and momentum','Энергия и импульс','Энергия мен импульс',['Работа и энергия','Импульс и столкновения']],
 ['Orbits, oscillations, waves','Орбиты, колебания, волны','Орбита, тербеліс, толқын',['Окружность и колебания','Гравитация и спутники','Гармонические колебания','Механические волны']],
 ['Electric field','Электрическое поле','Электр өрісі',['Электрическое поле и конденсаторы','Закон Кулона','Потенциал и напряжение']],
 ['Circuits','Электрические цепи','Электр тізбектері',['Электричество','Полная цепь и мощность','Последовательно и параллельно']],
 ['Magnetism','Магнетизм','Магнетизм',['Сила Ампера','Сила Лоренца','Индукция: Фарадей и Ленц']],
 ['Heat and gases','Тепло и газы','Жылу мен газдар',['Тепло и газы','Молекулы газа','Уравнение идеального газа','Первый закон термодинамики']],
 ['Light','Свет','Жарық',['Волны и оптика','Отражение и преломление','Интерференция и дифракция']],
 ['Atoms and nuclei','Атом и ядро','Атом мен ядро',['Фотоэффект','Строение атома','Ядерная физика','Современная физика']]],
'chem':[
 ['Moles and gases','Моли и газы','Моль мен газдар',['Моль и расчёты','Газовые расчёты','Формулы и уравнения','Вещества и их состояния']],
 ['Atoms and bonds','Атомы и связи','Атомдар мен байланыстар',['Атом и законы','Периодический закон','Химическая связь','Межмолекулярные силы']],
 ['Solutions and pH','Растворы и pH','Ерітінділер мен pH',['Концентрация растворов','pH растворов','Электролиты','Ионные уравнения','Кислоты, основания и соли']],
 ['Rate and equilibrium','Скорость и равновесие','Жылдамдық пен тепе-теңдік',['Скорость реакции','Химическое равновесие','Растворы и равновесие']],
 ['Redox and electrolysis','Окисление и электролиз','Тотығу мен электролиз',['Окисление и восстановление','Батарейки и электролиз']],
 ['Elements and compounds','Вещества и опыты','Заттар мен тәжірибелер',['Оксиды','Вещества и реакции','Металлы и их соединения','Разделение и очистка','Получение газов','Безопасность и посуда','Эксперименты']],
 ['Organic chemistry','Органика','Органика',['Органика','Углеводороды','Спирты, кислоты и эфиры']]]}
def good(x):
 if isinstance(x['q'],list):return True
 return len(x['q'])<=(330 if S0!='chem' else 480) and not re.search(r'\b(figure|diagram|shown|picture|passage|following table|table below|graph)\b',x['q'],re.I) and '| $' not in x['q'] and max(len(o) for o in x['o'])<=110 and not re.search(r'\([A-D]\)|\babove\b|[Ee]ach of these|[Aa]ll of these|[Nn]one of these|[Bb]oth of these',' '.join(x['o'])+' '+x['q'])
def sig(x):return re.sub(r'[^a-z0-9]','',(x['q'][0] if isinstance(x['q'],list) else x['q']).lower())
OUT=D/'probnik.json';old=json.loads(OUT.read_text()) if OUT.exists() else {}
res={}
for s,n in N.items():
 S0=s
 B=json.loads((D/f'bank_{s}.json').read_text());sec=[(r[0],[k for k in r[3] if k in B and (s=='chem' or k not in BASE)]) for r in SEC[s]]
 miss=set(B)-{k for r in SEC[s] for k in r[3]}-BASE;assert not miss,(s,miss)
 have=[v for v in old.get(s,{}).get('v',[])][:n];used={tuple(x) for v in have for x in v};seen=set();pool=collections.defaultdict(list);rnd=random.Random(f'feiluna-{s}-{len(have)}')
 for i,(_,ks) in enumerate(sec):
  for k in ks:
   for j,x in enumerate(B[k]):
    g=sig(x)
    if good(x) and g not in seen and (k,j) not in used:seen.add(g);pool[i].append((k,j,x['l'],isinstance(x['q'],list)))
 for p in pool.values():rnd.shuffle(p)
 left=n-len(have);size=[len(pool[i]) for i in range(len(sec))]
 # сколько задач из раздела в варианте: поровну, но не больше, чем хватит на все варианты
 q=[0]*len(sec)
 while sum(q)<48 and left:
  c=[i for i in range(len(sec)) if (q[i]+1)*left<=size[i]]
  assert c,(s,'не хватает задач',size)
  q[min(c,key=lambda i:(q[i]/(1+.35*(len(sec[i][1])>3)),i))]+=1
 # из каждого раздела берём задачи ближе к нужной доле уровней, темы по кругу, и раздаём вариантам по одной
 new=[[] for _ in range(left)];turn=0
 for i in sorted(range(len(sec)),key=lambda i:-size[i]) if left else []:
  m=q[i]*left;have_l=[sum(x[2]==l for x in pool[i]) for l in (0,1,2)];take=[0,0,0]
  for _ in range(m):
   l=min((l for l in (0,1,2) if take[l]<have_l[l]),key=lambda l:(take[l]+.5)/MIX[l]);take[l]+=1
  tc=collections.Counter();pick=[]
  for l in (2,1,0):
   L=[x for x in pool[i] if x[2]==l]
   for _ in range(take[l]):
    x=min(L,key=lambda x:(tc[x[0]],not x[3]));L.remove(x);tc[x[0]]+=1;pick.append(x)
  pick.sort(key=lambda x:(-x[2],x[0]))
  for r in range(q[i]):   # круг: каждому варианту по одной задаче, старт сдвигается
   for a in range(left):new[(a+turn)%left].append(pick[r*left+a])
   turn+=len({x[2] for x in pick[r*left:(r+1)*left]})>1 and 1 or 0
 for v in new:v.sort(key=lambda x:x[2]);have.append([[k,j] for k,j,_,_ in v])
 res[s]={'sec':[[r[0],r[1],r[2],[k for k in r[3] if k in B]] for r in SEC[s]],'v':have}
 for a,v in enumerate(have):
  l=[B[k][j]['l'] for k,j in v];assert len(v)==48 and len({tuple(x) for x in v})==48
  print(s,a+1,'уровни',[l.count(i) for i in (0,1,2)],'тем',len({k for k,_ in v}),'на трёх языках',sum(isinstance(B[k][j]['q'],list) for k,j in v))
 al=[tuple(x) for v in have for x in v];assert len(al)==len(set(al)),s
OUT.write_text(json.dumps(res,ensure_ascii=False,separators=(',',':')))
print(OUT.stat().st_size//1024,'КБ')
