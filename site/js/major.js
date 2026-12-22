/* ---------- профессии: созвездие направлений и каталог специальностей ----------
 строка: id | по-русски | по-английски | группа | направления в карточках вузов | предметы (p физика, c химия, m только математика, z китайский и математика) | HSK | вузы из наших 20 | где работают | зарплата | что делает | метки (e бывает на английском, h высокий спрос, f перспективные) | профильные вузы вне наших 20 */
const MG={it:['IT и ИИ','code','#4C7BF0'],eng:['Инженерия','gear','#C98A2B'],med:['Медицина','med','#D9604F'],art:['Креатив','pen','#A765DB'],biz:['Бизнес','chart','#2FA274'],sci:['Наука и право','globe','#3298AE']};
/* зарплаты: MyCOS 2026, средняя через полгода после выпуска, местные бакалавры */
const PAY={cs:[7582,'в компьютерной сфере'],net:[7314,'в интернет-разработке'],el:[7752,'по электронике'],chip:[7814,'по микроэлектронике'],au:[7573,'по автоматизации'],op:[7525,'по оптоэлектронике']},PAYURL='https://www.yicai.com/news/103300582.html';
const MSB={p:['zh','math','physics'],c:['zh','math','chem'],m:['zh','math'],z:['zh','math']};
const MJ=`
aiml|Искусственный интеллект|AI & Machine Learning|it|it,ai|p|5|thu,fdu,zju|Alibaba, ByteDance, Baidu|cs|Учит модели видеть, читать и принимать решения.|ehf
cs|Компьютерные науки|Computer Science|it|it|p|4|thu,pku,zju|Tencent, Huawei, Alibaba|cs|Понимает компьютер целиком: от алгоритмов до систем.|eh
soft|Программная инженерия|Software Engineering|it|it|p|4|uestc,whu,scut|Tencent, ByteDance, Huawei|net|Создаёт приложения, сайты и сервисы.|eh
data|Наука о данных|Data Science|it|it|p|5|fdu,pku,zju|Alibaba, Tencent, JD|cs|Находит в данных ответы для бизнеса и науки.|ehf
cyber|Кибербезопасность|Cybersecurity|it|it|p|5|xjtu,uestc,buaa|Qihoo 360, Huawei, банки|cs|Ищет дыры в системах и закрывает их.|hf
robot|Робототехника|Robotics & Autonomous Systems|it|eng,it|p|5|hit,buaa,thu|DJI, Unitree, UBTECH|au|Собирает и программирует роботов и дроны.|hf
game|Разработка игр|Game Development|it|it|p|4|zju,uestc,scut|Tencent Games, NetEase, miHoYo|net|Делает игры: код, механику, графику.|
cloud|Облака и DevOps|Cloud & DevOps|it|it|p|4|xjtu,hust,uestc|Alibaba Cloud, Huawei Cloud, Tencent Cloud|net|Следит, чтобы сервисы работали без сбоев.|h
cv|Компьютерное зрение|Computer Vision|it|it,ai|p|5|zju,sjtu,buaa|SenseTime, Hikvision, DJI|cs|Учит камеры узнавать людей, дороги и детали.|f
nlp|Языковые модели|NLP / LLM Engineering|it|it,ai|p|5|thu,fdu,hit|Baidu, Moonshot AI, DeepSeek|cs|Создаёт чат-ботов, переводчики и помощников.|hf
binf|Биоинформатика|Bioinformatics|it|it,med|p|5|zju,hust,sjtu|BGI, фармкомпании|cs|Ищет в ДНК закономерности с помощью кода.|f
chain|Блокчейн и Web3|Blockchain & Web3|it|it|p|5|uestc,buaa,zju|Ant Group, WeBank|cs|Строит системы, где записи нельзя подделать.|
xr|AR/VR и пространственные технологии|AR/VR & Spatial Computing|it|it|p|5|buaa,bit,zju|PICO, XREAL, Huawei|net|Создаёт миры для очков и шлемов.|f
quant|Квантовые вычисления|Quantum Computing|it|it,eng|p|6|thu,pku,nju|Лаборатории вузов, Origin Quantum||Строит компьютеры на законах квантовой физики.|f
iot|Интернет вещей|IoT & Embedded Systems|it|it,eng|p|4|uestc,hit,hust|Xiaomi, Huawei, Haier|el|Соединяет приборы, датчики и дома в сеть.|h
netw|Сети и связь|Network Engineering|it|it|p|4|uestc,seu,xjtu|Huawei, ZTE, China Mobile|net|Строит сети, по которым идёт интернет.|
aero|Авиация и космос|Aerospace Engineering|eng|eng|p|5|buaa,hit,bit|COMAC, AVIC, космические компании||Проектирует самолёты, ракеты и спутники.|ef
mech|Машиностроение|Mechanical Engineering|eng|eng|p|4|sjtu,hust,hit|SANY, BYD, Midea|au|Придумывает машины и механизмы.|eh
ee|Электротехника и электроника|Electrical & Electronics|eng|eng|p|4|xjtu,thu,hust|State Grid, Huawei, TBEA|el|Работает с током, сетями и приборами.|eh
ev|Электромобили и батареи|EV & Battery Systems|eng|eng|p|4|tongji,hust,bit|BYD, CATL, NIO|el|Делает батареи, моторы и зарядки.|hf
chip|Микросхемы|Semiconductor / Chip Design|eng|eng,it|p|5|uestc,fdu,seu|HiSilicon, SMIC, Unisoc|chip|Рисует процессоры и чипы памяти.|hf
civil|Гражданское строительство|Civil Engineering|eng|eng,arch|p|4|tongji,seu,zju|CSCEC, CCCC, CRCC||Строит мосты, метро и башни.|e
city|Умные города|Smart Cities & Urban Tech|eng|eng,arch|p|4|tongji,seu,whu|Huawei, городские институты||Делает транспорт, свет и воду в городе умнее.|f
cheme|Химическая инженерия|Chemical Engineering|eng|eng|c|4|scut,zju,thu|Sinopec, Wanhua Chemical||Превращает опыт из пробирки в завод.|e
nuke|Ядерная энергетика|Nuclear Energy|eng|eng|p|5|xjtu,thu,sjtu|CNNC, CGN||Получает энергию из атома безопасно.|f
green|Возобновляемая энергия|Renewable & Green Energy|eng|eng|p|4|xjtu,hust,zju|LONGi, Goldwind, Trina Solar||Солнце, ветер и водород вместо угля.|hf
mat|Материаловедение|Materials Science|eng|eng|c|4|scut,hit,seu|CATL, BOE, Baosteel||Создаёт новые металлы, пластики и плёнки.|e
mechat|Мехатроника|Mechatronics|eng|eng|p|4|hit,hust,bit|Siasun, Inovance, Midea|au|Соединяет механику, электронику и код.|h
tele|Телеком и 6G|Telecom & 6G|eng|eng,it|p|4|uestc,seu,bit|Huawei, ZTE, China Mobile|el|Придумывает связь следующего поколения.|ehf
petro|Нефтегаз и горное дело|Petroleum & Mining|eng|eng|p|4||Sinopec, CNPC, CNOOC||Добывает нефть, газ и руду.|e|China University of Petroleum, China University of Mining and Technology
marine|Морская инженерия|Marine & Ocean Engineering|eng|eng|p|4|sjtu,hust,tongji|CSSC, COSCO||Строит корабли, порты и платформы.|e
indus|Организация производства|Industrial Engineering|eng|eng,biz|p|4|thu,sjtu,xjtu|Foxconn, BYD, Haier|au|Убирает лишние шаги на заводе.|
rail|Железные дороги и транспорт|Rail & Transportation|eng|eng|p|4|tongji,seu|CRRC, China Railway||Проектирует поезда и движение в городах.|e|Southwest Jiaotong University, Beijing Jiaotong University
opto|Оптика и лазеры|Optical Engineering|eng|eng|p|5|zju,hust,bit|Sunny Optical, Accelink|op|Делает линзы, лазеры и датчики.|h
food|Пищевые технологии|Food Science & Engineering|eng|eng|c|4|scut,zju|Mengniu, Yili, COFCO||Следит, чтобы еда была вкусной и безопасной.|e|Jiangnan University, China Agricultural University
fin|Финтех|FinTech|biz|biz,it|m|5|fdu,pku,sjtu|Ant Group, WeBank, Lufax||Платежи, кредиты и банки в телефоне.|hf
qf|Количественные финансы|Quantitative Finance|biz|biz|m|6|pku,fdu,sjtu|Фонды, CICC, CITIC Securities||Торгует с помощью математики и кода.|
inv|Инвестиционный банкинг|Investment Banking|biz|biz|m|6|pku,fdu,xmu|CICC, CITIC Securities, Huatai||Помогает компаниям искать деньги и выходить на биржу.|
ib|Международный бизнес|International Business|biz|biz|m|4|blcu,seu,scu|Haier, Lenovo, торговые компании||Ведёт сделки между странами.|e
log|Логистика|Supply Chain & Logistics|biz|biz,eng|m|4|tongji,hust,whu|Cainiao, SF Express, JD Logistics||Доставляет товары быстро и дёшево.|eh
ecom|Электронная коммерция|E-commerce & Digital Marketing|biz|biz|m|4|whu,zju,xmu|Alibaba, Temu, SHEIN|net|Продаёт через интернет на весь мир.|eh
econ|Экономика|Economics & Econometrics|biz|biz|m|5|pku,xmu,fdu|Банки, аудит, аналитика||Объясняет, как работают деньги и рынки.|e
acc|Бухучёт и аудит|Accounting & Audit|biz|biz|m|5|xmu,sysu,whu|Deloitte, PwC, EY, KPMG||Проверяет, куда идут деньги компании.|e
ban|Бизнес-аналитика|Business Analytics|biz|biz,it|m|5|fdu,sjtu,zju|JD, Meituan, консалтинг||Превращает цифры в решения.|hf
start|Предпринимательство|Entrepreneurship & Startups|biz|biz|m|4|zju,thu,sysu|Свой проект, инкубаторы, фонды||Проверяет идеи и строит компанию.|
actu|Актуарное дело|Actuarial Science|biz|biz|m|5|pku,fdu,whu|Ping An, China Life||Считает риски для страховых компаний.|
estate|Недвижимость и активы|Real Estate & Asset Management|biz|biz|m|5|tongji,whu,zju|Vanke, China Resources||Управляет зданиями и вложениями в них.|
brand|Бренд-менеджмент|Brand Management|biz|biz|m|5|fdu,xmu,sysu|Li-Ning, Anta, агентства||Решает, каким люди запомнят бренд.|
tour|Туризм и гостиницы|Tourism & Hospitality|biz|biz|m|4|sysu,scu,xmu|Trip.com, Jin Jiang, отели||Делает поездки и отели удобными.|e
trade|Международная торговля|International Trade|biz|biz|m|4|xmu,blcu,sysu|Экспортёры, порты, торговые палаты||Организует экспорт и импорт.|e|University of International Business and Economics
esg|Устойчивые финансы|ESG & Sustainable Finance|biz|biz|m|5|fdu,xmu,thu|Банки, фонды, консалтинг||Направляет деньги в экологичные проекты.|f
hr|Управление персоналом|Human Resource Management|biz|biz|m|5|nju,whu,sysu|HR-отделы, рекрутинг||Находит людей и помогает им расти.|
mbbs|Лечебное дело|Clinical Medicine (MBBS)|med|med|c|4|fdu,xmu,hust|Больницы после экзамена на врача||Лечит людей. Диплом надо подтвердить дома.|e
dent|Стоматология|Dentistry / Stomatology|med|med|c|4|scu,sysu,sjtu|Клиники после экзамена на врача||Лечит зубы и исправляет прикус.|e
pharm|Фармация и фармакология|Pharmacy & Pharmacology|med|med|c|5|scu,hust,sysu|Hengrui, Sinopharm||Ищет и проверяет новые лекарства.|e
bio|Биотехнологии|Biotechnology|med|med,eng|c|5|sjtu,nju,zju|WuXi AppTec, BGI||Создаёт вакцины, ферменты и новые продукты.|ef
gen|Генетика|Genetics & Genomics|med|med,eng|c|5|fdu,sjtu,pku|BGI, исследовательские центры||Читает ДНК и ищет причины болезней.|f
neuro|Нейронауки|Neuroscience|med|med,eng|c|6|pku,fdu,zju|Лаборатории, медицинские стартапы||Изучает, как работает мозг.|f
ph|Общественное здоровье|Public Health|med|med|c|5|sysu,whu,fdu|Больницы, фонды, международные организации||Помогает целым городам болеть меньше.|e
bioe|Биомедицинская инженерия|Biomedical Engineering|med|med,eng|p|4|hust,seu,buaa|Mindray, United Imaging||Делает приборы и ткани для медицины.|ef
nurse|Сестринское дело|Nursing|med|med|c|4|scu,whu,sysu|Больницы, дома ухода||Ухаживает за пациентами каждый день.|eh
vet|Ветеринария|Veterinary Medicine|med|med|c|4||Клиники, фермы, New Hope||Лечит животных.||China Agricultural University, Nanjing Agricultural University
nutr|Питание и диетология|Nutrition & Dietetics|med|med|c|5|sysu,scu,sjtu|Больницы, спортклубы, Mengniu||Подбирает питание под здоровье.|
tcm|Китайская медицина|Traditional Chinese Medicine|med|med|c|4||Клиники китайской медицины||Иглы, травы и массаж по древней школе.|e|Beijing University of Chinese Medicine, Shanghai University of TCM
rehab|Реабилитация и спортмедицина|Rehabilitation & Sports Medicine|med|med|c|5|scu,sysu|Больницы, спортивные команды||Возвращает людей в движение после травм.|f|Beijing Sport University
immu|Иммунология|Immunology|med|med|c|6|fdu,pku,zju|Лаборатории, производители вакцин||Изучает защиту организма.|
epi|Эпидемиология|Epidemiology|med|med|c|5|fdu,sysu,whu|Центры контроля заболеваний||Выясняет, как распространяются болезни.|
img|Медицинская визуализация|Medical Imaging|med|med|p|4|scu,hust,sjtu|United Imaging, больницы||Работает с КТ, МРТ и рентгеном.|f
ind|Промышленный дизайн|Industrial Design|art|arch,eng|m|4|tongji,zju,bit|Xiaomi, Haier, DJI||Придумывает вид и удобство вещей.|
arch|Архитектура|Architecture|art|arch|p|5|tongji,seu,thu|Архитектурные бюро, CSCEC||Проектирует дома. Обычно нужно портфолио.|e
land|Ландшафтная архитектура|Landscape Architecture|art|arch|m|5|tongji,seu|Бюро, городские институты||Создаёт парки и набережные.||Beijing Forestry University
uiux|UI/UX и продуктовый дизайн|UI/UX & Product Design|art|arch,it|m|4|tongji,bit,thu|ByteDance, Tencent, Meituan|net|Делает приложения понятными.|h
anim|Цифровые медиа и анимация|Digital Media & Animation|art|arch,it|m|4|tongji,zju,uestc|Bilibili, Tencent Video, студии|net|Мультфильмы, графика, спецэффекты.|f
film|Кино и режиссура|Film Production & Directing|art|ir|m|5|xmu,nju|iQIYI, Bilibili, студии||Снимает, монтирует, пишет сценарии.||Beijing Film Academy, Communication University of China
media|Новые медиа|Journalism & New Media|art|ir|m|5|fdu,whu,xmu|CGTN, Xinhua, Bilibili||Рассказывает новости текстом, видео и звуком.||Communication University of China
adv|Реклама и PR|Advertising & PR|art|ir,biz|m|5|xmu,whu,fdu|BlueFocus, агентства, бренды||Придумывает кампании, о которых говорят.|
fash|Дизайн одежды|Fashion Design|art|arch|m|4||Li-Ning, Bosideng, свой бренд||Создаёт одежду от эскиза до показа.|e|Donghua University, Beijing Institute of Fashion Technology
inter|Дизайн интерьера|Interior Design|art|arch|m|4|tongji,scut|Бюро, застройщики||Продумывает пространство внутри зданий.||China Academy of Art
sound|Звук и музыкальные технологии|Music Technology & Sound Design|art|ir|m|4||Студии, NetEase Music, игры||Пишет и сводит звук для музыки, игр и кино.||Shanghai Conservatory of Music, Communication University of China
arts|Изобразительное искусство|Fine Arts|art|arch|m|4||Галереи, студии, школы||Живопись, графика, скульптура, каллиграфия.||China Academy of Art, Central Academy of Fine Arts
vfx|Визуальные эффекты|Visual Effects (VFX)|art|arch,it|m|4|tongji,uestc|Студии эффектов, Tencent Games|net|Добавляет в кино то, чего не снять.|f|Beijing Film Academy
photo|Фото и операторское дело|Photography & Cinematography|art|ir|m|4||Студии, медиа, реклама||Строит кадр и свет.||Beijing Film Academy, Communication University of China
law|Международное право|International Law|sci|ir|m|6|whu,pku,xmu|Юридические фирмы, торговые палаты||Решает споры между странами и компаниями.|
iplaw|Корпоративное право и патенты|Corporate & IP Law|sci|ir|m|6|pku,fdu,sjtu|Юридические фирмы, Huawei, Tencent||Защищает сделки, бренды и изобретения.|h
ir|Международные отношения|International Relations & Diplomacy|sci|ir|m|5|pku,fdu,blcu|Посольства, международные организации||Разбирается, как договариваются страны.|e
sino|Китаистика|Sinology & Chinese Studies|sci|ir|z|4|blcu,pku,whu|Медиа, переводы, культурные центры||Изучает язык, историю и культуру Китая.|
amath|Прикладная математика|Applied Mathematics|sci|it,eng|p|5|pku,fdu,sjtu|Банки, ИИ-компании, наука|cs|Переводит задачи мира на язык формул.|h
phys|Физика|Theoretical Physics|sci|eng|p|5|nju,thu,pku|Лаборатории, оптика, чипы|op|Изучает законы материи и света.|
chemi|Химия|Chemistry|sci|eng|c|5|xmu,nju,pku|Лаборатории, Wanhua Chemical||Изучает вещества и их превращения.|e
env|Науки об окружающей среде|Environmental Science|sci|eng|c|4|tongji,nju,thu|Beijing Enterprises Water, лаборатории||Чистит воду, воздух и почву.|ef
clim|Климат и экология|Climate & Ecology|sci|eng|c|5|nju,xmu,sysu|Метеослужбы, фонды||Считает, как меняется климат.|f
psy|Психология|Psychology & Cognitive Science|sci|ir|m|5|pku,zju,sysu|Школы, клиники, продуктовые команды||Изучает, как люди думают и чувствуют.|f
soci|Социология|Sociology|sci|ir|m|5|pku,fdu,nju|Исследовательские центры, фонды||Изучает, как живут люди вместе.|
pol|Политология|Political Science|sci|ir|m|5|pku,fdu,whu|Аналитические центры, медиа||Разбирает, как устроена власть.|
jour|Журналистика|Journalism|sci|ir|m|5|fdu,whu,nju|Редакции, CGTN, Xinhua||Ищет факты и рассказывает о них.|
trans|Перевод|Translation & Interpreting|sci|ir|z|5|blcu,sysu,nju|Переводческие компании, посольства||Помогает людям понять друг друга.||Beijing Foreign Studies University
edu|Образование и EdTech|Education & EdTech|sci|ir|z|4|blcu,zju,whu|Школы, TAL, языковые центры||Учит и создаёт учебные сервисы.|f|Beijing Normal University, East China Normal University
geo|География и ГИС|Geography & GIS|sci|eng|p|4|whu,nju,sysu|Amap, SuperMap, геослужбы||Делает карты и считает по снимкам из космоса.|ef
agro|Агрономия|Agronomy|sci|eng|c|4|zju|Syngenta, агрохолдинги||Выращивает больше еды на меньшей земле.|ef|China Agricultural University
avia|Гражданская авиация|Civil Aviation Engineering|eng|eng|p|4|buaa|Air China, COMAC, аэропорты||Обслуживает самолёты и аэропорты.|e|Civil Aviation University of China
sport|Спортивный менеджмент|Sports Management|biz|biz|m|4||Клубы, федерации, Anta||Организует турниры и команды.||Beijing Sport University, Shanghai University of Sport
arch2|Археология и музеи|Archaeology & Museum Studies|sci|ir|m|5|pku,zju,scu|Музеи, экспедиции||Находит и хранит историю.|
astro|Астрономия|Astronomy|sci|eng|p|5|nju,pku|Обсерватории, космические программы||Изучает звёзды и галактики.|
`.trim().split('\n').map(l=>{const x=l.split('|');return [x[0],x[1],x[2],x[3],x[4].split(','),MSB[x[5]],+x[6],x[7]?x[7].split(','):[],x[8],x[9],x[10],x[11]||'',x[12]||'',x[5]]});
const mjB=id=>MJ.find(m=>m[0]===id);
const MF0=()=>({g:'',s:'',l:'',d:''});let mf=MF0(),mq='',mn=12;
const mjL=()=>{const q=mq.trim().toLowerCase().replace(/ё/g,'е');return MJ.filter(m=>(!mf.g||m[3]===mf.g)&&(!mf.s||(mf.s==='math'?m[13]==='m':mf.s==='only'?'mz'.includes(m[13]):mf.s==='physics'?m[13]==='p':m[13]==='c'))&&(!mf.l||(mf.l==='en'?m[11].includes('e'):true))&&(!mf.d||m[11].includes(mf.d))&&(!q||(m[1]+' '+T(m[1])+' '+m[2]+' '+m[8]+' '+m[10]+' '+MG[m[3]][0]).toLowerCase().replace(/ё/g,'е').includes(q))).sort((a,b)=>mf.g||q?0:b[11].includes('h')-a[11].includes('h'))};
const SJN={zh:'Проф. китайский',math:'Математика',physics:'Физика',chem:'Химия'},SJ2={p:'Математика и физика',c:'Математика и химия',m:'Математика',z:'Китайский и математика'};
const dmd=m=>m[11].includes('h')?'<span class="dm h">Высокий спрос</span>':m[11].includes('f')?'<span class="dm">Тренд 2030</span>':'';
const hl=(s,q)=>{if(!q)return s;const i=s.toLowerCase().indexOf(q.toLowerCase());return i<0?s:esc(s.slice(0,i))+'<mark>'+esc(s.slice(i,i+q.length))+'</mark>'+esc(s.slice(i+q.length))};
const SJ3={p:'Мат + Физ',c:'Мат + Хим',m:'Мат',z:'Кит + Мат'};
const mjH=()=>{const l=mjL(),q=mq.trim();return `<div class="mjg3">${l.slice(0,mn).map(m=>{const n=T(m[1]);return `<button class="mjc3" data-do="mj:${m[0]}" style="--c:${MG[m[3]][2]}"><span class="mjh"><i class="mji">${ic(MG[m[3]][1])}</i>${dmd(m)}</span><b data-raw>${hl(n,q)}</b><small data-raw>${hl(m[2],q)}</small><span class="mjt3"><span data-raw>CSCA: ${T(SJ3[m[13]])}</span><span data-raw>HSK ${m[6]}+${m[11].includes('e')?' / EN':''}</span>${ic('right')}</span></button>`}).join('')}</div>${l.length?l.length>mn?`<button class="btn s" style="margin:22px auto 0;display:flex" data-do="mjmore">Показать ещё ${Math.min(12,l.length-mn)}</button>`:'':emptyH('空','Ничего не нашлось','Измени слово или убери фильтр.','<button class="btn" data-do="mjclr">Сбросить</button>')}`};
/* созвездие: тонкие кольца в центре, шесть узлов по бокам */
const ORB=`<svg class="orb" viewBox="0 0 400 400" aria-hidden="true"><g class="o1"><circle cx="200" cy="200" r="186"/><g class="tk">${Array.from({length:72},(_,i)=>`<path d="M200 14v${i%6?5:11}" transform="rotate(${i*5} 200 200)"/>`).join('')}</g></g><circle cx="200" cy="200" r="140"/><g class="o2"><ellipse cx="200" cy="200" rx="140" ry="48"/><ellipse cx="200" cy="200" rx="140" ry="48" transform="rotate(60 200 200)"/><ellipse cx="200" cy="200" rx="140" ry="48" transform="rotate(120 200 200)"/><circle class="pt" cx="340" cy="200" r="4.500"/><circle class="pt" cx="130" cy="321" r="4.500"/><circle class="pt" cx="130" cy="79" r="4.500"/></g><g class="o3"><circle cx="200" cy="200" r="74"/><ellipse cx="200" cy="200" rx="74" ry="24"/><ellipse cx="200" cy="200" rx="24" ry="74"/><circle class="pt" cx="274" cy="200" r="3.500"/></g><circle class="ct" cx="200" cy="200" r="26"/><circle class="pt" cx="200" cy="200" r="6"/></svg>`;
const MGO=['it','med','biz','eng','art','sci'],nodeB=k=>{const v=MG[k];return `<button class="nd" data-do="mgr:${k}" aria-pressed="${mf.g===k}" style="--c:${v[2]}"><span class="ndi">${ic(v[1])}</span><span><b>${v[0]}</b><small>${MJ.filter(m=>m[3]===k).length} специальностей</small></span></button>`};
const cons=()=>`<div class="cons ${mf.g?'has':''}" id="cons"><svg class="lnz" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">${[[24,16],[17,50],[24,84],[76,16],[83,50],[76,84]].map(([x,y],i)=>`<path data-g="${MGO[i]}" class="${mf.g===MGO[i]?'on':''}" d="M50 50L${x} ${y}"/>`).join('')}</svg><div class="ncol">${MGO.slice(0,3).map(nodeB).join('')}</div>${ORB}<div class="ncol r">${MGO.slice(3).map(nodeB).join('')}</div></div>`;
const mtg=(k,v,t,i)=>`<button class="tgb" data-do="mft:${k}:${v}" aria-pressed="${mf[k]===v}">${i?ic(i):''}<span>${t}</span></button>`;
const mbar=()=>`<div class="mjb"><div class="tgl" role="group" aria-label="Направление"><button class="tgb" data-do="mgr:" aria-pressed="${!mf.g}">Все</button>${MGO.map(k=>`<button class="tgb" data-do="mgr:${k}" aria-pressed="${mf.g===k}">${ic(MG[k][1])}<span>${MG[k][0]}</span></button>`).join('')}</div></div>
<div class="tgl sub2">${mtg('s','math','Математика')}${mtg('s','physics','Физика')}${mtg('s','chem','Химия')}${mtg('s','only','Без физики и химии')}<i class="dv"></i>${mtg('l','en','На английском')}${mtg('l','zh','На китайском')}<i class="dv"></i>${mtg('d','h','Высокий спрос','up')}${mtg('d','f','Тренд 2030','spark')}<span class="sp"></span><span class="mute sm" id="mjn">${cntM()}</span>${mf.g||mf.s||mf.l||mf.d||mq?'<button class="tl sm" data-do="mjclr">Сбросить</button>':''}</div>`;
const cntM=()=>{const n=mjL().length;return `${n} ${plural(n,'специальность','специальности','специальностей')}`};
V.professii=()=>`<div class="top"><div class="wrap">${cr(['vuzy','Вузы'],'Профессии')}<div class="mjhd"><div><h1>Выбери профессию</h1><p class="mute">Выбери направление или найди специальность: предметы, вузы и где потом работают.</p></div><button class="mai" data-do="ai"><span>Помогу выбрать специальность!</span>${panda('front',64)}</button></div></div></div><div class="pg" style="padding-top:0"><div class="wrap">${cons()}<label class="tbs mjs">${ic('search')}<input id="mjq" type="search" placeholder="Поиск специальности" value="${esc(mq)}" aria-label="Поиск специальности"></label><div id="mjbar">${mbar()}</div><div id="mjg">${mjH()}</div><p class="mute sm" style="margin-top:26px">Все бакалаврские программы для иностранцев с 2026 года просят CSCA по математике или китайскому, поэтому полностью без CSCA вариантов почти нет. Метки спроса и вузы подобрали мы. Наличие программы проверь на сайте вуза.</p></div></div>`;
const mjR=()=>{if(base!=='professii')return;$('#mjbar').innerHTML=mbar();$('#mjg').innerHTML=mjH();const c=$('#cons');c.classList.toggle('has',!!mf.g);$$('.nd',c).forEach((b,i)=>b.setAttribute('aria-pressed',mf.g===MGO[i]));$$('.lnz path',c).forEach(p=>p.classList.toggle('on',p.dataset.g===mf.g))};
document.addEventListener('input',e=>{if(e.target.id==='mjq'){mq=e.target.value;mn=12;mjR();const l=new Set(mjL().map(m=>m[3]));$$('#cons .nd').forEach((b,i)=>b.classList.toggle('nope',!!mq.trim()&&!l.has(MGO[i])))}});
const homeX=()=>`<section class="sec"><div class="wrap"><div class="two hx"><a class="card hxa" href="#podbor"><span class="bg" style="--c:var(--ok)">Бесплатно, без регистрации</span><h2>Мои шансы</h2><p>Впиши оценки и экзамены. Увидишь процент по каждому вузу и что его поднимет.</p><div class="hxd">${[['Dream','#D9543F',31],['Target','#B5790E',58],['Safety','#1F8F69',82]].map(x=>`<span style="--c:${x[1]}"><b ${RW}>${x[0]}</b><i><i style="width:${x[2]}%"></i></i></span>`).join('')}</div><span class="btn">Проверить шансы${ic('right')}</span></a><a class="card hxo" href="#professii">${ORB}<span><h2>Кем ты станешь?</h2><p>${MJ.length} специальности: предметы, вузы, работа</p><span class="btn s">Выбрать профессию${ic('right')}</span></span></a></div></div></section>`;
function mjShow(id){const m=mjB(id);if(!m)return;const g=MG[m[3]],p=PAY[m[9]],in1=st.mj===id;drawer(T('Специальность'),`<div class="mjd" style="--c:${g[2]}"><div class="hsp">${itile(g[1],g[2])}<div><h2>${m[1]}</h2><p class="mute" data-raw>${m[2]}</p></div></div><p class="mjl">${m[10]}</p>${dmd(m)?`<p>${dmd(m)} <small class="mute">по оценке Nihao</small></p>`:''}
<ul class="tb"><li><span class="mute">Предметы CSCA</span><b>${m[5].map(s=>`<span>${SJN[s]}</span>`).join(', ')}</b></li><li><span class="mute">Китайский</span><b data-raw>HSK ${m[6]}+</b></li><li><span class="mute">На английском</span><b>${m[11].includes('e')?'часто есть, уточни в вузе':'редко'}</b></li><li><span class="mute">Где работают</span><b>${m[8]}</b></li><li><span class="mute">Старт в Китае</span><b>${p?`<span class="num" data-raw>≈ ${nf(p[0])}</span> <span>в месяц</span>`:'точной цифры нет'}</b></li></ul>
<p class="mute sm">${p?`<span>Средняя зарплата ${p[1]} через полгода после выпуска.</span> `:''}<span>По всем специальностям ${nf(6435)}.</span> <a href="${PAYURL}" target="_blank" rel="noopener">Источник: MyCOS 2026</a></p>
${m[7].length?`<h3>Вузы для старта</h3><div class="mjv">${m[7].map(by).map(u=>`<a href="#vuz-${u.id}" data-do="mjgo:${u.id}"><img src="${u.ph[0].f}" alt=""><span><b data-raw>${ns(u)}</b><small><span>${u.city}</span>, <span>от ${nf(u.min)}</span></small></span>${ic('right')}</a>`).join('')}</div>`:''}${m[12]?`<h3>Профильные вузы</h3><p data-raw>${m[12]}</p>`:''}
<div class="mjf"><button class="btn" data-do="mjp:${id}">${in1?ic('check'):''}Добавить в мой план</button><button class="btn s" data-do="mjf:${id}">Все вузы</button></div></div>`)}
const mjFit=(u,id)=>{const m=mjB(id);return !m||UX[u.id].p.some(p=>m[4].includes(p[0]))};
/* после выбора направления карточки сразу на экране */
const mjGo=()=>{const e=$('#mjbar');if(e)scrollTo({top:Math.max(0,e.getBoundingClientRect().top+scrollY-80),behavior:calm?'auto':'smooth'})};
Object.assign(ACT,{mgr(k){mf.g=mf.g===k?'':k;mn=12;mjR();if(mf.g)mjGo()},mft(a){const [k,v]=a.split(':');mf[k]=mf[k]===v?'':v;mn=12;mjR()},mjmore(){mn+=12;$('#mjg').innerHTML=mjH()},mjclr(){mf=MF0();mq='';mn=12;const i=$('#mjq');if(i)i.value='';mjR()},mj(id){mjShow(id)},mjgo(id){drwX();location.hash='vuz-'+id},
 mjp(id){const m=mjB(id);st.mj=id;st.ank=ankFix(st.ank);st.ank.dir={it:'it',eng:'eng',biz:'biz',med:'med',art:'eng',sci:m[4][0]==='ir'?'hum':'eng'}[m[3]];save();drwX();pf={...(st.plan||PF()),kind:'csca',subs:[...m[5]]};if(!st.plan||st.plan.kind!=='csca')pf.date=CSD>day()?CSD:addDays(day(),60);toast('Предметы добавлены в план');location.hash='plan'},
 mjf(id){st.mj=id;st.mode='full';save();drwX();location.hash='vuzy'},mjx(){st.mj='';save();render(1)}});
