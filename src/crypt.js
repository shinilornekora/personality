// Общие части шифрования: AES-256-GCM, ключ из пароля через PBKDF2.
export const ITER=600000;
const te=new TextEncoder(),td=new TextDecoder();
export const enc=s=>te.encode(s),dec=b=>td.decode(b);
export const able=()=>!!globalThis.crypto?.subtle;
export const rnd=n=>crypto.getRandomValues(new Uint8Array(n));
export const b64=u=>{let s='';u=new Uint8Array(u);for(let i=0;i<u.length;i+=32768)s+=String.fromCharCode(...u.subarray(i,i+32768));return btoa(s);};
export const unb=s=>{const b=atob(s),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return u;};
const kek=async(pw,salt,iter)=>crypto.subtle.deriveKey({name:'PBKDF2',hash:'SHA-256',salt,iterations:iter},await crypto.subtle.importKey('raw',te.encode(pw.normalize('NFC')),'PBKDF2',false,['deriveKey']),{name:'AES-GCM',length:256},false,['encrypt','decrypt']);
export const imp=raw=>crypto.subtle.importKey('raw',raw,'AES-GCM',false,['encrypt','decrypt']);
/** Закрыть случайный главный ключ паролем и открыть его обратно. */
export const wrap=async(raw,pw)=>{const salt=rnd(16),iv=rnd(12);return{v:1,iter:ITER,salt,iv,ct:new Uint8Array(await crypto.subtle.encrypt({name:'AES-GCM',iv},await kek(pw,salt,ITER),raw))};};
export const unwrap=async(m,pw)=>{try{return new Uint8Array(await crypto.subtle.decrypt({name:'AES-GCM',iv:m.iv},await kek(pw,m.salt,m.iter),m.ct));}catch{throw new Error('password');}};
export const pack=m=>({...m,salt:b64(m.salt),iv:b64(m.iv),ct:b64(m.ct)}),unpack=m=>({...m,salt:unb(m.salt),iv:unb(m.iv),ct:unb(m.ct)});
/** Байты -> строка base64 (iv и шифротекст подряд) и обратно. aad не даёт переставить куски местами. */
export const sealB=async(key,aad,data)=>{const iv=rnd(12),ct=new Uint8Array(await crypto.subtle.encrypt({name:'AES-GCM',iv,additionalData:te.encode(aad)},key,data)),o=new Uint8Array(12+ct.length);o.set(iv);o.set(ct,12);return b64(o);};
export const openB=async(key,aad,s)=>{const u=unb(s);return new Uint8Array(await crypto.subtle.decrypt({name:'AES-GCM',iv:u.subarray(0,12),additionalData:te.encode(aad)},key,u.subarray(12)));};
