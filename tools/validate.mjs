// node tools/validate.mjs data/my.json — проверяет файл до сборки. Ошибки останавливают сборку, предупреждения нет. Язык сообщений: PERSONALITY_LANG=ru|en|zh или язык системы.
import fs from'fs';import path from'path';import{fileURLToPath}from'url';import{TYPE_IDS,SYSTEM_IDS,KINDS,texts}from'../src/normalize.mjs';import{T}from'../src/i18n.mjs';import{SPOT_IDS}from'../src/spots.mjs';import{M,cliLang}from'./messages.mjs';
const REC=['type','date','dateUncertain','uncertain','systems','spots','title','text','specialist','prescriptions','lab','acute','recovered','newEpisode','source','files'],LAB=['name','value','unit','min','max','norm','uncertain'];
const ROOT=['$schema','version','language','translations','person','source','records','growth','milestones','systems','spots','charts'];
export const IMAGE={'.jpg':'image/jpeg','.jpeg':'image/jpeg','.png':'image/png','.webp':'image/webp','.gif':'image/gif'};
const good=s=>{if(!/^\d{4}(-\d{2}(-\d{2})?)?$/.test(s))return false;const f=s.length===4?s+'-01-01':s.length===7?s+'-01':s,d=new Date(f+'T00:00:00Z');return!isNaN(d)&&d.toISOString().slice(0,10)===f;};
export function validate(j,lang=cliLang()){const m=M[lang];
  const E=[],W=[],e=(w,t)=>E.push(`${w}: ${t}`),w=(a,t)=>W.push(`${a}: ${t}`);
  if(!j||typeof j!=='object'||Array.isArray(j))return{errors:[m.root],warnings:[]};
  if(j.version!==1)e('version',m.ver);
  for(const k in j)if(!ROOT.includes(k))w(k,m.unkRoot);
  const birth=j.person?.birth;if(!birth||birth.length!==10||!good(birth))e('person.birth',m.full);
  const lastRec=j.person?.lastRecord;if(lastRec!=null&&(String(lastRec).length!==10||!good(String(lastRec))))e('person.lastRecord',m.full);
  if(j.person?.kind!=null&&!KINDS.includes(j.person.kind))e('person.kind',m.type(KINDS.join(', ')));if(j.person?.sex!=null&&!['f','m'].includes(j.person.sex))e('person.sex',m.type('f, m'));
  const sys=[...SYSTEM_IDS,...(j.systems||[]).map(s=>s.id)],spots=[...SPOT_IDS,...(j.spots||[]).map(s=>s.id)];
  (j.systems||[]).forEach((s,i)=>{if(!s.id||!s.name)e(`systems[${i}]`,m.idName);});
  (j.spots||[]).forEach((s,i)=>{const p=`spots[${i}]`;if(!s.id||!s.name)e(p,m.idName);if(!sys.includes(s.system))e(p,m.noSys(s.system));if(!Array.isArray(s.anchor)||s.anchor.length!==3||s.anchor.some(n=>typeof n!=='number'))e(p,m.anchor);});
  if(spots.length>32)e('spots',m.max32);
  if(!Array.isArray(j.records)||!j.records.length)e('records',m.list);
  const names=new Set();
  (Array.isArray(j.records)?j.records:[]).forEach((r,i)=>{const p=`records[${i}]${r?.title?` "${r.title}"`:''}`;if(!r||typeof r!=='object')return e(p,m.obj);
    for(const k in r)if(!REC.includes(k))w(p,m.unk(k));
    if(!TYPE_IDS.includes(r.type))e(p,m.type(TYPE_IDS.join(', ')));
    if(!r.title&&!r.text)e(p,m.titleText);
    if(r.date==null||r.date==='')w(p,m.noDate);else if(!good(String(r.date)))e(p,m.badDate(r.date));
    else if(birth&&String(r.date).length===10&&r.date<birth)e(p,m.before);else if(lastRec&&String(r.date).length===10&&r.date>lastRec)e(p,m.after);
    for(const s of r.systems||[])if(!sys.includes(s))e(p,m.noSys(s));for(const s of r.spots||[])if(!spots.includes(s))e(p,m.noSpot(s));
    for(const s of r.acute||[])if(!(r.systems||[]).includes(s))e(p,m.acute(s));
    if(!r.source&&!r.files?.length)w(p,m.noSource);
    if(r.files!=null&&(!Array.isArray(r.files)||r.files.some(f=>typeof f!=='string')))e(p,m.files);else for(const f of r.files||[])if(!(path.extname(f).toLowerCase()in IMAGE))e(p,m.image(f));
    (r.lab||[]).forEach((l,k)=>{const q=`${p}.lab[${k}]`;for(const x in l)if(!LAB.includes(x))w(q,m.unk(x));if(!l.name||l.value==null)e(q,m.nameValue);if((l.min==null)!==(l.max==null))e(q,m.minMax);if(l.min>l.max)e(q,m.minBig);names.add(l.name);});});
  (j.growth||[]).forEach((g,i)=>{if(!good(String(g.date)))e(`growth[${i}]`,m.wrongDate);if(g.weightKg==null&&g.heightCm==null)e(`growth[${i}]`,m.growth);});
  (j.milestones||[]).forEach((x,i)=>{if(!good(String(x.date))||!x.title)e(`milestones[${i}]`,m.dateTitle);if(x.system&&!sys.includes(x.system))e(`milestones[${i}]`,m.noSys(x.system));});
  (j.charts||[]).forEach((c,i)=>{const p=`charts[${i}]`;if(!sys.includes(c.system))e(p,m.noSys(c.system));if(!c.title)e(p,m.title);if(!c.series?.length||c.series.length>2)e(p,m.series);for(const s of c.series||[])if(!names.has(s.lab))e(p,m.noLab(s.lab));});
  if(j.language!=null&&!(j.language in T))w('language',m.lang(Object.keys(T).join(', ')));
  const all=texts(j);for(const[l,d]of Object.entries(j.translations||{})){const p=`translations.${l}`;if(!(l in T)){w(p,m.lang(Object.keys(T).join(', ')));continue;}
    if(!d||typeof d!=='object'||Object.values(d).some(v=>typeof v!=='string')){e(p,m.dict);continue;}const n=all.filter(s=>!(s in d)).length;if(n)w(p,m.untr(n,l));}
  const txt=JSON.stringify(j);for(const[re,t]of[[/[\w.+-]+@[\w-]+\.\w{2,}/,m.mail],[/(?:\+7|\b8)[\s(-]*\d{3}[\s)-]*\d{3}[\s-]?\d{2}[\s-]?\d{2}\b/,m.phone],[/\b\d{4}\s\d{6}\b/,m.passport],[/\b\d{3}-\d{3}-\d{3}\s\d{2}\b/,m.snils],[/\b\d{16}\b/,m.policy],[/(?<!\d)1[3-9]\d{9}(?!\d)/,m.phone],[/(?<!\d)\d{17}[\dXx](?!\d)/,m.cnId],[/\b\d{3}-\d{2}-\d{4}\b/,m.ssn]])if(re.test(txt))w(m.priv,m.privT(t));
  return{errors:E,warnings:W};}
export function report(file){const m=M[cliLang()];let j;try{j=JSON.parse(fs.readFileSync(file,'utf8'));}catch(x){console.error(m.read(file,x.message));process.exit(1);}
  const{errors,warnings}=validate(j);for(const f of new Set((Array.isArray(j.records)?j.records:[]).flatMap(r=>Array.isArray(r?.files)?r.files:[])))if(!fs.existsSync(path.resolve(path.dirname(file),f)))errors.push(m.noFile(f));warnings.slice(0,20).forEach(t=>console.warn(m.warning+'  '+t));if(warnings.length>20)console.warn(m.moreW(warnings.length-20));
  errors.slice(0,40).forEach(t=>console.error(m.error+'  '+t));if(errors.length>40)console.error(m.moreE(errors.length-40));
  if(errors.length){console.error('\n'+m.failed(errors.length));process.exit(1);}console.log(m.ok(file,j.records.length));return j;}
if(process.argv[1]===fileURLToPath(import.meta.url))report(process.argv[2]||'examples/demo.json');
