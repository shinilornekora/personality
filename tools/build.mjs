// node tools/build.mjs [data.json] [out.html] — проверяет данные и собирает один автономный HTML-файл
import fs from'fs';import path from'path';import{fileURLToPath}from'url';import{build}from'esbuild';import{report,IMAGE}from'./validate.mjs';import{M,cliLang}from'./messages.mjs';import{normalize,docKey}from'../src/normalize.mjs';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..'),src=process.argv[2]||path.join(root,'examples/demo.json'),out=path.resolve(process.argv[3]||path.join(root,'dist/Personality.html'));
const json=report(src),data=normalize(json);
const make=async f=>(await build({entryPoints:[path.join(root,'src',f)],bundle:true,minify:true,write:false,format:'iife',target:'es2022',charset:'utf8',loader:{'.json':'json'},
  plugins:[{name:'data',setup(b){b.onResolve({filter:/^\.\.\/data\.json$/},()=>({path:'data',namespace:'data'}));b.onLoad({filter:/.*/,namespace:'data'},()=>({contents:JSON.stringify(data),loader:'json'}));}}]})).outputFiles[0].text.replace(/<\/script/g,'<\\/script');
const js=await make('main.js'),boot=await make('boot.js'); // boot запускает приложение и открывает файл, закрытый паролем
const font=(fam,pkg,w)=>['cyrillic','latin'].map(s=>{const f=path.join(root,`node_modules/@fontsource/${pkg}/files/${pkg}-${s}-${w}-normal.woff2`);return`@font-face{font-family:"${fam}";font-weight:${w};src:url(data:font/woff2;base64,${fs.readFileSync(f).toString('base64')}) format("woff2");unicode-range:${s==='latin'?'U+0000-00FF,U+2000-206F,U+2070-209F,U+2200-22FF':'U+0301,U+0400-045F,U+0490-0491,U+04B0-04B1,U+2116'}}`;}).join('');
const css=[400,500,600].map(w=>font('Jura','jura',w)).join('')+[400,600].map(w=>font('Fira','fira-sans-condensed',w)).join('')+fs.readFileSync(path.join(root,'src/style.css'),'utf8');
const html=fs.readFileSync(path.join(root,'src/index.html'),'utf8').replace('/*CSS*/',()=>css).replace('/*JS*/',()=>js).replace('/*BOOT*/',()=>boot);
// изображения документов из records[].files лежат в конце файла
const sets=new Map(json.records.filter(r=>r.files?.length).map(r=>[docKey(r.files),r.files])),esc=s=>s.replace(/&/g,'&amp;').replace(/"/g,'&quot;');
const docs=[...sets].flatMap(([k,a])=>a.map(f=>`<script type="text/plain" data-doc="${esc(k)}" data-type="${IMAGE[path.extname(f).toLowerCase()]}">${fs.readFileSync(path.resolve(path.dirname(src),f)).toString('base64')}</script>\n`));
const cut=html.lastIndexOf('</body>'),full=[html.slice(0,cut),...docs,html.slice(cut)].join('');
fs.mkdirSync(path.dirname(out),{recursive:true});fs.writeFileSync(out,full);console.log(M[cliLang()].done(out,(full.length/1e6).toFixed(1)));
