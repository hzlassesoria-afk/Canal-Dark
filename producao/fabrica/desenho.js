// Desenha um bloco do roteiro.  node desenho.js roteiro.json pasta LARGxALT bloco saida.mp4
// Só para conferir:             node desenho.js roteiro.json pasta LARGxALT --quadros saida 1.5,8,20   (ou "todos": um quadro por bloco)
const fs = require('fs'), { spawn } = require('child_process'), { Gravura, sai } = require('./gravura'), cenas = require('./cenas');
const [, , arq, pasta, tam, modo, saida, extra] = process.argv, FPS = 24;
const [W, H] = tam.split('x').map(Number), rot = JSON.parse(fs.readFileSync(arq)), T = JSON.parse(fs.readFileSync(`${pasta}/tempos.json`)), g = new Gravura(W, H);
// no vertical, a legenda foge do que importa em cada cena
const ALTURA_LEGENDA = { terra: .44, retrato: .79, lista: .19, velas: .84, corrida: .6, procissao: .635, aviso: .82, mapa: .775 };
rot.blocos.forEach(b => { if (!cenas[b.cena]) throw new Error(`cena desconhecida: ${b.cena}`); });

function quadro(i, t) {
  const tb = T.blocos[i], b = { o: {}, ...rot.blocos[i] }, d = tb.fim - tb.ini, s = t + tb.ini;
  b.frases = tb.frases.map(f => ({ ini: f.ini - tb.ini, fim: f.fim - tb.ini }));
  b.q = n => (b.frases[n] || { ini: d * .5 }).ini; // quando começa a frase n
  if (b.cena === 'rompimento') b.marca = b.o.depois ? -8 : b.frases[b.frases.length - 1].fim - .55; // rompe no fim da última palavra
  g.comeca(t); const [x, y, z0, z1] = b.camera || [.5, .5, 1, 1.035], z = z0 + (z1 - z0) * t / d;
  g.com(c => { c.translate(W * x, H * y); c.scale(z, z); c.translate(-W * x, -H * y); cenas[b.cena](g, t, d, b, rot); });
  g.letreiro(b.letreiro, t); (b.cartas || []).forEach(k => carta(k, t - b.q(k[2] || 0) - (k[5] || 0)));
  if (i > 0 && t < .2) g.com(c => { c.fillStyle = '#1d110a'; const k = t / .2; for (let n = 0; n < 9; n++) c.fillRect(0, H * n / 9, W, H / 9 * (1 - k) + (k < 1 ? 1 : 0)); }); // corte em ripas
  if (g.pe) g.legenda((T.legendas.find(l => s >= l.ini - 1e-6 && s < l.fim) || {}).texto, b.legenda || ALTURA_LEGENDA[b.cena]);
  g.termina();
}
// número grande em um cartão: [texto, nota, frase em que entra, x, y, atraso]
function carta([txt, nota, , x = .76, y = .3], t) {
  if (t < 0) return; const u = g.u, c = g.c, k = 1.25 - .25 * sai(t / .3), tam = 120 * u; c.font = `${tam}px Titulo`; let w = c.measureText(txt).width; c.font = `${44 * u}px Texto`; w = Math.max(w, c.measureText(nota || '').width) / 2 + 46 * u;
  const h = nota ? 122 * u : 86 * u; g.em(Math.max(w + 20 * u, Math.min(W - w - 20 * u, W * x)), H * y, k, -.025, () => { g.forma([[-w, -h], [w, -h - 5 * u], [w - 4 * u, h], [-w + 3 * u, h + 4 * u]], '#1d110a', 2); g.escreve(txt, 0, (nota ? 16 : 42) * u, tam, { cor: '#d8962a' }); if (nota) g.escreve(nota, 0, 82 * u, 44 * u, { cor: '#ecd9b0', fonte: 'Texto' }); });
}
if (modo === '--quadros') {
  const lista = extra === 'todos' ? T.blocos.map((b, i) => [i, (b.fim - b.ini) * .72, `b${String(i + 1).padStart(3, '0')}`]) : extra.split(',').map(s => { const [a, r] = s.split(':'); if (r) return [a - 1, (T.blocos[a - 1].fim - T.blocos[a - 1].ini) * r, `b${a}-${r}`]; const i = T.blocos.findIndex(b => +s < b.fim); return [i, s - T.blocos[i].ini, s]; });
  for (const [i, t, nome] of lista) { quadro(i, t); fs.writeFileSync(`${saida}-${nome}.png`, g.tela.toBuffer('image/png')); }
} else (async () => {
  const i = +modo, n = Math.round((T.blocos[i].fim - T.blocos[i].ini) * FPS);
  const ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'rawvideo', '-pix_fmt', 'rgba', '-s', `${W}x${H}`, '-r', FPS, '-i', '-', '-c:v', 'libx264', '-preset', 'veryfast', '-crf', process.env.CRF || '26', '-pix_fmt', 'yuv420p', '-threads', '1', saida], { stdio: ['pipe', 'inherit', 'inherit'] });
  const fim = new Promise(r => ff.on('close', r));
  for (let f = 0; f < n; f++) { quadro(i, f / FPS); if (!ff.stdin.write(Buffer.from(g.tela.data()))) await new Promise(r => ff.stdin.once('drain', r)); }
  ff.stdin.end(); process.exit(await fim);
})();
