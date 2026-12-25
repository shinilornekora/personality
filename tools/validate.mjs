// node tools/validate.mjs data/my.json — проверяет файл до сборки. Ошибки останавливают сборку, предупреждения нет.
import fs from'fs';import{fileURLToPath}from'url';import{TYPE_IDS,SYSTEM_IDS}from'../src/normalize.mjs';
const REC=['type','date','dateUncertain','uncertain','systems','spots','title','text','specialist','prescriptions','lab','acute','recovered','newEpisode','source'],LAB=['name','value','unit','min','max','norm','uncertain'];
export const SPOT_IDS=['nose','throat','lungs','liver','stomach','gut','eyeL','eyeR','skin','allergy','clav','nosebone','spine','achR','achL','wrist','wristR','knee','kneeL','clavL','uro','nerv','hema','immun'];
const ROOT=['$schema','version','person','source','records','growth','milestones','systems','spots','charts'];
const good=s=>{if(!/^\d{4}(-\d{2}(-\d{2})?)?$/.test(s))return false;const f=s.length===4?s+'-01-01':s.length===7?s+'-01':s,d=new Date(f+'T00:00:00Z');return!isNaN(d)&&d.toISOString().slice(0,10)===f;};
export function validate(j){
  const E=[],W=[],e=(w,t)=>E.push(`${w}: ${t}`),w=(a,t)=>W.push(`${a}: ${t}`);
  if(!j||typeof j!=='object'||Array.isArray(j))return{errors:['файл: нужен JSON-объект'],warnings:[]};
  if(j.version!==1)e('version','должно быть 1');
  for(const k in j)if(!ROOT.includes(k))w(k,'неизвестное поле, оно не используется');
  const birth=j.person?.birth;if(!birth||birth.length!==10||!good(birth))e('person.birth','нужна полная дата ГГГГ-ММ-ДД');
  const lastRec=j.person?.lastRecord;if(lastRec!=null&&(String(lastRec).length!==10||!good(String(lastRec))))e('person.lastRecord','нужна полная дата ГГГГ-ММ-ДД');
  const sys=[...SYSTEM_IDS,...(j.systems||[]).map(s=>s.id)],spots=[...SPOT_IDS,...(j.spots||[]).map(s=>s.id)];
  (j.systems||[]).forEach((s,i)=>{if(!s.id||!s.name)e(`systems[${i}]`,'нужны id и name');});
  (j.spots||[]).forEach((s,i)=>{const p=`spots[${i}]`;if(!s.id||!s.name)e(p,'нужны id и name');if(!sys.includes(s.system))e(p,`нет системы «${s.system}»`);if(!Array.isArray(s.anchor)||s.anchor.length!==3||s.anchor.some(n=>typeof n!=='number'))e(p,'anchor: три числа [x, y, z]');});
  if(spots.length>32)e('spots','всего точек может быть не больше 32, вместе со встроенными');
  if(!Array.isArray(j.records)||!j.records.length)e('records','нужен непустой список');
  const names=new Set();
  (Array.isArray(j.records)?j.records:[]).forEach((r,i)=>{const p=`records[${i}]${r?.title?` «${r.title}»`:''}`;if(!r||typeof r!=='object')return e(p,'нужен объект');
    for(const k in r)if(!REC.includes(k))w(p,`неизвестное поле ${k}`);
    if(!TYPE_IDS.includes(r.type))e(p,`type должен быть одним из: ${TYPE_IDS.join(', ')}`);
    if(!r.title&&!r.text)e(p,'нужен title или text');
    if(r.date==null||r.date==='')w(p,'нет даты: запись будет только в архиве');else if(!good(String(r.date)))e(p,`дата «${r.date}» должна быть ГГГГ, ГГГГ-ММ или ГГГГ-ММ-ДД`);
    else if(birth&&String(r.date).length===10&&r.date<birth)e(p,'дата раньше рождения');else if(lastRec&&String(r.date).length===10&&r.date>lastRec)e(p,'дата позже person.lastRecord');
    for(const s of r.systems||[])if(!sys.includes(s))e(p,`нет системы «${s}»`);for(const s of r.spots||[])if(!spots.includes(s))e(p,`нет точки «${s}»`);
    for(const s of r.acute||[])if(!(r.systems||[]).includes(s))e(p,`acute «${s}» должна быть и в systems`);
    if(!r.source)w(p,'нет source: непонятно, откуда запись');
    (r.lab||[]).forEach((l,k)=>{const q=`${p}.lab[${k}]`;for(const x in l)if(!LAB.includes(x))w(q,`неизвестное поле ${x}`);if(!l.name||l.value==null)e(q,'нужны name и value');if((l.min==null)!==(l.max==null))e(q,'min и max задаются вместе');if(l.min>l.max)e(q,'min больше max');names.add(l.name);});});
  (j.growth||[]).forEach((g,i)=>{if(!good(String(g.date)))e(`growth[${i}]`,'неверная дата');if(g.weightKg==null&&g.heightCm==null)e(`growth[${i}]`,'нужен weightKg или heightCm');});
  (j.milestones||[]).forEach((m,i)=>{if(!good(String(m.date))||!m.title)e(`milestones[${i}]`,'нужны date и title');if(m.system&&!sys.includes(m.system))e(`milestones[${i}]`,`нет системы «${m.system}»`);});
  (j.charts||[]).forEach((c,i)=>{const p=`charts[${i}]`;if(!sys.includes(c.system))e(p,`нет системы «${c.system}»`);if(!c.title)e(p,'нужен title');if(!c.series?.length||c.series.length>2)e(p,'нужен один или два ряда в series');for(const s of c.series||[])if(!names.has(s.lab))e(p,`показателя «${s.lab}» нет ни в одном анализе`);});
  const txt=JSON.stringify(j);for(const[re,t]of[[/[\w.+-]+@[\w-]+\.\w{2,}/,'адрес почты'],[/(?:\+7|\b8)[\s(-]*\d{3}[\s)-]*\d{3}[\s-]?\d{2}[\s-]?\d{2}\b/,'номер телефона'],[/\b\d{4}\s\d{6}\b/,'номер паспорта'],[/\b\d{3}-\d{3}-\d{3}\s\d{2}\b/,'СНИЛС'],[/\b\d{16}\b/,'номер полиса']])if(re.test(txt))w('личные данные',`в файле похоже есть ${t}. Лучше убрать`);
  return{errors:E,warnings:W};}
export function report(file){let j;try{j=JSON.parse(fs.readFileSync(file,'utf8'));}catch(x){console.error(`Не удалось прочитать ${file}: ${x.message}`);process.exit(1);}
  const{errors,warnings}=validate(j);warnings.slice(0,20).forEach(t=>console.warn('предупреждение  '+t));if(warnings.length>20)console.warn(`и ещё ${warnings.length-20} предупреждений`);
  errors.slice(0,40).forEach(t=>console.error('ошибка  '+t));if(errors.length>40)console.error(`и ещё ${errors.length-40} ошибок`);
  if(errors.length){console.error(`\nОшибок: ${errors.length}. Файл не собран.`);process.exit(1);}console.log(`${file}: записей ${j.records.length}, ошибок нет`);return j;}
if(process.argv[1]===fileURLToPath(import.meta.url))report(process.argv[2]||'examples/demo.json');
