// node tools/build.mjs [data.json] [out.html] — проверяет данные и собирает один автономный HTML-файл
import fs from'fs';import path from'path';import{fileURLToPath}from'url';import{build}from'esbuild';import{report}from'./validate.mjs';import{M,cliLang}from'./messages.mjs';import{normalize}from'../src/normalize.mjs';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..'),src=process.argv[2]||path.join(root,'examples/demo.json'),out=path.resolve(process.argv[3]||path.join(root,'dist/Personality.html'));
const data=normalize(report(src));
const r=await build({entryPoints:[path.join(root,'src/main.js')],bundle:true,minify:true,write:false,format:'iife',target:'es2022',charset:'utf8',loader:{'.json':'json'},
  plugins:[{name:'data',setup(b){b.onResolve({filter:/^\.\.\/data\.json$/},()=>({path:'data',namespace:'data'}));b.onLoad({filter:/.*/,namespace:'data'},()=>({contents:JSON.stringify(data),loader:'json'}));}}]});
const font=(fam,pkg,w)=>['cyrillic','latin'].map(s=>{const f=path.join(root,`node_modules/@fontsource/${pkg}/files/${pkg}-${s}-${w}-normal.woff2`);return`@font-face{font-family:"${fam}";font-weight:${w};src:url(data:font/woff2;base64,${fs.readFileSync(f).toString('base64')}) format("woff2");unicode-range:${s==='latin'?'U+0000-00FF,U+2000-206F,U+2070-209F,U+2200-22FF':'U+0301,U+0400-045F,U+0490-0491,U+04B0-04B1,U+2116'}}`;}).join('');
const css=[400,500,600].map(w=>font('Jura','jura',w)).join('')+[400,600].map(w=>font('Fira','fira-sans-condensed',w)).join('')+fs.readFileSync(path.join(root,'src/style.css'),'utf8');
const html=fs.readFileSync(path.join(root,'src/index.html'),'utf8').replace('/*CSS*/',()=>css).replace('/*JS*/',()=>r.outputFiles[0].text.replace(/<\/script/g,'<\\/script'));
fs.mkdirSync(path.dirname(out),{recursive:true});fs.writeFileSync(out,html);console.log(M[cliLang()].done(out,(html.length/1e6).toFixed(1)));
