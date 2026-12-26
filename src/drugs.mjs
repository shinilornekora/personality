// Общий справочник распространённых лекарств: узнаёт международное название и частые торговые марки на трёх языках.
// Это не полный список и не рекомендации. Строка: слова для поиска через запятую | название ru | en | zh | группа из know.mjs.
export const DRUG_LIST=`paracetamol,acetaminophen,tylenol,calpol,парацетамол,панадол,цефекон,对乙酰氨基酚,扑热息痛,泰诺林|Парацетамол|Paracetamol|对乙酰氨基酚|fever
ibuprofen,advil,motrin,ибупрофен,нурофен,миг 400,布洛芬,芬必得|Ибупрофен|Ibuprofen|布洛芬|fever
aspirin,acetylsalicylic,аспирин,ацетилсалициловая,кардиомагнил,阿司匹林|Ацетилсалициловая кислота|Aspirin|阿司匹林|fever
naproxen,aleve,напроксен,налгезин,萘普生|Напроксен|Naproxen|萘普生|fever
diclofenac,voltaren,диклофенак,вольтарен,双氯芬酸,扶他林|Диклофенак|Diclofenac|双氯芬酸|fever
meloxicam,мелоксикам,мовалис,美洛昔康|Мелоксикам|Meloxicam|美洛昔康|fever
celecoxib,celebrex,целекоксиб,целебрекс,塞来昔布|Целекоксиб|Celecoxib|塞来昔布|fever
metamizole,analgin,метамизол,анальгин,安乃近|Метамизол|Metamizole|安乃近|fever
sumatriptan,imitrex,суматриптан,舒马普坦|Суматриптан|Sumatriptan|舒马普坦|fever
tramadol,трамадол,曲马多|Трамадол|Tramadol|曲马多|fever
co-amoxiclav,amoxiclav,augmentin,clavulan,амоксиклав,аугментин,клавулан,克拉维酸|Амоксициллин + клавулановая кислота|Amoxicillin + clavulanic acid|阿莫西林克拉维酸|abx
amoxicillin,amoxil,амоксициллин,флемоксин,оспамокс,阿莫西林|Амоксициллин|Amoxicillin|阿莫西林|abx
penicillin,пенициллин,青霉素|Пенициллин|Penicillin|青霉素|abx
azithromycin,zithromax,z-pak,азитромицин,сумамед,азитрокс,阿奇霉素|Азитромицин|Azithromycin|阿奇霉素|abx
clarithromycin,biaxin,кларитромицин,клацид,克拉霉素|Кларитромицин|Clarithromycin|克拉霉素|abx
cephalexin,cefalexin,keflex,цефалексин,头孢氨苄|Цефалексин|Cefalexin|头孢氨苄|abx
cefuroxime,zinnat,цефуроксим,зиннат,头孢呋辛|Цефуроксим|Cefuroxime|头孢呋辛|abx
ceftriaxone,цефтриаксон,头孢曲松|Цефтриаксон|Ceftriaxone|头孢曲松|abx
cefixime,suprax,цефиксим,супракс,панцеф,头孢克肟|Цефиксим|Cefixime|头孢克肟|abx
doxycycline,доксициклин,юнидокс,多西环素|Доксициклин|Doxycycline|多西环素|abx
ciprofloxacin,cipro,ципрофлоксацин,цифран,环丙沙星|Ципрофлоксацин|Ciprofloxacin|环丙沙星|abx
levofloxacin,левофлоксацин,таваник,左氧氟沙星|Левофлоксацин|Levofloxacin|左氧氟沙星|abx
co-trimoxazole,trimethoprim,bactrim,ко-тримоксазол,бисептол,复方磺胺甲噁唑|Ко-тримоксазол|Co-trimoxazole|复方磺胺甲噁唑|abx
nitrofurantoin,macrobid,нитрофурантоин,фурадонин,呋喃妥因|Нитрофурантоин|Nitrofurantoin|呋喃妥因|abx
metronidazole,flagyl,метронидазол,трихопол,甲硝唑|Метронидазол|Metronidazole|甲硝唑|abx
fosfomycin,monurol,фосфомицин,монурал,磷霉素|Фосфомицин|Fosfomycin|磷霉素|abx
chlorhexidine,хлоргексидин,氯己定|Хлоргексидин|Chlorhexidine|氯己定|abx
povidone-iodine,povidone iodine,betadine,повидон-йод,бетадин,聚维酮碘,碘伏|Повидон-йод|Povidone-iodine|聚维酮碘|abx
hydrogen peroxide,перекись водорода,过氧化氢,双氧水|Перекись водорода|Hydrogen peroxide|过氧化氢|abx
oseltamivir,tamiflu,осельтамивир,тамифлю,номидес,奥司他韦|Осельтамивир|Oseltamivir|奥司他韦|avir
aciclovir,acyclovir,zovirax,ацикловир,зовиракс,阿昔洛韦|Ацикловир|Aciclovir|阿昔洛韦|avir
valaciclovir,valacyclovir,valtrex,валацикловир,валтрекс,伐昔洛韦|Валацикловир|Valaciclovir|伐昔洛韦|avir
favipiravir,фавипиравир,арепливир,法维拉韦|Фавипиравир|Favipiravir|法维拉韦|avir
umifenovir,умифеновир,арбидол,阿比多尔|Умифеновир|Umifenovir|阿比多尔|avir
ambroxol,mucosolvan,амброксол,лазолван,амбробене,氨溴索,沐舒坦|Амброксол|Ambroxol|氨溴索|cough
acetylcysteine,mucomyst,ацетилцистеин,ацц,флуимуцил,乙酰半胱氨酸|Ацетилцистеин|Acetylcysteine|乙酰半胱氨酸|cough
bromhexine,бромгексин,溴己新|Бромгексин|Bromhexine|溴己新|cough
carbocisteine,carbocysteine,карбоцистеин,флюдитек,羧甲司坦|Карбоцистеин|Carbocisteine|羧甲司坦|cough
guaifenesin,mucinex,гвайфенезин,愈创甘油醚|Гвайфенезин|Guaifenesin|愈创甘油醚|cough
dextromethorphan,декстрометорфан,右美沙芬|Декстрометорфан|Dextromethorphan|右美沙芬|cough
butamirate,бутамират,синекод,омнитус,布他米酯|Бутамират|Butamirate|布他米酯|cough
salbutamol,albuterol,ventolin,сальбутамол,вентолин,沙丁胺醇,万托林|Сальбутамол|Salbutamol|沙丁胺醇|bronch
budesonide,pulmicort,будесонид,пульмикорт,布地奈德,普米克|Будесонид|Budesonide|布地奈德|bronch
ipratropium,ипратропи,беродуал,атровент,异丙托溴铵|Ипратропия бромид|Ipratropium|异丙托溴铵|bronch
montelukast,singulair,монтелукаст,сингуляр,孟鲁司特,顺尔宁|Монтелукаст|Montelukast|孟鲁司特|bronch
formoterol,symbicort,формотерол,симбикорт,福莫特罗,信必可|Формотерол|Formoterol|福莫特罗|bronch
salmeterol,advair,seretide,сальметерол,серетид,沙美特罗,舒利迭|Сальметерол|Salmeterol|沙美特罗|bronch
benzydamine,бензидамин,тантум верде,苄达明|Бензидамин|Benzydamine|苄达明|throat
hexetidine,гексэтидин,гексорал,己替啶|Гексэтидин|Hexetidine|己替啶|throat
gargle,полоскание горла,полоскания горла,漱口|Полоскание горла|Gargling|漱口|throat
xylometazoline,otrivin,ксилометазолин,отривин,снуп,赛洛唑啉|Ксилометазолин|Xylometazoline|赛洛唑啉|nosed
oxymetazoline,afrin,оксиметазолин,називин,羟甲唑啉|Оксиметазолин|Oxymetazoline|羟甲唑啉|nosed
pseudoephedrine,sudafed,псевдоэфедрин,伪麻黄碱|Псевдоэфедрин|Pseudoephedrine|伪麻黄碱|nosed
saline,salt water,sea water,солев,физраствор,морская вода,аквамарис,аквалор,生理盐水,盐水,海盐水|Солевой раствор|Saline|生理盐水|nosew
mometasone,nasonex,мометазон,назонекс,莫米松,内舒拿|Мометазон|Mometasone|糠酸莫米松|noses
fluticasone,flonase,flixonase,флутиказон,фликсоназе,авамис,氟替卡松|Флутиказон|Fluticasone|氟替卡松|noses
beclomethasone,beclometasone,беклометазон,倍氯米松|Беклометазон|Beclometasone|倍氯米松|noses
cetirizine,zyrtec,цетиризин,зиртек,зодак,(?<!左)西替利嗪|Цетиризин|Cetirizine|西替利嗪|al
levocetirizine,xyzal,левоцетиризин,ксизал,左西替利嗪|Левоцетиризин|Levocetirizine|左西替利嗪|al
loratadine,claritin,лоратадин,кларитин,(?<!地)氯雷他定,开瑞坦|Лоратадин|Loratadine|氯雷他定|al
desloratadine,дезлоратадин,эриус,地氯雷他定|Дезлоратадин|Desloratadine|地氯雷他定|al
fexofenadine,allegra,фексофенадин,аллегра,非索非那定|Фексофенадин|Fexofenadine|非索非那定|al
chlorphenamine,chlorpheniramine,хлорфенамин,氯苯那敏,扑尔敏|Хлорфенамин|Chlorphenamine|氯苯那敏|al
diphenhydramine,benadryl,дифенгидрамин,димедрол,苯海拉明|Дифенгидрамин|Diphenhydramine|苯海拉明|al
chloropyramine,suprastin,хлоропирамин,супрастин,氯吡拉敏|Хлоропирамин|Chloropyramine|氯吡拉敏|al
dimetindene,fenistil,диметинден,фенистил,二甲茚定|Диметинден|Dimetindene|二甲茚定|al
epinephrine,adrenaline,epipen,эпинефрин,адреналин,肾上腺素|Эпинефрин|Epinephrine|肾上腺素|al
antihistamine,антигистамин,抗组胺|Антигистаминный препарат|Antihistamine|抗组胺药|al
omeprazole,prilosec,losec,омепразол,омез,(?<!艾司)奥美拉唑|Омепразол|Omeprazole|奥美拉唑|acid
esomeprazole,nexium,эзомепразол,нексиум,埃索美拉唑,艾司奥美拉唑|Эзомепразол|Esomeprazole|艾司奥美拉唑|acid
pantoprazole,пантопразол,нольпаза,泮托拉唑|Пантопразол|Pantoprazole|泮托拉唑|acid
rabeprazole,рабепразол,париет,雷贝拉唑|Рабепразол|Rabeprazole|雷贝拉唑|acid
famotidine,pepcid,фамотидин,法莫替丁|Фамотидин|Famotidine|法莫替丁|acid
alginate,gaviscon,гевискон,海藻酸|Альгинаты|Alginates|海藻酸盐|acid
antacid,maalox,маалокс,альмагель,铝碳酸镁|Антацид|Antacid|抗酸药|acid
bismuth,pepto,де-нол,висмут,铋|Препарат висмута|Bismuth|铋剂|acid
oral rehydration,rehydration,регидрат,регидрон,口服补液|Раствор для регидратации|Oral rehydration solution|口服补液盐|gut
loperamide,imodium,лоперамид,имодиум,洛哌丁胺|Лоперамид|Loperamide|洛哌丁胺|gut
smectite,smecta,смекта,смектит,蒙脱石,思密达|Смектит|Diosmectite|蒙脱石散|gut
activated charcoal,активированный уголь,活性炭|Активированный уголь|Activated charcoal|活性炭|gut
lactulose,лактулоза,дюфалак,乳果糖|Лактулоза|Lactulose|乳果糖|gut
macrogol,polyethylene glycol,miralax,макрогол,форлакс,聚乙二醇|Макрогол|Macrogol|聚乙二醇|gut
domperidone,motilium,домперидон,мотилиум,多潘立酮,吗丁啉|Домперидон|Domperidone|多潘立酮|gut
ondansetron,zofran,ондансетрон,昂丹司琼|Ондансетрон|Ondansetron|昂丹司琼|gut
metoclopramide,метоклопрамид,церукал,甲氧氯普胺,胃复安|Метоклопрамид|Metoclopramide|甲氧氯普胺|gut
drotaverine,no-spa,дротаверин,но-шпа,屈他维林|Дротаверин|Drotaverine|屈他维林|gut
simeticone,simethicone,симетикон,эспумизан,西甲硅油|Симетикон|Simeticone|西甲硅油|gut
pancreatin,creon,панкреатин,креон,мезим,胰酶|Панкреатин|Pancreatin|胰酶|gut
probiotic,пробиотик,lactobacill,лактобацилл,линекс,益生菌,乳酸杆菌|Пробиотик|Probiotic|益生菌|gut
ursodeoxycholic,ursodiol,урсодезоксихолевая,熊去氧胆酸|Урсодезоксихолевая кислота|Ursodeoxycholic acid|熊去氧胆酸|liver
eye drops,глазные капли,капли в глаза,滴眼液,眼药水|Глазные капли|Eye drops|滴眼液|eye
tobramycin,tobrex,тобрамицин,тобрекс,妥布霉素|Тобрамицин|Tobramycin|妥布霉素|eye
latanoprost,xalatan,латанопрост,ксалатан,拉坦前列素|Латанопрост|Latanoprost|拉坦前列素|eye
timolol,тимолол,噻吗洛尔|Тимолол|Timolol|噻吗洛尔|eye
artificial tears,hyaluronate,искусственная слеза,гиалуронат,人工泪液,玻璃酸钠|Искусственная слеза|Artificial tears|人工泪液|eye
atropine,атропин,阿托品|Атропин|Atropine|阿托品|eye
hydrocortisone,гидрокортизон,氢化可的松|Гидрокортизон|Hydrocortisone|氢化可的松|skin
betamethasone,бетаметазон,倍他米松|Бетаметазон|Betamethasone|倍他米松|skin
mupirocin,bactroban,мупироцин,бактробан,莫匹罗星,百多邦|Мупироцин|Mupirocin|莫匹罗星|skin
fusidic,фузидов,фуцидин,夫西地酸|Фузидовая кислота|Fusidic acid|夫西地酸|skin
dexpanthenol,panthenol,декспантенол,пантенол,бепантен,泛醇|Декспантенол|Dexpanthenol|右泛醇|skin
isotretinoin,accutane,изотретиноин,роаккутан,异维A酸|Изотретиноин|Isotretinoin|异维A酸|skin
adapalene,адапален,дифферин,阿达帕林|Адапален|Adapalene|阿达帕林|skin
benzoyl peroxide,бензоила пероксид,базирон,过氧化苯甲酰|Бензоила пероксид|Benzoyl peroxide|过氧化苯甲酰|skin
zinc oxide,цинковая мазь,оксид цинка,氧化锌|Оксид цинка|Zinc oxide|氧化锌|skin
vitamin d,vitamin d3,colecalciferol,cholecalciferol,витамин d,витамин д,аквадетрим,колекальциферол,维生素d|Витамин D|Vitamin D|维生素 D|vit
vitamin c,ascorbic,витамин c,витамин с,аскорбинов,维生素c|Витамин C|Vitamin C|维生素 C|vit
vitamin b12,cyanocobalamin,витамин b12,цианокобаламин,维生素b12|Витамин B12|Vitamin B12|维生素 B12|vit
folic,фолиевая,叶酸|Фолиевая кислота|Folic acid|叶酸|vit
ferrous,iron supplement,препарат железа,железа сульфат,мальтофер,сорбифер,феррум,铁剂,硫酸亚铁|Препарат железа|Iron|铁剂|vit
magnesium,магний,магне b6,镁片|Магний|Magnesium|镁|vit
calcium,кальция,кальций,钙片,碳酸钙|Кальций|Calcium|钙|vit
omega-3,fish oil,омега-3,рыбий жир,鱼油|Омега-3|Omega-3|鱼油|vit
melatonin,мелатонин,мелаксен,褪黑素|Мелатонин|Melatonin|褪黑素|calm
valerian,валериан,缬草|Валериана|Valerian|缬草|calm
sertraline,zoloft,сертралин,золофт,舍曲林|Сертралин|Sertraline|舍曲林|calm
escitalopram,lexapro,эсциталопрам,ципралекс,艾司西酞普兰|Эсциталопрам|Escitalopram|艾司西酞普兰|calm
fluoxetine,prozac,флуоксетин,прозак,氟西汀|Флуоксетин|Fluoxetine|氟西汀|calm
hydroxyzine,atarax,гидроксизин,атаракс,羟嗪|Гидроксизин|Hydroxyzine|羟嗪|calm
fluconazole,diflucan,флуконазол,дифлюкан,氟康唑|Флуконазол|Fluconazole|氟康唑|para
clotrimazole,клотримазол,кандид,克霉唑|Клотримазол|Clotrimazole|克霉唑|para
terbinafine,lamisil,тербинафин,ламизил,特比萘芬|Тербинафин|Terbinafine|特比萘芬|para
nystatin,нистатин,制霉菌素|Нистатин|Nystatin|制霉菌素|para
albendazole,альбендазол,阿苯达唑|Альбендазол|Albendazole|阿苯达唑|para
mebendazole,vermox,мебендазол,вермокс,甲苯咪唑|Мебендазол|Mebendazole|甲苯咪唑|para
permethrin,перметрин,苄氯菊酯|Перметрин|Permethrin|苄氯菊酯|para
fluralaner,bravecto,флураланер,бравекто,氟雷拉纳|Флураланер|Fluralaner|氟雷拉纳|para
fipronil,frontline,фипронил,фронтлайн,非泼罗尼|Фипронил|Fipronil|非泼罗尼|para
praziquantel,празиквантел,мильбемакс,吡喹酮|Празиквантел|Praziquantel|吡喹酮|para
amlodipine,norvasc,амлодипин,норваск,氨氯地平,络活喜|Амлодипин|Amlodipine|氨氯地平|heart
lisinopril,лизиноприл,赖诺普利|Лизиноприл|Lisinopril|赖诺普利|heart
enalapril,эналаприл,энап,依那普利|Эналаприл|Enalapril|依那普利|heart
perindopril,периндоприл,престариум,培哚普利|Периндоприл|Perindopril|培哚普利|heart
losartan,cozaar,лозартан,лориста,氯沙坦|Лозартан|Losartan|氯沙坦|heart
valsartan,diovan,валсартан,диован,缬沙坦|Валсартан|Valsartan|缬沙坦|heart
bisoprolol,бисопролол,конкор,比索洛尔|Бисопролол|Bisoprolol|比索洛尔|heart
metoprolol,метопролол,беталок,美托洛尔,倍他乐克|Метопролол|Metoprolol|美托洛尔|heart
propranolol,пропранолол,анаприлин,普萘洛尔|Пропранолол|Propranolol|普萘洛尔|heart
hydrochlorothiazide,гидрохлоротиазид,氢氯噻嗪|Гидрохлоротиазид|Hydrochlorothiazide|氢氯噻嗪|heart
furosemide,lasix,фуросемид,лазикс,呋塞米|Фуросемид|Furosemide|呋塞米|heart
spironolactone,спиронолактон,верошпирон,螺内酯|Спиронолактон|Spironolactone|螺内酯|heart
atorvastatin,lipitor,аторвастатин,липримар,阿托伐他汀,立普妥|Аторвастатин|Atorvastatin|阿托伐他汀|heart
rosuvastatin,crestor,розувастатин,крестор,瑞舒伐他汀|Розувастатин|Rosuvastatin|瑞舒伐他汀|heart
simvastatin,симвастатин,辛伐他汀|Симвастатин|Simvastatin|辛伐他汀|heart
clopidogrel,plavix,клопидогрел,плавикс,氯吡格雷|Клопидогрел|Clopidogrel|氯吡格雷|heart
warfarin,варфарин,华法林|Варфарин|Warfarin|华法林|heart
rivaroxaban,xarelto,ривароксабан,ксарелто,利伐沙班|Ривароксабан|Rivaroxaban|利伐沙班|heart
apixaban,eliquis,апиксабан,эликвис,阿哌沙班|Апиксабан|Apixaban|阿哌沙班|heart
nitroglycerin,нитроглицерин,硝酸甘油|Нитроглицерин|Nitroglycerin|硝酸甘油|heart
metformin,glucophage,метформин,глюкофаж,сиофор,二甲双胍|Метформин|Metformin|二甲双胍|horm
insulin,инсулин,胰岛素|Инсулин|Insulin|胰岛素|horm
gliclazide,гликлазид,диабетон,格列齐特|Гликлазид|Gliclazide|格列齐特|horm
empagliflozin,jardiance,эмпаглифлозин,джардинс,恩格列净|Эмпаглифлозин|Empagliflozin|恩格列净|horm
semaglutide,ozempic,семаглутид,оземпик,司美格鲁肽|Семаглутид|Semaglutide|司美格鲁肽|horm
levothyroxine,l-thyroxine,левотироксин,l-тироксин,эутирокс,左甲状腺素,优甲乐|Левотироксин|Levothyroxine|左甲状腺素|horm
prednisolone,prednisone,преднизолон,泼尼松|Преднизолон|Prednisolone|泼尼松龙|horm
dexamethasone,дексаметазон,地塞米松|Дексаметазон|Dexamethasone|地塞米松|horm
progesterone,прогестерон,утрожестан,孕酮,黄体酮|Прогестерон|Progesterone|黄体酮|horm
ethinylestradiol,contraceptive,этинилэстрадиол,контрацептив,避孕药|Гормональный контрацептив|Hormonal contraceptive|避孕药|horm
inhalation,nebuli,ингаляц,雾化|Ингаляции|Inhalations|雾化吸入|phys
physiotherapy,физиотерапи,理疗|Физиотерапия|Physiotherapy|理疗|phys
massage,массаж,按摩|Массаж|Massage|按摩|phys
exercise therapy,therapeutic exercise,лфк,лечебная физкультура,康复锻炼|Лечебная физкультура|Therapeutic exercise|康复锻炼|phys
glasses,spectacles,очки,(?<!隐形)眼镜|Очки|Glasses|眼镜|opt
contact lens,контактные линзы,隐形眼镜|Контактные линзы|Contact lenses|隐形眼镜|opt`;
