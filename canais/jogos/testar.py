# folha de imagens paradas: python3 testar.py [cenas...]
import json,subprocess,sys
from pathlib import Path
A=Path(__file__).parent; T=A/'.cache/teste'; T.mkdir(parents=True,exist_ok=True)
C=json.loads((A/'videos/gratis/roteiro.json').read_text())['cenas']
import montar; montar.conferir(C)
so=[int(a) for a in sys.argv[1:]] or range(len(C)); P=[]
for i in so:
  c=C[i]; n=c['narracao']; d=len(n)/15+.6; c['dur']=d; c['marcos']=[(d-.6)*n.index(g)/len(n) for g in c['cena']['quando']]; c['i']=i; P.append(c)
(T/'p.json').write_text(json.dumps(P))
js=r'''
const {chromium}=require('playwright'),fs=require('fs');const [,,A,T]=process.argv;
const h=fs.readFileSync(A+'/animar.js','utf8');const b64=f=>fs.readFileSync(A+'/fontes/'+f).toString('base64');
const html=`<style>${[500,800].map(p=>`@font-face{font-family:Archivo;font-weight:${p};src:url(data:font/woff2;base64,${b64(`archivo-latin-${p}-normal.woff2`)})}`).join('')}</style><canvas id=c width=1920 height=1080></canvas>`;
(async()=>{const b=await chromium.launch(),p=await b.newPage();await p.setContent(html);await p.evaluate(()=>Promise.all([document.fonts.load('500 40px Archivo'),document.fonts.load('800 40px Archivo')]));await p.addScriptTag({path:A+'/cenas.js'});
for(const c of JSON.parse(fs.readFileSync(T+'/p.json')))for(const [k,u] of [[0,.45],[1,.93]]){const q=await p.evaluate(([c,t])=>{desenhar(c,t,c.dur,c.i/39,c.marcos);return document.getElementById('c').toDataURL('image/jpeg',.9).slice(23)},[c,c.dur*u]);fs.writeFileSync(`${T}/${String(c.i).padStart(2,'0')}-${k}.jpg`,Buffer.from(q,'base64'))}
await b.close()})().catch(e=>{console.error(e);process.exit(1)})'''
(A/'testar.js').write_text(js)
subprocess.run(['node',str(A/'testar.js'),str(A),str(T)],check=True)
for k in range(0,len(P),4):
  f=[str(T/f"{c['i']:02}-{j}.jpg") for c in P[k:k+4] for j in (0,1)]
  subprocess.run(['montage',*f,'-tile','2x','-geometry','900x+6+6',str(T/f'folha{k//4}.jpg')],check=True)
