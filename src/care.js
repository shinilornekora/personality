// Разделы: поиск, лекарства, анализы, прививки, напоминания, профили и добавление записей.
import {GROUPS,DRUGS,drugsIn,LABS,labOf,VAX} from './know.mjs';
import {C} from './care-i18n.mjs';
import {B,P,OWN,store,save,people,uid,TODAY,isoDay} from './profiles.js';
import {localNum} from './i18n.mjs';
const DAY=864e5,LI={ru:0,en:1,zh:2};
const norm=s=>String(s||'').toLowerCase().replace(/ё/g,'е');
const flat=a=>a.flat(9).filter(x=>x!=null&&x!==false);

export function makeCare(X){const{h,$,$$,REC,DATA,tr,fmt,ts,recEl,list,chart,dl}=X;
const lang=()=>X.lang(),W=()=>C[lang()],L=()=>X.L();
const num2=s=>localNum(L(),s);
const NOW=ts(TODAY),AGE=(NOW-ts(P.birth))/DAY/365.25,animal=P.kind!=='human';
const addM=(d,m)=>{const x=new Date(d),f=Math.floor(m),r=Math.round((m-f)*30),y=x.getUTCFullYear(),mo=x.getUTCMonth()+f,last=new Date(Date.UTC(y,mo+1,0)).getUTCDate();return Date.UTC(y,mo,Math.min(x.getUTCDate(),last)+r);};
const iso=t=>new Date(t).toISOString().slice(0,10);
const dn=d=>d.src?tr(d.src).split(' · ')[0]:lang()==='ru'?d.n:d.zh?(lang()==='en'?d.en:d.zh):lang()==='en'?(d.en?d.en[0].toUpperCase()+d.en.slice(1)+` (${d.n})`:d.n):(d.en?`${d.en} (${d.n})`:d.n);
const ds=d=>lang()==='ru'?d.ru:d.en;

/* ---------- сводные таблицы по записям ---------- */
const MED=new Map(),RX=[];
for(const r of REC)for(const s of r.rx||[]){const a=drugsIn(s)||[{id:s.split(' · ')[0],n:s.split(' · ')[0],g:'oth',ru:'',en:'',src:s}];const o={r,s,a};RX.push(o);for(const d of a){if(!MED.has(d.id))MED.set(d.id,{d,k:[]});MED.get(d.id).k.push(o);}}
const parts=s=>s?s.split(' + '):[];
// запись об аллергии относится к первому названному в ней лекарству
const ALG=REC.filter(r=>r.t==='al'),ALD=ALG.map(r=>{const s=(r.dx||'')+' '+(r.x||''),a=drugsIn(s);if(!a)return null;const d=a.map(d=>({d,i:s.search(d.re)})).sort((x,y)=>x.i-y.i)[0].d;return{r,d};}).filter(Boolean);
const reacts=d=>ALD.filter(a=>a.d.id===d.id||a.d.ru&&!/гомеопат|растительн|сбор/.test(a.d.ru)&&a.d.ru===d.ru);
const alAny=s=>(drugsIn(s)||[]).some(d=>reacts(d).length);
const TERM=/(\d+)(?:\s*[–-]\s*(\d+))?[-]?(?:й)?\s*(дн(?![а-я]*[её]м)|день|нед|месяц|мес|days?|weeks?|months?|天|周|个月)/gi;
const endOf=o=>{if(o.r.ts==null)return null;let m,b=0;TERM.lastIndex=0;while((m=TERM.exec(o.s))){if(/-й/.test(m[0]))continue;const n=+(m[2]||m[1]),u=m[3].toLowerCase();b=Math.max(b,n*(/нед|week|周/.test(u)?7:/мес|month|月/.test(u)?30:1));}return b?o.r.ts+b*DAY:null;};
const n0=s=>{const m=/-?\d+(?:[.,]\d+)?/.exec(String(s||'').replace('−','-'));return m?parseFloat(m[0].replace(',','.')):null;};
const range=l=>{if(l[5])return l[5];const s=l[3]||'';let m;if((m=/^(?:<|≤|до|менее)\s*(\d+(?:[.,]\d+)?)(?!\s*\^)/i.exec(s))&&!/\^/.test(s))return[null,n0(m[1])];if((m=/^(?:>|≥|от|более)\s*(\d+(?:[.,]\d+)?)$/i.exec(s)))return[n0(m[1]),null];return null;};
const flag=l=>{const g=range(l),v=l[4];if(g&&v!=null){if(/^[<≤]/.test(l[1])&&g[1]!=null&&v<=g[1])return 0;if(/^[>≥]/.test(l[1])&&g[0]!=null&&v>=g[0])return 0;return g[0]!=null&&v<g[0]?-1:g[1]!=null&&v>g[1]?1:0;}
  if(/^(не обнаруж|отсутств|отрицат|нет$|not (detected|found)|negative|absent|none$|阴性|未检出|未见)/i.test(l[3]||'')&&!/ или | or |或/.test(l[3]))return/^(не обн|отсут|отриц|нет|0$|не опр|not (det|found)|negat|absent|none|阴性|未)/i.test(l[1])?0:2;return null;};
const LAB=new Map();
for(const r of REC)for(const l of r.lab||[]){const m=labOf(l[0],l[2],r.dx),k=m&&m.id!=='alg'?m.id:l[0]+'|'+(r.dx||'').replace(/[(№].*/,'').trim().toLowerCase();if(!LAB.has(k))LAB.set(k,{k,m,n:l[0],mat:r.dx,v:[]});LAB.get(k).v.push({r,l,f:flag(l)});}
for(const x of LAB.values()){x.v=x.v.filter(v=>v.r.ts!=null);x.last=x.v[x.v.length-1];}
for(const[k,x]of LAB)if(!x.last)LAB.delete(k);
const lname=x=>x.m&&x.m.id!=='alg'?x.m.t[lang()][0]:tr(x.n);
const lval=l=>num2(tr(l[1]))+(l[2]?' '+tr(l[2]):'');
const LASTLAB=Math.max(0,...[...LAB.values()].map(x=>x.last.r.ts));
const outs=()=>[...LAB.values()].filter(x=>x.last.f&&x.last.r.ts>LASTLAB-365*DAY).sort((a,b)=>b.last.r.ts-a.last.r.ts);

/* ---------- прививки ---------- */
const PLAN=VAX[P.kind]||VAX.other,VREC=REC.filter(r=>r.t==='vac'&&r.ts!=null);
const vtext=r=>(r.dx||'')+' '+(r.own?r.x||'':'');
const got=v=>VREC.filter(r=>v.re.test(vtext(r)));
const BY=new Date(ts(P.birth)).getUTCFullYear();
const vn=v=>v.t[lang()];
function table(){return PLAN.filter(v=>v.m.length&&(!v.from||BY>=v.from)).map(v=>{const g=got(v);const cells=v.m.map((m,i)=>({due:addM(ts(P.birth),m),rec:g[i]||null,i}));return{v,g,cells};});}
/** Что проверить сейчас: [{k ключ, n название, x пояснение, d срок, lvl 2 просрочено 1 скоро 0 к сведению}] */
function check(){const w=W(),o=[];
  if(!animal&&AGE>=18){
    const f=id=>got(PLAN.find(v=>v.id===id)),last=a=>a.length?a[a.length-1]:null,td=last(f('dtp')),fl=last(f('flu')),mea=f('mea').length,hep=f('hepb').length,rub=f('rub').length;
    const nx=td?addM(td.ts,120):null;if(!td||nx<NOW+60*DAY)o.push({k:'td',n:w.tdN,x:w.td(td&&dl(td)),d:nx,lvl:!td||nx<NOW?2:1});
    if(mea<2&&AGE<56&&!REC.some(r=>r.t!=='vac'&&/^корь|measles|麻疹/i.test(r.dx||'')))o.push({k:'mea',n:vn(PLAN.find(v=>v.id==='mea')),x:w.mea(mea),lvl:AGE<36?2:0});
    if(P.sex==='f'&&rub<2&&AGE<26)o.push({k:'rub',n:vn(PLAN.find(v=>v.id==='rub')),x:w.rubA(rub),lvl:2});
    if(hep<3&&AGE<56)o.push({k:'hepb',n:vn(PLAN.find(v=>v.id==='hepb')),x:w.hepA(hep),lvl:2});
    if(!fl||NOW-fl.ts>300*DAY)o.push({k:'flu'+TODAY.slice(0,4),n:vn(PLAN.find(v=>v.id==='flu')),x:w.fluA(fl&&dl(fl)),lvl:0});
    return o;}
  for(const{v,g,cells}of table()){const c=cells.find(c=>!c.rec);
    if(c&&!(v.rep&&g.length&&AGE>1.5)){if(c.due<NOW+60*DAY)o.push({k:v.id+c.i,n:vn(v),x:w.dose(c.i+1)+' · '+(c.due<NOW?w.late(fmt(c.due)):w.due(fmt(c.due))),d:c.due,lvl:c.due<NOW?2:1});}
    else if(v.rep&&g.length){const d=addM(g[g.length-1].ts,v.rep);if(d<NOW+60*DAY)o.push({k:v.id+iso(d),n:vn(v),x:d<NOW?w.late(fmt(d)):w.rep(fmt(d)),d,lvl:d<NOW?2:1});}}
  if(!animal&&AGE>=.5){const fv=PLAN.find(v=>v.id==='flu'),fl=got(fv).pop();if(!fl||NOW-fl.ts>300*DAY)o.push({k:'flu'+TODAY.slice(0,4),n:vn(fv),x:w.fluA(fl&&dl(fl)),lvl:0});}
  return o;}

/* ---------- напоминания ---------- */
const step=(r,d)=>r.rep?iso(addM(ts(d),+r.rep)):null;
function auto(){const o=check().filter(c=>c.lvl).map(c=>({key:'v:'+c.k,n:W().vax+': '+c.n,x:c.x,d:c.d&&c.d>NOW?iso(c.d):null,lvl:c.lvl,go:()=>X.page('vax')}));
  const seen=new Set();for(const c of RX.slice().reverse()){const e=endOf(c);if(!e||e<NOW-7*DAY)continue;const id=c.a[0].id;if(seen.has(id))continue;seen.add(id);o.push({key:'m:'+id+iso(e),n:W().course(dn(c.a[0])),x:e<NOW?W().over(fmt(e)):W().till(fmt(e)),d:iso(e),lvl:1,go:()=>X.page('meds',id)});}
  return o;}
const hid=()=>store.hide[P.id]||(store.hide[P.id]=[]),mine=()=>store.rem[P.id]||(store.rem[P.id]=[]);
const active=()=>[...auto().filter(a=>!hid().includes(a.key)),...mine().filter(r=>r.d<=iso(NOW+3*DAY))];
function badge(){const n=active().length;$$('.rb-n').forEach(e=>{e.textContent=n;e.hidden=!n;});}
const esc=s=>String(s).replace(/\\/g,'\\\\').replace(/([;,])/g,'\\$1').replace(/\r?\n/g,'\\n');
const fold=s=>{const b=new TextEncoder(),o=[];let c='';for(const ch of s){if(b.encode(c+ch).length>72){o.push(c);c=' ';}c+=ch;}o.push(c);return o.join('\r\n');};
export_ics.uidBase='personality';
function export_ics(items){const st=new Date().toISOString().replace(/[-:]|\.\d+/g,'');const ev=items.map((i,n)=>{const d=(i.d&&i.d>=TODAY?i.d:iso(NOW+DAY)),nx=iso(ts(d)+DAY);return['BEGIN:VEVENT',`UID:${export_ics.uidBase}-${i.uid||uid()}-${n}`,'DTSTAMP:'+st,'DTSTART;VALUE=DATE:'+d.replace(/-/g,''),'DTEND;VALUE=DATE:'+nx.replace(/-/g,''),'SUMMARY:'+esc(i.n),i.x?'DESCRIPTION:'+esc(i.x):null,i.rep&&+i.rep?`RRULE:FREQ=${+i.rep===12?'YEARLY':'MONTHLY'}${+i.rep===3?';INTERVAL=3':''}`:null,'BEGIN:VALARM','ACTION:DISPLAY','DESCRIPTION:'+esc(i.n),'TRIGGER:PT9H','END:VALARM','END:VEVENT'].filter(Boolean).map(fold).join('\r\n');});
  file('personality.ics','text/calendar',['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Personality//RU','CALSCALE:GREGORIAN',...ev,'END:VCALENDAR',''].join('\r\n'));}
function file(n,t,s){const u=URL.createObjectURL(s instanceof Blob?s:new Blob([s],{type:t+';charset=utf-8'})),a=h('a',{href:u,download:n});document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),6e4);}
const noSave=()=>B.skip?W().skipS:W().full,keep=()=>{if(!save())alert2(noSave());};B.onfail=()=>alert2(W().full);

/* ---------- общие кусочки ---------- */
const btn=(t,f,c='btn')=>h('button',{class:c,onclick:f},t);
const h3=(t,s)=>h('h3',{},t,s!=null?h('span',{},s):null);
const p=(t,c='d')=>h('p',{class:c},t);
const two=(l,r)=>h('div',{class:'cols'},h('div',{class:'cl'},flat([l])),h('div',{class:'cr'},flat([r])));
const mi=(n,c,on,f,cls='')=>h('button',{class:'mi '+cls,'aria-pressed':!!on+'',onclick:f},h('i',{class:'sq'}),h('span',{class:'mn'},n),h('span',{class:'mc'},c));
const recs=(a,n)=>list(a,n);
const host=()=>$('#arch');
const put=(...c)=>{host().replaceChildren(...flat(c));};
const bar=(...c)=>h('div',{class:'af'},flat(c));
function modal(title,body,foot){const d=h('dialog',{class:'dlg','aria-label':title},h('h2',{},title),h('div',{class:'dlb'},flat(body)),h('div',{class:'dlf'},flat(foot(()=>d.close()))));document.body.append(d);d.addEventListener('close',()=>d.remove());d.showModal();return d;}
const alert2=t=>modal('Personality',[p(t)],c=>[btn(W().close,c)]);

/* ---------- лекарства ---------- */
const stat=o=>{const e=endOf(o),w=W();return e==null?w.noTerm:e<NOW?w.over(fmt(e)):w.till(fmt(e));};
function algBox(){return ALG.length?h('div',{class:'warn'},h('b',{},W().al),h('ul',{},ALG.map(r=>h('li',{},tr(r.dx||r.x),r.ts!=null?h('small',{},' '+dl(r)):null)))):null;}
function meds(id){const w=W(),left=[],cur=id&&MED.get(id);
  left.push(mi(w.recent,'',!cur,()=>meds()));
  const g={};for(const m of MED.values())(g[m.d.g]??=[]).push(m);
  const dt=m=>m.k[m.k.length-1].r.ts||0;
  for(const k of Object.keys(GROUPS))if(g[k]){left.push(h3(GROUPS[k][LI[lang()]]),g[k].sort((a,b)=>dt(b)-dt(a)).map(m=>mi(dn(m.d),new Date(dt(m)).getUTCFullYear(),cur===m,()=>meds(m.d.id),reacts(m.d).length?'al':'')));}
  let right;
  if(cur){const d=cur.d,re=reacts(d);const fr=re.length?Math.min(...re.map(a=>a.r.ts??1e15)):null,af=fr==null?[]:cur.k.filter(o=>o.r.ts>fr&&!/!\s*\(–\)/.test(o.s));
    right=[h('p',{class:'k'},GROUPS[d.g][LI[lang()]]),h('h2',{},dn(d)),ds(d)&&!d.zh&&norm(ds(d))!==norm(d.n)?p(w.same(ds(d))):null,
     re.length?h('div',{class:'warn'},h('b',{},w.alN),p(w.alW),h('ul',{},re.map(a=>h('li',{},tr(a.r.dx),a.r.ts!=null?h('small',{},' '+dl(a.r)):null))),af.length?p(w.alAfter(af.map(o=>dl(o.r)).join(', '))):null):null,
     h3(w.times(cur.k.length)),h('div',{class:'recs'},cur.k.slice().reverse().map(o=>h('div',{class:'mrow'},h('b',{},tr(o.s).replace(/ · —$/,'')),h('small',{},stat(o)),recs([o.r]))))];}
  else{const a=RX.filter(o=>o.r.ts!=null),last=a.length?a[a.length-1].r.ts:0,b=a.filter(o=>o.r.ts>last-120*DAY),days=[...new Set(b.map(o=>o.r))].reverse();
    right=[algBox(),days.length?h3(w.recent):p(w.noMeds),days.map(r=>h('div',{class:'mday'},h('p',{class:'k'},dl(r)+' · '+tr(r.dx||r.x||'')),h('ul',{class:'ml'},b.filter(o=>o.r===r).map(o=>h('li',{class:alAny(o.s)?'al':null},h('button',{onclick:()=>meds(o.a[0].id)},tr(o.s).replace(/ · —$/,'')),h('small',{},stat(o))))))),p(w.medNote,'note')];}
  put(bar(addBtn({t:'rx'}),h('span',{class:'cnt'},w.times(RX.length))),two(left,right));}

/* ---------- анализы ---------- */
const flagT=f=>{const w=W();return f===-1?w.low:f===1?w.high:f===2?w.found:f===0?w.inN:w.noN;};
function explain(m,f){const w=W(),t=m.t[lang()];return h('div',{class:'exp'},p(t[1]),f===-1||f==null?p(`${w.lowIf}: ${t[2]}`):null,f===1||f===2||f==null?p(`${w.highIf}: ${t[3]}`):null);}
function labs(k){const w=W(),cur=k&&LAB.get(k),all=[...LAB.values()],left=[mi(w.lastLabs,outs().length,!cur,()=>labs())];
  const row=x=>mi(lname(x),h('span',{class:x.last.f?'bad':''},(x.last.f===-1?'↓ ':x.last.f===1?'↑ ':'')+num2(tr(x.last.l[1])).slice(0,12)),cur===x,()=>labs(x.k));
  const kn=all.filter(x=>x.m&&x.m.id!=='alg').sort((a,b)=>LABS.indexOf(a.m)-LABS.indexOf(b.m)),al=all.filter(x=>x.m?.id==='alg'),ot=all.filter(x=>!x.m).sort((a,b)=>b.last.r.ts-a.last.r.ts);
  if(kn.length)left.push(h3(w.markers),kn.map(row));if(al.length)left.push(h3(w.alN),al.map(row));if(ot.length)left.push(h3(w.otherM),ot.map(row));
  let right;
  if(cur){const{l,r,f}=cur.last,g=cur.v.filter(v=>v.l[4]!=null&&!/^[<>≤≥]/.test(v.l[1]));const u=cur.last.l[2],same=g.filter(v=>norm(v.l[2]).replace(/[·*]/g,'^')===norm(u).replace(/[·*]/g,'^')||!u);
    right=[h('p',{class:'k'},tr(cur.mat||'')),h('h2',{},lname(cur)),h('dl',{class:'st'},h('div',{},h('dt',{},dl(r)),h('dd',{class:f?'bad':''},lval(l),h('small',{},flagT(f)))),h('div',{},h('dt',{},w.normB),h('dd',{},l[3]?num2(tr(l[3])):'—'))),
     cur.m?explain(cur.m,f):null,same.length>1?chart({title:lname(cur),unit:tr(u||''),hgt:150,series:[{n:'',p:same.map(v=>({t:v.r.ts,v:v.l[4],lo:v.l[5]?.[0],hi:v.l[5]?.[1],nn:!v.l[5],q:v.r.dq||v.l[6],dl:v.r.dl}))}]}):null,
     h3(w.all),h('table',{},h('tbody',{},cur.v.slice().reverse().map(v=>h('tr',{class:v.f?'out':null},h('td',{},dl(v.r)),h('td',{},lval(v.l)),h('td',{},v.l[3]?num2(tr(v.l[3])):'—'))))),recs(cur.v.map(v=>v.r).reverse(),5),p(w.labNote,'note')];}
  else{const o=outs();right=[all.length?h3(w.lastLabs):p(w.noLabs),all.length&&!o.length?p(w.labOk):null,o.map(x=>h('div',{class:'lrow'},h('button',{onclick:()=>labs(x.k)},h('b',{},lname(x)),h('span',{class:'bad'},lval(x.last.l)),h('small',{},`${flagT(x.last.f)} · ${w.normB}: ${num2(tr(x.last.l[3]||'—'))} · ${dl(x.last.r)}`)),x.m?explain(x.m,x.last.f):null)),all.length?p(w.labNote,'note'):null];}
  put(bar(addBtn({t:'lab'})),two(left,right));}

/* ---------- прививки ---------- */
function vax(){const w=W();if(!PLAN.length){put(bar(addBtn({t:'vac'})),h('div',{class:'alist'},p(w.vaxNo[P.kind]||w.vaxOther),VREC.length?recs(VREC.slice().reverse()):null));return;}
  const c=check(),tb=table();
  put(bar(addBtn({t:'vac'},w.mark)),h('div',{class:'alist'},
   h3(w.now),c.length?h('div',{class:'vnow'},c.map(i=>h('div',{class:'vc l'+i.lvl},h('b',{},i.n),p(i.x),btn(w.mark,()=>form({t:'vac',dx:i.n}))))):p(w.nowOk),p(w.nr,'note'),
   h3(w.table),h('div',{class:'vt'},tb.map(({v,g,cells})=>h('div',{class:'vr'},h('b',{},vn(v)),h('div',{},cells.map(c=>h('span',{class:c.rec?'ok':c.due<NOW?'no':'','data-n':c.i+1},h('i',{},c.rec?dl(c.rec):c.due<NOW?w.norec:fmt(c.due)),h('small',{},c.rec?w.done:w.due(fmt(c.due))))),g.slice(cells.length).map(r=>h('span',{class:'ok'},h('i',{},dl(r)),h('small',{},w.done))))))),
   animal?null:[h3(w.extra),p(w.extraT)],p(animal?w.vaxSrcK[P.kind]||w.vaxSrcA:w.vaxSrcH,'note'),VREC.length?[h3(w.vaxHist),recs(VREC.slice().reverse())]:null));}

/* ---------- напоминания ---------- */
function rem(){const w=W(),au=auto(),sh=au.filter(a=>!hid().includes(a.key)),my=mine().sort((a,b)=>a.d<b.d?-1:1);
  const t=h('input',{type:'text',placeholder:w.remPh,'aria-label':w.remT}),d=h('input',{type:'date','aria-label':w.date,value:TODAY,min:TODAY}),rp=h('select',{'aria-label':w.repeat},[['',w.rep0],['1',w.rep1],['3',w.rep3],['12',w.rep12]].map(([v,n])=>h('option',{value:v},n)));
  const add=()=>{if(!t.value.trim()||!d.value){t.focus();return;}mine().push({uid:uid(),n:t.value.trim(),d:d.value,rep:rp.value});keep();badge();rem();};
  t.addEventListener('keydown',e=>e.key==='Enter'&&add());
  const all=[...sh,...my.map(r=>({...r}))];
  const row=(n,x,l,b)=>h('div',{class:'vc l'+l},h('b',{},n),x?p(x):null,h('div',{class:'vb'},b));
  put(bar(all.length?btn(w.calAll,()=>export_ics(all)):null),h('div',{class:'alist'},
   h3(w.auto),sh.length?h('div',{class:'vnow'},sh.map(a=>row(a.n,a.x,a.lvl,[btn(L().details,a.go),btn(w.cal,()=>export_ics([a])),btn(w.hide,()=>{hid().push(a.key);keep();badge();rem();})]))):p(w.noRem),
   hid().length?btn(w.shown,()=>{store.hide[P.id]=[];keep();badge();rem();},'btn more'):null,
   h3(w.my),h('div',{class:'af rf'},t,d,rp,btn(w.addRem,add)),
   my.length?h('div',{class:'vnow'},my.map(r=>row(r.n,(r.d===TODAY?w.today:r.d<TODAY?w.past(fmt(ts(r.d))):fmt(ts(r.d)))+(r.rep?' · '+w['rep'+r.rep]:''),r.d<=TODAY?2:0,[btn(w.ok,()=>{let n=step(r,r.d);while(n&&n<=TODAY)n=step(r,n);store.rem[P.id]=n?mine().map(q=>q.uid===r.uid?{...q,d:n}:q):mine().filter(q=>q.uid!==r.uid);keep();badge();rem();}),btn(w.cal,()=>export_ics([r])),btn(w.del,()=>{store.rem[P.id]=mine().filter(q=>q.uid!==r.uid);keep();badge();rem();})]))):null,
   p(w.closed,'note')));}

/* ---------- добавление записи ---------- */
const addBtn=(pre,t)=>btn('+ '+(t||W().addR),()=>form(pre),'btn add');
const fld=(l,e)=>h('label',{class:'fl'},h('span',{},l),e);
function form(pre={}){const w=W(),l=L(),e={},old=pre.uid?pre:null;
  e.t=h('select',{},Object.entries(l.types).map(([v,n])=>h('option',{value:v,selected:v===(pre.t||'v')},n)));e.d=h('input',{type:'date',min:P.birth,max:TODAY,value:pre.d||TODAY});
  e.dx=h('input',{type:'text',placeholder:w.titlePh,value:pre.dx||''});e.x=h('textarea',{rows:2});e.who=h('input',{type:'text'});
  e.s=h('select',{},h('option',{value:''},w.none),Object.entries(l.sys).filter(([k])=>k!=='fem'||P.sex==='f').map(([v,n])=>h('option',{value:v},n[0])));
  e.rx=h('textarea',{rows:3,placeholder:w.rxPh});e.lab=h('textarea',{rows:3,placeholder:w.labPh});e.w=h('input',{type:'number',step:'any',min:'0'});e.h=h('input',{type:'number',step:'any',min:'0'});e.ac=h('input',{type:'checkbox'});
  if(old){e.x.value=old.x||'';e.who.value=old.who||'';e.s.value=old.s?.[0]||'';e.s.dataset.set=1;e.rx.value=(old.rx||[]).join('\n');e.lab.value=(old.lab||[]).map(a=>a.slice(0,4).join('; ').replace(/(; )+$/,'')).join('\n');e.w.value=old.w||'';e.h.value=old.h||'';e.ac.checked=!!old.acute;}
  const err=h('p',{class:'err',role:'alert'}),frx=fld(w.rx,e.rx),flab=fld(w.lab,e.lab),fac=h('label',{class:'fc'},e.ac,w.acute);
  const vis=()=>{const t=e.t.value;frx.hidden=!/^(v|rx|dx)$/.test(t);flab.hidden=t!=='lab';fac.hidden=!/^(v|dx)$/.test(t);if(!e.s.dataset.set)e.s.value={vac:'inf',lab:'blood',al:'skin'}[t]||'';};
  e.t.onchange=vis;e.s.onchange=()=>e.s.dataset.set=1;vis();
  const ok=close=>{const d=e.d.value,dx=e.dx.value.trim();if(!d||d<P.birth||d>TODAY){err.textContent=w.needDate;return;}const rx=frx.hidden?[]:e.rx.value.split('\n').map(s=>s.trim()).filter(Boolean);if(!dx&&!rx.length){err.textContent=w.needTitle;return;}
    const lab=flab.hidden?[]:e.lab.value.split('\n').map(s=>s.split(';').map(q=>q.trim())).filter(a=>a[0]&&a[1]).map(a=>{const v=/^[<>≤≥]?\s*-?\d+([.,]\d+)?$/.test(a[1])?n0(a[1]):null,g=/^(\d+(?:[.,]\d+)?)\s*[–—-]\s*(\d+(?:[.,]\d+)?)$/.exec(a[3]||'');return[a[0],a[1],a[2]||'',a[3]||'',v,g?[n0(g[1]),n0(g[2])]:null,0];});
    const r={uid:old?.uid||uid(),t:e.t.value,d,dx:dx||(l.types[e.t.value]),x:e.x.value.trim(),s:e.s.value?[e.s.value]:[]};if(e.who.value.trim())r.who=e.who.value.trim();if(rx.length)r.rx=rx;if(lab.length)r.lab=lab;if(+e.w.value)r.w=+e.w.value;if(+e.h.value)r.h=+e.h.value;if(!fac.hidden&&e.ac.checked)r.acute=1;
    const was=store.add[P.id]||[];store.add[P.id]=old?was.map(q=>q.uid===old.uid?r:q):[...was,r];if(!save()){store.add[P.id]=was;err.textContent=noSave();return;}reload();close();};
  modal(old?w.editR:w.addR,[h('div',{class:'f2'},fld(w.type,e.t),fld(w.date,e.d)),fld(w.title,e.dx),fld(w.text,e.x),h('div',{class:'f2'},fld(w.sys,e.s),fld(w.doc,e.who)),frx,flab,h('div',{class:'f2'},fld(w.weight,e.w),fld(w.height,e.h)),fac,err],c=>[btn(w.cancel,c),btn(w.save,()=>ok(c),'btn pri')]);e.dx.focus();}
const reload=()=>{try{sessionStorage.setItem('personality-go',X.where());}catch{}B.restart();};
const delBtn=r=>{let a=0;const b=btn(W().del,()=>{if(!a){a=1;b.textContent=W().sure;return;}store.add[P.id]=(store.add[P.id]||[]).filter(q=>q.uid!==r.uid);keep();reload();});return h('div',{class:'vb'},btn(W().editR,()=>form(store.add[P.id].find(q=>q.uid===r.uid))),b);};

/* ---------- профили ---------- */
const pname=q=>q.name||W().me;
function profile(q){const w=W(),nw=!q,e={n:h('input',{type:'text',value:q?.name||'',placeholder:q?.id==='main'?w.me:''}),b:h('input',{type:'date',max:TODAY,min:'1900-01-01',value:q?.birth||''}),k:h('select',{},Object.entries(w.kinds).filter(([k])=>q?.id!=='main'||(q.kind==='human')===(k.length===1)).map(([v,n])=>h('option',{value:v,selected:q&&(q.kind==='human'?q.sex:q.kind)===v},n)))};
  const err=h('p',{class:'err',role:'alert'});if(q?.id==='main')e.b.disabled=true;
  const ok=c=>{const n=e.n.value.trim(),k=e.k.value,o={name:n,birth:e.b.value,kind:k.length===1?'human':k,sex:k.length===1?k:''};if(q?.id==='main'){store.main={name:n,...(k.length===1?{sex:k}:{kind:k})};}else{if(!n||!o.birth||o.birth>TODAY||o.birth<'1900'){err.textContent=w.needName;return;}if(nw){o.id='p'+uid();store.list.push(o);store.cur=o.id;}else Object.assign(store.list.find(x=>x.id===q.id),o);}
    if(!save()){err.textContent=noSave();return;}reload();c();};
  let a=0;const rm=q&&q.id!=='main'?btn(w.del,()=>{if(!a){a=1;rm.textContent=w.sure;return;}store.list=store.list.filter(x=>x.id!==q.id);for(const m of['add','rem','hide'])delete store[m][q.id];if(store.cur===q.id)store.cur='main';keep();reload();}):null;
  modal(nw?w.addP:w.editP,[fld(w.kind,e.k),fld(w.name,e.n),fld(w.birth,e.b),err],c=>[rm,btn(w.cancel,c),btn(nw?w.create:w.save,()=>ok(c),'btn pri')]);e.n.focus();}
function who(){const w=W();let d;const count=()=>store.list.length+Object.values(store.add).reduce((s,a)=>s+a.length,0);
  const inp=h('input',{type:'file',accept:'.json,application/json',hidden:true,onchange:async()=>{const f=inp.files[0];if(!f)return;let o;try{o=JSON.parse(await f.text());if(o.app!=='personality'||!Array.isArray(o.data?.list))throw 0;}catch{alert2(w.impBad);return;}
    const go=()=>{for(const k of['cur','list','add','rem','hide','main','rot'])if(o.data[k]!==undefined)store[k]=o.data[k];keep();reload();};
    count()?modal(w.imp,[p(w.impAsk(count()))],c=>[btn(w.cancel,c),btn(w.imp,go,'btn pri')]):go();}});
  d=modal(w.who,[h('div',{class:'menu'},people().map(q=>h('div',{class:'pr'},mi(pname(q),q.kind==='human'?'':w.kinds[q.kind],q.id===P.id,()=>{if(q.id===P.id)return d.close();store.cur=q.id;keep();reload();}),btn('✎',()=>{d.close();profile(q);},'btn ed')))),btn('+ '+w.addP,()=>{d.close();profile();},'btn add'),h3(w.lk),B.locked||B.closed?[B.locked?p(w.lkOn,'note'):null,B.closed&&!B.skip?p(w.ownOn,'note'):null]:p(w.lkT,'note'),h('div',{class:'vb'},B.closed?btn(w.lkNow,B.lock):null,btn(B.locked?w.lkRe:w.lkB,()=>{d.close();lock();}),B.locked?btn(w.lkOff,()=>{d.close();unlock();}):null),p(w.local+(B.closed?' '+w.expN:''),'note'),h('div',{class:'vb'},btn(w.exp,()=>file(`personality-${TODAY}.json`,'application/json',JSON.stringify({app:'personality',v:1,data:store}))),btn(w.imp,()=>inp.click()),inp)],c=>[btn(w.close,c)]);
  $$('.ed',d).forEach(b=>b.setAttribute('aria-label',w.editP));}

/* ---------- пароль на медкарту: собрать закрытый или открытый файл ---------- */
function lock(){const w=W();if(!B.able())return alert2(w.lkNo);const a=h('input',{type:'password',autocomplete:'new-password'}),b=h('input',{type:'password',autocomplete:'new-password'}),err=h('p',{class:'err',role:'alert'}),st=p('','note');let busy=0;
  const go=async(x,c)=>{if(busy)return;err.textContent='';if(a.value.length<10){err.textContent=w.pwS;return a.focus();}if(a.value!==b.value){err.textContent=w.pwD;return b.focus();}busy=1;x.disabled=true;
    try{const f=await B.seal(a.value,(i,n)=>{st.textContent=w.lkP(i,n);return new Promise(r=>setTimeout(r));});file(w.fLock,'',f);c();modal(w.lk,[p(w.lkOk(w.fLock)),p(w.lkF),B.locked?null:p(w.lkOk2,'note')],c=>[btn(w.close,c)]);}catch(e){console.warn(e);err.textContent=w.lkErr;st.textContent='';x.disabled=false;busy=0;}};
  modal(B.locked?w.lkRe:w.lkB,[p(B.locked?w.lkReD:w.lkD),h('div',{class:'warn'},p(w.lkF)),fld(w.pw+'. '+w.pwS,a),fld(w.pw2,b),err,st],c=>{const x=btn(w.lkGo,()=>go(x,c),'btn pri');b.addEventListener('keydown',e=>e.key==='Enter'&&go(x,c));return[btn(w.cancel,c),x];});a.focus();}
function unlock(){const w=W(),err=h('p',{class:'err',role:'alert'});modal(w.lkOff,[p(w.lkOffD),err],c=>[btn(w.cancel,c),btn(w.lkOff,async e=>{const x=e.currentTarget;x.disabled=true;try{const f=await B.plain();if(!B.skip)await B.open();file(w.fOpen,'',f);c();modal(w.lk,[p(w.lkOffOk(w.fOpen))],c=>[btn(w.close,c)]);}catch(e){console.warn(e);err.textContent=w.lkErr;x.disabled=false;}},'btn pri')]);}

/* ---------- быстрый поиск ---------- */
let hays=null;
function find(q0=''){const w=W();if($('dialog[open]'))return;hays??=REC.map(r=>({r,t:norm(X.hay(r)+' '+(r.rx||[]).flatMap(s=>drugsIn(s)||[]).map(d=>`${d.n} ${d.ru} ${d.en} ${d.zh||''}`).join(' '))}));
  const inp=h('input',{type:'search',placeholder:w.findPh,'aria-label':w.find,value:q0}),out=h('div',{class:'fo'});let d;
  const shut=()=>d.close(),go=f=>()=>{d.close();X.open();f();};
  const it=(n,s,f,bad)=>h('button',{class:'fi',onclick:go(f)},h('b',{},n),h('span',{class:bad?'bad':''},s||''));
  const sec=(t,a)=>a.length?[h3(t,a.length>1?a.length:null),a]:null;
  const stems=s=>norm(s).split(/[\s,]+/).filter(Boolean).map(x=>/^[а-я]{5,}$/.test(x)?x.replace(/(ами|ями|ов|ев|ах|ях|ой|ей|ом|ем|ами|ая|ое|ые|ый|ий|а|я|о|е|ы|и|у|ю|ь)$/,''):x);
  const run=()=>{const k=stems(inp.value),hit=s=>{const n=norm(s);return k.every(x=>n.includes(x));};let o;
    if(!k.length){const bl=REC.flatMap(r=>(r.lab||[]).filter(l=>/^(группа крови|резус|blood group|blood type|血型)/i.test(l[0])).map(l=>l[1])).slice(-2).join(', '),lv=REC.filter(r=>r.t==='v'&&r.ts!=null).pop(),rm=[];for(const o of RX.slice().reverse())for(const x of o.a.slice(0,1))if(!rm.includes(x)&&rm.length<6)rm.push(x);
      const al=[...new Set(ALD.map(a=>dn(a.d)))];
      o=[h3(w.quick),h('div',{class:'fq'},it(w.alN,[...al,...ALG.filter(r=>!ALD.some(a=>a.r===r)).map(r=>tr(r.dx))].join('; ')||w.noAl,()=>X.page('meds'),ALG.length),bl?it(w.blood,tr(bl),()=>X.archive('rh')):null,lv?it(w.last,`${dl(lv)} · ${tr(lv.dx||lv.x||'')}`,()=>X.archive(lv.dl&&dl(lv))):null,LAB.size?it(w.labs,`${w.lastLabs}: ${outs().length}`,()=>X.page('labs'),outs().length):null,it(w.vax,check().filter(c=>c.lvl).map(c=>c.n).join(', ')||w.nowOk,()=>X.page('vax')),it(w.rem,active().length+'',()=>X.page('rem'))),rm.length?[h3(w.medTab),h('div',{class:'chips'},rm.map(x=>h('button',{class:'chip',onclick:go(()=>X.page('meds',x.id))},dn(x))))]:null];}
    else{const md=[...MED.values()].filter(m=>hit(`${m.d.n} ${m.d.ru} ${m.d.en} ${m.d.zh||''} ${GROUPS[m.d.g].join(' ')}`)).sort((a,b)=>b.k.length-a.k.length),lb=[...LAB.values()].filter(x=>hit(`${x.n} ${x.m&&x.m.id!=='alg'?x.m.t.ru[0]+' '+x.m.t.en[0]+' '+x.m.t.zh[0]:''}`)).sort((a,b)=>b.last.r.ts-a.last.r.ts),vx=PLAN.filter(v=>v.re.test(inp.value.trim())||hit(Object.values(v.t).join(' ')+' '+C.ru.vax+' '+C.en.vax+' '+C.zh.vax)),rc=hays.filter(x=>k.every(q=>x.t.includes(q))).map(x=>x.r).reverse();
      const dp=X.papers().search(inp.value).slice(0,12).map(d=>h('button',{class:'fi',onclick:()=>{shut();d.go();}},h('b',{},d.n),h('span',{class:d.bad?'bad':''},d.s)));
      const tb=[['meds',w.meds],['labs',w.labs],['vax',w.vax],['rem',w.rem]].filter(x=>hit(x[1]));
      o=[sec(w.tabsT,tb.map(([m,n])=>it(n,'',()=>X.page(m)))),sec(w.meds,md.slice(0,8).map(m=>it(dn(m.d),`${w.times(m.k.length)} · ${dl(m.k[m.k.length-1].r)}`+(reacts(m.d).length?' · '+w.alN.toLowerCase():''),()=>X.page('meds',m.d.id),reacts(m.d).length))),sec(w.labs,lb.slice(0,8).map(x=>it(lname(x),`${lval(x.last.l)} · ${dl(x.last.r)}`,()=>X.page('labs',x.k),x.last.f))),sec(w.vax,vx.map(v=>{const g=got(v);return it(vn(v),g.length?g.map(r=>dl(r)).join(', '):w.norec,()=>X.page('vax'));})),dp.length?[h3(X.papers().W().docs,dp.length>1?dp.length:null),dp]:null,rc.length?[h3(w.records,rc.length),recs(rc,20)]:null].filter(Boolean);
      if(!o.length)o=[p(w.nothing)];if(!X.papers().unlocked())o.push(p(X.papers().W().lockF,'note'));}
    out.replaceChildren(...flat(o));};
  let tm;inp.oninput=()=>{clearTimeout(tm);tm=setTimeout(run,90);};
  d=h('dialog',{class:'fnd','aria-label':w.find},h('div',{class:'fh'},inp,btn(w.close,()=>d.close())),out);document.body.append(d);d.addEventListener('close',()=>d.remove());
  inp.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key==='ArrowDown'){clearTimeout(tm);run();const b=$('.fo button',d);if(e.key==='Enter'&&inp.value.trim())b?.click();else b?.focus();e.preventDefault();}});
  d.addEventListener('click',e=>{if(e.target===d)d.close();});run();d.showModal();inp.focus();}
addEventListener('keydown',e=>{if((e.ctrlKey||e.metaKey)&&e.code==='KeyK'||e.key==='/'&&!/INPUT|SELECT|TEXTAREA/.test(e.target.tagName)){e.preventDefault();find();}});

/* ---------- подсказка в таблице анализа ---------- */
const labCell=(r,l,tr1)=>{const m=labOf(l[0],l[2],r.dx);if(!m)return[tr(l[0])];return[tr(l[0]),' ',h('button',{class:'qm','aria-label':W().explain,title:W().explain,'aria-expanded':'false',onclick:e=>{const b=e.currentTarget,x=b.closest('tr'),n=x.nextElementSibling;if(n?.classList.contains('ex')){n.remove();b.setAttribute('aria-expanded','false');}else{x.after(h('tr',{class:'ex'},h('td',{colspan:3},explain(m,flag(l)))));b.setAttribute('aria-expanded','true');}}},'?')];};
const VIEW={meds,labs,vax,rem};
function texts(){const w=W();$$('[data-w]').forEach(e=>e.textContent=w[e.dataset.w]);$$('.find').forEach(e=>{e.title=w.find+' (Ctrl+K)';});$$('.whob').forEach(e=>{e.textContent=pname(people().find(q=>q.id===P.id)||P);e.title=w.who;});badge();}
$$('.find').forEach(b=>b.onclick=()=>find());$$('.whob').forEach(b=>b.onclick=who);
return{ui:{btn,h3,p,two,mi,modal,fld,bar},export_ics,VIEW,texts,find,form,addBtn,delBtn,labCell,flag,W,alRx:alAny,_:{check,auto,endOf,RX,MED,LAB,ALD,export_ics,outs,reacts}};}
