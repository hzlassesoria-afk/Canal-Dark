const {chromium}=require('playwright'),fs=require('fs'),A=__dirname;const b64=f=>fs.readFileSync(A+'/fontes/'+f).toString('base64');
(async()=>{const b=await chromium.launch(),p=await b.newPage();await p.setContent(`<style>@font-face{font-family:Archivo;font-weight:800;src:url(data:font/woff2;base64,${b64('archivo-latin-800-normal.woff2')})}</style><canvas id=c width=1920 height=1080></canvas>`);
await p.evaluate(()=>document.fonts.load('800 40px Archivo'));await p.addScriptTag({path:A+'/cenas.js'});
const q=await p.evaluate(()=>{ret(0,0,1920,1080,FUNDO);for(let i=0;i<16;i++)for(let j=0;j<9;j++)if((i+j)%2)ret(i*120,j*120,120,120,'#174251');
ret(0,930,1920,150,PISO);for(let i=0;i<20;i++)ret(i*96,930,48,18,LINHA);
texto('JOGO GRÁTIS',90,270,{tam:170});janela(90,320,1010,340,{cor:OURO,borda:CREME,d:20});texto('BILHÕES?',595,550,{tam:166,al:'center',cor:TINTA});
sp('bauaberto',1200,480,50);[[1290,410],[1450,350],[1620,420],[1760,320],[1560,250],[1700,150]].forEach(([a,b],i)=>spc('moeda',a,b+40,15));
for(let i=0;i<9;i++)sp('gente',100+i*118,770,16*.85,{cor:i==4?OURO:CEU,a:i==4?1:.75});
const o=document.createElement('canvas');o.width=1280;o.height=720;o.getContext('2d').drawImage(cv,0,0,1280,720);return o.toDataURL('image/png').slice(22)});
fs.writeFileSync(A+'/saida/gratis/capa.png',Buffer.from(q,'base64'));await b.close()})()
