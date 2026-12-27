"""Own problems with computed answers. Every template returns text in en, ru, kk, one right answer and three wrong ones."""
import json,random,math,sys
from fractions import Fraction as Fr
S=sys.argv[1]; out=[]; R=random.Random(20261227)
UN={'m/s²':'м/с²','m/s':'м/с','km/h':'км/ч','kg':'кг','kPa':'кПа','Pa':'Па','mol/L':'моль/л','g/mol':'г/моль','mol':'моль','mL':'мл','eV':'эВ','μF':'мкФ','μC':'мкКл','cm':'см','kJ':'кДж','kW':'кВт','Hz':'Гц','nm':'нм','Wb':'Вб','L':'л','N':'Н','J':'Дж','W':'Вт','V':'В','A':'А','Ω':'Ом','C':'Кл','T':'Тл','m':'м','s':'с','g':'г','K':'К','h':'ч'}
def f(x):
    if isinstance(x,Fr): 
        if x.denominator==1: return str(x.numerator).replace('-','−')
        if x.denominator in (2,4,5,8,10,20,25,50,100): x=float(x)
        else: return f'{x.numerator}/{x.denominator}'.replace('-','−')
    if isinstance(x,float): x=float(f'{x:.4g}'); s=f'{x:g}'
    else: s=str(x)
    return s.replace('-','−')
def U(v,u):
    a=f(v)+(' '+u if u else ''); r=a
    if u in UN: r=f(v)+' '+UN[u]
    return [a,r.replace('.',','),r.replace('.',',')]
def num(vals,u):
    o=[];seen=set()
    for v in vals:
        k=f(v)
        if k in seen: continue
        if isinstance(v,(int,float,Fr)) and v<=0 and vals[0]>0: continue
        seen.add(k);o.append(U(v,u))
    return o[:4] if len(o)>=4 else None
def add(sub,t,q,o,w,lv=1):
    if not o or len(o)<4 or len({x[0] for x in o})<4: return
    if any(y['q'][0]==q[0] for y in out): return
    out.append(dict(subject=sub,t=t,q=q,o=o[:4],w=w,l=lv))
def rep(fn,n):
    k=len(out)
    for _ in range(n*30):
        if len(out)-k>=n: break
        fn()
def d3(q): # decimal comma for ru and kk
    return q
r=R.randint; ch=R.choice
# ---------- math
def m1():
    n=ch([2,3,-1,-2]); a=ch([2,3,4,5]); y=Fr(a)**n; b=ch([x for x in (2,3,4,5) if x!=a]); v=Fr(b)**n
    add('math','Степенная функция',[f'The power function f(x) = xᵃ passes through the point ({a}; {f(y)}). Find f({b}).',f'Степенная функция f(x) = xᵃ проходит через точку ({a}; {f(y)}). Найди f({b}).',f'f(x) = xᵃ дәрежелік функциясы ({a}; {f(y)}) нүктесінен өтеді. f({b}) мәнін тап.'],num([v,Fr(b)*n if n>0 else Fr(b)**(-n),v*2,Fr(1,b)+1 if n<0 else v+b,v+3],''),[[f'{a}ᵃ = {f(y)}, so a = {f(n)}.',f'{a}ᵃ = {f(y)}, значит a = {f(n)}.',f'{a}ᵃ = {f(y)}, демек a = {f(n)}.'],[f'f({b}) = {f(v)}.']*3])
def m2():
    p=ch([(1,2,2),(2,3,6),(2,2,1),(1,4,8),(4,4,7),(2,6,9),(6,6,7),(3,4,12),(2,5,14),(3,6,2)]); d=int(math.sqrt(sum(x*x for x in p))); a=[r(-3,4) for _ in range(3)]; s=[ch([1,-1]) for _ in p]; b=[x+y*z for x,y,z in zip(a,p,s)]
    P=lambda c:'('+'; '.join(f(x) for x in c)+')'
    add('math','Координаты в пространстве',[f'Find the distance between A{P(a)} and B{P(b)}.',f'Найди расстояние между A{P(a)} и B{P(b)}.',f'A{P(a)} және B{P(b)} нүктелерінің арақашықтығын тап.'],num([d,sum(p),d*d,d+1,d+2],''),[[f'Differences of the coordinates: {p[0]}, {p[1]}, {p[2]} (without signs).',f'Разности координат без знаков: {p[0]}, {p[1]}, {p[2]}.',f'Координаталар айырмасы (таңбасыз): {p[0]}, {p[1]}, {p[2]}.'],[f'√({p[0]}² + {p[1]}² + {p[2]}²) = √{d*d} = {d}.']*3])
def m3():
    a=[r(-3,4) for _ in range(3)]; b=[r(-3,4) for _ in range(2)]; z=ch([1,2,-1,-2]); k=Fr(-(a[0]*b[0]+a[1]*b[1]),z)
    if a[0]*b[0]+a[1]*b[1]==0 or k.denominator>1: return
    P=lambda c:'('+'; '.join(str(x).replace('-','−') for x in c)+')'
    add('math','Координаты в пространстве',[f'Vectors a = {P([a[0],a[1],z])} and b = {P([b[0],b[1],"k"])} are perpendicular. Find k.',f'Векторы a = {P([a[0],a[1],z])} и b = {P([b[0],b[1],"k"])} перпендикулярны. Найди k.',f'a = {P([a[0],a[1],z])} және b = {P([b[0],b[1],"k"])} векторлары перпендикуляр. k мәнін тап.'],[U(x,'') for x in dict.fromkeys([k,-k,k+1,k-2,k+3]) ],[['Perpendicular vectors have a zero dot product.','У перпендикулярных векторов скалярное произведение равно 0.','Перпендикуляр векторлардың скаляр көбейтіндісі 0-ге тең.'],[f'{f(a[0])}·({f(b[0])}) + {f(a[1])}·({f(b[1])}) + ({f(z)})·k = 0, k = {f(k)}.'.replace('−','−')]*3],2)
def m4():
    m,s=r(4,30)*5,r(1,6)*2; k=ch([1,2]); p={1:'68.3%',2:'95.4%'}[k]; t=ch([0,1]); v={(1,0):.683,(2,0):.954,(1,1):.1585,(2,1):.023}[(k,t)]
    A=(f'{m-k*s} < X < {m+k*s}' if not t else f'X > {m+k*s}'); q=lambda a,b,c:[f'{a} X ~ N({m}; {s}²). {b} P({A}).']
    pc=[['68.3%','68,3%','68,3%'],['95.4%','95,4%','95,4%'],['15.85%','15,85%','15,85%'],['2.3%','2,3%','2,3%'],['50%']*3]
    i={(1,0):0,(2,0):1,(1,1):2,(2,1):3}[(k,t)]; o=[pc[i]]+[x for j,x in enumerate(pc) if j!=i][:3]
    add('math','Нормальное распределение',[f'X ~ N({m}; {s}²). Find P({A}). Use 68.3% for one sigma and 95.4% for two sigmas.',f'X ~ N({m}; {s}²). Найди P({A}). Одна сигма даёт 68,3%, две сигмы 95,4%.',f'X ~ N({m}; {s}²). P({A}) мәнін тап. Бір сигма 68,3%, екі сигма 95,4% береді.'],o,[[f'The mean is {m} and sigma is {s}, so the border is {k} sigma away.',f'Среднее {m}, сигма {s}, значит граница на расстоянии {k} сигм.',f'Орташа {m}, сигма {s}, демек шекара {k} сигма қашықтықта.'],([f'So the answer is {p}.',f'Значит, ответ {p.replace(".",",")}.',f'Демек, жауабы {p.replace(".",",")}.'] if not t else [f'Outside there is 100% − {p}, and the right tail is half of it: {pc[i][0]}.',f'Снаружи остаётся 100% − {p.replace(".",",")}, правый хвост это половина: {pc[i][1]}.',f'Сыртында 100% − {p.replace(".",",")} қалады, оң жағы соның жартысы: {pc[i][2]}.'])],2)
def m5():
    n=ch([1,2,3]); a=r(1,3); b=a+r(1,3); c=ch([1,2,3,4])*(n+1); v=Fr(c,n+1)*(b**(n+1)-a**(n+1)); e={1:'',2:'²',3:'³'}[n]; e1={1:'²',2:'³',3:'⁴'}[n]; F=f(Fr(c,n+1)); F='' if F=='1' else F
    add('math','Интегралы и площадь',[f'Find the area under y = {c}x{e} between x = {a} and x = {b}.',f'Найди площадь под y = {c}x{e} от x = {a} до x = {b}.',f'x = {a} мен x = {b} аралығындағы y = {c}x{e} астындағы ауданды тап.'],num([v,Fr(c)*(b**n-a**n),Fr(c,n+1)*b**(n+1),v+c,v*2],''),[[f'The antiderivative is F(x) = {F}x{e1}.',f'Первообразная F(x) = {F}x{e1}.',f'Алғашқы функция F(x) = {F}x{e1}.'],[f'F({b}) − F({a}) = {f(Fr(c,n+1)*b**(n+1))} − {f(Fr(c,n+1)*a**(n+1))} = {f(v)}.']*3],2)
def m6():
    p=r(1,9)*2; x=r(1,9); v=Fr(x)+Fr(p,2)
    add('math','Парабола и фокус',[f'A point M on the parabola y² = {2*p}x has x = {x}. Find its distance to the focus.',f'Точка M параболы y² = {2*p}x имеет x = {x}. Найди расстояние до фокуса.',f'y² = {2*p}x параболасындағы M нүктесінде x = {x}. Фокусқа дейінгі қашықтықты тап.'],num([v,Fr(x+p),Fr(x+2*p),Fr(p,2),Fr(x)],''),[[f'2p = {2*p}, so p/2 = {f(Fr(p,2))} and the directrix is x = −{f(Fr(p,2))}.',f'2p = {2*p}, значит p/2 = {f(Fr(p,2))}, директриса x = −{f(Fr(p,2))}.',f'2p = {2*p}, демек p/2 = {f(Fr(p,2))}, директриса x = −{f(Fr(p,2))}.'],[f'The distance to the focus equals the distance to the directrix: {x} + {f(Fr(p,2))} = {f(v)}.',f'Расстояние до фокуса равно расстоянию до директрисы: {x} + {f(Fr(p,2))} = {f(v)}.',f'Фокусқа дейінгі қашықтық директрисаға дейінгіге тең: {x} + {f(Fr(p,2))} = {f(v)}.']])
SUPD=str.maketrans('0123456789x+−','⁰¹²³⁴⁵⁶⁷⁸⁹ˣ⁺⁻')
def m7():
    b=ch([2,3,5]); k=r(2,3); c=r(-4,4); n=r(2,4); v=Fr(n-c,k)
    if v.denominator>2 or c==0: return
    ex=(f'{k}x+{c}' if c>0 else f'{k}x−{-c}')
    add('math','Показательные уравнения',[f'Solve {b}{ex.translate(SUPD)} = {b**n}.',f'Реши уравнение {b}{ex.translate(SUPD)} = {b**n}.',f'{b}{ex.translate(SUPD)} = {b**n} теңдеуін шеш.'],[U(x,'') for x in dict.fromkeys([v,Fr(n+c,k),v+1,v-1,Fr(n-c)])],[[f'{b**n} = {b}{str(n).translate(SUPD)}, the bases are equal.',f'{b**n} = {b}{str(n).translate(SUPD)}, основания одинаковые.',f'{b**n} = {b}{str(n).translate(SUPD)}, негіздері бірдей.'],[f'{ex.replace("+"," + ").replace("−"," − ")} = {n}, x = {f(v)}.']*3])
def m8():
    a=r(1,5); b=r(-6,6); c=r(1,9); x=r(-2,3); n=2; y=a*x*x+b*x+c; k=2*a*x+b
    if k==0 or b==0: return
    F=f'{a if a>1 else ""}x² {"+" if b>0 else "−"} {abs(b) if abs(b)>1 else ""}x + {c}'
    add('math','Касательная и скорость',[f'Find the slope of the tangent to y = {F} at x = {f(x)}.',f'Найди угловой коэффициент касательной к y = {F} в точке x = {f(x)}.',f'x = {f(x)} нүктесінде y = {F} графигіне жанаманың бұрыштық коэффициентін тап.'],[U(z,'') for z in dict.fromkeys([k,y,a*x+b,k+a,2*a*x])],[[f'y′ = {2*a}x {"+" if b>0 else "−"} {abs(b)}.']*3,[f'y′({f(x)}) = {f(k)}.']*3])
# ---------- physics
def p1():
    B=ch([.1,.2,.4,.5,.8]); I=r(1,10); l=ch([10,20,25,40,50]); v=round(B*I*l/100,5)
    add('physics','Сила Ампера',[f'A straight wire {l} cm long carries {I} A at a right angle to a field of {B} T. Find the force on it.',f'Прямой провод длиной {l} см с током {I} А стоит под прямым углом к полю {f(B).replace(".",",")} Тл. Найди силу.',f'Ұзындығы {l} см, тогы {I} А түзу сым {f(B).replace(".",",")} Тл өріске тік бұрышпен орналасқан. Күшті тап.'],num([v,v*100,round(v/2,5),round(B*I,4),round(v*10,4)],'N'),[['F = BIL.']*3,[f'F = {B} · {I} · {l/100:g} = {f(v)} N.']+[f'F = {B} · {I} · {l/100:g} = {f(v)} Н.'.replace('.',',')[:-1]+'.']*2])
def p2():
    m=ch([10,20,30,40,50]); l=ch([20,25,50]); I=ch([1,2,4,5]); v=round(m/1000*10/(I*l/100),5)
    add('physics','Сила Ампера',[f'A wire of mass {m} g and length {l} cm floats in a horizontal magnetic field. The current is {I} A, g = 10 m/s². Find B.',f'Провод массой {m} г и длиной {l} см висит в горизонтальном магнитном поле. Ток {I} А, g = 10 м/с². Найди B.',f'Массасы {m} г, ұзындығы {l} см сым көлденең магнит өрісінде қалқып тұр. Ток {I} А, g = 10 м/с². B мәнін тап.'],num([v,v*10,round(v/2,5),v*2,round(v*5,4)],'T'),[['The magnetic force balances the weight: BIL = mg.','Сила Ампера держит вес: BIL = mg.','Ампер күші салмақты ұстайды: BIL = mg.'],[f'B = {m/1000:g} · 10/({I} · {l/100:g}) = {f(v)} T.']+[f'B = {m/1000:g} · 10/({I} · {l/100:g}) = {f(v)}'.replace('.',',')+' Тл.']*2],2)
def p3():
    q=r(1,9); U_=ch([50,100,200,300,400,500]); v=q*U_
    add('physics','Потенциал и напряжение',[f'How much work does the field do when a charge of {q} μC moves through a potential difference of {U_} V?',f'Какую работу совершает поле, когда заряд {q} мкКл проходит разность потенциалов {U_} В?',f'{q} мкКл заряд {U_} В потенциалдар айырымынан өткенде өріс қандай жұмыс атқарады?'],[[f'{f(x)} · 10⁻⁶ J']+[f'{f(x)} · 10⁻⁶ Дж'.replace('.',',')]*2 for x in dict.fromkeys([v,round(U_/q,2),v*10,round(v/2,1)])],[['A = qU.']*3,[f'A = {q} · 10⁻⁶ · {U_} = {v} · 10⁻⁶ J.']+[f'A = {q} · 10⁻⁶ · {U_} = {v} · 10⁻⁶ Дж.']*2])
def p4():
    U_=ch([100,200,300,400,600]); d=ch([1,2,4,5,10]); v=int(U_/(d/100))
    add('physics','Потенциал и напряжение',[f'Two parallel plates are {d} cm apart with {U_} V between them. Find the field between the plates.',f'Между двумя параллельными пластинами {d} см и напряжение {U_} В. Найди напряжённость поля.',f'Екі параллель пластина арасы {d} см, кернеуі {U_} В. Өріс кернеулігін тап.'],[[f'{f(x)} V/m']+[f'{f(x)} В/м'.replace('.',',')]*2 for x in dict.fromkeys([v,U_*d,round(U_/d,2),v//10,v*2])],[['In a uniform field E = U/d, d in metres.','В однородном поле E = U/d, d в метрах.','Біртекті өрісте E = U/d, d метрмен.'],[f'E = {U_}/{d/100:g} = {v} V/m.']+[f'E = {U_}/{d/100:g} = {v} В/м.'.replace('0.','0,')]*2])
def p5():
    N=ch([50,100,200,250,400,500]); dF=r(1,9); t=ch([.1,.2,.4,.5]); v=round(N*dF/1000/t,4)
    add('physics','Индукция: Фарадей и Ленц',[f'The flux through a coil of {N} turns changes by {dF} mWb in {t} s. Find the average EMF.',f'Поток через катушку из {N} витков изменился на {dF} мВб за {t} с. Найди среднюю ЭДС.'.replace('.',',',1) if False else f'Поток через катушку из {N} витков изменился на {dF} мВб за {str(t).replace(".",",")} с. Найди среднюю ЭДС.',f'{N} орамды катушка арқылы өтетін ағын {str(t).replace(".",",")} с ішінде {dF} мВб-ге өзгерді. Орташа ЭҚК-ні тап.'],num([v,round(dF/1000/t,5),round(N*dF/1000*t,4),v*10,v*2],'V'),[['E = N · ΔΦ/Δt.']*3,[f'E = {N} · {dF/1000:g}/{t} = {f(v)} V.']+[(f'E = {N} · {dF/1000:g}/{t} = {f(v)}').replace('.',',')+' В.']*2],2)
def p6():
    p=r(1,5)*100; V=ch([2,3,4,5,6,8]); T=ch([(300,450),(300,600),(200,300),(250,500),(300,360),(400,300)]); V2=ch([1,2,3,4,6,10]); v=Fr(p*V*T[1],T[0]*V2)
    if V2==V or v.denominator>1: return
    add('physics','Уравнение идеального газа',[f'A gas has p = {p} kPa, V = {V} L, T = {T[0]} K. It is taken to V = {V2} L and T = {T[1]} K. Find the new pressure.',f'У газа p = {p} кПа, V = {V} л, T = {T[0]} К. Его перевели в V = {V2} л и T = {T[1]} К. Найди новое давление.',f'Газ: p = {p} кПа, V = {V} л, T = {T[0]} К. Ол V = {V2} л және T = {T[1]} К күйіне өтті. Жаңа қысымды тап.'],num([v,Fr(p*V,V2),Fr(p*T[1],T[0]),Fr(p*V2*T[1],T[0]*V),v*2],'kPa'),[['pV/T stays the same.','pV/T не меняется.','pV/T өзгермейді.'],[f'p = {p} · {V} · {T[1]}/({T[0]} · {V2}) = {f(v)} kPa.']+[f'p = {p} · {V} · {T[1]}/({T[0]} · {V2}) = {f(v)} кПа.']*2],2)
def p7():
    E=ch([6,9,12,18,24]); rr=ch([1,2]); Rr=r(2,10); I=Fr(E,Rr+rr)
    if I.denominator>2: return
    v=I*Rr
    add('physics','Полная цепь и мощность',[f'A battery with EMF {E} V and internal resistance {rr} Ω feeds a {Rr} Ω resistor. Find the voltage on the resistor.',f'Батарея с ЭДС {E} В и внутренним сопротивлением {rr} Ом питает резистор {Rr} Ом. Найди напряжение на резисторе.',f'ЭҚК-і {E} В, ішкі кедергісі {rr} Ом батарея {Rr} Ом резисторды қоректендіреді. Резистордағы кернеуді тап.'],num([v,Fr(E),I*rr,I,v+1],'V'),[[f'I = E/(R + r) = {E}/{Rr+rr} = {f(I)} A.']+[f'I = E/(R + r) = {E}/{Rr+rr} = {f(I)} А.'.replace('.5','‚5').replace('‚',',')]*2,[f'U = IR = {f(I)} · {Rr} = {f(v)} V.']+[(f'U = IR = {f(I)} · {Rr} = {f(v)}').replace('.',',')+' В.']*2])
def p8():
    a,b=ch([(3,6),(4,12),(6,12),(10,15),(20,30),(6,3),(12,24),(5,20),(8,24)]); c=r(1,8); p=Fr(a*b,a+b); v=p+c
    add('physics','Последовательно и параллельно',[f'Resistors of {a} Ω and {b} Ω are in parallel, and a {c} Ω resistor is in series with them. Find the total resistance.',f'Резисторы {a} Ом и {b} Ом включены параллельно, последовательно с ними {c} Ом. Найди общее сопротивление.',f'{a} Ом және {b} Ом резисторлар параллель, оларға {c} Ом тізбектей қосылған. Жалпы кедергіні тап.'],num([v,Fr(a+b+c),p,p*c/(p+c),v+2],'Ω'),[[f'Parallel part: {a} · {b}/({a} + {b}) = {f(p)} Ω.',f'Параллельная часть: {a} · {b}/({a} + {b}) = {f(p)} Ом.',f'Параллель бөлігі: {a} · {b}/({a} + {b}) = {f(p)} Ом.'],[f'{f(p)} + {c} = {f(v)} Ω.',f'{f(p)} + {c} = {f(v)} Ом.',f'{f(p)} + {c} = {f(v)} Ом.']])
def p9():
    W=ch([1.9,2.1,2.3,2.5,3.2,4.0,4.5]); K=ch([.5,.8,1.0,1.2,1.5,2.0]); E=round(W+K,2)
    c=lambda s:s.replace('.',',')
    add('physics','Фотоэффект',[f'Photons of {E} eV fall on a metal with a work function of {W} eV. Find the stopping voltage.',c(f'Фотоны {E} эВ падают на металл с работой выхода {W} эВ. Найди запирающее напряжение')+'.',c(f'Энергиясы {E} эВ фотондар шығу жұмысы {W} эВ металға түседі. Тежеуші кернеуді тап')+'.'],num([K,E,W,round(E+W,2)],'V'),[[f'Kinetic energy: {E} − {W} = {f(K)} eV.',c(f'Кинетическая энергия: {E} − {W} = {f(K)} эВ')+'.',c(f'Кинетикалық энергия: {E} − {W} = {f(K)} эВ')+'.'],[f'eU = {f(K)} eV, so U = {f(K)} V.',c(f'eU = {f(K)} эВ, значит U = {f(K)} В')+'.',c(f'eU = {f(K)} эВ, демек U = {f(K)} В')+'.']])
def p10():
    C=ch([2,4,5,8,10,20,50]); U_=ch([10,20,50,100,200]); v=C*U_
    add('physics','Электрическое поле и конденсаторы',[f'A {C} μF capacitor is charged to {U_} V. Find the charge on it.',f'Конденсатор {C} мкФ зарядили до {U_} В. Найди заряд.',f'{C} мкФ конденсаторды {U_} В-қа дейін зарядтады. Зарядын тап.'],num([v,round(U_/C,2),round(v*U_/2,1),v*10,v*2],'μC'),[['q = CU.']*3,[f'q = {C} · {U_} = {v} μC.']+[f'q = {C} · {U_} = {v} мкКл.']*2])
def p11():
    m1,m2=r(1,5),r(1,5); u=ch([2,3,4,5,6,8,10]); v=Fr(m1*u,m1+m2)
    if v.denominator>4 or v.denominator==3: return
    add('physics','Импульс и столкновения',[f'A {m1} kg cart moving at {u} m/s hits a resting {m2} kg cart and they stick together. Find their speed.',f'Тележка {m1} кг со скоростью {u} м/с врезается в стоящую тележку {m2} кг, и они сцепляются. Найди общую скорость.',f'{u} м/с жылдамдықпен қозғалған {m1} кг арба тыныш тұрған {m2} кг арбаға соғылып, бірігіп кетті. Ортақ жылдамдықты тап.'],num([v,Fr(u),Fr(m2*u,m1+m2),Fr(u,2),v+1,v+2],'m/s'),[['Momentum is conserved: m₁v = (m₁ + m₂)u.','Импульс сохраняется: m₁v = (m₁ + m₂)u.','Импульс сақталады: m₁v = (m₁ + m₂)u.'],[f'u = {m1} · {u}/{m1+m2} = {f(v)} m/s.']+[(f'u = {m1} · {u}/{m1+m2} = {f(v)}').replace('.',',')+' м/с.']*2])
def p12():
    T0=r(2,9); n=r(2,5); T=T0*n; m0=ch([80,160,320,64,96]); v=Fr(m0,2**n)
    add('physics','Ядерная физика',[f'The half-life of a substance is {T0} days. How much of {m0} g is left after {T} days?',f'Период полураспада вещества {T0} сут. Сколько останется от {m0} г через {T} сут.?',f'Заттың жартылай ыдырау периоды {T0} күн. {T} күннен кейін {m0} г-нан қанша қалады?'],num([v,Fr(m0)-v,Fr(m0,n),v*2,v/2],'g'),[[f'{T}/{T0} = {n} half-lives.',f'{T}/{T0} = {n} периода полураспада.' if n<5 else f'{T}/{T0} = {n} периодов полураспада.',f'{T}/{T0} = {n} жартылай ыдырау периоды.'],[f'{m0}/2{str(n).translate(SUPD)} = {f(v)} g.']+[(f'{m0}/2{str(n).translate(SUPD)} = {f(v)}').replace('.',',')+' г.']*2])
# ---------- chemistry
SUBS=[('H₂O',18),('CO₂',44),('NaCl',58.5),('NaOH',40),('CaCO₃',100),('O₂',32),('NH₃',17),('CH₄',16),('H₂SO₄',98),('MgO',40),('Fe₂O₃',160),('CuO',80)]
def c1():
    s,M=ch(SUBS); n=ch([.1,.2,.25,.5,1.5,2,3,4]); m=round(M*n,3)
    add('chem','Моль и расчёты',[f'How many moles are there in {f(m)} g of {s}?',f'Сколько молей в {f(m).replace(".",",")} г {s}?',f'{f(m).replace(".",",")} г {s} неше моль болады?'],num([float(n),n*2.0,round(n/2,4),round(n*1.5,4),n+1.0],'mol'),[[f'M({s}) = {f(M)} g/mol.']+[f'M({s}) = {f(M)} г/моль.'.replace('.5',',5')]*2,[f'n = {f(m)}/{f(M)} = {f(float(n))} mol.']+[(f'n = {f(m)}/{f(M)} = {f(float(n))}').replace('.',',')+' моль.']*2])
def c2():
    s,M=ch([x for x in SUBS if x[0] in('NaCl','NaOH','H₂SO₄')]); V=ch([100,200,250,400,500]); c=ch([.1,.2,.4,.5,1,2]); m=round(M*c*V/1000,4)
    add('chem','Концентрация растворов',[f'What mass of {s} is needed for {V} mL of a {f(c)} mol/L solution?',f'Какая масса {s} нужна для {V} мл раствора {f(c).replace(".",",")} моль/л?',f'{f(c).replace(".",",")} моль/л {V} мл ерітінді үшін қанша {s} керек?'],num([m,round(M*c,3),m*2,round(m/2,4),m*10],'g'),[[f'n = {f(c)} · {V/1000:g} = {f(round(c*V/1000,5))} mol.']+[(f'n = {f(c)} · {V/1000:g} = {f(round(c*V/1000,5))}').replace('.',',')+' моль.']*2,[f'm = {f(round(c*V/1000,5))} · {f(M)} = {f(m)} g.']+[(f'm = {f(round(c*V/1000,5))} · {f(M)} = {f(m)}').replace('.',',')+' г.']*2])
def c3():
    k=ch([(1,'HCl',1),(2,'HCl',2),(3,'HNO₃',3),(1,'HNO₃',1)]); n,s,_=k; b=ch([0,1]); V1=ch([10,20,50]); t=ch([10,100]); v=n+(1 if t==10 else 2)
    add('chem','pH растворов',[f'{V1} mL of {s} with pH = {n} is diluted with water to {V1*t} mL. Find the new pH.',f'{V1} мл раствора {s} с pH = {n} разбавили водой до {V1*t} мл. Найди новый pH.',f'pH = {n} болатын {V1} мл {s} ерітіндісін сумен {V1*t} мл-ге дейін сұйылтты. Жаңа pH-ты тап.'],num([v,n*t if n*t<14 else n+4,n,v+1,v+2,v+3],''),[[f'The volume grew {t} times, so [H⁺] fell {t} times.',f'Объём вырос в {t} раз, [H⁺] упала в {t} раз.',f'Көлем {t} есе өсті, [H⁺] {t} есе азайды.'],[f'pH grew by {1 if t==10 else 2}: {v}.',f'pH вырос на {1 if t==10 else 2}: {v}.',f'pH {1 if t==10 else 2}-ге өсті: {v}.']])
def c4():
    g=ch(['CO₂','O₂','N₂','H₂','NH₃','SO₂']); n=ch([.1,.2,.25,.5,1.5,2,2.5,3]); V=round(22.4*n,3)
    add('chem','Газовые расчёты',[f'What volume does {f(n)} mol of {g} take at 0 °C and 1 atm?',f'Какой объём занимает {f(n).replace(".",",")} моль {g} при 0 °C и 1 атм?',f'{f(n).replace(".",",")} моль {g} 0 °C және 1 атм кезінде қандай көлем алады?'],num([V,round(22.4/n,2),round(24.5*n,3),V*2,round(V/2,3)],'L'),[['One mole of any gas takes 22.4 L here.','Один моль любого газа тут занимает 22,4 л.','Мұнда кез келген газдың бір молі 22,4 л алады.'],[f'V = {f(n)} · 22.4 = {f(V)} L.']+[(f'V = {f(n)} · 22.4 = {f(V)}').replace('.',',')+' л.']*2])
def c5():
    x=ch([('H₂SO₄','S','+6',['+4','−2','+2']),('HNO₃','N','+5',['+3','−3','+4']),('KMnO₄','Mn','+7',['+4','+2','+6']),('K₂Cr₂O₇','Cr','+6',['+3','+7','+12']),('NH₃','N','−3',['+3','−1','+5']),('H₂O₂','O','−1',['−2','0','+1']),('SO₂','S','+4',['+6','−2','+2']),('HClO₄','Cl','+7',['+5','−1','+1']),('KClO₃','Cl','+5',['+7','−1','+3']),('Na₂S₂O₃','S','+2',['+4','+6','−2']),('Fe₂O₃','Fe','+3',['+2','+6','−3']),('CO','C','+2',['+4','−2','0']),('NO₂','N','+4',['+2','+5','−3']),('P₂O₅','P','+5',['+3','+10','−3']),('MnO₂','Mn','+4',['+2','+7','+6'])])
    add('chem','Окисление и восстановление',[f'What is the oxidation number of {x[1]} in {x[0]}?',f'Какая степень окисления у {x[1]} в {x[0]}?',f'{x[0]} қосылысындағы {x[1]} тотығу дәрежесі қандай?'],[[x[2]]*3]+[[y]*3 for y in x[3]],[['Usually H is +1 and O is −2 (in H₂O₂ oxygen is −1). K and Na are +1.','Обычно H это +1, O это −2 (в H₂O₂ кислород −1). K и Na это +1.','Әдетте H +1, O −2 (H₂O₂ ішінде оттек −1). K мен Na +1.'],[f'The sum in a neutral compound is 0, so {x[1]} is {x[2]}.',f'Сумма в веществе равна 0, значит {x[1]} это {x[2]}.',f'Заттағы қосынды 0-ге тең, демек {x[1]} тотығу дәрежесі {x[2]}.']])
def c6():
    m=ch([('Cu',64,2),('Ag',108,1),('Zn',65,2),('Ni',59,2)]); e=ch([.1,.2,.4,.5,1,2]); v=round(m[1]*e/m[2],3)
    add('chem','Батарейки и электролиз',[f'{f(e)} mol of electrons pass through a solution of a {m[0]} salt. What mass of {m[0]} is deposited (the ion has charge +{m[2]})?',f'Через раствор соли {m[0]} прошло {f(e).replace(".",",")} моль электронов. Сколько {m[0]} выделится (заряд иона +{m[2]})?',f'{m[0]} тұзының ерітіндісінен {f(e).replace(".",",")} моль электрон өтті. Қанша {m[0]} бөлінеді (ион заряды +{m[2]})?'],num([v,round(m[1]*e*(2 if m[2]==1 else 1),3),round(v/2,3),round(v*1.5,3),v*3],'g'),[[f'One {m[0]} ion takes {m[2]} electron(s), so n = {f(round(e/m[2],4))} mol.',f'Один ион {m[0]} берёт {m[2]} эл., значит n = {f(round(e/m[2],4)).replace(".",",")} моль.',f'Бір {m[0]} ионы {m[2]} электрон алады, демек n = {f(round(e/m[2],4)).replace(".",",")} моль.'],[f'm = {f(round(e/m[2],4))} · {m[1]} = {f(v)} g.']+[(f'm = {f(round(e/m[2],4))} · {m[1]} = {f(v)}').replace('.',',')+' г.']*2],2)
def c7():
    x=ch([('Mg','MgO',24,40,2,2),('Ca','CaO',40,56,2,2),('Cu','CuO',64,80,2,2),('Al','Al₂O₃',27,102,4,2)]); n=ch([.1,.2,.4,.5,1,2]); m=round(x[2]*n,3); v=round(n*x[5]/x[4]*x[3],3)
    add('chem','Оксиды',[f'What mass of {x[1]} forms when {f(m)} g of {x[0]} burns completely?',f'Сколько {x[1]} получится при полном сгорании {f(m).replace(".",",")} г {x[0]}?',f'{f(m).replace(".",",")} г {x[0]} толық жанғанда қанша {x[1]} түзіледі?'],num([v,m*1.0,round(v+m,3),round(v*2,3),round(v/2,3)],'g'),[[f'{x[4]}{x[0]} + {3 if x[0]=="Al" else ""}O₂ = {x[5]}{x[1]}.']*3,[f'n({x[0]}) = {f(m)}/{x[2]} = {f(float(n))} mol, n({x[1]}) = {f(round(n*x[5]/x[4],4))} mol.']+[(f'n({x[0]}) = {f(m)}/{x[2]} = {f(float(n))} моль, n({x[1]}) = {f(round(n*x[5]/x[4],4))}').replace('.',',')+' моль.']*2,[f'm = {f(round(n*x[5]/x[4],4))} · {x[3]} = {f(v)} g.']+[(f'm = {f(round(n*x[5]/x[4],4))} · {x[3]} = {f(v)}').replace('.',',')+' г.']*2],2)
def c8():
    a=r(1,9)*10; b=r(2,9)*10; m=ch([5,10,15,20,25,30,40,50]); w=ch([75,80,85,90,95,100,120,150,160,180,200,225,450]); v=Fr(m*100,m+w)
    if v.denominator>2: return
    add('chem','Растворы и равновесие',[f'{m} g of salt is dissolved in {w} g of water. Find the mass fraction of the salt.',f'{m} г соли растворили в {w} г воды. Найди массовую долю соли.',f'{m} г тұзды {w} г суда ерітті. Тұздың массалық үлесін тап.'],num([v,Fr(m*100,w) if Fr(m*100,w).denominator<3 else v+3,Fr(m),v*2,v+5],'%'),[[f'The solution weighs {m} + {w} = {m+w} g.',f'Раствор весит {m} + {w} = {m+w} г.',f'Ерітінді массасы {m} + {w} = {m+w} г.'],[f'{m}/{m+w} = {f(v)}%.']+[f'{m}/{m+w} = {f(v)}%.'.replace('.5',',5')]*2])
for fn,n in ((m1,12),(m2,12),(m3,12),(m4,14),(m5,12),(m6,12),(m7,14),(m8,12),(p1,12),(p2,10),(p3,10),(p4,10),(p5,12),(p6,12),(p7,12),(p8,12),(p9,12),(p10,10),(p11,12),(p12,12),(c1,14),(c2,14),(c3,10),(c4,12),(c5,15),(c6,12),(c7,12),(c8,12)): rep(fn,n)
json.dump(out,open(S+'/raw/own.json','w'),ensure_ascii=False)
from collections import Counter
print(len(out),Counter(x['subject'] for x in out)); q=random.Random(int(sys.argv[2]))
for t in dict.fromkeys(x['t'] for x in out):
    x=q.choice([y for y in out if y['t']==t]); print(t,'|',x['q'][q.randrange(3)],'=',[o[1] for o in x['o']],'>',' / '.join(w[q.randrange(3)] for w in x['w']))
