// Desenha os quadros. node desenho.js roteiro.json pasta saida.mp4 LARGxALT parte/partes   ou   --quadros 1.5,8,20 (gera png)
const fs = require('fs'), { spawn } = require('child_process'), { Gravura } = require('./gravura'), cenas = require('./cenas');
const [, , arq, pasta, saida, tam = '1920x1080', parte = '1/1', extra] = process.argv, FPS = 24;
const [W, H] = tam.split('x').map(Number), rot = JSON.parse(fs.readFileSync(arq)), T = JSON.parse(fs.readFileSync(`${pasta}/tempos.json`)), g = new Gravura(W, H);
// no vertical, a legenda foge do que importa em cada cena
const ALTURA_LEGENDA = { corrida: .6, procissao: .635, aviso: .82, mapa: .775 };
rot.blocos.forEach(b => { if (!cenas[b.cena]) throw new Error(`cena desconhecida: ${b.cena}`); });

function quadro(s) {
  let i = T.blocos.findIndex(b => s < b.fim); if (i < 0) i = T.blocos.length - 1;
  const tb = T.blocos[i], b = { ...rot.blocos[i] }, t = s - tb.ini, d = tb.fim - tb.ini;
  b.frases = tb.frases.map(f => ({ ini: f.ini - tb.ini, fim: f.fim - tb.ini }));
  if (b.cena === 'rompimento') b.marca = tb.frases[tb.frases.length - 1].fim - tb.ini - .55; // rompe na palavra "cedeu"
  g.comeca(s); const z = 1 + .035 * t / d;
  g.com(c => { c.translate(W / 2, H / 2); c.scale(z, z); c.translate(-W / 2, -H / 2); cenas[b.cena](g, t, d, b, rot); });
  g.letreiro(b.letreiro, t);
  if (i > 0 && t < .2) { g.com(c => { c.fillStyle = '#1d110a'; const k = t / .2; for (let n = 0; n < 9; n++) c.fillRect(0, H * n / 9, W, H / 9 * (1 - k) + (k < 1 ? 1 : 0)); }); } // corte em ripas
  if (g.pe) g.legenda((T.legendas.find(l => s >= l.ini && s < l.fim) || {}).texto, ALTURA_LEGENDA[b.cena]);
  g.termina();
}
if (parte.startsWith('--quadros')) {
  for (const s of extra.split(',')) { quadro(+s); fs.writeFileSync(`${saida}-${s}.png`, g.tela.toBuffer('image/png')); }
} else (async () => {
  const [p, n] = parte.split('/').map(Number), tot = Math.ceil(T.total * FPS), a = Math.floor(tot * (p - 1) / n), z = Math.floor(tot * p / n);
  const ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'rawvideo', '-pix_fmt', 'rgba', '-s', `${W}x${H}`, '-r', FPS, '-i', '-', '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '20', '-pix_fmt', 'yuv420p', '-threads', '1', saida], { stdio: ['pipe', 'inherit', 'inherit'] });
  const fim = new Promise(r => ff.on('close', r));
  for (let f = a; f < z; f++) { quadro(f / FPS); if (!ff.stdin.write(Buffer.from(g.tela.data()))) await new Promise(r => ff.stdin.once('drain', r)); }
  ff.stdin.end(); process.exit(await fim);
})();
