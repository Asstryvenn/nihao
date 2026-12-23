/* Тексты сайта. Менять можно без знания кода. */
/* Впиши контакты: ссылки сами появятся в подвале, поддержке и формах */
const CONTACT={telegram:'',email:'',instagram:''};
/* Когда появится сервер: адрес API и вход через Google (см. js/core.js, Store) */
const SERVER={api:'',google:false,mail:false,ai:false};

const TIPS={CSC:'Государственный грант Китая. Обычно покрывает учёбу, жильё, страховку и даёт стипендию.',JW202:'Форма, которую присылает вуз после зачисления. Без неё не дадут учебную визу. Для гранта CSC форма называется JW201.',P985:'Project 985: список из 39 сильнейших вузов Китая, которым государство давало дополнительное финансирование.',CSCA:'Экзамен для иностранцев, которые поступают в Китай на бакалавриат. Проверяет математику, физику, химию и китайский.',HSK:'Международный экзамен по китайскому языку. Для учёбы на китайском чаще всего просят HSK 4 или HSK 5.',QS:'Мировой рейтинг вузов. Чем меньше число, тем выше место.'};

const FAQ=[
['Можно ли учиться в Китае бесплатно?','Да, по гранту. Самый известный, CSC, обычно покрывает обучение, общежитие и страховку, а ещё даёт стипендию. Есть гранты провинций, городов и самих вузов, часть из них покрывает только долю обучения.'],
['Нужно ли знать китайский?','Для программ на китайском чаще всего просят HSK 4 или HSK 5. На программах на английском вместо HSK обычно нужен IELTS или TOEFL. У многих вузов есть подготовительный год с китайским.'],
['До какого возраста можно поступить?','На бакалавриат по гранту CSC обычно берут до 25 лет. За свой счёт рамки мягче, у каждого вуза свои. Если тебе нет 18, понадобится опекун в Китае.'],
['Сколько денег взять с собой?','Посчитай четыре вещи: общежитие за семестр, страховку (обычно 800 юаней в год), еду на первый месяц и запас на оформление документов. Цены по вузам есть в разделе «Цены».'],
['Что такое CSCA и всем ли он нужен?','Это экзамен для иностранцев, которые поступают на бакалавриат. Набор предметов зависит от программы, поэтому сначала проверь требования своего вуза.'],
['Когда подавать документы?','Гранты закрываются раньше всего, часто с февраля по апрель. Приём за свой счёт у многих вузов идёт до мая или июня.'],
['Nihao берёт деньги за поступление?','Нет. Сайт бесплатный, мы не агентство и не подаём документы за тебя.']];

/* Это не отзывы. Настоящие истории добавим, когда они появятся */
const STORIES=[
{n:'Алия',c:'Алматы',i:'丽',col:'var(--acc)',t:'Сдала HSK 4 в одиннадцатом классе и подала на CSC через посольство. Запасным был вуз с грантом провинции.',u:'Чжэцзянский университет',g:'CSC, полный'},
{n:'Тимур',c:'Ташкент',i:'山',col:'var(--acc)',t:'Китайского не знал, зато был IELTS. Выбрал инженерию на английском и попросил у вуза скидку.',u:'Харбинский политех',g:'Грант вуза, 50%'},
{n:'Марина',c:'Бишкек',i:'月',col:'var(--acc)',t:'Не прошла на полный грант и поступила за свой счёт в город, где жизнь дешевле.',u:'Сямэньский университет',g:'За свой счёт'}];

const GUIDES=[
{id:'csc',img:'thu-2',t:'Грант CSC: как подать и не запутаться',d:'Типы A и B, документы и порядок действий',b:`<p>CSC это стипендия правительства Китая. Полный вариант закрывает обучение, жильё и страховку, а каждый месяц приходят деньги на жизнь.</p><h2>Два пути</h2><ul><li>Тип A. Подаёшь через посольство Китая в своей стране. Вузы указываешь по порядку.</li><li>Тип B. Подаёшь напрямую в вуз. Вуз сам отправляет сильных кандидатов в CSC.</li></ul><h2>Что обычно просят</h2><ul><li>Загранпаспорт, аттестат и оценки с переводом на китайский или английский.</li><li>Учебный план, он же Study Plan.</li><li>Два рекомендательных письма.</li><li>Форму медосмотра для иностранцев.</li><li>Сертификат HSK или IELTS и результат CSCA для бакалавриата.</li></ul><h2>Порядок</h2><ul><li>Осенью выбери три вуза: мечту, реальный и запасной.</li><li>Узнай код вуза и тип программы на его сайте.</li><li>Заполни заявку на сайте CSC и отдельно на сайте вуза.</li><li>Отправь документы раньше срока. В последний день сайты часто зависают.</li></ul><h2>Где чаще всего ошибаются</h2><p>Подают только в CSC и забывают заявку в самом вузе. Пишут один учебный план для всех. Не проверяют, есть ли у вуза нужная программа для иностранцев.</p>`},
{id:'visa',img:'pku-2',t:'Виза X1, JW202 и первые 30 дней',d:'Что сделать до вылета и после прилёта',b:`<p>После зачисления вуз присылает письмо о приёме и форму JW202. Для гранта CSC форма называется JW201. С ними идёшь в визовый центр.</p><h2>До вылета</h2><ul><li>Подай на визу X1, она нужна для учёбы дольше полугода.</li><li>Возьми оригиналы всех документов в ручную кладь.</li><li>Сделай несколько фото на белом фоне, они понадобятся в вузе.</li><li>Поставь Alipay и WeChat и привяжи карту дома, пока работает твой номер.</li></ul><h2>После прилёта</h2><ul><li>За 24 часа зарегистрируй адрес. В общежитии это делает вуз, в квартире идёшь в полицию сам.</li><li>За 30 дней оформи вид на жительство. Без него виза X1 перестанет действовать.</li><li>Пройди медосмотр, если вуз не принял тот, что ты сделал дома.</li></ul><p>Безвизовый въезд подходит для туризма. Для учёбы нужна именно учебная виза.</p>`},
{id:'money',img:'xmu-2',t:'Деньги на первый месяц',d:'На что уходит бюджет сразу после приезда',b:`<p>В первый месяц тратишь больше обычного, потому что многое платишь сразу. Составь список заранее.</p><h2>Что платят в начале</h2><ul><li>Обучение за год или за семестр.</li><li>Общежитие, часто сразу за семестр, иногда с залогом.</li><li>Страховку для иностранных студентов, обычно 800 юаней в год.</li><li>Медосмотр и вид на жительство.</li><li>Постель, посуду, сим-карту.</li></ul><h2>Каждый месяц</h2><p>Больше всего уходит на еду. В студенческой столовой дешевле, чем в кафе. Метро и автобусы стоят немного, а велосипед в аренду ещё дешевле.</p><h2>Как не остаться без денег</h2><ul><li>Держи часть суммы наличными юанями на первые дни.</li><li>Возьми две карты разных банков.</li><li>Счёт в китайском банке открой сразу, как получишь студенческий.</li></ul>`},
{id:'csca',img:'zju-2',t:'CSCA простыми словами',d:'Какие предметы, сколько времени и как готовиться',b:`<p>CSCA сдают иностранцы, которые поступают на бакалавриат в Китай. Вуз смотрит на баллы вместе с аттестатом и языком.</p><h2>Формат</h2><ul><li>Математика, физика и химия: по 48 вопросов за 60 минут.</li><li>Китайский для специальности: 80 вопросов за 90 минут.</li><li>У каждого вопроса четыре варианта ответа.</li></ul><h2>Что сдавать</h2><p>Математику просят почти на всех технических программах. Физику и химию добавляют инженерам и медикам. Точный список есть в правилах приёма вуза.</p><h2>План на два месяца</h2><ul><li>Первая неделя: пробный тест по каждому предмету, чтобы найти слабые темы.</li><li>Дальше каждый день одна тема и десять задач.</li><li>Раз в неделю пробный экзамен на время.</li><li>Последняя неделя: только повтор ошибок и формул.</li></ul>`}];

/* Эссе. Все тексты написаны нами как образцы, это не письма поступивших */
const ESSAY={
/* 4 раздела учебного плана: название, что писать, вопросы, частые ошибки, примеры по направлениям */
sec:[
{k:'intro',t:'Кто ты и что уже умеешь',e:'Introduction & Academic Background',n:180,q:['Какую школу или курс ты заканчиваешь?','Какой предмет даётся лучше всего и чем это подтвердить?','Что ты сделал сам: проект, олимпиада, работа?'],b:['Длинная биография с детского сада','Список качеств без единого примера','Оценки без цифр'],ex:{
it:'I am finishing grade eleven in Karaganda with an average of 4.8 out of 5. Last year I wrote a small program that tracks bus delays in my district, and 300 people used it during the winter.',
eng:'In grade ten I built a heater controller from an old thermostat and a microcontroller. It kept our school greenhouse at 18 degrees for the whole of January. My physics average is 4.9 out of 5.',
biz:'For two years I have kept the accounts of my family’s bakery. I noticed that we lost money on Mondays, changed the order of flour, and cut waste by a third.',
med:'I volunteer twice a week in the reception of a district clinic. I learned how much patients depend on clear explanations, and I chose biology as my main subject.',
hum:'I have studied Chinese for three years and passed HSK 4 in May. I run a school reading club where we compare Kazakh and Chinese folk tales.'}},
{k:'why',t:'Почему Китай и этот вуз',e:'Why China & This University',n:200,q:['Какая программа или курс есть именно здесь?','Что ты прочитал о вузе и где?','Почему это не получится изучить дома?'],b:['Похвала стране общими словами','Абзац, который подойдёт любому вузу','Рейтинг как единственная причина'],ex:{
it:'I compared the course lists of five universities. This programme teaches operating systems in the second year and has a required team project in the third, which is the order I need.',
eng:'The programme puts laboratory work in every semester from the first year. I learn best by building things, so this matters to me more than the ranking.',
biz:'The course on cross-border trade is taught together with business Chinese. At home these two subjects belong to different faculties and cannot be combined.',
med:'The programme gives clinical practice from the third year and teaches in English at the start, while I bring my Chinese up to the level that patients need.',
hum:'The faculty offers a separate track in translation with practice in a real publishing house. I want to translate modern Chinese prose, and very few people in my country do it.'}},
{k:'plan',t:'План учёбы по годам',e:'Study Plan Year-by-Year',n:260,q:['Какие предметы важны в каждом году?','Какой проект ты хочешь сделать?','Как вырастет твой китайский?'],b:['«Буду учиться усердно» вместо плана','Все четыре года одинаковые','Нет ни одного предмета или проекта'],ex:{
it:'In the third year I plan to join a student laboratory and work on speech recognition for languages with little data, starting with Kazakh.',
eng:'In the second year I will take circuits and control theory. By the end of it I want to have a working model of a battery controller.',
biz:'In the third year I will collect data on small exporters from Central Asia and use it for my term paper on delivery costs.',
med:'In the first two years I will focus on anatomy and medical Chinese. From the third year I want to help in a research group on lung diseases.',
hum:'In the second year I will translate ten short stories and ask native speakers to review them. The best two will become part of my thesis.'}},
{k:'goal',t:'Что будет после учёбы',e:'Career Goals & Contribution to Home Country',n:180,q:['Кем ты будешь работать в первый год?','Какую проблему дома это решит?','Как пригодится связь с Китаем?'],b:['«Хочу стать успешным»','Цель без связи с учёбой','Обещание изменить весь мир'],ex:{
it:'After graduation I will return to Karaganda and work on speech tools in Kazakh. Schools and call centres already need them.',
eng:'I want to design power supply for remote villages. There are places in my region where the light still goes out every winter, and I know them by name.',
biz:'My first job will be in logistics between Almaty and Urumqi. In five years I want to open a company that helps craft workshops sell to China.',
med:'I plan to complete residency at home and work in a regional hospital, where one lung specialist now serves three districts.',
hum:'I will work as a literary translator and teach Chinese at the university of my city, which has no permanent teacher today.'}}],
/* клише: выражение, чем плохо */
cli:[['since (?:my )?(?:early )?childhood','Так начинает каждый второй. Назови год и случай.'],['from an early age','Назови год и случай.'],['dream come true','Скажи, что именно ты получишь.'],['(?:great|rich|unique|ancient) (?:chinese )?(?:culture|country|history)','Это подходит любому письму. Назови программу или курс.'],['china is (?:a |an )?(?:great|ancient|big|developed)[a-z ]*','Комиссия это знает. Лучше про программу.'],['thousands? of years','Лишняя справка об истории.'],['i am (?:a )?(?:very )?(?:hard-?working|motivated|purposeful|responsible)','Покажи случаем, а не словом.'],['i have always (?:wanted|dreamed|been)','Скажи, когда и почему это началось.'],['best university in the world','Преувеличение. Назови, что подходит тебе.'],['с (?:самого |раннего )?детства','Так начинает каждый второй. Назови год и случай.'],['велик(?:ая|ой) культур\\S*','Это подходит любому письму.'],['древн(?:яя|ей) (?:стран|культур|истори)\\S*','Лишняя справка об истории.'],['всегда мечтал\\S*','Скажи, когда и почему это началось.']],
/* [[сильное место||почему работает]] */
ex:[
{t:'Солнечные панели для села',d:'eng',g:['Грант CSC'],x:`I am a school leaver from Kazakhstan, and I want to study electrical engineering. [[In grade ten my village lost power for two days in January. I helped a neighbour connect a small solar panel to a battery, and it kept one heater working.||Конкретный случай с датой и результатом. Его не спутать с чужим письмом.]] Since then I have built three small controllers and won second place at a regional physics contest.

I am applying to your university because [[its programme combines power systems with programming from the second year.||Названа особенность учебного плана, а не рейтинг.]] This is the mix I need.

In my first year I will bring my Chinese from HSK 4 to HSK 5 and finish the core mathematics and circuits courses. [[In the second and third years I plan to join a student laboratory and work on battery control.||План по годам с темой, а не «буду усердно учиться».]] In my final year I want to write a thesis on small solar systems for cold regions.

After graduation I will return home and work on power supply for remote villages. I already know which problem I want to solve, and your programme gives me the tools.`},
{t:'Войлочные тапочки и экспорт',d:'biz',g:['Грант провинции'],x:`When I was fifteen, I began selling my mother’s felt slippers online. [[In the first month we had four orders. I changed the photos, wrote to every buyer and asked what they disliked. After six months we had ninety orders, two of them from Shanghai.||Цифры до и после показывают характер без слова «целеустремлённый».]]

Those two orders made me curious. I started learning Chinese and passed HSK 3 within a year. [[I noticed that small producers in my country want to sell to China but do not understand the platforms or the rules.||Автор увидел проблему сам, и дальше всё письмо отвечает на неё.]]

I want to study international trade at your university because the programme includes a course on cross-border e-commerce and an internship in the fourth year.

My goal is clear. [[I want to open a small company that helps craft workshops in Central Asia reach Chinese buyers.||Цель узкая и связана с началом письма.]] Before that, I need accounting, logistics and business Chinese. I am ready to work for them.`},
{t:'Программа для школьных автобусов',d:'it',g:['Топ-10 вузов','Грант CSC'],x:`In the winter of grade ten the school bus in my district was late almost every day. [[I wrote a program that collected arrival times from parents and showed the average delay for each stop. In February it had 300 users.||Проект решал живую задачу, и есть число пользователей.]]

The program was slow because I did not understand databases. I rewrote it twice, and [[the third version answered in 0.2 seconds instead of six.||Видно, что автор умеет исправлять свои ошибки и измерять результат.]] That is when I decided to study computer science seriously.

I chose your programme because operating systems and databases are taught in the second year, before the team project. I also want to study in Chinese: I passed HSK 5 this spring.

In the first year I will close the gaps in mathematics. In the second I plan to join a programming contest team. [[In the third year I want to work on speech recognition for Kazakh, where there is still very little open data.||Тема узкая, и понятно, почему ей займётся именно этот человек.]]

After graduation I will build speech tools for schools at home.`},
{t:'Игра для уроков химии',d:'it',g:['Без HSK'],x:`[[My classmates failed the same chemistry test three times, so I made a game about it.||Первая строка сразу показывает человека и действие.]] The player balances equations to open doors. Our teacher used it for a month, and the average mark in the class rose from 3.4 to 4.1.

I apply for the programme taught in English. My IELTS score is 6.5, and [[I have already finished the first two textbooks for beginners in Chinese, because I will need the language outside the classroom.||Честно сказано про китайский и видно, что подготовка уже идёт.]]

In the first year I want to study programming and linear algebra. In the second I will add computer graphics. For my final project I plan to build a tool that lets teachers make such games without code.

[[In my city there are 40 schools and one computer science teacher for every three of them.||Проблема дома описана цифрой, а не жалобой.]] I want to return with a tool that helps those teachers.`},
{t:'Семейная пекарня',d:'biz',g:['Без HSK'],x:`For two years I have kept the accounts of my family’s bakery. [[I noticed that we lost money every Monday, changed the order of flour and cut waste by a third.||Маленький пример, но в нём анализ, решение и итог.]]

After that I read everything I could find about supply chains. Most examples came from Chinese companies, so I began to look at universities there.

Your programme in English has a course on operations management in the second year. [[I would like to compare how small food producers plan deliveries in China and in Central Asia, and to make this the topic of my term paper.||Есть готовая идея для учебной работы.]]

In the first year I will study economics and statistics and pass HSK 3. In the third year I hope to find an internship in a logistics company.

After graduation I want to help small food businesses in my region plan their orders. [[My first client is already waiting: it is our bakery.||Тёплый финал возвращает к началу письма.]]`},
{t:'Мост, который закрыли',d:'eng',g:['Грант провинции','Топ-10 вузов'],x:`The bridge in my town was closed for eleven months, and my way to school became forty minutes longer. [[I asked the builders why the repair took so long, and one of them showed me the cracks in the supports.||Автор не жалуется, а задаёт вопрос специалисту.]]

I started to read about concrete. For a school project I made nine small beams with different amounts of fibre and broke them with weights. [[The best one held 40 percent more than ordinary concrete.||Опыт с измеримым результатом.]]

I want to study civil engineering at your university because the programme includes work in a structures laboratory from the second year.

In the first year I will study mechanics and improve my Chinese to HSK 5. In the third year I plan to focus on repair of old bridges. My thesis will be about cheap ways to check supports in cold climate.

[[In my region there are more than twenty bridges built before 1970.||Понятно, где знания понадобятся.]] I want to be the engineer who checks them in time.`},
{t:'Регистратура районной клиники',d:'med',g:['Грант CSC'],x:`Twice a week I help at the reception of a district clinic. [[Last autumn an old man left without treatment because he did not understand the word on his paper. Since then I ask every patient to repeat what the doctor said.||Один эпизод говорит о внимании к людям больше, чем слово «милосердие».]]

I want to become a doctor who can explain. My strongest subjects are biology and chemistry, with an average of 4.9 out of 5.

Your programme gives clinical practice from the third year. [[I know that practice is in Chinese, so I plan to reach HSK 5 by the end of the second year and to learn medical vocabulary from the first month.||Автор понимает трудность программы и заранее говорит, как справится.]]

In the fourth and fifth years I would like to work with lung diseases, because my city stands next to a mine.

[[One lung specialist serves three districts in my region.||Цифра объясняет выбор специальности.]] After residency I will go back and become the second.`},
{t:'Аптека на колёсах',d:'med',g:['Без HSK'],x:`My aunt drives a car with medicines to six villages. [[In the summer I went with her and made a table of what people asked for. A third of the requests were for the same four medicines.||Наблюдение превращено в данные.]]

I want to study pharmacy and learn how medicines are planned, stored and delivered.

I apply for the programme in English. My IELTS score is 6.5. I have started Chinese and will take HSK 2 before I arrive.

[[In the first two years I will focus on chemistry and pharmacology. In the third I want to study cold storage, because in July our car is 38 degrees inside.||План вырос из реальной ситуации.]]

After graduation I will return and work on supply for remote villages. Six villages are a good start, and there are many more.`},
{t:'Клуб сказок на двух языках',d:'hum',g:['Грант провинции'],x:`[[In our reading club we found the same story in a Kazakh and a Chinese book: a poor boy, a magic brush and a greedy official.||Необычная деталь, которую хочется дочитать.]] We argued for two weeks about who borrowed it from whom.

I did not find the answer, but I found a profession. I have studied Chinese for three years and passed HSK 5.

I chose your university for its track in translation. [[I want to learn how translators work with humour and dialect, because this is where my own attempts fail.||Автор честно называет слабое место и объясняет, чему хочет научиться.]]

In the first year I will read modern prose and practise writing. In the second I plan to translate ten short stories. In the third year I hope to work on a small bilingual collection of folk tales.

[[There are fewer than ten modern Chinese novels in Kazakh in my city library.||Проверяемый факт вместо общих слов о культуре.]] I want to add to that shelf.`},
{t:'Экскурсии для соседей',d:'hum',g:['Грант CSC','Без HSK'],x:`My city stands on the old trade road, but the museum had no guide who spoke Chinese. [[I learned 200 phrases, wrote a one-hour tour and led my first group of six people last June.||Автор увидел нехватку и закрыл её сам.]]

One visitor corrected my tones, and another sent me a book about caravans. I want to study international relations and Chinese and turn this hobby into work.

I apply for a year of language study and then the bachelor programme. [[My plan is HSK 4 after the first year and HSK 5 before the third.||Путь без языка расписан по шагам.]]

During the programme I want to study regional history and tourism. My thesis will compare how two cities on the old road tell their story to visitors.

After graduation I will return to work on joint routes between museums. [[The first one can start in my own city, with the tour I already have.||Цель реальная, первый шаг уже сделан.]]`}],
tip:{motiv:['Расскажи случай, после которого ты выбрал специальность.','I chose this field after '],focus:['Назови курс, проект или лабораторию из программы вуза.','The programme includes a course on '],plan:['Распиши хотя бы три года: предметы, проект, язык.','In the first year I will '],lang:['Добавь цифру: срок, результат, балл.','As a result, ']}};

/* Диалоги: реплика собеседника и варианты ответа, первый вариант подходит лучше */
const TALK=[
{id:'meet',z:'你好',t:'Знакомство',d:'Первый день в группе',s:[
['你好！你叫什么名字？','Nǐ hǎo! Nǐ jiào shénme míngzi?','Привет! Как тебя зовут?',[['我叫阿里，很高兴认识你。','Wǒ jiào Ālǐ, hěn gāoxìng rènshi nǐ.','Меня зовут Али, рад знакомству.'],['我二十岁。','Wǒ èrshí suì.','Мне двадцать лет.']]],
['你是哪国人？','Nǐ shì nǎ guó rén?','Ты из какой страны?',[['我是哈萨克斯坦人。','Wǒ shì Hāsàkèsītǎn rén.','Я из Казахстана.'],['我住在宿舍。','Wǒ zhù zài sùshè.','Я живу в общежитии.']]],
['你学什么专业？','Nǐ xué shénme zhuānyè?','На кого ты учишься?',[['我学计算机专业。','Wǒ xué jìsuànjī zhuānyè.','Я учусь на айтишника.'],['我喜欢喝茶。','Wǒ xǐhuan hē chá.','Я люблю чай.']]],
['太好了，我们一起去吃饭吧！','Tài hǎo le, wǒmen yìqǐ qù chīfàn ba!','Отлично, пойдём вместе поедим!',[['好的，走吧！','Hǎo de, zǒu ba!','Хорошо, пошли!'],['对不起，我没带护照。','Duìbuqǐ, wǒ méi dài hùzhào.','Извини, я не взял паспорт.']]]]},
{id:'dorm',z:'宿舍',t:'Заселение в общежитие',d:'Стойка регистрации в кампусе',s:[
['你好，请给我看一下你的护照。','Nǐ hǎo, qǐng gěi wǒ kàn yíxià nǐ de hùzhào.','Здравствуйте, покажите паспорт.',[['好的，给您。','Hǎo de, gěi nín.','Хорошо, вот.'],['我不饿，谢谢。','Wǒ bú è, xièxie.','Я не голоден, спасибо.']]],
['你想住单人间还是双人间？','Nǐ xiǎng zhù dānrénjiān háishi shuāngrénjiān?','Вы хотите одноместную или двухместную комнату?',[['双人间，多少钱一个月？','Shuāngrénjiān, duōshao qián yí ge yuè?','Двухместную, сколько стоит в месяц?'],['我坐地铁来的。','Wǒ zuò dìtiě lái de.','Я приехал на метро.']]],
['每个月八百块，要先交押金。','Měi ge yuè bābǎi kuài, yào xiān jiāo yājīn.','800 юаней в месяц, сначала нужен залог.',[['可以用手机付吗？','Kěyǐ yòng shǒujī fù ma?','Можно заплатить телефоном?'],['今天天气很好。','Jīntiān tiānqì hěn hǎo.','Сегодня хорошая погода.']]],
['可以。这是你的钥匙，三楼。','Kěyǐ. Zhè shì nǐ de yàoshi, sān lóu.','Можно. Вот ваш ключ, третий этаж.',[['谢谢！请问电梯在哪儿？','Xièxie! Qǐngwèn diàntī zài nǎr?','Спасибо! А где лифт?'],['我姓王。','Wǒ xìng Wáng.','Моя фамилия Ван.']]]]},
{id:'int',z:'面试',t:'Интервью в вуз',d:'Вопросы приёмной комиссии',s:[
['请你先做一个自我介绍。','Qǐng nǐ xiān zuò yí ge zìwǒ jièshào.','Сначала расскажите о себе.',[['老师好，我今年十八岁，刚高中毕业。','Lǎoshī hǎo, wǒ jīnnián shíbā suì, gāng gāozhōng bìyè.','Здравствуйте, мне 18, я только окончил школу.'],['老师，我想休息。','Lǎoshī, wǒ xiǎng xiūxi.','Учитель, я хочу отдохнуть.']]],
['你为什么选择我们大学？','Nǐ wèishénme xuǎnzé wǒmen dàxué?','Почему вы выбрали наш университет?',[['因为贵校的工程专业很有名。','Yīnwèi guì xiào de gōngchéng zhuānyè hěn yǒumíng.','Потому что у вас известная инженерная программа.'],['因为食堂很近。','Yīnwèi shítáng hěn jìn.','Потому что столовая близко.']]],
['你的学习计划是什么？','Nǐ de xuéxí jìhuà shì shénme?','Какой у вас план учёбы?',[['第一年我要通过HSK五级。','Dì yī nián wǒ yào tōngguò HSK wǔ jí.','В первый год я хочу сдать HSK 5.'],['我还没想好。','Wǒ hái méi xiǎng hǎo.','Я ещё не думал.']]],
['毕业以后你打算做什么？','Bìyè yǐhòu nǐ dǎsuàn zuò shénme?','Что планируете после выпуска?',[['我想回国当工程师。','Wǒ xiǎng huíguó dāng gōngchéngshī.','Хочу вернуться и работать инженером.'],['我去过长城。','Wǒ qùguo Chángchéng.','Я был на Великой стене.']]]]},
{id:'food',z:'点菜',t:'В столовой',d:'Заказать еду и заплатить',s:[
['你好，你要吃什么？','Nǐ hǎo, nǐ yào chī shénme?','Здравствуйте, что будете?',[['我要一碗牛肉面。','Wǒ yào yì wǎn niúròu miàn.','Мне лапшу с говядиной.'],['我要去图书馆。','Wǒ yào qù túshūguǎn.','Мне в библиотеку.']]],
['要辣的吗？','Yào là de ma?','Острую?',[['不要辣的，谢谢。','Bú yào là de, xièxie.','Не острую, спасибо.'],['我会游泳。','Wǒ huì yóuyǒng.','Я умею плавать.']]],
['在这儿吃还是带走？','Zài zhèr chī háishi dàizǒu?','Здесь или с собой?',[['带走。','Dàizǒu.','С собой.'],['昨天。','Zuótiān.','Вчера.']]],
['一共十五块，扫码就行。','Yígòng shíwǔ kuài, sǎomǎ jiù xíng.','Всего 15 юаней, можно по QR-коду.',[['好的，我扫一下。','Hǎo de, wǒ sǎo yíxià.','Хорошо, сейчас отсканирую.'],['我没有哥哥。','Wǒ méiyǒu gēge.','У меня нет старшего брата.']]]]},
{id:'doc',z:'看病',t:'У врача',d:'Объяснить, что болит',s:[
['你哪里不舒服？','Nǐ nǎlǐ bù shūfu?','Что вас беспокоит?',[['我头疼，还发烧。','Wǒ tóuténg, hái fāshāo.','Болит голова и температура.'],['我很舒服。','Wǒ hěn shūfu.','Мне хорошо.']]],
['什么时候开始的？','Shénme shíhou kāishǐ de?','Когда началось?',[['昨天晚上开始的。','Zuótiān wǎnshang kāishǐ de.','Вчера вечером.'],['明天早上。','Míngtiān zǎoshang.','Завтра утром.']]],
['你对什么药过敏吗？','Nǐ duì shénme yào guòmǐn ma?','Есть аллергия на лекарства?',[['没有。','Méiyǒu.','Нет.'],['两个苹果。','Liǎng ge píngguǒ.','Два яблока.']]],
['一天吃三次药，多喝水。','Yì tiān chī sān cì yào, duō hē shuǐ.','Лекарство три раза в день, пейте больше воды.',[['饭前吃还是饭后吃？','Fàn qián chī háishi fàn hòu chī?','До еды или после?'],['我喜欢红色。','Wǒ xǐhuan hóngsè.','Мне нравится красный.']]]]},
{id:'way',z:'问路',t:'Спросить дорогу',d:'Найти метро и вокзал',s:[
['你好，需要帮忙吗？','Nǐ hǎo, xūyào bāngmáng ma?','Здравствуйте, вам помочь?',[['请问，地铁站怎么走？','Qǐngwèn, dìtiězhàn zěnme zǒu?','Подскажите, как пройти к метро?'],['我是学生。','Wǒ shì xuésheng.','Я студент.']]],
['一直往前走，然后左转。','Yìzhí wǎng qián zǒu, ránhòu zuǒ zhuǎn.','Идите прямо, потом налево.',[['离这儿远吗？','Lí zhèr yuǎn ma?','Это далеко отсюда?'],['很好吃。','Hěn hǎochī.','Очень вкусно.']]],
['不远，走路五分钟。','Bù yuǎn, zǒulù wǔ fēnzhōng.','Недалеко, пять минут пешком.',[['太谢谢您了！','Tài xièxie nín le!','Большое спасибо!'],['我不买。','Wǒ bù mǎi.','Я не покупаю.']]]]}];

const LEGAL={
privacy:['Политика конфиденциальности',`<p class="mute">Действует с 22 декабря 2026 года</p><h2>Что мы храним</h2><p>Имя, город, фото профиля, почту для входа, цель и год поступления, сохранённые вузы и статусы заявок, ответы анкеты, план, очки, прогресс заданий, черновики эссе и диалогов. Всё это лежит в памяти твоего браузера, на наш сервер ничего не уходит.</p><h2>Пароль</h2><p>Сам пароль мы не сохраняем. В браузере остаётся только его зашифрованный отпечаток, по нему проверяется вход на этом устройстве.</p><h2>Проверка с ИИ</h2><p>Кнопки ИИ видны только там, где он подключён. Если ты нажмёшь такую кнопку, текст уйдёт в Claude, сервис компании Anthropic. Без нажатия ничего не отправляется. Не пиши туда паспортные данные.</p><h2>Другие сервисы</h2><p>Шрифты загружаются с Google Fonts, поэтому Google видит IP-адрес устройства. Озвучку делает твой браузер, некоторые браузеры для этого обращаются к серверу своей компании. Ссылки на вузы, csca.cn и 720yun ведут на чужие сайты, там действуют их правила.</p><h2>Дети</h2><p>Если тебе нет 18 лет, покажи эту страницу родителям.</p><h2>Как удалить данные</h2><p>Открой <a href="#nastroyki">настройки</a> и нажми «Удалить мои данные». Ещё можно очистить данные сайта в браузере.</p><h2>Изменения</h2><p>Если мы начнём хранить данные на сервере, сначала обновим этот текст и попросим согласие.</p>`],
terms:['Пользовательское соглашение',`<p class="mute">Действует с 22 декабря 2026 года</p><h2>О сайте</h2><p>Nihao это бесплатный справочник и тренажёр. Мы не вуз, не агентство и не представляем CSC или организаторов CSCA и HSK.</p><h2>Точность данных</h2><p>Цены, сроки и требования взяты с сайтов вузов и из открытых источников. Они меняются, а часть цифр относится к прошлым наборам. Перед подачей проверь всё на странице вуза.</p><h2>Подбор и план</h2><p>Группы вузов и готовность к экзамену считает наша формула. Это ориентир, а не обещание, что тебя примут или что ты наберёшь нужный балл.</p><h2>Задания и ИИ</h2><p>Задания составлены для сайта и не являются настоящими вопросами экзаменов. ИИ может ошибаться, важное проверяй у преподавателя. Не сдавай чужое эссе как своё.</p><h2>Материалы</h2><p>Фото и данные принадлежат их авторам, список есть в разделе <a href="#sources">«Источники и фото»</a>.</p><h2>Ответственность</h2><p>Решение о поступлении и подаче документов принимаешь ты.</p>`],
about:['О проекте',`<p>Nihao помогает школьникам и студентам из СНГ поступить в Китай самостоятельно, без агентств.</p><h2>Зачем мы это делаем</h2><p>Информация о китайских вузах разбросана по десяткам сайтов, часто на китайском. Мы собираем её в одном месте: цены, сроки, гранты, карта, подготовка.</p><h2>Как мы собираем данные</h2><p>Смотрим страницы приёма самих вузов. Если нашли только цифру прошлого года, пишем об этом прямо в карточке. Если данных нет, так и пишем.</p><h2>Откуда уроки</h2><p>Темы CSCA взяты из официальных программ на csca.cn, темы и слова HSK из программы HSK 3.0. Объяснения, примеры и задачи пишем сами.</p>`]};
