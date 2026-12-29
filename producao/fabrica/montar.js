// Junta tudo: desenha só os blocos que mudaram, em paralelo, e cola com o som.  node montar.js roteiro.json pasta deitado|em-pe
const fs = require('fs'), os = require('os'), path = require('path'), crypto = require('crypto'), { spawn, execFileSync } = require('child_process');
const cenas = require('./cenas'), [, , arq, pasta, nome] = process.argv, tam = nome === 'em-pe' ? '1080x1920' : '1920x1080';
const rot = JSON.parse(fs.readFileSync(arq)), T = JSON.parse(fs.readFileSync(`${pasta}/tempos.json`)), ler = f => fs.readFileSync(path.join(__dirname, f), 'utf8'), base = ler('gravura.js') + ler('desenho.js') + cenas.pecas;
const guarda = path.join(__dirname, 'saida/_blocos'); fs.mkdirSync(guarda, { recursive: true });
const blocos = rot.blocos.map((b, i) => {
  const tb = T.blocos[i], rel = x => +(x - tb.ini).toFixed(3), leg = nome === 'em-pe' ? T.legendas.filter(l => l.ini >= tb.ini - 1e-6 && l.ini < tb.fim).map(l => [l.texto, rel(l.ini), rel(l.fim)]) : 0;
  const { som, trilha, capitulo, pausa, ...ve } = b, chave = JSON.stringify([ve, rel(tb.fim), tb.frases.map(f => [rel(f.ini), rel(f.fim)]), leg, tam, i > 0, rot.titulo, process.env.CRF]);
  return { i, d: tb.fim - tb.ini, arq: path.join(guarda, crypto.createHash('sha1').update(base + cenas[b.cena] + chave).digest('hex').slice(0, 20) + '.mp4') };
});
(async () => {
  const t0 = Date.now(), fila = blocos.filter(b => !fs.existsSync(b.arq)).sort((a, b) => b.d - a.d), novos = fila.length;
  await Promise.all(Array.from({ length: os.cpus().length }, async () => {
    for (let b; (b = fila.shift());) { const tmp = b.arq.replace('.mp4', '.parte.mp4'); const cod = await new Promise(r => spawn('node', [path.join(__dirname, 'desenho.js'), arq, pasta, tam, b.i, tmp], { stdio: 'inherit' }).on('close', r)); if (cod) { console.error(`falhou o bloco ${b.i + 1}`); process.exit(1); } fs.renameSync(tmp, b.arq); }
  }));
  const lista = `${pasta}/${nome}.txt`, fim = `${pasta}/${rot.id}-${nome}.mp4`; fs.writeFileSync(lista, blocos.map(b => `file '${b.arq}'`).join('\n'));
  execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'concat', '-safe', '0', '-i', lista, '-i', `${pasta}/mistura.wav`, '-c:v', 'copy', '-af', 'loudnorm=I=-14:TP=-1.5:LRA=11', '-ar', '48000', '-c:a', 'aac', '-b:a', '192k', '-shortest', '-movflags', '+faststart', fim]); fs.unlinkSync(lista);
  console.log(`${nome}: ${novos} de ${blocos.length} blocos desenhados agora, ${Math.round((Date.now() - t0) / 1000)}s -> ${fim} (${Math.round(fs.statSync(fim).size / 1e6)} MB)`);
})();
