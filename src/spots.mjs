import {LOCAL_SPOTS} from './local.mjs';
/* Точки на теле: якорь на фигуре и слова, по которым запись к ней относится. Слова ищутся сразу на трёх языках.
   re: заголовок записи; all: ещё и текст; raw: заголовок и текст вместе с аллергическим ринитом, который для остальных точек вырезается. */
const strip=s=>(s||'').toLowerCase()
  .replace(/аллергич\S*( персист\S*)? ринит\S*|(allergic|seasonal|perennial) (allergic )?rhinitis|hay ?fever|(过敏性|变应性)鼻炎|花粉症/g,'')
  .replace(/исключить[^.]*|(rule out|ruled out|r\/o)\b[^.]*|(排除|除外)[^。.]*/g,'');
// сторона может стоять до или после названия: left wrist, fracture of the wrist, left
const en=(side,part)=>`${side}\\b[^.,;]{0,24}\\b(?:${part})|\\b(?:${part})\\S*,? \\(?${side}\\)?\\s*(?:$|[.,;])`;
const zh=(side,part)=>`(?:${side}|双)侧?[^，。；]{0,4}(?:${part})`;
const side=(ru,s,z,e,c)=>new RegExp(`${ru}|${en(s,e)}|${zh(z,c)}`);
const WR='wrist|radius|radial|ulna',CL='clavicle|collarbone',AC='achilles',KN='knee|meniscus|patella';
const MYO='миопи|близорук|рефрактометр|myopi|short-?sight|nearsight|refract|近视|验光|屈光';
export const SPOTS=[
 {id:'nose',sys:'resp',a:{j:'head',o:[0,-.005,.075]},r:.035,re:/ринит|орз|орви|rhinitis|common cold|\bcold\b|\burti\b|\buri\b|upper respiratory|respiratory viral|sinusitis|鼻炎|感冒|上呼吸道|上感|鼻窦炎/},
 {id:'throat',sys:'resp',a:[0,.862,-.015],r:.045,re:/фаринг|ангин|тонзил|ларинг|стоматит|трахеит|pharyng|tonsil|laryng|stomatitis|tracheitis|sore throat|strep throat|咽|扁桃体|喉|口腔炎|气管炎(?<!支气管炎)/},
 {id:'lungs',sys:'resp',a:[-.047,.74,.02],r:.09,re:/бронх|грудной клетки|пневмони|bronch|pneumonia|asthma|chest x-?ray|支气管|肺|哮喘|胸片|胸部/,all:1},
 {id:'liver',sys:'gi',a:[-.03,.655,.03],r:.05,re:/джвп|желчн|gall ?bladder|gallstone|biliary|cholecyst|胆/,all:1},
 {id:'stomach',sys:'gi',a:[.034,.655,.03],r:.05,re:/гастро(?!энтеролог)|гастрит|эгдс|gastri[ct]|gastro(?!enterolog)|\begd\b|stomach|胃/},
 {id:'gut',sys:'gi',a:[.0,.575,.03],r:.065,re:/дисбиоз|кишечн|энтерит|абдоминальн|копро|кал на|кала|bowel|intestin|enteritis|colitis|abdominal (pain|colic)|diarrh|stool|肠|腹痛|腹泻|大便|粪便|便秘|便常规/},
 {id:'eyeL',sys:'eye',a:'l-eye',r:.02,re:new RegExp(`левого глаза|\\bos\\b|(?:глаз|век)[а-я]*[^.,;]{0,12} слева|${MYO}|${en('left','eye|eyelid')}|both eyes|左眼|双眼`)},
 {id:'eyeR',sys:'eye',a:'r-eye',r:.02,re:new RegExp(`правого глаза|\\bod\\b|(?:глаз|век)[а-я]*[^.,;]{0,12} справа|${MYO}|конъюнктивит(?! левого)|conjunctivitis(?![^.]*\\bleft\\b)|${en('right','eye|eyelid')}|both eyes|右眼|双眼|(?<!左眼[^，。]{0,4})结膜炎`)},
 {id:'skin',sys:'skin',a:{j:'l-elbow',o:[.0,.02,.03]},r:.05,re:/дерматит|крапивниц|сыпь|dermatitis|eczema|urticaria|hives|rash|皮炎|湿疹|荨麻疹|皮疹/,all:1},
 {id:'allergy',sys:'skin',a:{j:'head',o:[0,-.005,.075]},r:.035,raw:/аллергическ\S* (персист\S* )?ринит|пробы|эозинофилы|allergic rhinitis|hay ?fever|(prick|skin|allergy) test|eosinophil|(过敏性|变应性)鼻炎|花粉症|皮试|点刺|过敏原|嗜酸/},
 {id:'clav',sys:'bone',a:{j:'r-clavicle',o:[-.04,.0,.05]},r:.04,re:new RegExp(`(?<!левой )ключиц|${en('right',CL)}|${zh('右','锁骨')}`)},
 {id:'nosebone',sys:'bone',a:{j:'head',o:[0,.014,.07]},r:.025,re:/костей носа|перелом костей|nasal (bone|fracture)|broken nose|鼻骨/},
 {id:'spine',sys:'bone',a:[0,.70,-.09],r:.08,re:/сколио|осанк|scolio|posture|kypho|脊柱|侧弯|体态|驼背/},
 {id:'achR',sys:'bone',a:{j:'r-ankle',o:[0,.02,-.02]},r:.04,re:side('правого ахилл','right','右',AC,'跟腱')},
 {id:'achL',sys:'bone',a:{j:'l-ankle',o:[0,.02,-.02]},r:.04,re:side('левого ахилл','left','左',AC,'跟腱')},
 {id:'clavL',sys:'bone',a:{j:'l-clavicle',o:[.04,.0,.05]},r:.04,re:side('левой ключиц','left','左',CL,'锁骨')},
 {id:'wristR',sys:'bone',a:'r-hand',r:.05,re:side('прав\\S* (?:лучев|запяст)','right','右',WR,'腕|桡骨|尺骨')},
 {id:'kneeL',sys:'bone',a:{j:'l-knee',o:[0,0,.03]},r:.05,re:side('левого колена','left','左',KN,'膝|半月板')},
 {id:'wrist',sys:'bone',a:'l-hand',r:.05,re:side('лев\\S* (?:лучев|запяст)','left','左',WR,'腕|桡骨|尺骨')},
 {id:'knee',sys:'bone',a:{j:'r-knee',o:[0,0,.03]},r:.05,re:side('правого колена','right','右',KN,'膝|半月板')},
 {id:'uro',sys:'uro',a:[0,.535,.045],r:.05,re:/яич|мошон|простат|почк|почек|мочев|цистит|testic|scrot|prostat|kidney|renal|bladder|cystitis|urinary|睾|阴囊|前列腺|肾|膀胱|尿路/,all:1},
 {id:'nerv',sys:'neuro',a:[0,.965,.01],r:.06,re:/пэп|дистони|невротич|нервной|нервная|нс нет|dystonia|neuro|nervous|migraine|headache|encephal|神经|肌张力|头痛|脑炎|脑电|脑震荡/},
 {id:'hema',sys:'blood',a:[.018,.716,.035],r:.05,re:/анализ крови|биохимия|экг|пульсокс|blood (count|test|panel)|\bcbc\b|biochemi|\becg\b|\bekg\b|oximetry|血常规|血液|生化|心电图|血氧/},
 {id:'immun',sys:'inf',a:[0,.79,.03],r:.05,re:/ветрян|скарлатин|краснух|кор[ьи]|манту|инфекц|лимфаден|chicken ?pox|varicella|scarlet fever|rubella|measles|mantoux|tuberculin|infection|lymphaden|水痘|猩红热|风疹|麻疹|结核菌素|感染|淋巴结/},
 {id:'esoph',sys:'gi',a:[0,.755,-.01],r:.045,re:/эзофаг|рефлюкс|гэрб|пищевод|reflux|gerd|oesophag|esophag|食管|反流/},
 {id:'fem',sys:'fem',a:[0,.545,.045],r:.05,re:/./}];
export const SPOT_IDS=SPOTS.map(s=>s.id);
/** Запись попадает в точку либо по явному списку sp, либо по словам в тексте. */
export const inSpot=(p,r)=>r.s.includes(p.sys)&&(r.sp?r.sp.includes(p.id):!!(p.raw?p.raw.test(`${r.dx||''} ${r.x||''}`.toLowerCase()):p.re?.test(strip(r.dx)+(p.all?' '+strip(r.x):''))));

/* Свои слова из local.mjs заменяют общие, но только для основной карты. */
export function personal(){if(LOCAL_SPOTS)for(const p of SPOTS){delete p.re;delete p.raw;delete p.all;Object.assign(p,LOCAL_SPOTS[p.id]||{re:/(?!)/});}}

/* Животные: те же точки на суставах их фигуры. Ключиц у них нет. */
const BEAST={nose:'nose',throat:'throat',lungs:'l-lung',liver:'liver',stomach:'stomach',gut:'gut',eyeL:'l-eye',eyeR:'r-eye',skin:'skin',allergy:'nose',nosebone:'nose',spine:'back',achR:'r-ankle',achL:'l-ankle',wristR:'r-hand',kneeL:'l-knee',wrist:'l-hand',knee:'r-knee',uro:'bladder',nerv:'brain',hema:'heart',immun:'immun',esoph:'throat',fem:'bladder'};
export const beast=a=>a.filter(p=>BEAST[p.id]).map(p=>({...p,a:BEAST[p.id]}));
