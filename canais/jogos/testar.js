
const {chromium}=require('playwright'),fs=require('fs');const [,,A,T]=process.argv;
const h=fs.readFileSync(A+'/animar.js','utf8');const b64=f=>fs.readFileSync(A+'/fontes/'+f).toString('base64');
const html=`<style>${[500,800].map(p=>`@font-face{font-family:Archivo;font-weight:${p};src:url(data:font/woff2;base64,${b64(`archivo-latin-${p}-normal.woff2`)})}`).join('')}</style><canvas id=c width=1920 height=1080></canvas>`;
(async()=>{const b=await chromium.launch(),p=await b.newPage();await p.setContent(html);await p.evaluate(()=>Promise.all([document.fonts.load('500 40px Archivo'),document.fonts.load('800 40px Archivo')]));await p.addScriptTag({path:A+'/cenas.js'});
for(const c of JSON.parse(fs.readFileSync(T+'/p.json')))for(const [k,u] of [[0,.45],[1,.93]]){const q=await p.evaluate(([c,t])=>{desenhar(c,t,c.dur,c.i/39,c.marcos);return document.getElementById('c').toDataURL('image/jpeg',.9).slice(23)},[c,c.dur*u]);fs.writeFileSync(`${T}/${String(c.i).padStart(2,'0')}-${k}.jpg`,Buffer.from(q,'base64'))}
await b.close()})().catch(e=>{console.error(e);process.exit(1)})