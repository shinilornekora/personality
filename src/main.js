import {DATA,OWN,P,store,save} from './profiles.js';
import {Scene,REC_H,resolve,ANIMAL} from './scene.js';
import {T,LANGS,dateLabel,localNum,pickLang} from './i18n.mjs';
import {SPOTS,inSpot,personal,beast} from './spots.mjs';
import {localCharts} from './local.mjs';
import {makeDocs,pages} from './docs.js';
import {makeCare} from './care.js';
import {makePapers} from './papers.js';
import {D} from './papers-i18n.mjs';

const $=(s,e=document)=>e.querySelector(s), $$=(s,e=document)=>[...e.querySelectorAll(s)];
const h=(t,a={},...c)=>{const svg=/^(svg|g|path|line|rect|circle|text|polyline|polygon|pattern|defs)$/.test(t);const e=svg?document.createElementNS('http://www.w3.org/2000/svg',t):document.createElement(t);
  for(const k in a){if(a[k]==null||a[k]===false)continue;if(k.startsWith('on'))e.addEventListener(k.slice(2),a[k]);else e.setAttribute(k,a[k]===true?'':a[k]);}
  for(const x of c.flat())if(x!=null&&x!==false)e.append(x);return e;};
const DAY=864e5,ts=s=>Date.parse(s+'T00:00:00Z');
const META=DATA.meta;
const T0=ts(META.t0),T1=ts(META.t1),NOW=Math.max(Date.now(),T1+DAY),YEARS=(T1-T0)/DAY/365.25,YA=new Date(T0).getUTCFullYear(),YB=new Date(T1).getUTCFullYear();
/* язык: L слова интерфейса, tr перевод текста из данных (если его нет, остаётся оригинал) */
const TR=DATA.tr||{},KEY='personality-lang';
const saved=()=>{try{return localStorage.getItem(KEY);}catch{return null;}};
let lang=pickLang({saved:saved(),browser:navigator.languages||[navigator.language],data:DATA.lang,translated:Object.keys(TR)}),L=T[lang];
const tr=s=>TR[lang]?.[s]??s;
const num=(x,d=2)=>String(+(+x).toFixed(d)).replace('.',L.dec).replace('-','−');
const fmt=t=>L.date(new Date(t)),dl=r=>dateLabel(L,r.dl);
const ageOf=t=>(t-T0)/DAY/365.25;
const ageStr=t=>{const a=new Date(T0),b=new Date(t);let m=(b.getUTCFullYear()-a.getUTCFullYear())*12+b.getUTCMonth()-a.getUTCMonth()-(b.getUTCDate()<a.getUTCDate()?1:0);m=Math.max(0,m);const y=Math.floor(m/12);m%=12;
  return L.age(y,m);};

/* ---------- системы ---------- */
const SYS=Object.keys(T.ru.sys).map(id=>({id}));
for(const x of META.systems||[]){const o=SYS.find(s=>s.id===x.id);const c={id:x.id,own:x};o?Object.assign(o,c):SYS.push(c);} // данные могут переименовать систему или добавить свою
const S=Object.fromEntries(SYS.map(s=>[s.id,s]));
const REC=DATA.rec.filter(r=>!r.birth).map(r=>({...r,ts:r.d?ts(r.d):null}));
for(let i=SYS.length;i--;)if(!REC.some(r=>r.s.includes(SYS[i].id)))SYS.splice(i,1); // пустые системы не показываем
const EP=DATA.ep.map(e=>({...e,ta:ts(e.a),tb:ts(e.b)}));
const ACUTE=EP.filter(e=>!e.sub);

if(!OWN)personal();
const SPOT=(ANIMAL?beast(SPOTS):SPOTS).map(p=>({...p}));
for(const x of META.spots||[])SPOT.push({...x,own:x});
for(const p of SPOT)p.rec=REC.filter(r=>r.ts!=null&&inSpot(p,r));

/* вехи приходят из данных */
const MS=META.ms.map(([d,n,s,x,k])=>({d,s,k,own:[n,x],ts:ts(d)}));
function names(){for(const s of SYS){s.n=s.own?tr(s.own.n):L.sys[s.id][0];s.d=s.own?tr(s.own.d):L.sys[s.id][1];}for(const p of SPOT)p.n=p.own?tr(p.own.n):L.spots[p.id];for(const m of MS)[m.n,m.x]=m.k?L[m.k]:m.own.map(tr);}
names();

/* кривая: эпизоды острых болезней за предыдущие 12 месяцев */
const load=t=>ACUTE.filter(e=>e.ta<=t&&e.ta>t-365.25*DAY).length;
/* перерывы больше года: записей нет, поэтому кривой там нет */
const GAPS=[];{const a=REC.filter(r=>r.ts!=null).map(r=>r.ts);if(OWN){a.unshift(T0);a.push(T1);}for(let i=1;i<a.length;i++)if(a[i]-a[i-1]>365*DAY)GAPS.push([a[i-1],a[i]]);}
const LASTREC=Math.max(0,...REC.filter(r=>r.ts!=null).map(r=>r.ts));
const inGap=t=>GAPS.some(g=>t>g[0]&&t<g[1]);
const CURVE=[];for(let t=T0;t<=T1;t+=7*DAY)CURVE.push([t,load(t)]);CURVE.push([T1,load(T1)]);
const CMAX=Math.max(1,...CURVE.map(c=>c[1])),PEAK=CURVE.find(c=>c[1]===CMAX)||CURVE[0];

/* то же для одного направления; если острых эпизодов в нём нет, считаем записи */
const SER={};
function ser(id){id=id||'';if(SER[id])return SER[id];const ep=!id||EP.some(e=>e.s===id),ev=!id?ACUTE.map(e=>e.ta):ep?EP.filter(e=>e.s===id).map(e=>e.ta):REC.filter(r=>r.ts!=null&&r.s.includes(id)).map(r=>r.ts);
  const load=t=>ev.filter(x=>x<=t&&x>t-365.25*DAY).length,c=CURVE.map(p=>[p[0],load(p[0])]);return SER[id]={ep,ev,load,c,max:Math.max(1,...c.map(p=>p[1]))};}

/* ---------- 3D ---------- */
if(!ANIMAL)DATA.an.filter(a=>a.h).forEach(a=>{const y=ageOf(ts(a.d));if(!REC_H.some(p=>Math.abs(p[0]-y)<.01))REC_H.push([Math.max(0,y),a.h/100]);});
const months=[];{const n=Math.ceil(YEARS*12);for(let i=0;i<n;i++){const d=new Date(Date.UTC(YA,new Date(T0).getUTCMonth()+i,15)),e=Date.UTC(YA,new Date(T0).getUTCMonth()+1+i,15),t=+d;
  months.push({u:(i+.5)/n,t:Math.min(1,(t+15*DAY-T0)/(T1-T0)),season:(d.getUTCMonth()+1)/12%1,a:t,b:e,n:REC.filter(r=>r.ts>=t&&r.ts<e).length,ill:EP.some(x=>x.ta>=t&&x.ta<e)});}}
const nodes=[...ACUTE.map(e=>({t:(e.ta-T0)/(T1-T0),r:.013+Math.min(6,e.n.length)*.0018,kind:0,e})),...MS.map(m=>({t:(m.ts-T0)/(T1-T0),r:.017,kind:1,m}))];
const t0Year=YA+(T0-Date.UTC(YA,0,1))/DAY/366;
let sc;try{sc=new Scene($('#gl'),{months,nodes,t0Year,years:YEARS});}catch(e){console.error(e);$('#nogl').hidden=false;}

/* ---------- состояние ---------- */
const SIZE=(()=>{try{return JSON.parse(localStorage.getItem('personality-size'))||{};}catch{return{};}})();
const st={screen:'boot',mode:'body',page:'arch',sys:null,spot:null,T:T1,play:false};
/* Будущие разделы добавляются сюда: кольцо само делится на дуги. */
const SECTIONS=[{id:'health',get name(){return L.health;},left:''+YA,right:''+YB,open:openHealth},{id:'docs',get name(){return D[lang].docs;},left:'',right:'',open:openDocs}];
const band=()=>Promise.all([document.fonts.load('600 72px Jura',L.health+D[lang].docs),document.fonts.load('500 40px Jura','0123456789')]).then(()=>document.fonts.ready).then(()=>sc?.drawBand(SECTIONS));

let care=null,papers=null;
/* ---------- язык ---------- */
function texts(){ // постоянные подписи: data-t текст, data-l подпись для чтения с экрана
  document.documentElement.lang=L.html;$$('[data-t]').forEach(e=>e.textContent=L[e.dataset.t]);$$('[data-l]').forEach(e=>{e.setAttribute('aria-label',L[e.dataset.l]);if(e.dataset.z)e.title=L[e.dataset.l];});
  $('#play').textContent=st.play?L.pause:L.play;care?.texts();$$('[data-d]').forEach(e=>e.textContent=D[lang][e.dataset.d]);
  $$('.lang').forEach(b=>b.replaceChildren(...LANGS.map(([id,n,full])=>h('button',{'aria-pressed':(id===lang)+'',title:full,lang:T[id].html,onclick:()=>setLang(id)},n))));}
function setLang(id){if(id===lang)return;lang=id;L=T[id];try{localStorage.setItem(KEY,id);}catch{}
  names();texts();SPOT.forEach(p=>p.el.firstChild.textContent=p.n);SEAS.forEach(s=>s.e.textContent=L.mons[s.m]);band();hideTip();
  if(st.screen==='docs')papers.render();
  if(st.screen==='health'){st.mode==='arch'?view():(st.mode==='path'&&leftMs(),refresh());requestAnimationFrame(drawTL);}}
texts();band();

const upTo=()=>REC.filter(r=>r.ts!=null&&r.ts<=st.T);

/* ---------- запись ---------- */
const docs=makeDocs({h,store,save,W:()=>care.W()});
function recEl(r,open){
  const title=tr(r.dx||r.x)||L.exam;
  const doc=r.k||r.f?docs.thumbs(r.k||r.f):null;let shown=false;const own=r.own?h('div',{}):null;const fill=()=>{if(!shown){shown=true;doc?.fill();own?.append(papers.recBox(r,title));}};
  const body=h('div',{class:'rb'},r.x&&r.dx?h('p',{},tr(r.x)):null,
    r.lab?h('table',{},h('thead',{},h('tr',{},h('th',{},L.marker),h('th',{},L.value),h('th',{},L.norm))),h('tbody',{},r.lab.map(l=>{const out=care.flag(l);return h('tr',{class:out?'out':null},h('td',{},care.labCell(r,l)),h('td',{},localNum(L,tr(l[1]))+(l[2]?' '+tr(l[2]):''),out===-1||out===1?h('i',{},' '+(out<0?L.low:L.high)):null,l[6]?h('i',{class:'uq'},' ?'):null),h('td',{},l[3]?localNum(L,tr(l[3])):'—'));}))):null,
    r.rx?h('div',{class:'rx'},h('b',{},L.prescribed),h('ul',{},r.rx.map(x=>h('li',{class:care.alRx(x)?'al':null,title:care.alRx(x)?care.W().alN:null},tr(x).replace(/ · —$/,''))))):null,
    r.own&&r.who?h('p',{},tr(r.who)):null,doc?.box,own,h('p',{class:'src'},r.own?care.W().own:L.src(r.p,r.f||L.noSrc)),r.own?care.delBtn(r):null);
  const e=h('div',{class:'rec'+(r.q?' q':'')},h('button',{class:'rh','aria-expanded':!!open+'',onclick:()=>{const o=e.classList.toggle('open');e.firstChild.setAttribute('aria-expanded',o);if(o)fill();}},
    h('span',{class:'rd'},dl(r)),h('span',{class:'rt'},title,h('small',{},[r.t==='v'&&r.who?tr(r.who):L.types[r.t],r.q?L.unsure:null].filter(Boolean).join(' · ')))),body);
  if(open){e.classList.add('open');fill();}return e;}
const list=(a,n=40)=>{const box=h('div',{class:'recs'});let i=0;const more=h('button',{class:'btn more',onclick:add},'');
  function add(){a.slice(i,i+n).forEach(r=>box.insertBefore(recEl(r),more));i+=n;more.textContent=L.more(Math.min(n,a.length-i));more.hidden=i>=a.length;}box.append(more);add();return box;};

/* ---------- графики ---------- */
const tip=$('#tip');
const showTip=(x,y,html)=>{tip.replaceChildren(...[].concat(html));tip.hidden=false;const b=tip.getBoundingClientRect();tip.style.left=Math.max(8,Math.min(innerWidth-b.width-8,x+14))+'px';tip.style.top=Math.max(8,y-b.height-12)+'px';};
const hideTip=()=>tip.hidden=true;
function chart({title,unit,series,note,inv,hgt=112}){ // series: [{n,hollow,p:[{t,v,lo,hi,q,dl}]}]
  const Wd=344,Lf=34,R=14,Tp=12,B=20,all=series.flatMap(s=>s.p);if(!all.length)return null;
  let lo=Math.min(...all.flatMap(p=>[p.v,p.lo??p.v])),hi=Math.max(...all.flatMap(p=>[p.v,p.hi??p.v]));const pad=(hi-lo||1)*.12;lo-=pad;hi+=pad;
  const a=Date.UTC(new Date(Math.min(...all.map(p=>p.t))).getUTCFullYear(),0,1),b=Date.UTC(new Date(Math.max(...all.map(p=>p.t))).getUTCFullYear()+1,0,1);
  const X=t=>Lf+(t-a)/(b-a)*(Wd-Lf-R),Y=v=>Tp+(1-(v-lo)/(hi-lo))*(hgt-Tp-B);
  const s=h('svg',{viewBox:`0 0 ${Wd} ${hgt}`,class:'ch',role:'img','aria-label':title});
  const st0=(hi-lo)/3,mag=10**Math.floor(Math.log10(st0)),stp=[1,2,5,10].map(m=>m*mag).find(m=>m>=st0*.8);
  for(let v=Math.ceil(lo/stp)*stp;v<=hi+1e-9;v+=stp)s.append(h('line',{x1:Lf,x2:Wd-R,y1:Y(v),y2:Y(v),class:'gl'}),h('text',{x:Lf-6,y:Y(v)+3.5,class:'ax','text-anchor':'end'},num(v,1)));
  const ya=new Date(a).getUTCFullYear(),yb=new Date(b).getUTCFullYear(),ys=Math.ceil((yb-ya)/6);for(let y=ya;y<yb;y+=ys)s.append(h('text',{x:X(Date.UTC(y,0,1)),y:hgt-5,class:'ax'},y));
  for(const p of all)if(p.lo!=null)s.append(h('rect',{x:X(p.t)-5,width:10,y:Y(p.hi),height:Math.max(1,Y(p.lo)-Y(p.hi)),class:'band'}));
  for(const q of series)s.append(h('polyline',{points:q.p.map(p=>X(p.t)+','+Y(p.v)).join(' '),class:'ln'+(q.hollow?' dash':'')}));
  for(const q of series)for(const p of q.p){const out=p.lo!=null&&(p.v<p.lo||p.v>p.hi);const show=ev=>showTip(ev.clientX,ev.clientY,[h('b',{},`${q.n?q.n+': ':''}${num(p.v)} ${unit}`),h('span',{},dl(p)+(p.lo!=null?' · '+L.normIs(num(p.lo),num(p.hi)):p.nn?' · '+L.normNo:'')+(p.q?' · '+L.readUnsure:''))]);
    s.append(h('rect',{x:X(p.t)-4,y:Y(p.v)-4,width:8,height:8,transform:`rotate(45 ${X(p.t)} ${Y(p.v)})`,class:'pt'+(q.hollow||p.q?' hol':'')+(out?' out':'')}),h('rect',{x:X(p.t)-10,y:Y(p.v)-14,width:20,height:28,fill:'transparent',onpointermove:show,onpointerleave:hideTip}));}
  return h('figure',{},h('figcaption',{},h('b',{},title),h('span',{},unit),series.length>1?h('span',{class:'lg'},series.map(q=>h('span',{},h('i',{class:q.hollow?'hol':''}),q.n))):null),s,note?h('p',{class:'note'},note):null);}
const upT=s=>s.filter(p=>p.t<=st.T);
function charts(id){if(META.charts)return META.charts.filter(c=>c.system===id).map(c=>{const se=c.series.map((q,i)=>({n:tr(q.name||''),hollow:i>0,p:upT(REC.filter(r=>r.lab&&r.ts!=null).flatMap(r=>r.lab.filter(l=>l[0]===q.lab&&l[4]!=null).slice(0,1).map(l=>({t:r.ts,v:l[4],lo:l[5]?.[0],hi:l[5]?.[1],q:r.dq||l[6],dl:r.dl}))))})).filter(q=>q.p.length);
    return se.length?chart({title:tr(c.title),unit:tr(c.unit||''),series:se,note:tr(c.note),hgt:se.length>1?150:112}):null;});
  return localCharts?localCharts(id,{REC,chart,upT,lang}):[];}

/* ---------- панели ---------- */
const panel=$('#panel'),left=$('#left');
const setPanel=(...c)=>{panel.replaceChildren(...c.flat().filter(Boolean));panel.scrollTop=0;panel.classList.remove('in');void panel.offsetWidth;panel.classList.add('in');};
const head=(k,t,d)=>h('header',{},h('p',{class:'k'},k),h('h2',{},t),d?h('p',{class:'d'},d):null);
const stats=a=>h('dl',{class:'st'},a.filter(Boolean).map(([k,v,n])=>h('div',{},h('dt',{},k),h('dd',{},v,n?h('small',{},n):null))));
const seen=r=>r.t!=='rx';
function sysPanel(){
  const id=st.sys,all=REC.filter(r=>r.ts!=null&&r.ts<=st.T&&r.s.includes(id)),spots=SPOT.filter(p=>p.sys===id).map(p=>({...p,k:p.rec.filter(r=>r.ts<=st.T)})).filter(p=>p.k.length);
  const cur=st.spot&&spots.find(p=>p.id===st.spot);const rec=(cur?cur.k:all).slice().reverse();const ep=EP.filter(e=>e.s===id&&e.ta<=st.T);
  setPanel(head(L.system,S[id].n,S[id].d),
   rec.length?stats([[L.nRec,all.length],ep.length?[L.nEp,ep.length]:null,[L.first,dl(all[0])],[L.last,dl(all[all.length-1])]]):h('p',{class:'d'},L.noneYet),
   spots.length>1?h('div',{class:'chips'},h('button',{class:'chip','aria-pressed':!cur+'',onclick:()=>selSpot(null)},L.all),spots.map(p=>h('button',{class:'chip','aria-pressed':(cur===p)+'',onclick:()=>selSpot(p.id)},p.n,h('i',{},p.k.length)))):null,
   !cur||id==='eye'?charts(id):null,rec.length?h('h3',{},cur?cur.n:L.history,h('span',{},L.newest)):null,rec.length?list(rec):null);}
const figNote=()=>{const l=ANIMAL?null:REC_H.length?REC_H[REC_H.length-1][0]:null;return l==null?L.fig0:l>=17?L.fig1:L.fig2(Math.round(l));};
function overview(){
  const r=upTo(),ac=ACUTE.filter(e=>e.ta<=st.T),q=r.filter(x=>x.q).length,last=st.T>=T1-DAY;
  const w=DATA.an.filter(a=>a.w&&ts(a.d)<=st.T&&st.T-ts(a.d)<400*DAY).pop();
  const gap=Math.floor((NOW-(OWN?LASTREC:T1))/DAY/365.25),W=care.W();
  if(OWN&&!LASTREC){setPanel(head(P.name,ageStr(st.T),fmt(st.T)),h('div',{class:'warn'},h('b',{},W.emptyT),h('p',{},W.emptyD)),h('p',{class:'d'},care.addBtn({})),h('p',{class:'d'},W.local),h('p',{class:'d'},figNote()));return;}
  setPanel(head(last?(OWN?P.name:L.whole):L.toDate,ageStr(st.T),last&&!OWN?L.ageAtLast:fmt(st.T)),
   last&&(!OWN||gap>=1)?h('div',{class:'warn'},h('b',{},L.warnT),h('p',{},L.lastRec(fmt(OWN?LASTREC:T1))+(gap>=1?L.gap(gap):''))):null,
   stats([[L.nRec,r.length],[L.nVisit,r.filter(x=>x.t==='v').length],[L.nEp,ac.length],w?[L.weight,num(w.w)+' '+L.kg,fmt(ts(w.d))]:null]),
   last&&ACUTE.length>4?h('p',{class:'d'},L.dense(CMAX,fmt(PEAK[0]),ACUTE.filter(e=>e.s==='resp').length,ACUTE.length,ACUTE.filter(e=>[9,10,11,0,1,2].includes(new Date(e.ta).getUTCMonth())).length)):null,
   h('p',{class:'d hint'},L.hint),
   h('p',{class:'d'},care.addBtn({})),h('h3',{},L.exactT),OWN?h('p',{class:'d'},W.local):h('p',{class:'d'},(DATA.pages?L.pages(DATA.pages):'')+(DATA.unclear?L.unclear(DATA.unclear):'')+L.marked(q)+(DATA.lang&&DATA.lang!==lang&&!TR[lang]?L.untranslated:'')),h('p',{class:'d'},figNote()));}
function momentPanel(){
  const t=st.T,id=st.sys,Q=ser(id),near=REC.filter(r=>r.ts!=null&&r.ts<=t&&(id?r.s.includes(id):r.ts>t-120*DAY)).reverse(),n=Q.load(t),m=msOf().filter(x=>x.ts<=t).pop();
  const w=DATA.an.filter(a=>a.w&&ts(a.d)<=t&&t-ts(a.d)<400*DAY).pop(),ht=DATA.an.filter(a=>a.h&&ts(a.d)<=t&&t-ts(a.d)<400*DAY).pop();
  setPanel(head(fmt(t),ageStr(t),id?S[id].n:null),stats(id&&!Q.ep?[[L.axisR.join(' '),inGap(t)?'—':n],[L.nRec,near.length]]:[[L.ep12,inGap(t)?'—':n],[L.epAll,Q.ev.filter(x=>x<=t).length],id?[L.nRec,near.length]:null,id?null:ht?[L.height,num(ht.h)+' '+L.cm,(ht.q?L.unsureP:'')+fmt(ts(ht.d))]:null,!id&&w?[L.weight,num(w.w)+' '+L.kg,(w.q?L.unsureP:'')+fmt(ts(w.d))]:null]),
   m?h('div',{class:'warn ms'},h('b',{},m.n),h('p',{},m.x?fmt(m.ts)+L.dot+m.x:fmt(m.ts))):null,
   h('h3',{},id?L.history:L.prev4,id?h('span',{},L.newest):null),near.length?list(near,12):h('p',{class:'d'},id?L.noneYet:L.noRec4));}
let archQ={t:'',s:'',q:false,x:''};
const words=r=>[r.dx,r.x,r.who,...(r.rx||[]),...(r.lab||[]).flatMap(l=>l.slice(0,4))].filter(Boolean);
const hay=r=>[...words(r),...words(r).map(tr),dl(r),r.dl,r.f,r.p].join(' ').toLowerCase(); // ищем и в оригинале, и в переводе
function archive(){
  const out=h('div',{class:'alist'}),cnt=h('span',{class:'cnt','aria-live':'polite'});
  const run=()=>{const x=archQ.x.trim().toLowerCase();const a=REC.filter(r=>(!archQ.t||r.t===archQ.t)&&(!archQ.s||r.s.includes(archQ.s))&&(!archQ.q||r.q)&&(!x||hay(r).includes(x))).reverse();
    cnt.textContent=L.records(a.length);out.replaceChildren(a.length?list(a,60):h('p',{class:'d'},L.nothing));};
  const sel=(k,l,o)=>h('select',{'aria-label':l,onchange:e=>{archQ[k]=e.target.value;run();}},h('option',{value:''},l),o.map(([v,n])=>h('option',{value:v,selected:archQ[k]===v},n)));
  const inp=h('input',{type:'search',placeholder:L.searchPh,'aria-label':L.searchL,oninput:e=>{archQ.x=e.target.value;run();}});inp.value=archQ.x;
  const chk=h('input',{type:'checkbox',onchange:e=>{archQ.q=e.target.checked;run();}});chk.checked=archQ.q;
  $('#arch').replaceChildren(h('div',{class:'af'},care.addBtn({}),inp,sel('t',L.allTypes,Object.entries(L.types)),sel('s',L.allSys,SYS.map(s=>[s.id,s.n])),h('label',{},chk,L.onlyQ),cnt),out);run();}

function leftBody(){
  const y0=YA,ny=YB-YA+1;left.replaceChildren(h('h3',{},L.systems),h('div',{class:'menu'},SYS.map(s=>{const a=REC.filter(r=>r.ts!=null&&r.s.includes(s.id)),n=a.filter(r=>r.ts<=st.T).length;const by=Array(ny).fill(0);a.forEach(r=>by[new Date(r.ts).getUTCFullYear()-y0]++);const mx=Math.max(...by),yT=new Date(st.T).getUTCFullYear()-y0;
   return h('button',{class:'mi','data-id':s.id,'aria-pressed':(st.sys===s.id)+'',onclick:()=>selSys(st.sys===s.id?null:s.id)},h('i',{class:'sq'}),h('span',{class:'mn'},s.n),h('span',{class:'mc'},n),h('span',{class:'sp','aria-hidden':'true'},by.map((v,i)=>h('u',{style:`height:${v?3+13*Math.sqrt(v/mx):1}px`,class:i>yT?'f':null}))));})),
   SYS.length?h('p',{class:'note'},L.bars(YA,YB)):h('p',{class:'note'},care.W().emptyT));}
const msOf=()=>st.sys?MS.filter(m=>m.s===st.sys):MS;
function leftMs(){const M=msOf();left.replaceChildren(h('h3',{},L.ms),M.length?'':h('p',{class:'note'},L.noMs),h('div',{class:'menu ms'},M.map(m=>h('button',{class:'mi','data-ts':m.ts,onclick:()=>{stop();seek(m.ts);}},h('i',{class:'sq'}),h('span',{class:'mn'},m.n),h('span',{class:'mc'},new Date(m.ts).getUTCFullYear())))));markMs();}
function markMs(){const c=msOf().filter(m=>m.ts<=st.T).pop();$$('.menu.ms .mi').forEach(b=>{const on=c&&+b.dataset.ts===c.ts;if(on&&b.getAttribute('aria-pressed')!=='true'&&st.play)b.scrollIntoView({block:'nearest'});b.setAttribute('aria-pressed',on+'');b.classList.toggle('fut',+b.dataset.ts>st.T);});}

/* ---------- шкала времени ---------- */
const tl=$('#tl');let TL={};
const LAN={n:17,min:12,max:34};
function drawTL(){
  if(!tl.clientWidth)return; // на листах со списками шкала скрыта
  const Q=ser(st.sys),CMAX=Q.max,CURVE=Q.c,n0=SYS.length||1;$('#only').hidden=!(st.sys&&st.mode==='path');if(st.sys){$('#only').textContent=L.only(S[st.sys].n);$('#dockt').textContent=L.dockS(S[st.sys].n,Q.ep);}else $('#dockt').textContent=L.dock+L.dockHint;
  const big=st.mode==='path',W=tl.clientWidth,Lf=big?(PORT()?146:170):PORT()?14:24,R=PORT()?14:24,top=16;
  // высота: своя по умолчанию или та, что задана перетаскиванием; лишнее делим между кривой и строками
  let ch=big?78:46,lane=big?LAN.n:0;const want=!PORT()&&SIZE[big?'path':'body'];
  if(want){const free=dockClamp(want)-dockHead()-top-24-(big?12:0),extra=free-ch-n0*lane;if(big)lane=Math.max(LAN.min,Math.min(LAN.max,LAN.n+extra*.5/n0));ch=Math.max(28,free-n0*lane);}
  const H=Math.round(top+ch+(big?n0*lane+12:0)+24),eh=Math.min(16,lane*.53);
  const X=t=>Lf+(t-T0)/(NOW-T0)*(W-Lf-R),Y=v=>top+ch-v/CMAX*(ch-4);TL={X,R,W,inv:x=>T0+(x-Lf)/(W-Lf-R)*(NOW-T0)};
  const s=h('svg',{width:W,height:H,viewBox:`0 0 ${W} ${H}`,'aria-hidden':'true'});const bot=H-22;
  s.append(h('defs',{},h('pattern',{id:'ht',width:7,height:7,patternUnits:'userSpaceOnUse',patternTransform:'rotate(45)'},h('line',{x1:0,x2:0,y1:0,y2:7,class:'hl'}))));
  s.append(h('rect',{x:X(T1),y:top-6,width:Math.max(0,W-R-X(T1)),height:bot-top+6,fill:'url(#ht)'}));
  if(X(NOW)-X(T1)>120)s.append(h('text',{x:(X(T1)+X(NOW))/2,y:top+ch/2+4,class:'nd','text-anchor':'middle'},L.noData));
  for(let y=YA+1;y<=new Date(NOW).getUTCFullYear();y++){const x=X(Date.UTC(y,0,1));s.append(h('line',{x1:x,x2:x,y1:big?top-4:bot-4,y2:bot,class:'gl'}));if((y-YA)%Math.ceil(36*(NOW-T0)/((W-Lf-R)*365.25*DAY))===0)s.append(h('text',{x:x+3,y:H-7,class:'ax'},y));}
  const pts=CURVE.map(c=>`${X(c[0]).toFixed(1)},${Y(c[1]).toFixed(1)}`);
  s.append(h('path',{d:`M${X(T0)},${Y(0)} L${pts.join(' L')} L${X(T1)},${Y(0)}Z`,class:'area'}),h('polyline',{points:pts.join(' '),class:'ln2'}));
  for(const[a,b]of GAPS){s.append(h('rect',{x:X(a),y:top-6,width:X(b)-X(a),height:bot-top+5,class:'gapbg'}),h('rect',{x:X(a),y:top-6,width:X(b)-X(a),height:bot-top+5,fill:'url(#ht)'}));if(X(b)-X(a)>84)s.append(h('text',{x:(X(a)+X(b))/2,y:top+ch/2+4,class:'nd','text-anchor':'middle'},L.noData));}
  if(big){s.append(h('text',{x:Lf-24,y:top+10,class:'ll','text-anchor':'end'},(Q.ep?L.axis:L.axisR)[0]),h('text',{x:Lf-24,y:top+24,class:'ll','text-anchor':'end'},(Q.ep?L.axis:L.axisR)[1]));
    for(const v of new Set([0,Math.round(CMAX/2),CMAX]))s.append(h('line',{x1:Lf,x2:X(T1),y1:Y(v),y2:Y(v),class:'gl'}),h('text',{x:Lf-4,y:Y(v)+3.5,class:'ax','text-anchor':'end'},v));
    SYS.forEach((q,i)=>{const y=top+ch+12+i*lane+lane/2;const on=!st.sys||st.sys===q.id,pick=e=>{e.stopPropagation();pickSys(st.sys===q.id?null:q.id);};
      s.append(h('g',{class:'lp'+(st.sys===q.id?' on':on?'':' off'),onpointerdown:pick,onpointermove:e=>{e.stopPropagation();hideTip();}},h('rect',{x:0,y:y-lane/2+.5,width:Lf-8,height:lane-1}),h('text',{x:Lf-14,y:y+4,class:'ll','text-anchor':'end'},q.n)));if(!on)return;s.append(h('line',{x1:Lf,x2:X(T1),y1:y,y2:y,class:'gl'}));
      for(const e of EP.filter(e=>e.s===q.id))s.append(h('rect',{x:X(e.ta),y:y-eh/2,width:Math.max(4,X(e.tb)-X(e.ta)),height:eh,class:'epi'}));
      for(const r of REC)if(r.ts!=null&&r.s.includes(q.id)&&!r.a?.includes(q.id))s.append(h('rect',{x:X(r.ts)-1,y:y-eh*.44,width:2,height:eh*.88,class:'rk'+(r.q?' q':'')}));});}
  for(const m of msOf()){const x=X(m.ts);s.append(h('path',{d:`M${x},${top-9}l4,4l-4,4l-4,-4z`,class:'mk'}));}
  const ph=h('g',{class:'ph'},h('line',{x1:0,x2:0,y1:top-10,y2:bot}),h('path',{d:`M-6,${top-14}h12v7l-6,6l-6,-6z`}));s.append(ph);TL.ph=ph;
  tl.querySelector('svg')?.remove();tl.prepend(s);movePH();
  $('#dockn').hidden=!big;app.style.setProperty('--dock',$('#dock').offsetHeight+'px');cam();}
function movePH(){TL.ph?.setAttribute('transform',`translate(${TL.X(st.T)},0)`);tl.setAttribute('aria-valuemax',YEARS.toFixed(1));tl.setAttribute('aria-valuenow',ageOf(st.T).toFixed(1));tl.setAttribute('aria-valuetext',`${fmt(st.T)}, ${ageStr(st.T)}`);
  $('#age').replaceChildren(h('b',{},ageStr(st.T)),h('span',{},fmt(st.T)+(REC_H.length&&ageOf(st.T)>3.2?'':'')));}
let pt=0,pend=0;
function seek(t,soft){st.T=Math.max(T0,Math.min(T1,t));sc?.setAge(ageOf(st.T));movePH();
  const now=performance.now();clearTimeout(pend);const go=()=>{pt=performance.now();refresh();};if(now-pt>(soft?450:140))go();else pend=setTimeout(go,150);}
function refresh(){if(st.screen!=='health')return;if(st.mode==='path'){markMs();momentPanel();}else if(st.mode==='body'){const y=left.scrollTop,x=left.scrollLeft;leftBody();left.scrollTop=y;left.scrollLeft=x;st.sys?sysPanel():overview();}}
let drag=false;
tl.addEventListener('pointerdown',e=>{drag=true;tl.setPointerCapture(e.pointerId);stop();seek(TL.inv(e.clientX-tl.getBoundingClientRect().left));});
tl.addEventListener('pointermove',e=>{const x=e.clientX-tl.getBoundingClientRect().left;if(drag){seek(TL.inv(x));hideTip();return;}const t=TL.inv(x);if(t<T0)return hideTip();
  if(t>T1)return showTip(e.clientX,e.clientY,[h('b',{},L.noDataT),h('span',{},L.lastWas(fmt(T1)))]);
  const Q=ser(st.sys),m=msOf().find(m=>Math.abs(TL.X(m.ts)-x)<6),n=Q.load(t);if(!m&&inGap(t))return showTip(e.clientX,e.clientY,[h('b',{},L.noDataT),h('span',{},`${fmt(t)} · ${ageStr(t)}`)]);showTip(e.clientX,e.clientY,[h('b',{},m?m.n:Q.ep?L.epIn12(n):L.recIn12(n)),h('span',{},m?fmt(m.ts):`${fmt(t)} · ${ageStr(t)}`)]);});
tl.addEventListener('pointerup',()=>drag=false);tl.addEventListener('pointerleave',hideTip);
tl.addEventListener('keydown',e=>{const d={ArrowLeft:-30,ArrowRight:30,PageDown:-365,PageUp:365}[e.key];if(d){e.preventDefault();stop();seek(st.T+d*DAY);}if(e.key==='Home'){stop();seek(T0);}if(e.key==='End'){stop();seek(T1);}});
function stop(){st.play=false;$('#play').textContent=L.play;$('#play').setAttribute('aria-pressed','false');}
$('#play').onclick=()=>{if(st.play)return stop();if(st.T>=T1-DAY)seek(T0);st.play=true;$('#play').textContent=L.pause;$('#play').setAttribute('aria-pressed','true');};

/* ---------- переходы ---------- */
const app=document.body;
const PORT=()=>innerWidth<=760;
function zone(){const d=innerHeight-(st.screen==='health'?$('#dock').offsetHeight:0);if(!PORT())return{a:64,b:d};const p=$('#panel');return{a:st.mode==='body'?left.getBoundingClientRect().bottom+6:$('#top').offsetHeight,b:st.mode==='body'&&p.offsetHeight?p.getBoundingClientRect().top:d};}
/* приближение: k во сколько раз ближе обычного кадра, x и y сдвиг кадра в единицах сцены */
const ZM={k:1,x:0,y:0,base:5};
const wpp=()=>sc.goal.dist*.4987/innerHeight; // сколько единиц сцены в одном пикселе
const lim=(v,a,b)=>Math.max(a,Math.min(b,v));
function cam(){if(!sc)return;frameCam();const g=sc.goal;ZM.base=g.dist;ZM.y0=g.y;g.dist/=ZM.k;g.x+=ZM.x;g.y+=ZM.y;$('#zoom [data-z="0"]').hidden=ZM.k===1;}
function zoomBy(f,cx,cy){if(!sc)return;const g=sc.goal,k=lim(ZM.k*f,Math.max(.4,ZM.base/16),Math.max(1,ZM.base/.55)),near=Math.abs(k-1)<.03?1:k,a=wpp();
  // точка под курсором остаётся на месте
  const dx=cx==null?0:cx-innerWidth*(.5+g.ox),dy=cy==null?0:cy-innerHeight*(.5+g.oy),b=a*ZM.k/near;ZM.k=near;
  if(near<=1)ZM.x=ZM.y=0;else{ZM.x+=dx*(a-b);ZM.y-=dy*(a-b);panLim();}cam();}
/* рост и отметка года меняются вместе с датой: ведём кадр за ними, иначе они уходят под нижнюю панель */
function follow(){const a=sc.age,h=sc.H;if(st.screen!=='health'||follow.a===a){follow.a=a;follow.h=h;return;}const r=follow.h?h/follow.h:1;follow.a=a;follow.h=h;
  if(st.mode==='body'){const y=ZM.y0+ZM.y;cam();if(ZM.k>1){ZM.y=y*r-ZM.y0;panLim();cam();}}
  else if(st.mode==='path'&&ZM.k>1){const z=zone(),half=(z.b-z.a)*wpp()*.35,y=sc.halo.position.y;ZM.y=lim(ZM.y0+ZM.y,y-half,y+half)-ZM.y0;panLim();cam();}}
function panLim(){ZM.x=lim(ZM.x,-.7,.7);ZM.y=lim(ZM.y,-.05-ZM.y0,1.85-ZM.y0);}
function zoomReset(){ZM.k=1;ZM.x=ZM.y=0;}
function frameCam(){filt();app.dataset.sel=st.sys&&st.mode==='body'?1:'';const g=sc.goal,vh=innerHeight,z=zone(),free=z.b-z.a,oyF=(z.a+free/2)/vh-.5,lr=left.getBoundingClientRect().right,pl=panel.getBoundingClientRect().left,ox=PORT()?0:(lr+pl)/2/innerWidth-.5,fit=(w,wide=0)=>Math.max(w/.4987*vh/Math.max(160,free),wide/.4987*vh/(PORT()?innerWidth:Math.max(200,pl-lr)));
  if(st.screen!=='health'&&st.screen!=='docs'){Object.assign(g,{dist:PORT()?Math.max(5.85,2.95/.4987*vh/innerWidth):5.85,x:0,y:sc.CY,ox:0,oy:0,pitch:.02});return;}
  if(st.mode==='path'&&st.screen!=='docs'){Object.assign(g,{dist:fit(2.32,2.2),x:0,y:.93,ox,oy:oyF,pitch:.2});return;}
  if(st.mode==='arch'||st.screen==='docs'){Object.assign(g,{dist:ANIMAL?Math.max(5,1.75/.4987*vh/(innerWidth*.28)):5,x:0,y:sc.CY,ox:-.36,oy:-.04,pitch:.02});return;}
  const F=ANIMAL?fit(1.6,PORT()?1.75:2.9):fit(1.98*sc.CY/.89);
  Object.assign(g,{dist:F,x:0,y:sc.CY,ox,oy:oyF,pitch:.05});
  const sp=SPOT.filter(p=>p.sys===st.sys&&(!st.spot||p.id===st.spot));
  if(st.sys&&sp.length&&!ANIMAL){const v=sp.map(p=>resolve(p.a)),ys=v.map(p=>p.y),lo=Math.min(...ys),hi=Math.max(...ys);g.y=(lo+hi)/2;const ext=Math.max(hi-lo,st.sys==='eye'?.05:.24);g.dist=Math.min(F,PORT()?fit(Math.max(st.sys==='eye'?.36:.75,ext*1.5)):Math.max(st.sys==='eye'?1.25:2.5,ext*3.1+.8));if(g.dist>3.9)g.y=sc.CY;}
}
function face(y){if(!sc)return;if(ANIMAL)y=0;let a=sc.spin+sc.userYaw+sc.cur.yaw;a=((a+Math.PI)%(2*Math.PI)+2*Math.PI)%(2*Math.PI)-Math.PI;sc.cur.yaw=a;sc.spin=sc.userYaw=0;sc.goal.yaw=y;}
const YAW={bone:.5,resp:-.35,gi:.3,eye:-.18,uro:.25,neuro:-.6,blood:-.3,skin:-.3,inf:.3};
/* одно направление на траектории */
const nodeOn=n=>{const id=st.sys;return!id||(n.m?n.m.s===id:n.e.s===id||EP.some(x=>x.s===id&&x.n.some(i=>n.e.n.includes(i))));};
const filt=()=>{const id=st.sys;if(!sc||filt.id===id)return;filt.id=id;
  sc.only(nodeOn,m=>{const r=REC.filter(r=>r.ts>=m.a&&r.ts<m.b&&(!id||r.s.includes(id)));return{n:r.length,ill:EP.some(e=>(!id||e.s===id)&&e.ta>=m.a&&e.ta<m.b)};});};
function pickSys(id){st.sys=id;st.spot=null;leftMs();momentPanel();drawTL();}
$('#only').onclick=()=>pickSys(null);
/* размеры панелей: тянуть за край, двойной щелчок возвращает обычный размер */
const dockHead=()=>$('#dh').offsetHeight+1,dockClamp=v=>Math.max(dockHead()+(st.mode==='path'?SYS.length*LAN.min+80:68),Math.min(innerHeight-64-150,v)),panClamp=v=>Math.max(260,Math.min(innerWidth-left.getBoundingClientRect().right-300,v));
function panW(){SIZE.panel?app.style.setProperty('--pw',panClamp(SIZE.panel)+'px'):app.style.removeProperty('--pw');}
const keep=()=>{try{localStorage.setItem('personality-size',JSON.stringify(SIZE));}catch{}};
for(const[id,get,set]of[['#rzp',()=>panel.offsetWidth,v=>{SIZE.panel=v&&panClamp(v);panW();cam();}],['#rzd',()=>$('#dock').offsetHeight,v=>{SIZE[st.mode==='path'?'path':'body']=v&&dockClamp(v);drawTL();}]]){
  const el=$(id),ver=id==='#rzp';let d=null,raf=0;const apply=v=>{sideKeep={};set(v);};
  el.addEventListener('pointerdown',e=>{e.preventDefault();d={p:ver?e.clientX:e.clientY,v:get()};el.setPointerCapture(e.pointerId);el.classList.add('on');});
  el.addEventListener('pointermove',e=>{if(!d)return;const v=d.v+d.p-(ver?e.clientX:e.clientY);cancelAnimationFrame(raf);raf=requestAnimationFrame(()=>apply(v));});
  const end=()=>{if(!d)return;d=null;el.classList.remove('on');requestAnimationFrame(keep);};el.addEventListener('pointerup',end);el.addEventListener('pointercancel',end);
  el.addEventListener('dblclick',()=>{apply(null);keep();});
  el.addEventListener('keydown',e=>{const k={ArrowLeft:ver?24:0,ArrowRight:ver?-24:0,ArrowUp:ver?0:24,ArrowDown:ver?0:-24}[e.key];if(k){e.preventDefault();apply(get()+k);keep();}});}
function selSys(id){zoomReset();st.sys=id;st.spot=null;if(sc){sc.setSystem(id);sc.xrayGoal=st.mode==='body'?(id?1:.55):0;if(id){face(YAW[id]??-.3);sc.auto=0;sc.scan();}else{face(-.35);sc.auto=0;}sc.sway=!id;}cam();leftBody();id?sysPanel():overview();if(id&&PORT()){const b=$('.mi[aria-pressed=true]');left.scrollLeft=b.offsetLeft-(innerWidth-b.offsetWidth)/2;}drawTL();}
function selSpot(id){zoomReset();const p=SPOT.find(x=>x.id===id);if(p&&p.sys!==st.sys){st.sys=p.sys;sc?.setSystem(p.sys);sc&&(sc.xrayGoal=1);leftBody();}st.spot=id;if(sc&&p){face(id==='spine'||id.startsWith('ach')?2.6:YAW[p.sys]??-.3);sc.auto=0;}drawTL();sysPanel();}
/* лекарства, анализы, прививки и напоминания живут на том же листе, что и архив */
function view(arg){(care.VIEW[st.page]||archive)(arg);}
function setMode(m,arg){zoomReset();st.page=m;m=m==='body'||m==='path'?m:'arch';st.mode=m;app.dataset.mode=m;$$('.tab').forEach(b=>{const on=b.dataset.m===st.page;b.setAttribute('aria-selected',on+'');if(on){const s=b.parentNode;s.scrollLeft=b.offsetLeft-s.offsetLeft-(s.clientWidth-b.offsetWidth)/2;}});
  if(sc){sc.bodyGoal=m==='path'?0:1;sc.morphGoal=m==='path'?1:0;sc.tickFade=m==='path'?1:0;sc.xrayGoal=m==='body'?(st.sys?1:.55):0;sc.auto=m==='body'?0:.6;sc.sway=m==='body'&&!st.sys;if(m==='body')face(st.sys?YAW[st.sys]??-.3:-.35);if(m!=='body')sc.setSystem(null);else sc.setSystem(st.sys);}
  cam();if(m==='path'){leftMs();momentPanel();}if(m==='body'){leftBody();st.sys?sysPanel():overview();}if(m==='arch')view(arg);
  requestAnimationFrame(drawTL);setTimeout(drawTL,50);}
function openHealth(){if(st.screen==='health')return;zoomReset();panW();st.screen='health';app.dataset.screen='health';hideTip();
  if(sc){sc.hover=0;sc.themeGoal=1;sc.ringGoal=0;sc.scan();sc.build=1;}
  seek(T1);setMode('body');$('#back').focus({preventScroll:true});}
function openDocs(){if(st.screen!=='docs'){stop();zoomReset();st.sys=st.spot=null;st.T=T1;st.screen='docs';app.dataset.screen='docs';hideTip();
    if(sc){sc.setAge(YEARS);sc.setSystem(null);sc.hover=0;sc.themeGoal=1;sc.ringGoal=0;sc.bodyGoal=1;sc.morphGoal=0;sc.tickFade=0;sc.xrayGoal=0;sc.auto=.6;sc.sway=false;sc.build=1;}cam();}
  papers.render();}
function home(){zoomReset();stop();st.screen='home';st.sys=st.spot=null;st.T=T1;app.dataset.screen='home';if(sc){sc.setAge(YEARS);sc.setSystem(null);sc.themeGoal=0;sc.ringGoal=1;sc.bodyGoal=1;sc.morphGoal=0;sc.tickFade=1;sc.xrayGoal=0;sc.auto=1;sc.sway=false;face(0);}cam();}
$('#open').onclick=()=>SECTIONS[0].open();$('#openD').onclick=openDocs;$('#back').onclick=$('#backD').onclick=home;$$('.tab').forEach(b=>b.onclick=()=>setMode(b.dataset.m));
$('#full').onclick=()=>document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen().catch(()=>{});
addEventListener('keydown',e=>{if(/INPUT|SELECT|TEXTAREA/.test(e.target.tagName)||$('dialog[open]'))return;if(e.key==='Escape'&&st.screen==='docs')home();else if(e.key==='Escape'&&st.screen==='health'){if(st.spot)selSpot(null);else if(st.sys&&st.mode==='body')selSys(null);else if(st.sys&&st.mode==='path')pickSys(null);else home();}
  if(e.key===' '&&st.screen==='health'&&st.mode!=='arch'&&e.target.tagName!=='BUTTON'){e.preventDefault();$('#play').click();}});

/* ---------- мышь по сцене ---------- */
const gl=$('#gl');let dn=null;
const inRing=e=>{const c=sc.project(sc.ring.position,false),u=sc.project(sc.ring.position.clone().setY(sc.CY+1.38),false);return Math.hypot(e.clientX-c.x,e.clientY-c.y)<Math.abs(c.y-u.y);};
const sector=e=>{const c=sc.project(sc.ring.position,false);const a=(Math.atan2(e.clientX-c.x,-(e.clientY-c.y))/(2*Math.PI)+sc.band.rotation.z/(2*Math.PI))%1;return SECTIONS[Math.floor((a+1)%1*SECTIONS.length)];}; // лента медленно вращается
/* колесо, щипок, кнопки и клавиши + − 0 */
addEventListener('wheel',e=>{if(!sc||!(e.target===gl||ov.contains(e.target)))return;e.preventDefault();hideTip();zoomBy(Math.exp(-lim(e.deltaY*(e.deltaMode===1?33:1),-240,240)*(e.ctrlKey?.01:.0015)),e.clientX,e.clientY);},{passive:false});
$$('#zoom button').forEach(b=>b.onclick=()=>{+b.dataset.z?zoomBy(+b.dataset.z):(zoomReset(),cam());});
addEventListener('keydown',e=>{if(/INPUT|SELECT|TEXTAREA/.test(e.target.tagName)||$('dialog[open]')||e.ctrlKey||e.metaKey||e.altKey||st.mode==='arch')return;const f={'+':1.35,'=':1.35,'-':.74,'−':.74}[e.key];if(f)zoomBy(f);else if(e.key==='0'){zoomReset();cam();}});
const fing=new Map();let pinch=null;
const two=()=>{const[a,b]=[...fing.values()];return{d:Math.max(20,Math.hypot(a.x-b.x,a.y-b.y)),x:(a.x+b.x)/2,y:(a.y+b.y)/2};};
const lift=e=>{fing.delete(e.pointerId);if(fing.size<2)pinch=null;};
gl.addEventListener('pointerdown',e=>{fing.set(e.pointerId,{x:e.clientX,y:e.clientY});});
gl.addEventListener('pointermove',e=>{if(!fing.has(e.pointerId))return;fing.set(e.pointerId,{x:e.clientX,y:e.clientY});if(fing.size!==2||!sc)return;const t=two();if(pinch){zoomBy(t.d/pinch.d,t.x,t.y);if(ZM.k>1){ZM.x-=(t.x-pinch.x)*wpp();ZM.y+=(t.y-pinch.y)*wpp();panLim();cam();}}pinch=t;});
gl.addEventListener('pointerup',lift);gl.addEventListener('pointercancel',e=>{lift(e);dn=null;});
gl.addEventListener('pointerdown',e=>{if(!sc)return;if(fing.size>1){dn=null;gl.setPointerCapture(e.pointerId);return;}dn={py:ZM.y,x:e.clientX,y:e.clientY,yaw:sc.userYaw,m:0};gl.setPointerCapture(e.pointerId);});
gl.addEventListener('pointermove',e=>{if(!sc)return;if(dn){const d=e.clientX-dn.x,v=e.clientY-dn.y;dn.m=Math.max(dn.m,Math.abs(d),ZM.k>1?Math.abs(v):0);if(dn.m>4){if(ZM.k>1){ZM.y=dn.py+v*wpp();panLim();cam();}sc.userYaw=dn.yaw+d*.008;sc.auto=0;sc.sway=false;}return;}
  if(st.screen==='home'){const i=inRing(e);if(i)sc.pickSection(SECTIONS.indexOf(sector(e)),SECTIONS.length);sc.hover=i?1:0;gl.style.cursor=i?'pointer':'';sc.goal.yaw=(e.clientX/innerWidth-.5)*.3;}
  else if(st.mode==='path'){const n=pick(e);gl.style.cursor=n?'pointer':'grab';if(n){const i=n.m||n.e;showTip(e.clientX,e.clientY,[h('b',{},n.m?n.m.n:tr(n.e.dx)),h('span',{},n.m?fmt(n.m.ts):`${fmt(n.e.ta)} · ${L.records(n.e.n.length)}`)]);}else hideTip();}
  else gl.style.cursor='grab';});
gl.addEventListener('pointerup',e=>{const c=dn&&dn.m<=4;dn=null;if(!c||!sc)return;if(st.screen==='home'&&inRing(e))sector(e).open();else if(st.mode==='path'&&st.screen==='health'){const n=pick(e);if(n){stop();seek((n.m?n.m.ts:n.e.ta)+DAY);}}});
gl.addEventListener('pointerleave',()=>{hideTip();if(sc)sc.hover=0;});
[['#open',0],['#openD',1]].forEach(([s,i])=>{$(s).addEventListener('pointerenter',()=>{if(sc){sc.pickSection(i,SECTIONS.length);sc.hover=1;}});$(s).addEventListener('pointerleave',()=>sc&&(sc.hover=0));});
function pick(e){let b=null,bd=15;nodes.forEach((n,i)=>{if(st.sys&&!nodeOn(n))return;const p=sc.project(sc.helixWorld(sc.nodePos[i]),false),d=Math.hypot(p.x-e.clientX,p.y-e.clientY);if(d<bd){bd=d;b=n;}});return b;}

/* ---------- подписи на фигуре ---------- */
const ov=$('#ov'),lines=$('#lines');
const SEAS=[0,3,6,9].map(m=>({m,e:ov.appendChild(h('span',{class:'seas'},L.mons[m]))}));
for(const p of SPOT){p.el=ov.appendChild(h('button',{class:'spot',onclick:()=>selSpot(p.id)},h('span',{},p.n),h('i',{})));p.l=lines.appendChild(h('polyline',{}));p.d=lines.appendChild(h('path',{}));p.a0=0;}
let sideKeep={},sideKey='',sideT=0;
function labels(dt){
  const on=st.screen==='health'&&st.mode==='body'&&sc.themeGoal===1&&sc.theme>.8;ov.classList.toggle('on',on);
  const path=st.screen==='health'&&st.mode==='path'&&sc.theme>.8;
  for(const s of SEAS){s.e.style.opacity=path?1:0;if(path){const a=(s.m+.5)/12*Math.PI*2+(sc.hrot||0);const v=sc.ring.position.clone().set(Math.sin(a)*1.03,0,Math.cos(a)*1.03);const p=sc.project(v,false);s.e.style.transform=`translate(${p.x}px,${p.y}px) translate(-50%,-50%)`;}}
  // пока фигура поворачивается к новой точке, стороны подписей выбираем заново
  const key=st.mode+st.sys+st.spot;if(key!==sideKey){sideKey=key;sideT=1.4;}if(sideT>0){sideT-=dt;sideKeep={};}
  const fz=zone(),fr={t:fz.a,b:fz.b,l:PORT()?0:left.getBoundingClientRect().right,r:PORT()?innerWidth:panel.getBoundingClientRect().left}; // при приближении подписи только для видимых точек
  const act=[];SPOT.forEach((p,i)=>{const k=p.rec.filter(r=>r.ts<=st.T);let recent=0;for(const r of k){const g=(st.T-r.ts)/DAY;if(g<75)recent=Math.max(recent,1-g/75);}
    const vis=k.length&&(!st.sys||p.sys===st.sys);const v=resolve(p.a);const show=st.screen==='health'&&st.mode!=='arch';
    let amp=0;if(show){if(st.mode==='path'||st.play)amp=!st.sys||p.sys===st.sys?recent:0;else if(st.sys)amp=vis?(st.spot?(st.spot===p.id?1:.15):.65):0;else amp=st.T>=T1-DAY?0:recent;}
    p.a0+=(amp-p.a0)*Math.min(1,dt*5);if(i<32){sc.spots[i].set(v.x,v.y,v.z,p.a0);sc.spotR[i]=p.r*sc.H;}
    const sp=on&&vis&&sc.project(v),out=sp&&ZM.k>1&&(sp.y<fr.t||sp.y>fr.b||sp.x<fr.l||sp.x>fr.r);
    if(sp&&!out)act.push({p,wy:v.y,s:sp,n:k.length,recent});else{p.el.style.opacity=0;p.el.style.pointerEvents='none';p.el.tabIndex=-1;p.l.setAttribute('points','');p.d.setAttribute('d','');}});
  if(!on)return;
  const cx=innerWidth*(.5+sc.cur.ox),lr=left.getBoundingClientRect().right,pl=panel.getBoundingClientRect().left,hw=PORT()?innerWidth*.19:Math.max(110,Math.min(260,(pl-lr)/2-172)),port=PORT(),Z=zone(),top=port?Z.a+18:96,bot=port?Z.b-18:innerHeight-190;
  act.sort((a,b)=>b.wy-a.wy);const LS=[],RS=[];
  for(const a of act){let sd=sideKeep[a.p.id+(st.sys||'')];if(!sd){sd=Math.abs(a.s.x-cx)<12?(LS.length<=RS.length?'L':'R'):(a.s.x<cx?'L':'R');if(LS.length>RS.length+1)sd='R';if(RS.length>LS.length+1)sd='L';sideKeep[a.p.id+(st.sys||'')]=sd;}(sd==='L'?LS:RS).push(a);}
  for(const[arr,sg]of[[LS,-1],[RS,1]]){let y=top;const gap=30;arr.forEach((a,i)=>{a.y=Math.max(y,Math.min(bot-(arr.length-1-i)*gap,a.s.y));y=a.y+gap;});
    for(const a of arr){const p=a.p;p.yy=p.yy==null?a.y:p.yy+(a.y-p.yy)*Math.min(1,dt*7);const x=cx+sg*hw;p.el.className='spot '+(sg<0?'l':'r')+(st.spot===p.id?' sel':'')+(a.recent>0&&st.T<T1-DAY?' hot':'');p.el.style.transform=`translate(${x}px,${p.yy}px) translate(${sg<0?'-100%':'0'},-50%)`;p.el.style.opacity=1;p.el.style.pointerEvents='auto';p.el.tabIndex=0;
      if(p.cn!==a.n){p.cn=a.n;p.el.lastChild.textContent=a.n;}
      const kx=x-sg*22;p.l.setAttribute('points',`${x-sg*3},${p.yy} ${kx},${p.yy} ${a.s.x},${a.s.y}`);const{x:sx,y:sy}=a.s;p.d.setAttribute('d',`M${sx-3.5},${sy-3.5}h7v7h-7z`);}}
}

/* ---------- поиск, лекарства, анализы, прививки, напоминания, профили ---------- */
care=makeCare({h,$,$$,REC,DATA,tr,fmt,ts,recEl,list,chart,dl,hay,lang:()=>lang,L:()=>L,open:openHealth,page:(m,a)=>setMode(m,a),archive:q=>{archQ={t:'',s:'',q:false,x:q||''};setMode('arch');},where:()=>st.screen==='health'?st.page:st.screen==='docs'?'docs':'',papers:()=>papers});
papers=makePapers({h,$,fmt,ts,ui:care.ui,ics:care.export_ics,viewer:docs.view,lang:()=>lang,me:()=>care.W().me,active:()=>st.screen==='docs',open:openDocs,medical:()=>REC.filter(r=>r.f).length||'',toHealth:()=>{openHealth();setMode('arch');}});
care.texts();$$('[data-go]').forEach(b=>b.onclick=()=>{openHealth();setMode(b.dataset.go);});

/* ---------- цикл ---------- */
let last=performance.now(),clock=0;
export function frame(dt){clock+=dt;if(st.play){const t=st.T+dt*365.25*DAY*YEARS/(window.__playSec||48);seek(t,true);if(t>=T1)stop();}follow();sc.step(dt,clock);labels(dt);}
function loop(n){const dt=Math.min(.05,(n-last)/1000);last=n;frame(dt);requestAnimationFrame(loop);}
cam();addEventListener('resize',()=>{sideKeep={};panW();cam();if(st.screen==='health')drawTL();});
setTimeout(()=>{if(st.screen!=='boot')return;st.screen='home';app.dataset.screen='home';},400);
window.__p={care,papers,openDocs,docs,REC,pages,setLang,sc,st,frame,setMode,selSys,selSpot,seek,openHealth,home};
if(sc&&!window.__manual)requestAnimationFrame(loop);
if(!sc)openHealth();
{let go='';try{go=sessionStorage.getItem('personality-go')||'';sessionStorage.removeItem('personality-go');}catch{}if(go==='docs')openDocs();else if(go){openHealth();setMode(go);}}
