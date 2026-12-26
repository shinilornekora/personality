// Люди и животные: встроенная карта плюс то, что добавлено в самом приложении. Добавленное хранится только в этом браузере.
import MAIN from '../data.json';
export const B=window.__B; // запуск и хранение: boot.js
const fix=s=>({cur:'main',list:[],add:{},rem:{},hide:{},main:{},rot:{},...s});
export const store=fix(B.read());
export const save=()=>B.save(store);
export const uid=()=>Date.now()*100+Math.floor(Math.random()*100);
export const isoDay=(d=new Date())=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
export const TODAY=isoDay();
const ok=s=>/^\d{4}-\d\d-\d\d$/.test(s||'')&&!isNaN(Date.parse(s))&&s<=TODAY;
const other=store.list.find(p=>p.id===store.cur&&ok(p.birth));
const self={id:'main',kind:store.main.kind||MAIN.meta.kind||'human',sex:store.main.sex||MAIN.meta.sex||'m',name:store.main.name||MAIN.meta.name||'',birth:MAIN.meta.t0};
export const P=other||self;
export const OWN=P.id!=='main';
export const people=()=>[self,...store.list];
const mine=(store.add[P.id]||[]).filter(r=>ok(r.d)&&r.d>=P.birth);
const recs=mine.map(r=>({q:0,dq:0,s:[],p:null,f:null,dx:'',x:'',...r,dl:r.d,i:r.uid,own:1}));
const eps=mine.filter(r=>r.acute&&r.s?.length).map(r=>({s:r.s[0],a:r.d,b:r.d,n:[r.uid],rec:1,dx:r.dx,sub:0}));
const an=mine.filter(r=>r.w||r.h).map(r=>({d:r.d,l:'',w:r.w||null,h:r.h||null,q:0}));
const by=(a,b)=>(a.d||'9')<(b.d||'9')?-1:(a.d||'9')>(b.d||'9')?1:0;
export const DATA=(()=>{
  if(!OWN){if(!mine.length)return MAIN;const t1=recs.reduce((m,r)=>r.d>m?r.d:m,MAIN.meta.t1);
    return{...MAIN,rec:[...MAIN.rec,...recs].sort(by),ep:[...MAIN.ep,...eps].sort((a,b)=>a.a<b.a?-1:1),an:[...MAIN.an,...an].sort(by),meta:{...MAIN.meta,t1}};}
  const min=new Date(Date.parse(P.birth)+864e5).toISOString().slice(0,10);
  return{lang:null,rec:[{t:'ev',d:P.birth,dl:P.birth,q:0,dq:0,s:[],p:null,f:null,dx:'',birth:1,i:0},...recs].sort(by),ep:eps,an,pages:0,unclear:0,meta:{t0:P.birth,t1:TODAY>min?TODAY:min,ms:[[P.birth,'','','','birth']]}};})();
