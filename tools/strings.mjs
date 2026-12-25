// node tools/strings.mjs data/my.json en — печатает строки, которых ещё нет в translations.en, готовой заготовкой словаря
import fs from'fs';import{texts}from'../src/normalize.mjs';
const[,,file='examples/demo.json',lang='en']=process.argv,j=JSON.parse(fs.readFileSync(file,'utf8')),d=j.translations?.[lang]||{};
console.log(JSON.stringify(Object.fromEntries(texts(j).filter(s=>!(s in d)).map(s=>[s,''])),null,1));
