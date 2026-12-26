// Хранилище документов: всё шифруется паролем прямо в браузере (AES-256-GCM) и лежит в IndexedDB.
// Пароль нигде не хранится. Из него получается ключ, который открывает случайный главный ключ, поэтому пароль можно сменить без перешифровки файлов.
import {able as can,rnd,b64,unb,imp,wrap as wrapK,unwrap,pack,unpack,enc,dec} from './crypt.js';
const DB='personality-vault',MAGIC='PVLT1\n';
export const able=()=>!!(can()&&globalThis.indexedDB);
export const newId=()=>b64(rnd(12)).replace(/\+/g,'-').replace(/\//g,'_');
const ask=r=>new Promise((ok,no)=>{r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error);});
let dbp=null;const open=()=>dbp||=new Promise((ok,no)=>{const r=indexedDB.open(DB,1);r.onupgradeneeded=()=>{for(const s of['meta','items','files'])r.result.createObjectStore(s,{keyPath:'id'});};r.onsuccess=()=>ok(r.result);r.onerror=()=>{dbp=null;no(r.error);};});
const all=async s=>ask((await open()).transaction(s).objectStore(s).getAll());
const one=async(s,id)=>ask((await open()).transaction(s).objectStore(s).get(id));
/** Всё или ничего: изменения идут одной транзакцией. */
const write=async f=>{const t=(await open()).transaction(['meta','items','files'],'readwrite');return new Promise((ok,no)=>{t.oncomplete=()=>ok();t.onerror=t.onabort=()=>no(t.error||new Error('abort'));f({meta:t.objectStore('meta'),items:t.objectStore('items'),files:t.objectStore('files')});});};
const wrap=async(raw,pw)=>({id:'key',...await wrapK(raw,pw)});
let key=null;
const seal=async(id,data)=>{const iv=rnd(12);return{id,iv,ct:new Uint8Array(await crypto.subtle.encrypt({name:'AES-GCM',iv,additionalData:enc(id)},key,data))};};
const unseal=async(r,k=key)=>crypto.subtle.decrypt({name:'AES-GCM',iv:r.iv,additionalData:enc(r.id)},k,r.ct);
export const exists=async()=>!!await one('meta','key');
export const unlocked=()=>!!key;
export const lock=()=>{key=null;};
export async function create(pw){const raw=rnd(32),m=await wrap(raw,pw);await write(s=>s.meta.add(m));key=await imp(raw);raw.fill(0);navigator.storage?.persist?.().catch(()=>{});}
export async function unlock(pw){const raw=await unwrap(await one('meta','key'),pw);key=await imp(raw);raw.fill(0);}
export async function repass(old,pw){const raw=await unwrap(await one('meta','key'),old),m=await wrap(raw,pw);raw.fill(0);await write(s=>s.meta.put(m));}
/** Карточки документов. bad: сколько не удалось прочитать. */
export async function items(){const o=[];let bad=0;for(const r of await all('items'))try{o.push(JSON.parse(dec(await unseal(r))));}catch{bad++;}return{list:o,bad};}
/** Сохранить карточки вместе с их новыми файлами и убрать лишние. add: [{id,data:ArrayBuffer}] */
export async function put(its,add=[],drop=[]){const a=await Promise.all(its.map(i=>seal(i.id,enc(JSON.stringify(i))))),f=[];for(const x of add)f.push(await seal(x.id,x.data));await write(s=>{a.forEach(r=>s.items.put(r));f.forEach(r=>s.files.put(r));drop.forEach(id=>s.files.delete(id));});}
export const remove=it=>write(s=>{s.items.delete(it.id);it.files.forEach(f=>s.files.delete(f.id));});
export async function read(f){const r=await one('files',f.id);if(!r)throw new Error('missing');return new Blob([await unseal(r)],{type:f.type});}
/** Копия: заголовок JSON и зашифрованные файлы подряд. Без пароля не читается. */
export async function backup(){const m=await one('meta','key'),I=await all('items'),db=await open(),ids=await ask(db.transaction('files').objectStore('files').getAllKeys()),F=[],parts=[];
  for(const id of ids){const r=await one('files',id);F.push({id,iv:b64(r.iv),len:r.ct.length});parts.push(new Blob([r.ct]));}
  const head=enc(JSON.stringify({meta:pack(m),items:I.map(r=>({id:r.id,iv:b64(r.iv),ct:b64(r.ct)})),files:F})),n=new DataView(new ArrayBuffer(4));n.setUint32(0,head.length);
  return new Blob([MAGIC,n.buffer,head,...parts],{type:'application/octet-stream'});}
/** Прочитать копию и проверить пароль. Текущее хранилище меняет только вызов apply(). */
export async function restore(file,pw){let H,at;try{const a=await file.slice(0,MAGIC.length+4).arrayBuffer();if(dec(a.slice(0,MAGIC.length))!==MAGIC)throw 0;const n=new DataView(a).getUint32(MAGIC.length);at=MAGIC.length+4+n;H=JSON.parse(await file.slice(MAGIC.length+4,at).text());if(at+H.files.reduce((s,f)=>s+f.len,0)!==file.size)throw 0;}catch{throw new Error('format');}
  const m=unpack(H.meta);if(!(m.iter>0&&m.iter<=1e7))throw new Error('format');const raw=await unwrap(m,pw),k=await imp(raw);raw.fill(0);
  const I=H.items.map(r=>({id:r.id,iv:unb(r.iv),ct:unb(r.ct)}));for(const r of I)try{await unseal(r,k);}catch{throw new Error('format');}
  return{count:I.length,async apply(){const F=[];for(const f of H.files){F.push({id:f.id,iv:unb(f.iv),ct:new Uint8Array(await file.slice(at,at+f.len).arrayBuffer())});at+=f.len;}
    await write(s=>{for(const n of['meta','items','files'])s[n].clear();s.meta.put(m);I.forEach(r=>s.items.put(r));F.forEach(r=>s.files.put(r));});key=k;}};}
