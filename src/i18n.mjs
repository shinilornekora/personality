// Слова интерфейса. Новый язык: добавить объект с теми же ключами и строку в LANGS. Полноту проверяет test/i18n.test.mjs.
const DAY=864e5;
const ruN=(n,a,b,c)=>{const d=n%10,e=n%100;return d===1&&e!==11?a:d>1&&d<5&&(e<12||e>14)?b:c;};
const enN=(n,a,b=a+'s')=>n===1?a:b;
const p2=n=>String(n).padStart(2,'0');
export const LANGS=[['ru','RU','Русский'],['en','EN','English'],['zh','中文','中文']];

export const T={
ru:{
 html:'ru',dot:'. ',dec:',',
 date:d=>`${p2(d.getUTCDate())}.${p2(d.getUTCMonth()+1)}.${d.getUTCFullYear()}`,
 month:(y,m)=>`${['январь','февраль','март','апрель','май','июнь','июль','август','сентябрь','октябрь','ноябрь','декабрь'][m]} ${y}`,year:y=>y+' г.',noDate:'без даты',
 mons:['янв','фев','мар','апр','май','июн','июл','авг','сен','окт','ноя','дек'],
 age:(y,m)=>(y?`${y} ${ruN(y,'год','года','лет')}`:'')+(m||!y?`${y?' ':''}${m} мес`:''),
 nogl:'3D не запустилось: в браузере выключено аппаратное ускорение (WebGL). История и архив работают без фигуры.',
 open:'Открыть: здоровье',health:'Здоровье',back:'Назад',body:'Тело',path:'Траектория',arch:'Архив',full:'На весь экран',details:'Подробности',language:'Язык',ageLabel:'Возраст',
 play:'Проиграть жизнь',pause:'Пауза',
 dock:'Кривая показывает, сколько острых болезней началось за предыдущие 12 месяцев. Эпизод: идущие подряд записи об одной болезни. Диагнозы взяты из записей; пустое место значит «нет записи», а не «был здоров».',
 fig0:'Фигура условная: рост в записях не указан.',fig1:'Фигура условная, рост взят из записей.',fig2:n=>`Фигура условная: после ${n} ${ruN(n,'года','лет','лет')} рост в записях не указан.`,
 types:{v:'Приём',dx:'Диагноз',lab:'Анализ',im:'Исследование',ev:'Событие',vac:'Прививка или проба',al:'Аллергия',rx:'Назначения'},
 sys:{resp:['Дыхание','Нос, горло, бронхи, лёгкие'],gi:['Пищеварение','Желудок, кишечник, желчный пузырь'],inf:['Инфекции и прививки','Перенесённые инфекции, вакцины, пробы Манту'],eye:['Зрение','Близорукость и воспаления век'],skin:['Аллергия и кожа','Реакции, дерматит, аллергический ринит'],bone:['Кости и связки','Переломы, осанка, сухожилия'],uro:['Мочеполовая','Урология, анализы мочи'],blood:['Кровь и сердце','Анализы крови, ЭКГ, сатурация'],neuro:['Нервная система','Наблюдение невролога'],fem:['Женское здоровье','Гинекология, цикл, беременность, грудь']},
 spots:{nose:'Носоглотка, ОРВИ',throat:'Горло',lungs:'Бронхи и лёгкие',liver:'Желчный пузырь',esoph:'Пищевод',stomach:'Желудок',gut:'Кишечник',eyeL:'Левый глаз',eyeR:'Правый глаз',skin:'Кожа',allergy:'Аллергический ринит',clav:'Правая ключица',nosebone:'Кости носа',spine:'Осанка',achR:'Правое ахиллово',achL:'Левое ахиллово',clavL:'Левая ключица',wristR:'Правое запястье',kneeL:'Левое колено',wrist:'Левое запястье',knee:'Правое колено',uro:'Урология',nerv:'Нервная система',hema:'Анализы крови',immun:'Инфекции',fem:'Гинекология'},
 exam:'Осмотр',marker:'Показатель',value:'Значение',norm:'Норма бланка',low:'ниже',high:'выше',prescribed:'Назначено',
 src:(p,f)=>p?`Источник: фото ${p}, файл ${f}`:`Источник: файл ${f}`,noSrc:'не указан',unsure:'есть неуверенные места',more:n=>`Ещё ${n}`,
 normIs:(a,b)=>`норма бланка ${a}–${b}`,normNo:'норма не указана',readUnsure:'читается неуверенно',
 system:'Система',nRec:'Записей',nVisit:'Приёмов',nEp:'Острых эпизодов',first:'Первая',last:'Последняя',weight:'Вес',height:'Рост',kg:'кг',cm:'см',
 noneYet:'К этому возрасту записей ещё нет. Сдвиньте бегунок вперёд.',all:'Все',history:'История',newest:'сначала новые',
 whole:'Весь архив',toDate:'К этому моменту',ageAtLast:'Возраст на дату последней записи.',
 warnT:'Это история, не текущее состояние',lastRec:d=>`Последняя запись сделана ${d}.`,gap:n=>` С тех пор прошло больше ${n} ${ruN(n,'года','лет','лет')}, и о них в архиве ничего нет.`,
 dense:(n,d,r,all,w)=>`Самый плотный год: ${n} ${ruN(n,'эпизод','эпизода','эпизодов')} за 12 месяцев до ${d}. Болезни дыхательных путей дают ${r} из ${all} эпизодов, а с октября по март началось ${w}.`,
 hint:'Выберите систему слева или точку на фигуре. Колесо мыши приближает и отдаляет фигуру, перетаскивание поворачивает её.',zin:'Приблизить',zout:'Отдалить',zres:'Обычный размер',exactT:'Насколько точны данные',
 pages:n=>`Записи перенесены с ${n} ${ruN(n,'страницы','страниц','страниц')}. `,unclear:n=>`На них осталось ${n} ${ruN(n,'неясное место','неясных места','неясных мест')}, полной сверки не было. `,
 marked:n=>`Здесь ${n} ${ruN(n,'запись','записи','записей')} с пометкой «есть неуверенные места»: они обведены пунктиром. У каждой записи указан источник.`,
 untranslated:' Сами записи показаны на языке оригинала.',
 ep12:'Эпизодов за 12 мес',epAll:'Всего эпизодов',unsureP:'неуверенно, ',prev4:'Предыдущие 4 месяца',noRec4:'Записей нет. Это значит только то, что в карте ничего не отмечено.',
 records:n=>`${n} ${ruN(n,'запись','записи','записей')}`,nothing:'Ничего не найдено. Попробуйте другое слово или снимите фильтры.',
 searchPh:'Поиск: ангина, супрастин, 2015…',searchL:'Поиск по архиву',allTypes:'Все типы',allSys:'Все системы',onlyQ:'Только неуверенные',
 systems:'Системы',bars:(a,b)=>`Столбики: записи по годам, ${a}–${b}.`,ms:'Вехи',noData:'НЕТ ДАННЫХ',noDataT:'Нет данных',lastWas:d=>`Последняя запись ${d}`,
 axis:['Эпизодов','за 12 мес'],axisR:['Записей','за 12 мес'],recIn12:n=>`${n} ${ruN(n,'запись','записи','записей')} за 12 мес`,
 rzPanel:'Ширина правой панели',rzDock:'Высота нижней панели',only:n=>`Только: ${n}  ✕`,noMs:'В этом направлении вех нет.',
 dockHint:' Нажмите на название слева от графика, чтобы оставить одно направление.',dockS:(n,e)=>`Показано только направление «${n}». Кривая: сколько ${e?'острых болезней началось':'записей появилось'} за предыдущие 12 месяцев.${e?'':' Острых эпизодов здесь не выделено.'} Пустое место значит «нет записи», а не «был здоров».`,
epIn12:n=>`${n} ${ruN(n,'эпизод','эпизода','эпизодов')} за 12 мес`,
 birth:['Рождение',''],end:['Последняя запись','Дальше в архиве ничего нет.']},

en:{
 html:'en',dot:'. ',dec:'.',
 date:d=>`${d.getUTCDate()} ${T.en.mons[d.getUTCMonth()]} ${d.getUTCFullYear()}`,
 month:(y,m)=>`${T.en.mons[m]} ${y}`,year:y=>''+y,noDate:'no date',
 mons:['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'],
 age:(y,m)=>(y?(m?y+' y':`${y} ${enN(y,'year')}`):'')+(m||!y?`${y?' ':''}${m} mo`:''),
 nogl:'3D did not start: hardware acceleration (WebGL) is off in this browser. The history and the archive work without the figure.',
 open:'Open: health',health:'Health',back:'Back',body:'Body',path:'Trajectory',arch:'Archive',full:'Full screen',details:'Details',language:'Language',ageLabel:'Age',
 play:'Play the life',pause:'Pause',
 dock:'The curve shows how many acute illnesses began in the previous 12 months. An episode is a run of consecutive records about one illness. Diagnoses come from the records; a blank means “no record”, not “was healthy”.',
 fig0:'The figure is schematic: the records give no height.',fig1:'The figure is schematic; its height comes from the records.',fig2:n=>`The figure is schematic: the records give no height after age ${n}.`,
 types:{v:'Visit',dx:'Diagnosis',lab:'Lab test',im:'Imaging or exam',ev:'Event',vac:'Vaccine or skin test',al:'Allergy',rx:'Prescriptions'},
 sys:{resp:['Breathing','Nose, throat, bronchi, lungs'],gi:['Digestion','Stomach, bowel, gallbladder'],inf:['Infections and vaccines','Past infections, vaccines, tuberculin tests'],eye:['Vision','Short sight and eyelid inflammation'],skin:['Allergy and skin','Reactions, dermatitis, allergic rhinitis'],bone:['Bones and ligaments','Fractures, posture, tendons'],uro:['Urinary and genital','Urology, urine tests'],blood:['Blood and heart','Blood tests, ECG, oxygen saturation'],neuro:['Nervous system','Neurologist follow-up'],fem:['Women’s health','Gynaecology, cycle, pregnancy, breasts']},
 spots:{nose:'Nose and colds',throat:'Throat',lungs:'Lungs, bronchi',liver:'Gallbladder',esoph:'Oesophagus',stomach:'Stomach',gut:'Bowel',eyeL:'Left eye',eyeR:'Right eye',skin:'Skin',allergy:'Allergic rhinitis',clav:'Right collarbone',nosebone:'Nasal bones',spine:'Posture',achR:'Right Achilles',achL:'Left Achilles',clavL:'Left collarbone',wristR:'Right wrist',kneeL:'Left knee',wrist:'Left wrist',knee:'Right knee',uro:'Urology',nerv:'Nervous system',hema:'Blood tests',immun:'Infections',fem:'Gynaecology'},
 exam:'Check-up',marker:'Marker',value:'Value',norm:'Range on the form',low:'low',high:'high',prescribed:'Prescribed',
 src:(p,f)=>p?`Source: photo ${p}, file ${f}`:`Source: file ${f}`,noSrc:'not given',unsure:'some parts are uncertain',more:n=>`${n} more`,
 normIs:(a,b)=>`range on the form ${a}–${b}`,normNo:'no range given',readUnsure:'hard to read',
 system:'System',nRec:'Records',nVisit:'Visits',nEp:'Acute episodes',first:'First',last:'Last',weight:'Weight',height:'Height',kg:'kg',cm:'cm',
 noneYet:'There are no records up to this age. Move the slider forward.',all:'All',history:'History',newest:'newest first',
 whole:'Whole archive',toDate:'Up to this moment',ageAtLast:'Age on the date of the last record.',
 warnT:'This is history, not the current state',lastRec:d=>`The last record was made on ${d}.`,gap:n=>` More than ${n} ${enN(n,'year')} ${n===1?'has':'have'} passed since then, and the archive says nothing about that time.`,
 dense:(n,d,r,all,w)=>`Busiest year: ${n} ${enN(n,'episode')} in the 12 months before ${d}. Respiratory illnesses account for ${r} of ${all} episodes, and ${w} began between October and March.`,
 hint:'Choose a system from the list or a point on the figure. The mouse wheel zooms the figure, dragging turns it.',zin:'Zoom in',zout:'Zoom out',zres:'Reset zoom',exactT:'How accurate the data is',
 pages:n=>`The records were transcribed from ${n} ${enN(n,'page')}. `,unclear:n=>`${n} unclear ${enN(n,'spot')} ${n===1?'remains':'remain'}, and there has been no full check. `,
 marked:n=>`${n} ${enN(n,'record')} here ${n===1?'is':'are'} marked “some parts are uncertain” and outlined with a dashed line. Every record names its source.`,
 untranslated:' The records themselves are shown in their original language.',
 ep12:'Episodes in 12 mo',epAll:'Episodes in total',unsureP:'uncertain, ',prev4:'Previous 4 months',noRec4:'No records. This only means that nothing was written down.',
 records:n=>`${n} ${enN(n,'record')}`,nothing:'Nothing found. Try another word or clear the filters.',
 searchPh:'Search: tonsillitis, vaccine, 2015…',searchL:'Search the archive',allTypes:'All types',allSys:'All systems',onlyQ:'Uncertain only',
 systems:'Systems',bars:(a,b)=>`Bars: records per year, ${a}–${b}.`,ms:'Milestones',noData:'NO DATA',noDataT:'No data',lastWas:d=>`Last record ${d}`,
 axis:['Episodes','in 12 months'],axisR:['Records','in 12 months'],recIn12:n=>`${n} ${enN(n,'record')} in 12 mo`,
 rzPanel:'Width of the right panel',rzDock:'Height of the bottom panel',only:n=>`Only: ${n}  ✕`,noMs:'There are no milestones in this system.',
 dockHint:' Click a name to the left of the chart to keep one system.',dockS:(n,e)=>`Only “${n}” is shown. The curve: how many ${e?'acute illnesses began':'records were made'} in the previous 12 months.${e?'':' No acute episodes are marked here.'} A blank means “no record”, not “was healthy”.`,
epIn12:n=>`${n} ${enN(n,'episode')} in 12 mo`,
 birth:['Birth',''],end:['Last record','The archive ends here.']},

zh:{
 html:'zh-CN',dot:'：',dec:'.',
 date:d=>d.toISOString().slice(0,10),
 month:(y,m)=>`${y}年${m+1}月`,year:y=>y+'年',noDate:'日期不详',
 mons:['1月','2月','3月','4月','5月','6月','7月','8月','9月','10月','11月','12月'],
 age:(y,m)=>(y?`${y}岁`:'')+(m||!y?`${m}个月`:''),
 nogl:'3D 无法启动：浏览器未开启硬件加速（WebGL）。没有人体模型时，历史和档案仍可使用。',
 open:'打开：健康',health:'健康',back:'返回',body:'身体',path:'轨迹',arch:'档案',full:'全屏',details:'详情',language:'语言',ageLabel:'年龄',
 play:'播放人生',pause:'暂停',
 dock:'曲线显示此前 12 个月内新发的急性疾病次数。一次发病指关于同一疾病的连续记录。诊断均来自记录；空白表示“没有记录”，不表示“当时健康”。',
 fig0:'人体模型仅为示意：记录中没有身高。',fig1:'人体模型仅为示意，身高取自记录。',fig2:n=>`人体模型仅为示意：${n} 岁以后的记录中没有身高。`,
 types:{v:'就诊',dx:'诊断',lab:'化验',im:'检查',ev:'事件',vac:'疫苗或皮试',al:'过敏',rx:'处方'},
 sys:{resp:['呼吸系统','鼻、咽喉、支气管、肺'],gi:['消化系统','胃、肠、胆囊'],inf:['感染与疫苗','既往感染、疫苗、结核菌素试验'],eye:['视力','近视与眼睑炎症'],skin:['过敏与皮肤','过敏反应、皮炎、过敏性鼻炎'],bone:['骨骼与韧带','骨折、体态、肌腱'],uro:['泌尿生殖系统','泌尿科、尿液检查'],blood:['血液与心脏','血液检查、心电图、血氧'],neuro:['神经系统','神经科随访'],fem:['女性健康','妇科、月经、妊娠、乳腺']},
 spots:{nose:'鼻咽与感冒',throat:'咽喉',lungs:'支气管和肺',liver:'胆囊',esoph:'食管',stomach:'胃',gut:'肠道',eyeL:'左眼',eyeR:'右眼',skin:'皮肤',allergy:'过敏性鼻炎',clav:'右锁骨',nosebone:'鼻骨',spine:'体态',achR:'右跟腱',achL:'左跟腱',clavL:'左锁骨',wristR:'右腕',kneeL:'左膝',wrist:'左腕',knee:'右膝',uro:'泌尿',nerv:'神经系统',hema:'血液检查',immun:'感染',fem:'妇科'},
 exam:'检查',marker:'指标',value:'结果',norm:'化验单参考值',low:'偏低',high:'偏高',prescribed:'处方',
 src:(p,f)=>p?`来源：照片 ${p}，文件 ${f}`:`来源：文件 ${f}`,noSrc:'未注明',unsure:'部分内容不确定',more:n=>`再显示 ${n} 条`,
 normIs:(a,b)=>`化验单参考值 ${a}–${b}`,normNo:'未注明参考值',readUnsure:'字迹不清',
 system:'系统',nRec:'记录',nVisit:'就诊',nEp:'急性发病',first:'最早',last:'最近',weight:'体重',height:'身高',kg:'公斤',cm:'厘米',
 noneYet:'到这个年龄还没有记录。请向后拖动滑块。',all:'全部',history:'历史',newest:'最新在前',
 whole:'全部档案',toDate:'截至此时',ageAtLast:'最后一条记录时的年龄。',
 warnT:'这是历史，不是当前状况',lastRec:d=>`最后一条记录写于 ${d}。`,gap:n=>`此后已过去 ${n} 年多，档案中没有这段时间的内容。`,
 dense:(n,d,r,all,w)=>`发病最多的一年：截至 ${d} 的 12 个月内共 ${n} 次。全部 ${all} 次发病中，呼吸道疾病占 ${r} 次，10 月至次年 3 月开始的有 ${w} 次。`,
 hint:'请从列表中选择系统，或点击人体上的标记点。滚动鼠标滚轮可缩放人体，拖动可旋转。',zin:'放大',zout:'缩小',zres:'恢复大小',exactT:'数据有多准确',
 pages:n=>`记录转录自 ${n} 页文件。`,unclear:n=>`其中仍有 ${n} 处不清楚，尚未全面核对。`,
 marked:n=>`这里有 ${n} 条记录标为“部分内容不确定”，以虚线框出。每条记录都注明了来源。`,
 untranslated:'记录本身以原文显示。',
 ep12:'12 个月内发病',epAll:'累计发病',unsureP:'不确定，',prev4:'此前 4 个月',noRec4:'没有记录。这只表示病历中没有写下任何内容。',
 records:n=>`${n} 条记录`,nothing:'没有找到。请换一个词或清除筛选条件。',
 searchPh:'搜索：扁桃体炎、疫苗、2015…',searchL:'搜索档案',allTypes:'所有类型',allSys:'所有系统',onlyQ:'仅不确定的',
 systems:'系统',bars:(a,b)=>`柱形：每年的记录数，${a}–${b}。`,ms:'里程碑',noData:'无数据',noDataT:'无数据',lastWas:d=>`最后一条记录 ${d}`,
 axis:['发病次数','12 个月内'],axisR:['记录数','12 个月内'],recIn12:n=>`12 个月内 ${n} 条记录`,
 rzPanel:'右侧面板宽度',rzDock:'底部面板高度',only:n=>`仅：${n}  ✕`,noMs:'该系统没有里程碑。',
 dockHint:'点击图表左侧的名称，可只保留一个系统。',dockS:(n,e)=>`仅显示“${n}”。曲线表示此前 12 个月内${e?'新发的急性疾病次数':'的记录数'}。${e?'':'该系统没有标出急性发病。'}空白表示“没有记录”，不表示“当时健康”。`,
epIn12:n=>`12 个月内 ${n} 次发病`,
 birth:['出生',''],end:['最后一条记录','档案到此为止。']}};

/** Дата записи: «2007-05-14», «2007-05», «2007», «~2007» (примерно) или пусто. */
export function dateLabel(L,s){
  if(!s)return L.noDate;const a=s[0]==='~',[y,m,d]=(a?s.slice(1):s).split('-');
  return(a?'≈ ':'')+(d?L.date(new Date(Date.UTC(+y,m-1,+d))):m?L.month(+y,m-1):L.year(+y));}
/** Десятичный знак в числах с бланка: «4,6», «3.9–5.2», «<0,5». Строки со словами не трогаем. */
export const localNum=(L,s)=>/[^\d\s.,<>≤≥=~≈+−–-]/.test(s)?s:String(s).replace(/(\d)[.,](\d)/g,`$1${L.dec}$2`);
/** Сохранённый выбор, затем язык браузера, если записи на нём читаются, затем язык самих записей. */
export function pickLang({saved,browser=[],data,translated=[]}){
  const ok=l=>l in T;if(ok(saved))return saved;const b=browser.map(x=>x.slice(0,2).toLowerCase()).find(ok);
  if(ok(data))return b&&(b===data||translated.includes(b))?b:data;return b||'en';}
