// Превращает понятный формат из docs/format.md во внутренний, с которым работает интерфейс.
const TYPES={visit:'v',diagnosis:'dx',lab:'lab',imaging:'im',event:'ev',vaccine:'vac',allergy:'al',prescription:'rx'};
export const TYPE_IDS=Object.keys(TYPES);
export const SYSTEM_IDS=['resp','gi','inf','eye','skin','bone','uro','blood','neuro','fem'];
export const KINDS=['human','dog','cat','rabbit','ferret','rodent','bird','other'];
const DAY=864e5,ord=d=>Date.parse(d+'T00:00:00Z')/DAY;
/** «2007», «2007-05» или «2007-05-14» -> дата для шкалы и признак неполной даты. Подпись dl остаётся как в файле, её оформляет интерфейс на своём языке. */
export function readDate(s){
  const n=s?String(s).split('-').length:0;
  return{d:n===3?s:n===2?s+'-15':n?s+'-07-01':null,dl:n?String(s):'',q:n!==3};}
const num=v=>typeof v==='number'?v:/^[−-]?\d+([.,]\d+)?$/.test(String(v).trim())?parseFloat(String(v).replace(',','.').replace('−','-')):null;
const show=v=>String(v).replace('.',',').replace('-','−');

/** Эпизод: идущие подряд записи об одной острой болезни. Правила описаны в docs/format.md. */
export function episodes(R){
  const out=[];
  for(const s of new Set(R.flatMap(r=>r.a||[]))){let last=null;
    for(const r of R){if(!r.d||!r.a?.includes(s))continue;const g=last?ord(r.d)-ord(last.b):0;
      if(last&&!r.fresh&&g<=(r.rec&&!last.rec?35:21)&&!(last.rec&&!r.rec&&g>3)){last.b=r.d;last.n.push(r.i);last.rec|=r.rec;}
      else out.push(last={s,a:r.d,b:r.d,n:[r.i],rec:r.rec,dx:r.dx});}}
  out.sort((x,y)=>x.a<y.a?-1:x.a>y.a?1:0);
  const seen=new Set();for(const e of out){e.sub=+e.n.some(i=>seen.has(i));e.n.forEach(i=>seen.add(i));} // одна болезнь в двух системах считается один раз
  return out;}

/** Имя, под которым снимки записи лежат в собранном файле. */
export const docKey=files=>files.join(', ');

export function normalize(src){
  const R=src.records.map((r,k)=>{const t=readDate(r.date),lab=r.lab?.map(l=>[l.name,show(l.value),l.unit||'',l.norm||(l.min!=null&&l.max!=null?`${show(l.min)}–${show(l.max)}`:''),num(l.value),l.min!=null&&l.max!=null?[l.min,l.max]:null,+!!l.uncertain]);
    const x={t:TYPES[r.type],d:t.d,dl:t.dl,q:+!!(r.uncertain||t.q||r.lab?.some(l=>l.uncertain)),dq:+!!(t.q||r.dateUncertain),s:r.systems||[],p:k+1,f:r.source||r.files?.map(f=>f.split('/').pop()).join(', ')||'',dx:r.title,x:r.text,who:r.specialist,a:r.acute||[],rec:+!!r.recovered,fresh:!!r.newEpisode};
    if(r.files?.length)x.k=docKey(r.files);if(r.dateUncertain)x.q=1;if(r.prescriptions?.length)x.rx=r.prescriptions;if(lab?.length)x.lab=lab;if(r.spots)x.sp=r.spots;return x;});
  R.sort((a,b)=>(a.d||'9999')<(b.d||'9999')?-1:(a.d||'9999')>(b.d||'9999')?1:0);R.forEach((r,i)=>r.i=i);
  const dated=R.filter(r=>r.d),t0=src.person.birth,t1=src.person.lastRecord||dated[dated.length-1].d;
  const ms=(src.milestones?.length?src.milestones:[{date:t0,key:'birth'},{date:t1,key:'end'}]).map(m=>[readDate(m.date).d,m.title||'',m.system||'',m.text||'',...(m.key?[m.key]:[])]).sort((a,b)=>a[0]<b[0]?-1:1);
  return{lang:src.language,tr:src.translations,rec:R,ep:episodes(R),an:(src.growth||[]).map(g=>({d:readDate(g.date).d,w:g.weightKg??null,h:g.heightCm??null,q:+!!g.uncertain})).sort((a,b)=>a.d<b.d?-1:1),pages:src.source?.pages??null,unclear:src.source?.unclear??null,
    meta:{t0,t1,ms,kind:src.person.kind||'human',sex:src.person.sex||'',name:src.person.name||'',systems:src.systems?.map(s=>({id:s.id,n:s.name,d:s.description||''})),spots:src.spots?.map(s=>({id:s.id,sys:s.system,n:s.name,a:s.anchor,r:s.radius||.05})),charts:src.charts||[]}};}

/** Все строки файла, которые видит человек: их можно перевести в translations. */
export function texts(j){
  const S=new Set(),word=s=>typeof s==='string'&&/\p{L}/u.test(s)&&S.add(s),add=(o,...k)=>k.forEach(x=>word(o?.[x]));
  for(const m of j.milestones||[])add(m,'title','text');for(const s of j.systems||[])add(s,'name','description');for(const s of j.spots||[])add(s,'name');
  for(const c of j.charts||[]){add(c,'title','unit','note');for(const s of c.series||[])add(s,'name');}
  for(const r of j.records||[]){add(r,'title','text','specialist');(r.prescriptions||[]).forEach(word);for(const l of r.lab||[])add(l,'name','value','unit','norm');}
  return[...S];}
