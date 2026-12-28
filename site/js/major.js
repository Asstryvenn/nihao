/* ---------- профессии: созвездие направлений и каталог специальностей ----------
 строка: id | по-русски | по-английски | группа | направления в карточках вузов | предметы (p физика, c химия, m только математика, z китайский и математика) | HSK | вузы из наших 20 | где работают | зарплата | что делает | метки (e бывает на английском, h высокий спрос, f перспективные) | профильные вузы вне наших 20 */
const MG={it:['IT и ИИ','code','var(--acc)'],eng:['Инженерия','gear','var(--acc)'],med:['Медицина','med','var(--acc)'],art:['Креатив','pen','var(--acc)'],biz:['Бизнес','chart','var(--acc)'],sci:['Наука и право','globe','var(--acc)']};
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
const MF0=()=>({g:'',s:'',l:'',d:''});let mf=MF0(),mq='';
const mjL=()=>{const q=mq.trim().toLowerCase().replace(/ё/g,'е');return MJ.filter(m=>(!mf.g||m[3]===mf.g)&&(!mf.s||(mf.s==='math'?m[13]==='m':mf.s==='only'?'mz'.includes(m[13]):mf.s==='physics'?m[13]==='p':m[13]==='c'))&&(!mf.l||(mf.l==='en'?m[11].includes('e'):true))&&(!mf.d||m[11].includes(mf.d))&&(!q||(m[1]+' '+T(m[1])+' '+m[2]+' '+m[8]+' '+m[10]+' '+MG[m[3]][0]).toLowerCase().replace(/ё/g,'е').includes(q))).sort((a,b)=>mf.g||q?0:b[11].includes('h')-a[11].includes('h'))};
const SJN={zh:'Проф. китайский',math:'Математика',physics:'Физика',chem:'Химия'},SJ2={p:'Математика и физика',c:'Математика и химия',m:'Математика',z:'Китайский и математика'};
const dmd=m=>m[11].includes('h')?'<span class="dm h">Высокий спрос</span>':m[11].includes('f')?'<span class="dm">Тренд 2030</span>':'';
const hl=(s,q)=>{if(!q)return s;const i=s.toLowerCase().indexOf(q.toLowerCase());return i<0?s:esc(s.slice(0,i))+'<mark>'+esc(s.slice(i,i+q.length))+'</mark>'+esc(s.slice(i+q.length))};
/* ----- дерево: корень, шесть направлений, предметы CSCA, специальности ----- */
const MGO=['it','eng','med','biz','art','sci'],SJG=[['p','math','Математика и физика'],['c','flask','Математика и химия'],['m','calc','Математика'],['z','han','Китайский и математика']];
const mjD0=()=>mf.g||({hum:'sci'}[st.ank?.dir]||(MG[st.ank?.dir]?st.ank.dir:'it'));
const mjLf=m=>`<li><button data-do="mj:${m[0]}"><b>${hl(T(m[1]),mq.trim())}</b>${m[11].includes('h')?`<em title="${L('High demand','Высокий спрос','Сұраныс жоғары')}">${ic('up')}</em>`:''}${ic('right')}</button></li>`;
const mjGr=()=>{const a=mjL();return a.length?SJG.map(([k,i,t])=>{const l=a.filter(m=>m[13]===k),h=Math.ceil(l.length/2);return l.length?`<section class="tgr" data-k="${k}"><header>${ic(i)}<span><b>${T(t)}</b><small>${L('CSCA subjects','Предметы CSCA','CSCA пәндері')}</small></span></header><div class="tlf">${[l.slice(0,h),l.slice(h)].filter(x=>x.length).map(x=>`<ul>${x.map(mjLf).join('')}</ul>`).join('')}</div></section>`:''}).join(''):`<div class="emp">${ball('sad',84)}<p>${L('Nothing found. Change the word.','Ничего не нашлось. Измени слово.','Ештеңе табылмады. Сөзді өзгерт.')}</p></div>`};
const mjDr=k=>`<button class="tdr" role="tab" data-do="mgr:${k}" data-g="${k}" aria-selected="${!mq.trim()&&mf.g===k}">${ic(MG[k][1])}<span><b>${T(MG[k][0])}</b><small>${MJ.filter(m=>m[3]===k).length}<i> ${L('majors','специальностей','мамандық')}</i></small></span></button>`;
V.professii=()=>{mf.g=mq.trim()?'':mjD0();return `<div class="pg" data-raw><div class="wrap">${pgH(L('Choose a major','Выбери профессию','Мамандық таңда'),`<label class="tbs mjs2">${ic('search')}<input id="mjq" type="search" placeholder="${L('Find a major','Найти специальность','Мамандық іздеу')}" value="${esc(mq)}" aria-label="${L('Find a major','Найти специальность','Мамандық іздеу')}"></label>`)}
 <div class="tre" id="tre"><svg class="trw" aria-hidden="true"></svg><div class="trr">${ball('hi',128)}<b>${L('My future','Моё будущее','Менің болашағым')}</b></div><div class="trd" role="tablist" aria-label="${L('Fields','Направления','Бағыттар')}">${MGO.map(mjDr).join('')}</div><div class="trg" id="trg">${mjGr()}</div></div>
 <p class="mute sm trn">${L('Demand marks are our estimate. Check the programme on the university site.','Метка спроса это наша оценка. Программу проверь на сайте вуза.','Сұраныс белгісі біздің бағамыз. Бағдарламаны ЖОО сайтынан тексер.')}</p></div></div>`};
/* линии считаем по настоящему положению кнопок, поэтому они сходятся на любом экране */
let mjOb=null;const mjLn=an1=>{const t=$('#tre');if(!t)return;const s=$('.trw',t);const R=t.getBoundingClientRect(),q=e=>{const r=e.getBoundingClientRect();return {l:r.left-R.left,r:r.right-R.left,y:r.top-R.top+r.height/2,b:r.bottom-R.top,x:r.left-R.left+r.width/2}};s.setAttribute('viewBox',`0 0 ${R.width} ${R.height}`);
 const o=q($('.trr .ball',t)),D=$$('.tdr',t).map(e=>[e,q(e)]),c=(a,b)=>{const m=(a[0]+b[0])/2;return `M${a[0]} ${a[1]}C${m} ${a[1]} ${m} ${b[1]} ${b[0]} ${b[1]}`};let h='';const wide=matchMedia('(min-width:1100px)').matches;
 if(wide){D.forEach(([e,p])=>h+=`<path class="${e.getAttribute('aria-selected')==='true'?'on':''}" d="${c([o.r-8,o.y],[p.l,p.y])}"/>`);const act1=D.find(([e])=>e.getAttribute('aria-selected')==='true');$$('.tgr header',t).forEach((e,i)=>{const p=q(e);if(act1)h+=`<path class="on ${an1?'dr':''}" pathLength="1" style="--i:${i}" d="${c([act1[1].r,act1[1].y],[p.l,p.y])}"/>`})}
 s.innerHTML=h};
AFTER.professii=()=>{mjLn();mjOb?.disconnect();const t=$('#tre');if(t){mjOb=new ResizeObserver(()=>mjLn());mjOb.observe(t)}document.fonts?.ready.then(()=>mjLn())};
const mjR=()=>{if(base!=='professii')return;$$('.tdr').forEach(b=>b.setAttribute('aria-selected',!mq.trim()&&mf.g===b.dataset.g));const g=$('#trg');g.innerHTML=mjGr();if(!calm)$$('.tgr',g).forEach((e,i)=>e.animate([{opacity:0,transform:'translateX(-18px)'},{opacity:1,transform:'none'}],{duration:420,delay:120+i*70,easing:'cubic-bezier(.23,1,.32,1)',fill:'backwards'}));mjLn(1)};
document.addEventListener('input',e=>{if(e.target.id==='mjq'){mq=e.target.value;mf.g=mq.trim()?'':mjD0();mjR()}});
function mjShow(id){const m=mjB(id);if(!m)return;const g=MG[m[3]],p=PAY[m[9]],in1=st.mj===id;drawer(T('Специальность'),`<div class="mjd" style="--c:${g[2]}"><div class="hsp">${itile(g[1],g[2])}<div><h2>${m[1]}</h2><p class="mute" data-raw>${m[2]}</p></div></div><p class="mjl">${m[10]}</p>${dmd(m)?`<p>${dmd(m)} <small class="mute">по оценке Feiluna</small></p>`:''}
<ul class="tb"><li><span class="mute">Предметы CSCA</span><b>${m[5].map(s=>`<span>${SJN[s]}</span>`).join(', ')}</b></li><li><span class="mute">Китайский</span><b data-raw>HSK ${m[6]}+</b></li><li><span class="mute">На английском</span><b>${m[11].includes('e')?'часто есть, уточни в вузе':'редко'}</b></li><li><span class="mute">Где работают</span><b>${m[8]}</b></li><li><span class="mute">Старт в Китае</span><b>${p?`<span class="num" data-raw>≈ ${nf(p[0])}</span> <span>в месяц</span>`:'точной цифры нет'}</b></li></ul>
<p class="mute sm">${p?`<span>Средняя зарплата ${p[1]} через полгода после выпуска.</span> `:''}<span>По всем специальностям ${nf(6435)}.</span> <a href="${PAYURL}" target="_blank" rel="noopener">Источник: MyCOS 2026</a></p>
${m[7].length?`<h3>Вузы для старта</h3><div class="mjv">${m[7].map(by).map(u=>`<a href="#vuz-${u.id}" data-do="mjgo:${u.id}"><img src="${th(u.ph[0].f)}" alt=""><span><b data-raw>${ns(u)}</b><small><span>${u.city}</span>, <span>от ${nf(u.min)}</span></small></span>${ic('right')}</a>`).join('')}</div>`:''}${m[12]?`<h3>Профильные вузы</h3><p data-raw>${m[12]}</p>`:''}
<div class="mjf"><button class="btn" data-do="mjp:${id}">${in1?ic('check'):''}Добавить в мой план</button><button class="btn s" data-do="mjf:${id}">Все вузы</button></div></div>`)}
const mjFit=(u,id)=>{const m=mjB(id);return !m||UX[u.id].p.some(p=>m[4].includes(p[0]))};
Object.assign(ACT,{mgr(k){mf.g=k;mq='';const i=$('#mjq');if(i)i.value='';mjR();if(innerWidth<1100)$('#trg')?.scrollIntoView({block:'start',behavior:calm?'auto':'smooth'})},mj(id){mjShow(id)},mjgo(id){drwX();location.hash='vuz-'+id},
 mjp(id){const m=mjB(id);st.mj=id;st.ank=ankFix(st.ank);st.ank.dir={it:'it',eng:'eng',biz:'biz',med:'med',art:'eng',sci:m[4][0]==='ir'?'hum':'eng'}[m[3]];save();drwX();pf={...(st.plan||PF()),kind:'csca',subs:[...m[5]]};if(!st.plan||st.plan.kind!=='csca')pf.date=CSD>day()?CSD:addDays(day(),60);toast('Предметы добавлены в план');location.hash='plan'},
 mjf(id){st.mj=id;st.mode='full';save();drwX();location.hash='vuzy'},mjx(){st.mj='';save();render(1)}});
