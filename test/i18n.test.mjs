import test from'node:test';import assert from'node:assert/strict';import fs from'node:fs';
import{T,LANGS,dateLabel,localNum,pickLang}from'../src/i18n.mjs';import{SPOTS,SPOT_IDS,inSpot}from'../src/spots.mjs';import{M}from'../tools/messages.mjs';import{normalize,SYSTEM_IDS}from'../src/normalize.mjs';
const demo=JSON.parse(fs.readFileSync(new URL('../examples/demo.json',import.meta.url)));
const shape=o=>typeof o==='object'?Object.fromEntries(Object.keys(o).sort().map(k=>[k,shape(o[k])])):typeof o==='function'?'f'+o.length:'s';
test('во всех языках одни и те же ключи',()=>{for(const[l]of LANGS){assert.deepEqual(shape(T[l]),shape(T.ru),l);assert.deepEqual(shape(M[l]),shape(M.ru),l);}
  assert.deepEqual(Object.keys(T.ru.spots).sort(),[...SPOT_IDS].sort());assert.deepEqual(Object.keys(T.ru.sys).sort(),[...SYSTEM_IDS].sort());});
test('в английском и китайском не осталось русских слов',()=>{const walk=(o,p)=>{if(typeof o==='string')assert.doesNotMatch(o,/[а-яё]/i,p);else if(typeof o==='function')walk(o.length>2||p.endsWith('date')?o.toString():String(o(2,3)),p);else for(const k in o)walk(o[k],p+'.'+k);};for(const l of['en','zh']){walk(T[l],l);walk(M[l],l);}});
test('даты и числа',()=>{assert.deepEqual(['ru','en','zh'].map(l=>['2007-05-04','2007-05','2007','~2007',''].map(s=>dateLabel(T[l],s))),[['04.05.2007','май 2007','2007 г.','≈ 2007 г.','без даты'],['4 May 2007','May 2007','2007','≈ 2007','no date'],['2007-05-04','2007年5月','2007年','≈ 2007年','日期不详']]);
  assert.equal(localNum(T.en,'3,9–5,2'),'3.9–5.2');assert.equal(localNum(T.ru,'<0.5'),'<0,5');assert.equal(localNum(T.en,'1,5 мг'),'1,5 мг');
  assert.equal(T.ru.age(21,3),'21 год 3 мес');assert.equal(T.en.age(1,0),'1 year');assert.equal(T.zh.age(0,0),'0个月');});
test('выбор языка',()=>{const p=(saved,browser,data,translated)=>pickLang({saved,browser,data,translated});
  assert.equal(p('zh',['ru'],'ru',[]),'zh');assert.equal(p(null,['en-GB'],'ru',['en']),'en');assert.equal(p(null,['en-GB'],'ru',[]),'ru');assert.equal(p(null,['fr','zh-CN']),'zh');assert.equal(p(null,['fr']),'en');});
test('перевод записи попадает в те же точки, что и оригинал',()=>{const R=normalize(demo).rec;for(const l of['en','zh']){const t=s=>demo.translations[l][s]??s;
  for(const r of R)assert.deepEqual(SPOTS.filter(p=>inSpot(p,{...r,dx:t(r.dx),x:t(r.x)})).map(p=>p.id),SPOTS.filter(p=>inSpot(p,r)).map(p=>p.id),`${l}: ${t(r.dx)} / ${r.dx}`);}});
test('слова на английском и китайском',()=>{const at=(s,dx,x='')=>SPOTS.filter(p=>inSpot(p,{s:[s],dx,x})).map(p=>p.id).join();
  for(const[s,dx,want]of[['bone','Left wrist sprain','wrist'],['bone','Fracture of radius, right','wristR'],['bone','Right knee, left wrist bruise','wrist,knee'],['bone','Left clavicle fracture','clavL'],['bone','右锁骨骨折','clav'],['bone','左侧膝关节扭伤','kneeL'],['bone','双膝疼痛','kneeL,knee'],['resp','Bronchitis','lungs'],['resp','急性支气管炎','lungs'],['resp','急性扁桃体炎','throat'],['resp','Rule out pneumonia',''],['resp','Seasonal allergic rhinitis',''],['skin','Hay fever','allergy'],['eye','左眼结膜炎','eyeL'],['eye','Conjunctivitis of the left eye','eyeL'],['eye','Stye, right eyelid','eyeR']])assert.equal(at(s,dx),want,dx);});
