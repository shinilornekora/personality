// Превращает понятный формат из docs/format.md во внутренний, с которым работает интерфейс.
const MON=['январь','февраль','март','апрель','май','июнь','июль','август','сентябрь','октябрь','ноябрь','декабрь'];
const TYPES={visit:'v',diagnosis:'dx',lab:'lab',imaging:'im',event:'ev',vaccine:'vac',allergy:'al',prescription:'rx'};
export const TYPE_IDS=Object.keys(TYPES);
export const SYSTEM_IDS=['resp','gi','inf','eye','skin','bone','uro','blood','neuro'];
const DAY=864e5,ord=d=>Date.parse(d+'T00:00:00Z')/DAY;
/** «2007», «2007-05» или «2007-05-14» -> дата для шкалы, подпись и признак неполной даты */
export function readDate(s){
  const p=String(s||'').split('-');
  if(p.length===3)return{d:s,dl:p.reverse().join('.'),q:false};
  if(p.length===2)return{d:s+'-15',dl:`${MON[p[1]-1]} ${p[0]}`,q:true};
  return p[0]?{d:p[0]+'-07-01',dl:p[0]+' г.',q:true}:{d:null,dl:'без даты',q:true};}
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

export function normalize(src){
  const R=src.records.map((r,k)=>{const t=readDate(r.date),lab=r.lab?.map(l=>[l.name,show(l.value),l.unit||'',l.norm||(l.min!=null&&l.max!=null?`${show(l.min)}–${show(l.max)}`:''),num(l.value),l.min!=null&&l.max!=null?[l.min,l.max]:null,+!!l.uncertain]);
    const x={t:TYPES[r.type],d:t.d,dl:t.dl,q:+!!(r.uncertain||t.q||r.lab?.some(l=>l.uncertain)),dq:+!!(t.q||r.dateUncertain),s:r.systems||[],p:k+1,f:r.source||'не указан',dx:r.title,x:r.text,who:r.specialist,a:r.acute||[],rec:+!!r.recovered,fresh:!!r.newEpisode};
    if(r.dateUncertain)x.q=1;if(r.prescriptions?.length)x.rx=r.prescriptions;if(lab?.length)x.lab=lab;if(r.spots)x.sp=r.spots;return x;});
  R.sort((a,b)=>(a.d||'9999')<(b.d||'9999')?-1:(a.d||'9999')>(b.d||'9999')?1:0);R.forEach((r,i)=>r.i=i);
  const dated=R.filter(r=>r.d),t0=src.person.birth,t1=src.person.lastRecord||dated[dated.length-1].d;
  const ms=(src.milestones?.length?src.milestones:[{date:t0,title:'Рождение',text:''},{date:t1,title:'Последняя запись',text:'Дальше в архиве ничего нет.'}]).map(m=>[readDate(m.date).d,m.title,m.system||'',m.text||'']).sort((a,b)=>a[0]<b[0]?-1:1);
  return{rec:R,ep:episodes(R),an:(src.growth||[]).map(g=>({d:readDate(g.date).d,w:g.weightKg??null,h:g.heightCm??null,q:+!!g.uncertain})).sort((a,b)=>a.d<b.d?-1:1),pages:src.source?.pages??null,unclear:src.source?.unclear??null,
    meta:{t0,t1,ms,systems:src.systems?.map(s=>({id:s.id,n:s.name,d:s.description||''})),spots:src.spots?.map(s=>({id:s.id,sys:s.system,n:s.name,a:s.anchor,r:s.radius||.05})),charts:src.charts||[]}};}
