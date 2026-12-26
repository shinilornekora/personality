// Раздел «Документы»: категории, карточки, файлы и сроки. Содержимое хранит vault.js, здесь только экран.
import * as V from './vault.js';
import {D,CATS} from './papers-i18n.mjs';
import {P,people,TODAY,isoDay} from './profiles.js';
const DAY=864e5,MAX=200*1048576,IDLE=10*60e3,BK='personality-vault-copy';
const IMG=/^image\/(png|jpe?g|webp|gif|avif|bmp|svg\+xml)$/;
const GUESS=[['id',/паспорт|снилс|свидетельств|загран|\bвод\b|водительск|passport|\bid\b|birth cert|licen[cs]e|护照|身份证|驾照/i],['money',/инн|налог|банк|выписк|\bкарт[аы]\b|полис|страхов|ндфл|tax|bank|insur|statement|税|银行|保险/i],['edu',/диплом|аттестат|егэ|сертификат|студенч|diploma|certificate|degree|文凭|证书|成绩/i],['work',/трудов|резюме|оффер|работ|resume|\bcv\b|offer|employ|简历|劳动/i],['home',/аренд|квартир|егрн|птс|стс|осаго|ипотек|rent|lease|mortgage|租|房/i],['deal',/договор|чек|квитанц|гарант|contract|receipt|invoice|warranty|合同|发票|收据/i],['acc',/аккаунт|подписк|логин|google|apple|telegram|steam|github|account|subscription|账号|订阅/i],['web',/профиль|публикац|канал|сайт|архив данных|takeout|website|profile|blog|网站|主页/i]];
const guess=s=>(GUESS.find(g=>g[1].test(s))||['other'])[0];
const norm=s=>String(s||'').toLowerCase().replace(/ё/g,'е');
const typ=f=>f.type||(/\.pdf$/i.test(f.name)?'application/pdf':'application/octet-stream');
const mb=n=>n>1048576?(n/1048576).toFixed(1)+' MB':Math.max(1,Math.round(n/1024))+' KB';

export function makePapers(X){const{h,$,ui,fmt,ts,viewer}=X,{btn,h3,p,two,mi,modal,fld,bar}=ui,W=()=>D[X.lang()],host=$('#papers');
const live=new Set(),burls=new Set();let list=[],bad=0,cat='',q='',openId=null,has=null,timer=0;const urls=new Set();
const active=()=>X.active();
const wipe=()=>{urls.forEach(u=>URL.revokeObjectURL(u));urls.clear();};
const url=b=>{const u=URL.createObjectURL(b);urls.add(u);return u;};
function lock(){V.lock();list=[];openId=null;q='';wipe();clearTimeout(timer);document.querySelectorAll('dialog[open]').forEach(d=>d.close());if(active())render();fresh();burls.forEach(u=>URL.revokeObjectURL(u));burls.clear();}
const fresh=()=>live.forEach(f=>f());
const poke=()=>{if(!V.unlocked())return;clearTimeout(timer);timer=setTimeout(lock,IDLE);};
for(const e of['pointerdown','keydown','wheel'])addEventListener(e,poke,{passive:true,capture:true});
const load=async()=>{const r=await V.items();list=r.list.sort((a,b)=>b.at-a.at);bad=r.bad;poke();fresh();};
const copyAt=()=>{try{return JSON.parse(localStorage.getItem(BK))||{};}catch{return{};}},mark=o=>{try{localStorage.setItem(BK,JSON.stringify({...copyAt(),...o}));}catch{}};
const who=id=>{const x=people().find(a=>a.id===id);return x?x.name||X.me():'';};
const left=i=>i.until?(ts(i.until)-ts(TODAY))/DAY:null;
const exp=i=>left(i)<0?W().exp(fmt(ts(i.until))):W().till(fmt(ts(i.until)));
const pass=(l,ac)=>h('input',{type:'password',autocomplete:ac,'aria-label':l});
const say=e=>e.message==='password'?W().bad:e.message==='format'?W().rsBad:W().err;
const busy=async(b,err,f)=>{const t=b.textContent;b.disabled=true;b.textContent=W().wait;err.textContent='';try{await f();}catch(e){err.textContent=say(e);}finally{b.disabled=false;b.textContent=t;}};

/* ---------- вход ---------- */
function gate(done=render,box=0){const w=W(),err=h('p',{class:'err',role:'alert'}),a=pass(w.pw,has?'current-password':'new-password'),b=has?null:pass(w.pw2,'new-password');
  const go=h('button',{class:'btn pri',type:'submit'},has?w.unB:w.mkB);
  const f=h('form',{class:'gate',onsubmit:e=>{e.preventDefault();if(!has){if(a.value.length<10){err.textContent=w.pwS;return a.focus();}if(a.value!==b.value){err.textContent=w.pwD;return b.focus();}}
    busy(go,err,async()=>{await(has?V.unlock:V.create)(a.value);has=true;await load();done();}).then(()=>{if(!V.unlocked())a.select();});}},
    box?null:h('h2',{},has?w.un:w.mk),has?null:p(w.mkT),fld(w.pw+(has?'':'. '+w.pwS),a),b?fld(w.pw2,b):null,err,h('div',{class:'vb'},go,box?null:btn(w.rs,restore)),has?p(w.idle,'note'):null);
  if(box)return f;f.querySelector('.vb .btn:last-child').type='button';host.replaceChildren(f);a.focus({preventScroll:true});}

/* ---------- список ---------- */
const hit=(i,s)=>{const t=norm([i.title,i.num,i.note,i.link,who(i.who),i.until,i.iss,...[D.ru,D.en,D.zh].map(d=>d.cats[i.cat]),...i.files.map(f=>f.name)].join(' '));return norm(s).split(/\s+/).filter(Boolean).every(x=>t.includes(x));};
const copy=(b,s)=>navigator.clipboard.writeText(s).then(()=>{b.textContent=W().copied;setTimeout(()=>b.textContent=W().copy,1500);}).catch(()=>{});
const save=(b,n)=>{const a=h('a',{href:url(b),download:n});document.body.append(a);a.click();a.remove();};
async function show(i,f,err){try{
  if(IMG.test(f.type)){const l=i.files.filter(x=>IMG.test(x.type)),s=[];for(const x of l)s.push({name:x.name,src:url(await V.read(x))});viewer(s,l.indexOf(f));return;}
  const b=await V.read(f);if(f.type==='application/pdf'&&window.open(url(b),'_blank'))return;save(b,f.name);}catch{err.textContent=W().rErr;}}
const ics=i=>X.ics([{uid:i.id,n:W().ev(i.title),d:isoDay(new Date(Math.max(Date.now(),ts(i.until)-30*DAY))),x:exp(i)}]);
function card(i){const w=W(),d=left(i),on=openId===i.id,err=h('p',{class:'err',role:'alert'});
  const sub=[w.cats[i.cat],people().length>1?who(i.who):null,i.num,i.files.length?w.fn(i.files.length):null].filter(Boolean).join(' · ');
  const e=h('div',{class:'rec'+(on?' open':'')},h('button',{class:'rh ph1','aria-expanded':on+'',onclick:()=>{openId=on?null:i.id;render(1);}},h('span',{class:'rt'},i.title,h('small',{},sub)),d!=null&&d<90?h('span',{class:'bad'},exp(i)):null));
  if(on){const fs=h('div',{class:'docs'});for(const f of i.files){const b=h('button',{class:IMG.test(f.type)?'dth':'btn','aria-label':w.open+': '+f.name,title:f.name,onclick:()=>show(i,f,err)},IMG.test(f.type)?'':f.name+' · '+mb(f.size));if(IMG.test(f.type))V.read(f).then(x=>b.append(h('img',{src:url(x),alt:f.name}))).catch(()=>err.textContent=w.rErr);fs.append(h('div',{class:'pf'},b,btn(w.dl,()=>V.read(f).then(x=>save(x,f.name)).catch(()=>err.textContent=w.rErr))));}
    let a=0;const rm=btn(w.del,()=>{if(!a){a=1;rm.textContent=w.sure;return;}V.remove(i).then(async()=>{mark({ch:1});openId=null;await load();render(1);}).catch(()=>err.textContent=w.err);});
    const href=/^https?:\/\//i.test(i.link||'')?i.link:null;
    e.append(h('div',{class:'rb'},i.num?h('p',{class:'pn'},h('b',{},i.num),btn(w.copy,ev=>copy(ev.currentTarget,i.num))):null,i.iss?p(`${w.iss}: ${fmt(ts(i.iss))}`):null,i.until?p(exp(i)):null,i.link?h('p',{},href?h('a',{href,target:'_blank',rel:'noopener noreferrer'},i.link):i.link):null,i.note?h('p',{class:'pre'},i.note):null,i.files.length?fs:null,err,h('div',{class:'vb'},btn(w.edit,()=>form(i)),i.until&&d>=0?btn(w.cal,()=>ics(i)):null,rm)));}
  return e;}
function rows(){const w=W(),a=list.filter(i=>(!cat||i.cat===cat)&&(!q||hit(i,q)));if(!list.length)return[h3(w.empty),p(w.emptyT)];
  const s=!cat&&!q?list.filter(i=>left(i)!=null&&left(i)<90).sort((x,y)=>left(x)-left(y)):[];
  return[s.length?[h3(w.soon),h('div',{class:'vnow'},s.map(i=>h('div',{class:'vc l'+(left(i)<0?2:1)},h('b',{},i.title),p(exp(i)),h('div',{class:'vb'},btn(w.open,()=>{openId=i.id;render(1);host.querySelector('.rec.open')?.scrollIntoView({block:'nearest'});}),left(i)>=0?btn(w.cal,()=>ics(i)):null))))]:null,h3(cat?w.cats[cat]:w.all,w.n(a.length)),a.length?h('div',{class:'recs'},a.map(card)):p(w.none)].flat(2).filter(Boolean);}
function render(keep){const w=W();if(!V.able())return host.replaceChildren(p(w.no));if(!V.unlocked()){if(has==null){V.exists().then(x=>{has=x;if(active())render();}).catch(()=>host.replaceChildren(p(w.no)));return;}return gate();}
  const top=keep&&host.querySelector('.cr')?.scrollTop;wipe();const c=copyAt();
  const inp=h('input',{type:'search',placeholder:w.find,'aria-label':w.find,oninput:e=>{q=e.target.value;host.querySelector('.cr').replaceChildren(...rows());}});inp.value=q;
  const L=[mi(w.all,list.length,!cat,()=>{cat='';render();}),[...CATS,...(list.some(i=>i.cat==='med')?['med']:[])].map(k=>mi(w.cats[k],list.filter(i=>i.cat===k).length,cat===k,()=>{cat=k;render();})),mi(w.health,X.medical(),0,X.toHealth),
    h3(w.set),p(!c.at?w.bkNo:c.ch?w.bkOld+' '+w.bkOk(fmt(ts(c.at))):w.bkOk(fmt(ts(c.at))),'note'),h('div',{class:'vb'},btn(w.bk,backup,!c.at||c.ch?'btn pri':'btn'),btn(w.rs,restore),btn(w.re,repass)),p(w.idle,'note')];
  host.replaceChildren(...[bar(btn('+ '+w.add,()=>form(null),'btn add'),inp,btn(w.lock,lock)),bad?h('div',{class:'warn'},w.badN(bad)):null,two(L.flat(),rows())].filter(Boolean));if(top)host.querySelector('.cr').scrollTop=top;}

/* ---------- карточка ---------- */
function form(i,files=[]){const w=W(),nw=!i,e={},t=(v,o={})=>{const x=h('input',{type:'text',...o});x.value=v||'';return x;};let fs=[],keep=i?[...i.files]:[],set=!nw;
  e.t=t(i?.title,{placeholder:w.titlePh});e.c=h('select',{},[...CATS,...((i?.cat||cat)==='med'?['med']:[])].map(k=>h('option',{value:k,selected:k===(i?.cat||cat||'other')},w.cats[k])));e.w=h('select',{},people().map(x=>h('option',{value:x.id,selected:x.id===(i?.who||P.id)},x.name||X.me())));
  e.n=t(i?.num,{autocomplete:'off'});e.i=t(i?.iss,{type:'date'});e.u=t(i?.until,{type:'date'});e.l=t(i?.link,{placeholder:'https://'});e.x=h('textarea',{rows:2,placeholder:w.notePh});e.x.value=i?.note||'';
  const err=h('p',{class:'err',role:'alert'}),box=h('div',{class:'pfl'}),each=h('input',{type:'checkbox'}),el=h('label',{class:'fc'},each,w.each),pick=h('input',{type:'file',multiple:true,hidden:true,onchange:()=>{addF([...pick.files]);pick.value='';}});
  const auto=()=>{if(!set&&!cat)e.c.value=guess(e.t.value+' '+fs.map(f=>f.name).join(' '));};
  const draw=()=>{box.replaceChildren(...[...keep.map(f=>[f,()=>keep=keep.filter(x=>x!==f)]),...fs.map(f=>[f,()=>fs=fs.filter(x=>x!==f)])].map(([f,rm])=>h('div',{},h('span',{},f.name+' · '+mb(f.size)),h('button',{class:'btn','aria-label':w.del+': '+f.name,onclick:()=>{rm();draw();}},'✕'))));el.hidden=!nw||fs.length<2;};
  const addF=a=>{const big=a.filter(f=>f.size>MAX);err.textContent=big.length?w.big(big.map(f=>f.name).join(', ')):'';fs.push(...a.filter(f=>f.size<=MAX));if(nw&&!e.t.value&&fs.length===1)e.t.value=fs[0].name.replace(/\.[^.]+$/,'');auto();draw();};
  e.c.onchange=()=>set=true;e.t.oninput=auto;
  const ok=(b,close)=>{const title=e.t.value.trim();if(!title&&!fs.length){err.textContent=w.needT;return e.t.focus();}
    busy(b,err,async()=>{const base={...(i?.rec?{rec:i.rec}:{}),cat:e.c.value,who:e.w.value,num:e.n.value.trim(),iss:e.i.value,until:e.u.value,link:e.l.value.trim(),note:e.x.value.trim()},rec=[],data=[];
      for(const f of fs){const id=V.newId();rec.push({id,name:f.name,type:typ(f),size:f.size});data.push({id,data:await f.arrayBuffer()});}
      const at=Date.now(),its=nw&&each.checked&&!el.hidden?rec.map((f,k)=>({...base,id:V.newId(),at:at-k,title:f.name.replace(/\.[^.]+$/,''),cat:set||cat?base.cat:guess(f.name),files:[f]})):[{...base,id:i?.id||V.newId(),at:i?.at||at,title:title||fs[0].name.replace(/\.[^.]+$/,''),files:[...keep,...rec]}];
      await V.put(its,data,i?i.files.filter(f=>!keep.includes(f)).map(f=>f.id):[]);mark({ch:1});openId=its.length===1?its[0].id:null;await load();close();if(active())render(1);});};
  modal(nw?w.add:w.edit,[fld(w.title,e.t),h('div',{class:'f2'},fld(w.cat,e.c),people().length>1?fld(w.who,e.w):null),fld(w.num,e.n),h('div',{class:'f2'},fld(w.iss,e.i),fld(w.until,e.u)),fld(w.link,e.l),fld(w.note,e.x),h('div',{class:'fl'},h('span',{},w.files),box,h('div',{class:'vb'},btn(w.pick,()=>pick.click()),pick),p(w.drop,'note')),el,p(w.pwNote,'note'),err],c=>[btn(w.cancel,c),btn(w.save,ev=>ok(ev.currentTarget,c),'btn pri')]);
  if(files.length)addF(files);else draw();e.t.focus();form.add=addF;}
addEventListener('dragover',e=>{if(active()&&e.dataTransfer?.types.includes('Files'))e.preventDefault();});
addEventListener('drop',e=>{const f=[...(e.dataTransfer?.files||[])];if(!active()||!f.length)return;e.preventDefault();if(!V.unlocked())return;const d=$('dialog[open]');if(!d)form(null,f);else if(d.querySelector('.pfl'))form.add(f);});

/* ---------- файлы при своих записях о здоровье: лежат в этом же хранилище, поле rec указывает на запись ---------- */
function recBox(r,title){const box=h('div',{class:'rfs'}),err=h('p',{class:'err',role:'alert'});if(!V.able())return box;
  const add=fs=>{const w=W(),big=fs.filter(f=>f.size>MAX);err.textContent=big.length?w.big(big.map(f=>f.name).join(', ')):'';fs=fs.filter(f=>f.size<=MAX);if(!fs.length)return;const pick=box.querySelector('.btn.att');
    busy(pick,err,async()=>{const old=list.find(i=>i.rec===r.uid),rec=[],data=[];for(const f of fs){const id=V.newId();rec.push({id,name:f.name,type:typ(f),size:f.size});data.push({id,data:await f.arrayBuffer()});}
      await V.put([old?{...old,files:[...old.files,...rec]}:{id:V.newId(),at:Date.now(),title,cat:'med',who:P.id,iss:r.d,num:'',until:'',link:'',note:'',rec:r.uid,files:rec}],data);mark({ch:1});await load();});};
  const draw=()=>{const w=W();if(box.wasIn&&!box.isConnected){live.delete(draw);return;}if(box.isConnected)box.wasIn=1;
    if(!V.unlocked()){box.replaceChildren(btn(w.attO,()=>{const ask=()=>{const d=modal(has?w.un:w.mk,[],c=>[btn(w.cancel,c)]);const f=gate(()=>d.close(),1);d.querySelector('.dlb').append(f);f.querySelector('input').focus();};has==null?V.exists().then(x=>{has=x;ask();}):ask();},'btn'),p(w.attN,'note'));return;}
    const its=list.filter(i=>i.rec===r.uid),fs=h('div',{class:'docs'}),inp=h('input',{type:'file',multiple:true,hidden:true,onchange:()=>{add([...inp.files]);}});
    for(const i of its)for(const f of i.files){const im=IMG.test(f.type),b=h('button',{class:im?'dth':'btn','aria-label':w.open+': '+f.name,title:f.name,onclick:()=>show(i,f,err)},im?'':f.name+' · '+mb(f.size));if(im)V.read(f).then(x=>{const u=URL.createObjectURL(x);burls.add(u);b.append(h('img',{src:u,alt:f.name}));}).catch(()=>err.textContent=w.rErr);fs.append(b);}
    box.replaceChildren(...[its.length?fs:null,err,h('div',{class:'vb'},btn(w.att,()=>inp.click(),'btn att'),its[0]?btn(w.attE,()=>form(its[0])):null),inp,its.length?null:p(w.attN,'note')].filter(Boolean));};
  live.add(draw);draw();return box;}

/* ---------- копия и пароль ---------- */
async function backup(){const w=W();try{const b=await V.backup();save(b,`personality-documents-${TODAY}.pvault`);mark({at:TODAY,ch:0});setTimeout(()=>active()&&render(1),1500);}catch{modal(w.bk,[p(w.err)],c=>[btn(w.close,c)]);}}
function restore(){const w=W(),inp=h('input',{type:'file',accept:'.pvault',onchange:()=>{const f=inp.files[0];if(!f)return;const a=pass(w.rsAsk,'current-password'),err=h('p',{class:'err',role:'alert'});
  const run=(b,c)=>busy(b,err,async()=>{const r=await V.restore(f,a.value);await r.apply();has=true;mark({at:TODAY,ch:0});await load();c();render();});
  modal(w.rs,[p(f.name),V.unlocked()?list.length?p(w.rsW(list.length)):null:has?p(w.rsWL):null,fld(w.rsAsk,a),err],c=>{const b=btn(w.rs,()=>run(b,c),'btn pri');a.addEventListener('keydown',e=>e.key==='Enter'&&run(b,c));return[btn(w.cancel,c),b];});a.focus();}});inp.click();}
function repass(){const w=W(),o=pass(w.old,'current-password'),a=pass(w.newP,'new-password'),b=pass(w.pw2,'new-password'),err=h('p',{class:'err',role:'alert'});
  modal(w.re,[fld(w.old,o),fld(w.newP+'. '+w.pwS,a),fld(w.pw2,b),err],c=>[btn(w.cancel,c),btn(w.save,ev=>{if(a.value.length<10)return void(err.textContent=w.pwS);if(a.value!==b.value)return void(err.textContent=w.pwD);busy(ev.currentTarget,err,async()=>{await V.repass(o.value,a.value);mark({ch:1});c();render(1);modal(w.re,[p(w.reOk)],z=>[btn(w.close,z)]);});},'btn pri')]);o.focus();}

return{render,lock,W,recBox,unlocked:V.unlocked,
  search:s=>V.unlocked()?list.filter(i=>hit(i,s)).map(i=>({n:i.title,s:[W().cats[i.cat],i.num,i.until?exp(i):null].filter(Boolean).join(' · '),bad:left(i)!=null&&left(i)<0,go:()=>{cat='';q='';openId=i.id;X.open();host.querySelector('.rec.open')?.scrollIntoView({block:'nearest'});}})):[]};}
