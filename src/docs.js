// Исходные документы: сжатые снимки лежат в конце файла, картинка создаётся только когда запись открыли.
import {B} from './profiles.js';
export const {pages,src}=B;
export function makeDocs({h,store,save,W}){ // W() слова текущего языка
  const dlg=document.body.appendChild(h('dialog',{class:'dv'}));let cur=null;
  const stage=h('div',{class:'dvs'}),img=h('img',{alt:'',draggable:'false'}),cap=h('span',{class:'dvc'});stage.append(img);
  let z=1,x=0,y=0,rot=0,fit=1;
  const key=()=>cur.f+'#'+cur.i,mem={};let R=store.rot; // повороты своих документов помним только до закрытия страницы
  const put=()=>img.style.transform=`translate(-50%,-50%) translate(${x}px,${y}px) rotate(${rot}deg) scale(${fit*z})`;
  const size=()=>{const w=img.naturalWidth,q=img.naturalHeight,s=rot%180!==0,a=stage.clientWidth-24,b=stage.clientHeight-24;fit=Math.min(a/(s?q:w),b/(s?w:q));z=1;x=y=0;put();};
  const show=i=>{const p=cur.p;cur.i=(i+p.length)%p.length;rot=R[key()]||0;img.onload=size;const e=p[cur.i],c=cur;e.src?img.src=e.src:src(e).then(u=>{if(cur===c&&c.p[c.i]===e&&dlg.open)img.src=u;});cap.textContent=(p[cur.i].name||cur.f)+(p.length>1?' · '+W().page(cur.i+1,p.length):'');};
  const zoom=(f,cx,cy)=>{const r=stage.getBoundingClientRect(),dx=cx==null?0:cx-r.left-r.width/2,dy=cy==null?0:cy-r.top-r.height/2,n=Math.max(.6,Math.min(12,z*f)),k=n/z;x=dx-(dx-x)*k;y=dy-(dy-y)*k;z=n;put();};
  stage.addEventListener('wheel',e=>{e.preventDefault();zoom(Math.exp(-Math.max(-240,Math.min(240,e.deltaY))*.0018),e.clientX,e.clientY);},{passive:false});
  const pt=new Map();let was=null;
  stage.addEventListener('pointerdown',e=>{pt.set(e.pointerId,e);stage.setPointerCapture(e.pointerId);was=null;});
  stage.addEventListener('pointermove',e=>{if(!pt.has(e.pointerId))return;pt.set(e.pointerId,e);const a=[...pt.values()],c={x:a.reduce((s,p)=>s+p.clientX,0)/a.length,y:a.reduce((s,p)=>s+p.clientY,0)/a.length,d:a.length>1?Math.hypot(a[0].clientX-a[1].clientX,a[0].clientY-a[1].clientY):0};
    if(was){x+=c.x-was.x;y+=c.y-was.y;if(c.d&&was.d)zoom(c.d/was.d,c.x,c.y);put();}was=c;});
  for(const t of['pointerup','pointercancel'])stage.addEventListener(t,e=>{pt.delete(e.pointerId);was=null;});
  stage.addEventListener('dblclick',e=>z>1.2?size():zoom(2.6,e.clientX,e.clientY));
  addEventListener('resize',()=>dlg.open&&size());
  const turn=()=>{rot=(rot+90)%360;R[key()]=rot;if(R!==mem)save();size();};
  dlg.addEventListener('keydown',e=>{if(e.key==='ArrowRight'&&cur.p.length>1)show(cur.i+1);else if(e.key==='ArrowLeft'&&cur.p.length>1)show(cur.i-1);else if(e.key==='+'||e.key==='=')zoom(1.35);else if(e.key==='-')zoom(.74);else if(/^[rк]$/i.test(e.key))turn();});
  dlg.addEventListener('close',()=>{img.removeAttribute('src');cur?.back?.();});
  const open=(f,i=0,back,own)=>{const w=W(),P=own||pages(f),n=P.length;cur={f,i,back,p:P};R=own?mem:store.rot;const b=(t,l,fn)=>h('button',{class:'btn','aria-label':l,title:l,onclick:fn},t);
    dlg.replaceChildren(h('div',{class:'dvt'},cap,n>1?b('‹',w.prev,()=>show(cur.i-1)):null,n>1?b('›',w.next,()=>show(cur.i+1)):null,b('−','−',()=>zoom(.74)),b('+','+',()=>zoom(1.35)),b('⟳',w.rot,turn),b(w.close,w.close,()=>dlg.close())),stage);
    dlg.setAttribute('aria-label',w.docL);dlg.showModal();show(i);};
  /** Миниатюры под записью. Создаются при первом раскрытии. */
  const thumbs=f=>{const box=h('div',{class:'docs'});const fill=()=>{const p=pages(f);if(!p.length){if(!B.ready()){box.textContent=W().docWait;B.whenReady(()=>{box.textContent='';fill();});}return;}
      p.forEach((e,i)=>{const im=h('img',{alt:W().docL+' '+f});src(e).then(u=>im.src=u);const paint=()=>{const r=store.rot[f+'#'+i]||0,w=im.naturalWidth,q=im.naturalHeight;if(!w)return;im.style.transform=r?`rotate(${r}deg)`+(r%180?` scale(${Math.min(w/q,q/w)})`:''):'';};im.onload=paint;box.append(h('button',{class:'dth','aria-label':W().openDoc,title:W().openDoc,onclick:()=>open(f,i,paint)},im));});};
    return{box,fill};};
  return{open,thumbs,view:(l,i)=>open('own:'+l.map(x=>x.name).join('|'),i,null,l)};}
