// Запуск. Само приложение лежит в #app обычным текстом или зашифрованным, снимки документов ниже в data-doc.
// Закрытый файл приложение делает само: оно собирает новый HTML из этого же скелета (см. seal).
// После пароля приложение работает во вложенном окне: так можно сменить профиль без повторного ввода, а ключ остаётся только в памяти.
import {able,rnd,imp,wrap,unwrap,pack,unpack,enc,dec,sealB,openB,b64,unb} from './crypt.js';
import {B18} from './boot-i18n.mjs';
const app=document.getElementById('app'),me=document.currentScript.textContent,LOCK=app.dataset.lock?JSON.parse(app.dataset.lock):null,KEY='personality-people',IDLE=15*60e3;
const skeleton=(()=>{const b=document.body.cloneNode(true);for(let n=b.querySelector('#app');n;){const x=n.nextSibling;n.remove();n=x;}return'<!doctype html><html lang="ru">'+document.head.outerHTML+b.outerHTML.replace(/<\/body>$/,'');})();
const ls=()=>{try{return localStorage.getItem(KEY);}catch{return null;}},parse=s=>{try{return JSON.parse(s)||{};}catch{return{};}};
const mine=t=>{const o=parse(t);return!!(o.list?.length||[o.add,o.rem].some(m=>Object.values(m||{}).some(a=>a.length)));};
const loaded=new Promise(ok=>document.readyState!=='loading'?ok():document.addEventListener('DOMContentLoaded',()=>ok(),{once:true}));
let js=LOCK?null:app.textContent,names=null,key=null; // главный ключ файла
let text=null,good=null,dk=null,dm=null,skip=false,chain=Promise.resolve(),failed=false,frame=null,timer=0; // добавленные записи и их ключ

/* ---------- снимки ---------- */
let map=null;
const index=()=>{const m=new Map();for(const e of document.querySelectorAll('script[data-doc]')){const k=names?names[e.dataset.doc]:e.dataset.doc;m.has(k)?m.get(k).push(e):m.set(k,[e]);}if(document.readyState!=='loading')map=m;return m;};
const bytes=e=>key?openB(key,'doc:'+e.dataset.doc,e.textContent):unb(e.textContent);

/* ---------- добавленные записи ---------- */
const store=async()=>localStorage.setItem(KEY,JSON.stringify({enc:1,k:dm,d:await sealB(dk,'own',enc(text))}));
async function newStore(pw){const raw=rnd(32);dm=pack(await wrap(raw,pw));dk=await imp(raw);raw.fill(0);await store();}
async function openStore(s,pw){const raw=await unwrap(unpack(s.k),pw);dk=await imp(raw);dm=s.k;good=text=dec(await openB(dk,'own',s.d));return raw;}
function save(o){if(skip)return false;const t=JSON.stringify(o);
  if(!dk){try{localStorage.setItem(KEY,t);good=text=t;return true;}catch{return false;}}
  text=t;chain=chain.then(store).then(()=>{good=t;}).catch(()=>{failed=true;text=good;});return true;}

/* ---------- новый файл ---------- */
const type=e=>e.dataset.type?` data-type="${e.dataset.type}"`:'';
const attr=s=>s.replace(/&/g,'&amp;').replace(/"/g,'&quot;');
const file=(tag,body,docs)=>new Blob([skeleton,`<script type="text/plain" id="app"${tag}>`,body,'</'+'script><script>',me,'</'+'script>\n',...docs,'</body></html>'],{type:'text/html'});
async function seal(pw,step=()=>{}){await loaded;const raw=rnd(32),k=await imp(raw),m=pack(await wrap(raw,pw));raw.fill(0);
  const E=[...document.querySelectorAll('script[data-doc]')],out=[],nm=E.map(e=>names?names[e.dataset.doc]:e.dataset.doc);
  for(let i=0;i<E.length;i++){out.push(`<script type="text/plain" data-doc="${i}"${type(E[i])}>${await sealB(k,'doc:'+i,await bytes(E[i]))}</`+'script>\n');if(i%20===0)await step(i,E.length);}
  return file(` data-lock='${JSON.stringify(m)}'`,await sealB(k,'app',enc(JSON.stringify({js,names:nm,own:skip?null:text}))),out);}
async function plain(){await loaded;const out=[];for(const e of document.querySelectorAll('script[data-doc]'))out.push(`<script type="text/plain" data-doc="${attr(names?names[e.dataset.doc]:e.dataset.doc)}"${type(e)}>${key?b64(await bytes(e)):e.textContent}</`+'script>\n');return file('',js,out);}

/* ---------- запуск ---------- */
const B={get locked(){return!!LOCK;},get closed(){return!!frame;},get skip(){return skip;},able,
  ready:()=>document.readyState!=='loading',whenReady:f=>loaded.then(f),
  pages:f=>f?((map||index()).get(f)||[]):[],src:async e=>`data:${e.dataset.type||'image/webp'};base64,`+(key?b64(await bytes(e)):e.textContent),
  read:()=>parse(text),save,seal,plain,
  open:async()=>{await chain;localStorage.setItem(KEY,text||'{}');dk=dm=null;}, // хранить записи снова без пароля
  lock:async()=>{await chain;location.reload();},
  restart:async()=>{await chain;if(failed){failed=false;B.onfail?.();return;}frame?show():location.reload();}};
function run(d,w){w.__B=B;const s=d.createElement('script');s.textContent=js;d.body.append(s);s.remove();}
function show(){const f=document.createElement('iframe');f.className='app';f.allow='fullscreen; clipboard-write';f.title='Personality';f.srcdoc=skeleton+'</body></html>';
  f.onload=()=>{run(f.contentDocument,f.contentWindow);f.contentWindow.focus();for(const e of['pointerdown','pointermove','keydown','wheel'])f.contentWindow.addEventListener(e,poke,{passive:true,capture:true});};
  if(frame)frame.replaceWith(f);else document.body.replaceChildren(...hide(),f);frame=f;poke();}
const hide=()=>[...document.querySelectorAll('#app,script[data-doc]')]; // разметку убираем, данные остаются
function poke(){clearTimeout(timer);timer=setTimeout(B.lock,IDLE);}

/** Экран пароля. ask(пароль) бросает ошибку, если не подошёл. */
function gate(kind,ask,other){const el=(t,a={},...c)=>{const e=document.createElement(t);for(const k in a)k in e&&typeof a[k]!=='string'?e[k]=a[k]:e.setAttribute(k,a[k]);e.append(...c);return e;};
  let lang=(()=>{try{const s=localStorage.getItem('personality-lang');if(B18[s])return s;}catch{}return(navigator.languages||[navigator.language]).map(l=>l.slice(0,2)).find(l=>B18[l])||'en';})();
  const host=el('main',{class:'lockp'}),inp=el('input',{type:'password',autocomplete:'current-password'});
  const draw=()=>{const w=B18[lang],f=kind==='own'?['oT','oP']:['t','p'],err=el('p',{class:'err',role:'alert'}),go=el('button',{class:'btn pri',type:'submit'},w.go);document.documentElement.lang=lang;
    const langs=el('div',{class:'lang'},...[['ru','RU'],['en','EN'],['zh','中文']].map(([id,n])=>el('button',{type:'button','aria-pressed':(id===lang)+'',onclick:()=>{lang=id;try{localStorage.setItem('personality-lang',id);}catch{}draw();}},n)));
    const form=el('form',{class:'gate',onsubmit:async e=>{e.preventDefault();if(!inp.value||go.disabled)return;go.disabled=true;go.textContent=w.wait;err.textContent='';try{await ask(inp.value);}catch(x){err.textContent=x.message==='password'?w.bad:w.broken;go.disabled=false;go.textContent=w.go;inp.select();}}},
      el('h1',{},'Personality'),el('h2',{},w[f[0]]),el('p',{},w[f[1]]),el('label',{class:'fl'},el('span',{},w.pw),inp),err,el('div',{class:'vb'},go,...(other?[el('button',{class:'btn',type:'button',onclick:other},w.oS)]:[])));
    host.replaceChildren(langs,able()?form:el('p',{},w.no));inp.focus();};
  document.body.querySelector('.lockp')?.remove();document.body.replaceChildren(...hide(),host);draw();}
/** Записи в браузере: зашифрованы другим паролем -> спросить его и перейти на нынешний. */
function own(pw){return new Promise(ok=>gate('own',async old=>{const raw=await openStore(parse(ls()),old);if(pw){dm=pack(await wrap(raw,pw));await store();}raw.fill(0);ok();},()=>{skip=true;text=null;ok();}));}

const s=parse(ls());
if(LOCK)gate('file',async pw=>{const raw=await unwrap(unpack(LOCK),pw);await loaded;const k=await imp(raw);raw.fill(0);const o=JSON.parse(dec(await openB(k,'app',app.textContent)));key=k;js=o.js;names=o.names;map=null;
  if(s.enc)try{(await openStore(s,pw)).fill(0);}catch{await own(pw);}
  else{good=text=mine(ls())||!o.own?ls():o.own;try{await newStore(pw);}catch{dk=dm=null;}} // записи, лежавшие открыто, переходят под пароль
  show();});
else if(s.enc)own().then(show);
else{good=text=ls();run(document,window);}
