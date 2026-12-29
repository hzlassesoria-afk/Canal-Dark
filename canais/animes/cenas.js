// Canal "bastidores dos animes": cada cena e uma folha de storyboard. Coluna de texto a esquerda, quadro desenhado a direita.
// desenhar(cena, t, dur, progresso): t em segundos. Os desenhos usam coordenadas do quadro: x 0-1200, y 0-800.
// O traco "respira" 8 vezes por segundo, como desenho segurado por tres quadros.
const PAPEL = '#f1ecdf', FOLHA = '#fffdf6', TINTA = '#1d2242', CINZA = '#676b80', CLARO = '#d5cfbf', AZUL = '#2f62c9', ROSA = '#d62f5b', LUZ = '#ffc940', NOITE = '#171b38', MENTA = '#1d8a78';
const cv = document.getElementById('c'), x = cv.getContext('2d');
const lim = (v) => Math.max(0, Math.min(1, v));
const suave = (v) => 1 - Math.pow(1 - lim(v), 3);
const vai = (t, ini, d = 0.6) => suave((t - ini) / d);
const mix = (a, b, p) => a + (b - a) * p;
const F = (tam, peso = 800) => `${peso} ${tam}px Archivo, 'DejaVu Sans', sans-serif`;
const acaso = (n) => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
let T = 0;

function texto(s, px, py, { tam = 40, cor = TINTA, peso = 800, al = 'left', a = 1 } = {}) {
  x.save(); x.globalAlpha *= a; x.font = F(tam, peso); x.fillStyle = cor; x.textAlign = al; x.fillText(s, px, py); x.restore();
}
function larg(s, tam, peso) { x.save(); x.font = F(tam, peso); const l = x.measureText(s).width; x.restore(); return l; }
function caixa(px, py, w, h, { cor = FOLHA, borda, r = 6, a = 1, lw = 4 } = {}) {
  if (w <= 0 || h <= 0) return;
  x.save(); x.globalAlpha *= a; x.beginPath(); x.roundRect(px, py, w, h, r);
  if (cor) { x.fillStyle = cor; x.fill(); }
  if (borda) { x.strokeStyle = borda; x.lineWidth = lw; x.stroke(); }
  x.restore();
}
// Traco a lapis por pontos, desenhado ate a fracao p.
function traco(pts, { cor = TINTA, lw = 5, p = 1, a = 1, treme = 1.6, fecha, enche } = {}) {
  if (p <= 0) return;
  const k = Math.floor(T * 8), P = pts.map((q, i) => [q[0] + (acaso(i * 3 + k * 17) - 0.5) * 2 * treme, q[1] + (acaso(i * 5 + k * 29) - 0.5) * 2 * treme]);
  if (fecha) P.push(P[0]);
  x.save(); x.globalAlpha *= a; x.strokeStyle = cor; x.lineWidth = lw; x.lineCap = x.lineJoin = 'round'; x.beginPath(); x.moveTo(...P[0]);
  const n = (P.length - 1) * p; for (let i = 1; i <= Math.ceil(n); i++) { const q = Math.min(1, n - i + 1); x.lineTo(mix(P[i - 1][0], P[i][0], q), mix(P[i - 1][1], P[i][1], q)); }
  if (enche && p >= 1) { x.fillStyle = enche; x.fill(); } if (cor) x.stroke(); x.restore();
}
const seg = (x1, y1, x2, y2, o) => traco([[x1, y1], [x2, y2]], o);
const arco = (cx, cy, rx, ry, a0 = 0, a1 = Math.PI * 2, n = 36) => Array.from({ length: n + 1 }, (_, i) => { const g = mix(a0, a1, i / n); return [cx + Math.cos(g) * rx, cy + Math.sin(g) * ry]; });
function seta(x1, y1, x2, y2, cor, p = 1) {
  if (p <= 0) return; seg(x1, y1, x2, y2, { cor, lw: 7, p }); if (p < 0.95) return;
  const g = Math.atan2(y2 - y1, x2 - x1); traco([[x2 - 26 * Math.cos(g - 0.5), y2 - 26 * Math.sin(g - 0.5)], [x2, y2], [x2 - 26 * Math.cos(g + 0.5), y2 - 26 * Math.sin(g + 0.5)]], { cor, lw: 7 });
}
function fundo(cor) { x.fillStyle = cor; x.fillRect(-60, -60, 1320, 920); }
// Folha de animacao com os tres furos.
function folha(px, py, w, h, a = 1, giro = 0) {
  x.save(); x.globalAlpha *= a; x.translate(px + w / 2, py + h / 2); x.rotate(giro); x.shadowColor = '#1d224240'; x.shadowBlur = 16; x.shadowOffsetY = 5; x.fillStyle = FOLHA; x.fillRect(-w / 2, -h / 2, w, h); x.shadowColor = 'transparent';
  x.fillStyle = CLARO; const e = w / 620; for (const q of [-150, 150]) { x.beginPath(); x.roundRect(q * e - 28 * e, -h / 2 + 14 * e, 56 * e, 12 * e, 6 * e); x.fill(); } x.beginPath(); x.arc(0, -h / 2 + 20 * e, 9 * e, 0, 7); x.fill(); x.restore();
}
// Passaro: u=0 asas no alto, u=1 asas embaixo.
function passaro(cx, cy, e, u, { cor = TINTA, a = 1, p = 1, lw = 6, enche } = {}) {
  const s = (q) => [cx + q[0] * e, cy + q[1] * e], w = mix(-150, 95, u), d = mix(-60, 60, u);
  traco([[110, -14], [84, -34], [54, -30], [20, -20], [-40, -10], [-120, 6], [-160, -10], [-150, 22], [-60, 30], [10, 30], [60, 14], [86, -6], [110, -14]].map(s), { cor, a, p, lw, enche });
  traco([[34, -14], [10, w * 0.55 - 14], [-34, w], [-66, w + 6], [-58, d * 0.6], [-44, 0]].map(s), { cor, a, p: lim(p * 1.3 - 0.3), lw, enche });
  if (p > 0.9) { x.save(); x.globalAlpha *= a; x.fillStyle = cor; x.beginPath(); x.arc(cx + 78 * e, cy - 20 * e, 4.5 * e, 0, 7); x.fill(); x.restore(); }
}
// Silhueta simples de um adulto sentado, desenhando.
function sentado(px, py, e, cor, t = 0) {
  x.save(); x.translate(px, py); x.scale(e, e); x.fillStyle = x.strokeStyle = cor; x.lineCap = 'round'; x.beginPath(); x.arc(0, -128, 27, 0, 7); x.fill();
  x.beginPath(); x.moveTo(-34, 0); x.quadraticCurveTo(-46, -92, -8, -98); x.quadraticCurveTo(30, -96, 30, -40); x.lineTo(30, 0); x.fill();
  x.lineWidth = 19; x.beginPath(); x.moveTo(8, -78); x.lineTo(46, -40); x.lineTo(84 + Math.sin(t * 5) * 6, -48); x.stroke(); x.restore();
}
function emPe(px, py, e, cor, a = 1) {
  x.save(); x.globalAlpha *= a; x.translate(px, py); x.scale(e, e); x.fillStyle = cor; x.beginPath(); x.arc(0, -172, 23, 0, 7); x.fill(); x.beginPath(); x.roundRect(-30, -142, 60, 82, [24, 24, 8, 8]); x.fill(); x.fillRect(-24, -64, 20, 64); x.fillRect(4, -64, 20, 64); x.restore();
}
function moeda(px, py, r, a = 1, cor = LUZ) { x.save(); x.globalAlpha *= a; x.fillStyle = cor; x.strokeStyle = TINTA; x.lineWidth = Math.max(2, r / 9); x.beginPath(); x.arc(px, py, r, 0, 7); x.fill(); x.stroke(); x.fillStyle = TINTA; x.fillRect(px - r * 0.2, py - r * 0.2, r * 0.4, r * 0.4); x.restore(); }
const nota = (s, cor = CINZA) => texto(s, 1160, 768, { tam: 28, peso: 500, cor, al: 'right' });

const ICONES = {
  ingresso(cx, cy, p) { traco([[-90, -50], [90, -50], [90, -14], [74, 0], [90, 14], [90, 50], [-90, 50], [-90, 14], [-74, 0], [-90, -14]].map(([a, b]) => [cx + a, cy + b]), { p, fecha: 1, enche: LUZ }); seg(cx + 34, cy - 36, cx + 34, cy + 36, { p, lw: 4 }); },
  tela(cx, cy, p) { traco([[-100, -62], [100, -62], [100, 50], [-100, 50]].map(([a, b]) => [cx + a, cy + b]), { p, fecha: 1, enche: '#cfdcf6' }); traco([[-20, -34], [34, -6], [-20, 22]].map(([a, b]) => [cx + a, cy + b]), { p, fecha: 1, enche: ROSA }); seg(cx - 50, cy + 70, cx + 50, cy + 70, { p }); },
  produto(cx, cy, p) { traco([[-62, -58], [-26, -72], [0, -52], [26, -72], [62, -58], [96, -14], [64, 6], [56, -8], [56, 72], [-56, 72], [-56, -8], [-64, 6], [-96, -14]].map(([a, b]) => [cx + a, cy + b]), { p, fecha: 1, enche: '#f4c3cf' }); },
  musica(cx, cy, p) { traco([[-40, 48], [-40, -56], [54, -74], [54, 30]].map(([a, b]) => [cx + a, cy + b]), { p, lw: 9 }); if (p >= 1) for (const [a, b] of [[-62, 50], [32, 32]]) { x.fillStyle = TINTA; x.beginPath(); x.ellipse(cx + a, cy + b, 27, 20, -0.3, 0, 7); x.fill(); } },
  lapis(cx, cy, p) { traco([[-88, 60], [-72, 18], [54, -78], [86, -40], [-44, 50]].map(([a, b]) => [cx + a, cy + b]), { p, fecha: 1, enche: LUZ }); },
  mestre(cx, cy, p) { if (p > 0) { emPe(cx - 62, cy + 88, 0.88 * p, ROSA); emPe(cx + 62, cy + 88, 0.75 * p, TINTA); } },
  cracha(cx, cy, p) { traco([[-54, -44], [54, -44], [54, 76], [-54, 76]].map(([a, b]) => [cx + a, cy + b]), { p, fecha: 1, enche: '#cfdcf6' }); traco([[-28, -90], [0, -44], [28, -90]].map(([a, b]) => [cx + a, cy + b]), { p }); traco(arco(cx, cy - 4, 18, 18), { p }); seg(cx - 30, cy + 46, cx + 30, cy + 46, { p }); },
};

const TIPOS = {
  // Mesa de luz: folhas se empilham, o lapis desenha e a etiqueta de preco cai.
  mesaluz(c, t, m) {
    fundo(NOITE); const g = x.createRadialGradient(600, 400, 60, 600, 400, 640); g.addColorStop(0, '#fff3c4'); g.addColorStop(0.55, '#f0cf7c'); g.addColorStop(1, '#5b5470'); caixa(110, 70, 980, 660, { cor: g, r: 24, borda: '#454a70', lw: 10 });
    for (let i = 0; i < 3; i++) { const a = vai(t, 0.1 + i * 0.25, 0.6); folha(250 + (i - 1) * 16, 140 - (1 - a) * 120 + i * 5, 700, 500, a * 0.9, (i - 1) * 0.035); }
    passaro(610, 420, 1.55, 0.95, { cor: AZUL, a: 0.25, lw: 5 }); const p = lim((t - 0.7) / (c.rapido ? 1.6 : 3.2)); passaro(610, 420, 1.55, 0.1, { p, lw: 8 });
    const q = p < 1 ? [mix(790, 420, p), 400 - Math.sin(p * 9) * 90] : [930, 560]; x.save(); x.translate(q[0], q[1]); x.rotate(-0.8); x.fillStyle = TINTA; x.beginPath(); x.moveTo(0, 0); x.lineTo(26, -11); x.lineTo(26, 11); x.fill(); x.fillStyle = ROSA; x.fillRect(26, -11, 170, 22); x.restore();
    if (c.valor) { const e = vai(t, m[0], 0.45), w = Math.max(larg(c.valor, 76), larg(c.rotulo, 32, 500)) + 90; x.save(); x.globalAlpha *= e; x.translate(320, 625 - 60 * (1 - e)); x.rotate(-0.05); caixa(-150, -86, w, 160, { cor: ROSA, r: 12 }); texto(c.valor, -106, 0, { tam: 76, cor: '#fff' }); texto(c.rotulo, -104, 46, { tam: 32, peso: 500, cor: '#fff' }); x.restore(); }
  },
  // Cidade a noite. Janelas acendem (ou apagam) e um estudio continua trabalhando.
  cidade(c, t, m, dur) {
    fundo(NOITE); for (let i = 0; i < 50; i++) { x.fillStyle = '#ffffff'; x.globalAlpha = 0.25 + 0.3 * acaso(i + Math.floor(t * 2)); x.fillRect(acaso(i) * 1200, acaso(i + 90) * 330, 4, 4); } x.globalAlpha = 1;
    x.fillStyle = '#f7ecc8'; x.beginPath(); x.arc(1010, 130, 58, 0, 7); x.fill();
    const p = lim((t - (m[0] || 0)) / 3);
    for (let i = 0; i < 9; i++) { const w = 118 + acaso(i + 4) * 50, h = 260 + acaso(i + 20) * 190, px = i * 136 - 20; x.fillStyle = i % 2 ? '#2b3160' : '#232850'; x.fillRect(px, 800 - h, w, h);
      for (let l = 0; l < h / 48 - 1; l++) for (let k = 0; k < 3; k++) { const id = acaso(i * 50 + l * 7 + k), on = c.apaga ? id > p * 0.95 : id < p * 0.85; x.fillStyle = on ? LUZ : '#3a4178'; x.fillRect(px + 16 + k * 36, 800 - h + 20 + l * 48, 22, 26); } }
    x.fillStyle = '#0f1229'; x.fillRect(430, 440, 360, 360); const br = 0.9 + 0.1 * Math.sin(t * 3); caixa(465, 480, 290, 190, { cor: '#ffe49a', a: br, r: 4 }); sentado(560, 668, 1, NOITE, t); x.fillStyle = NOITE; x.fillRect(600, 622, 140, 10); x.fillRect(722, 622, 10, 48);
    if (c.texto) { const a = vai(t, m[0], 0.6); texto(c.texto, 60, 170, { tam: c.tam || 118, cor: LUZ, a }); texto(c.sub, 64, 232, { tam: 40, peso: 500, cor: '#fff', a }); }
  },
  // Uma frase grande, escrita na folha e sublinhada a lapis.
  palavra(c, t, m) {
    fundo(PAPEL); folha(90, 90, 1020, 620, vai(t, 0, 0.5)); for (let i = 0; i < 6; i++) seg(150, 230 + i * 78, 1050, 230 + i * 78, { cor: '#dfe6f5', lw: 3, treme: 0 });
    c.linhas.forEach((l, i) => { const a = vai(t, i ? m[i - 1] : 0.3, 0.5), y = 400 + (i - (c.linhas.length - 1) / 2) * 140, u = c.linhas.length - 1 === i; let tam = 112; while (larg(l, tam) > 900) tam -= 4; texto(l, 600, y + 14 * (1 - a), { tam, al: 'center', a, cor: u ? ROSA : TINTA });
      if (u) { const w = larg(l, tam) / 2; traco(Array.from({ length: 14 }, (_, k) => [600 - w + (2 * w * k) / 13, y + 40 + (k % 2) * 9]), { cor: LUZ, lw: 13, p: lim((t - (i ? m[i - 1] : 0.3) - 0.4) / 0.7) }); } });
  },
  // Folioscopio: o passaro voa. Em "sem", os desenhos do meio somem e o movimento quebra.
  flip(c, t, m) {
    fundo('#cddcf5'); for (let i = 0; i < 4; i++) { const px = ((i * 370 - t * 40) % 1500 + 1500) % 1500 - 150; x.fillStyle = '#fff'; x.beginPath(); x.ellipse(px, 160 + (i % 2) * 330, 120, 34, 0, 0, 7); x.ellipse(px + 50, 138 + (i % 2) * 330, 62, 38, 0, 0, 7); x.fill(); }
    const q = Math.floor(t * 8) / 8, sem = c.sem && t > m[0], ciclo = (q * 0.95) % 1; let u = 0.5 - 0.5 * Math.cos(ciclo * Math.PI * 2), dy = Math.sin(ciclo * 6.28) * 30;
    if (sem) { u = Math.floor(t * 1.2) % 2; dy = u ? 60 : -60; }
    passaro(sem ? (u ? 720 : 480) : 600, 370 + dy, 1.7, u, { lw: 9, enche: '#fff' });
    for (let i = 0; i < 8; i++) { const px = 72 + i * 134, meio = i % 4 !== 0, some = meio && c.sem ? vai(t, m[0] + i * 0.05, 0.4) : 0, on = !sem && Math.floor(q * 8) % 8 === i; caixa(px, 630 + some * 90, 118, 92, { borda: on ? ROSA : TINTA, lw: on ? 8 : 4, a: 1 - some }); passaro(px + 64, 680 + some * 90, 0.33, 0.5 - 0.5 * Math.cos((i / 8) * 6.28), { lw: 3, a: 1 - some }); }
  },
  // Duas poses-chave; os desenhos do meio nascem entre elas.
  entremeio(c, t, m) {
    fundo('#fff4d2'); [[165, 0, 0], [1035, 1, 0]].forEach(([px, u]) => { const a = vai(t, m[0] + u * 0.5, 0.5); folha(px - 145, 215, 290, 260, a); passaro(px + 12, 358, 0.76, u, { p: lim((t - m[0] - u * 0.5) / 1), a }); texto(u ? 'pose final' : 'pose inicial', px, 545, { tam: 38, al: 'center', a }); });
    for (let i = 0; i < 3; i++) { const a = vai(t, m[1] + i * 0.4, 0.6), px = 410 + i * 190; folha(px - 85, 272 - 40 * (1 - a), 170, 145, a); passaro(px + 8, 352 - 40 * (1 - a), 0.44, (i + 1) / 4, { cor: ROSA, lw: 5, a }); }
    const b = vai(t, m[2], 0.6); traco([[310, 600], [310, 632], [890, 632], [890, 600]], { cor: ROSA, lw: 7, p: b }); texto('dōga: os desenhos do meio', 600, 705, { tam: 50, al: 'center', cor: ROSA, a: b });
  },
  // Um segundo de filme: 24 quadros, 8 desenhos.
  quadros(c, t, m) {
    fundo(NOITE); const g = vai(t, m[1], 1), cores = ['#8fb2ff', LUZ, '#ff9db4'], on = Math.floor(t * 8) % 24;
    for (let i = 0; i < 24; i++) { const px = 66 + (i % 6) * 180, py = 72 + Math.floor(i / 6) * 134, a = vai(t, m[0] + i * 0.05, 0.3), d = Math.floor(i / 3); caixa(px, py, 168, 116, { cor: g > 0.5 ? cores[d % 3] : FOLHA, a, r: 4, borda: on === i ? '#fff' : null, lw: 9 }); passaro(px + 90, py + 68, 0.36, 0.5 - 0.5 * Math.cos(((g > 0.5 ? d * 3 : i) / 24) * 6.28), { lw: 4, a }); }
    texto('24 quadros', 66, 705, { tam: 66, cor: '#fff', a: vai(t, m[0], 0.5) }); texto('8 desenhos', 1134, 705, { tam: 66, cor: LUZ, al: 'right', a: vai(t, m[2], 0.5) }); seta(490, 682, 700, 682, '#fff', vai(t, m[2] - 0.4, 0.6));
  },
  // Pilha de folhas que cresce com a conta ao lado.
  pilha(c, t, m) {
    fundo(PAPEL); x.fillStyle = '#cbb894'; x.fillRect(-60, 690, 1320, 200); const p = vai(t, m[0], 2), n = Math.round(c.camadas * p);
    for (let i = 0; i < n; i++) { const dx = (acaso(i) - 0.5) * 22; x.fillStyle = i % 2 ? '#fffdf6' : '#ebe4d2'; x.strokeStyle = '#8f8b9c'; x.lineWidth = 1.5; x.beginPath(); x.rect(90 + dx, 682 - i * 9, 380, 9); x.fill(); x.stroke(); }
    passaro(285, 640 - n * 9, 0.6, 0.5 - 0.5 * Math.cos(t * 5), { lw: 5 });
    c.conta.forEach((q, i) => { const a = vai(t, m[i], 0.6), y = 170 + i * 175, u = i === c.conta.length - 1; if (u) seg(570, y - 98, 1130, y - 98, { lw: 6, p: a }); texto(q[0], 1130, y + 20, { tam: u ? 96 : 80, al: 'right', a, cor: u ? ROSA : TINTA }); texto(q[1], 1130, y + 64, { tam: 34, peso: 500, al: 'right', cor: CINZA, a }); });
    nota(c.nota || 'conta de exemplo', TINTA);
  },
  // Storyboard: um quadrinho por item.
  storyboard(c, t, m) {
    fundo('#dfe8f8'); c.itens.forEach((q, i) => { const a = vai(t, m[i], 0.5), px = 70 + (i % 2) * 550, py = 50 + Math.floor(i / 2) * 365; caixa(px, py, 510, 330, { borda: TINTA, a: mix(0.35, 1, a) }); texto(String(i + 1), px + 22, py + 50, { tam: 36, cor: CINZA }); if (a) { ICONES[q[0]](px + 255, py + 130, lim((t - m[i]) / 0.7)); texto(q[1], px + 255, py + 288, { tam: 42, al: 'center', a }); } });
  },
  // Barras deitadas na mesma escala, a partir do zero.
  barras(c, t, m) {
    fundo(PAPEL); const mx = Math.max(...c.itens.map((q) => q.v)), n = c.itens.length, passo = 680 / n, h = Math.min(130, passo * 0.5);
    seg(60, 40, 60, 740, { lw: 5 });
    c.itens.forEach((q, i) => { const y = 60 + i * passo + (passo - h) / 2 + 14, on = vai(t, m[i], 1), l = 800 * (q.v / mx); texto(q.rotulo, 84, y - 18, { tam: 38, peso: 500, a: vai(t, m[i], 0.5) }); caixa(62, y, l * on, h, { cor: q.cor ? ROSA : i % 2 ? MENTA : AZUL, r: 0 });
      for (let k = 16; k < l * on - 12; k += 26) seg(62 + k, y + h - 8, 62 + k + 10, y + 8, { cor: '#ffffff40', lw: 3 }); texto(q.texto, 62 + l * on + 24, y + h / 2 + 20, { tam: 56, a: on, cor: q.cor ? ROSA : TINTA }); });
    if (c.nota) nota(c.nota);
  },
  // Cem fichas: cada uma vale um por cento.
  cem(c, t, m) {
    fundo(c.moedas ? NOITE : '#fbe3e0'); const cores = [ROSA, '#e39a1c'];
    for (let i = 0; i < 100; i++) { const px = 74 + (i % 10) * 72, py = 74 + Math.floor(i / 10) * 72, a = vai(t, 0.1 + i * 0.008, 0.3); let ini = 0, at = 0, cor = cores[0]; c.grupos.forEach((g, k) => { const f = lim(g.v - (i - ini)); if (i + 1 > ini && f > 0 && !at) { at = f * vai(t, m[k] + (i - ini) * 0.02, 0.4); cor = cores[k]; } ini += g.v; });
      if (c.moedas) moeda(px, py, 29, a * mix(0.33, 1, at), at ? LUZ : '#8a8fb5'); else { caixa(px - 27, py - 31, 54, 62, { borda: '#8c8794', lw: 2, a }); if (at) caixa(px - 27, py - 31, 54 * lim(at), 62, { cor, r: 2 }); } }
    let y = c.grupos.length > 1 ? 210 : 320; c.grupos.forEach((g, k) => { const a = vai(t, m[k], 0.6); texto(g.texto, 800, y, { tam: 100, cor: c.moedas ? LUZ : k ? '#8d5a00' : ROSA, a }); g.rotulo.split('|').forEach((l, j) => texto(l, 804, y + 54 + j * 44, { tam: 36, peso: 500, cor: c.moedas ? '#fff' : TINTA, a })); y += 270; });
  },
  // A folha desce de contrato em contrato e o pedaco de cada um encolhe.
  cascata(c, t, m) {
    fundo('#fff4d2'); c.niveis.forEach((q, i) => { const a = vai(t, m[i], 0.6), n = c.niveis.length, w = 640 - i * 40, px = 40 + i * ((520 + 40 * (n - 1) - 40) / (n - 1)), y = 60 + i * (640 / n), h = 640 / n - 40; caixa(px, y, w, h, { borda: i === n - 1 ? ROSA : TINTA, a, lw: 6 }); texto(q, px + 34, y + h / 2 + 16, { tam: 46, a, cor: i === n - 1 ? ROSA : TINTA }); moeda(px + w - 60, y + h / 2, Math.max(15, 44 - i * 10), a);
      if (i) traco([[px - 34, y - 34], [px - 34, y + h / 2], [px - 8, y + h / 2]], { cor: AZUL, lw: 7, p: a }); });
    nota('ilustração, sem escala', TINTA);
  },
  // Mesa do comite vista de cima: cada empresa senta e poe a sua parte.
  comite(c, t, m) {
    fundo('#2a3064'); const cx = 600, cy = 400; x.fillStyle = '#a97e52'; x.beginPath(); x.ellipse(cx, cy, 262, 200, 0, 0, 7); x.fill(); traco(arco(cx, cy, 262, 200), { cor: '#e0bd8d', lw: 8 });
    c.membros.forEach((q, i) => { const g = -Math.PI / 2 + (i * 6.283) / c.membros.length, px = cx + Math.cos(g) * 450, py = cy + Math.sin(g) * 300, a = vai(t, m[i + 1], 0.5), w = larg(q, 38) + 56; caixa(px - w / 2, py - 38, w, 76, { a, r: 38 }); texto(q, px, py + 13, { tam: 38, al: 'center', a });
      const d = vai(t, m[i + 1] + 0.3, 0.9); if (d) for (let k = 0; k < 3; k++) moeda(mix(px, cx + Math.cos(g) * 65 + k * 14 - 14, d), mix(py, cy + 45 + Math.sin(g) * 35 - k * 9, d), 25, lim(d * 3)); });
    texto(c.centro, cx, cy - 60, { tam: 50, al: 'center', cor: '#fff', a: vai(t, m[0], 0.5) });
  },
  // Balanca: de um lado o risco, do outro o retorno.
  balanca(c, t, m) {
    fundo('#dcefe9'); const p = vai(t, m[0], 1), q = vai(t, m[1], 1), g = 0.2 * p * (1 - q) * -1 + (c.fim || 0) * q, cx = 600, cy = 190; traco([[cx, 690], [cx, cy]], { lw: 16 }); traco([[430, 694], [770, 694]], { lw: 16 }); const L = 360, A = [cx - L * Math.cos(g), cy - L * Math.sin(g)], B = [cx + L * Math.cos(g), cy + L * Math.sin(g)]; traco([A, [cx, cy], B], { lw: 13 }); moeda(cx, cy, 26);
    [[A, c.a, p, AZUL], [B, c.b, q, ROSA]].forEach(([P, s, a, cor]) => { traco([[P[0] - 125, P[1] + 210], P, [P[0] + 125, P[1] + 210]], { lw: 4 }); traco(arco(P[0], P[1] + 210, 135, 52, 0, Math.PI), { fecha: 1, enche: '#fff', lw: 6 }); caixa(P[0] - 95, P[1] + 92 - 60 * (1 - a), 190, 114, { cor, a, r: 8 }); texto(s[0], P[0], P[1] + 166 - 60 * (1 - a), { tam: 50, al: 'center', cor: '#fff', a }); texto(s[1], P[0], P[1] + 318, { tam: 36, al: 'center', a }); });
    if (c.nota) nota(c.nota, TINTA);
  },
  // Quem entra na divisao e quem recebe valor fixo.
  divisao(c, t, m) {
    fundo(PAPEL); const no = (s, px, py, w, a, cor) => { caixa(px - w / 2, py - 55, w, 110, { borda: cor, a, lw: 6 }); texto(s, px, py + 15, { tam: 44, al: 'center', a, cor }); };
    no('Sucesso do anime', 600, 100, 460, vai(t, 0.1), TINTA); no('Comitê', 320, 390, 300, vai(t, m[0]), AZUL); no('Estúdio', 890, 390, 300, vai(t, m[1]), ROSA);
    seta(500, 172, 370, 318, AZUL, vai(t, m[0], 0.7)); texto('lucro dividido', 385, 250, { tam: 36, peso: 500, al: 'right', cor: AZUL, a: vai(t, m[0] + 0.3) });
    if (t > m[0]) for (let i = 0; i < 6; i++) moeda(190 + i * 52, 640 - Math.abs(Math.sin(t * 2 + i)) * 60 * vai(t, m[0]), 30, vai(t, m[0] + i * 0.15)); 
    seta(490, 390, 722, 390, ROSA, vai(t, m[1], 0.7)); texto('valor fixo', 606, 360, { tam: 36, peso: 500, al: 'center', cor: ROSA, a: vai(t, m[1] + 0.3) }); moeda(890, 550, 34, vai(t, m[1] + 0.3));
    const f = vai(t, m[2], 0.5); if (f) { x.save(); x.setLineDash([16, 16]); x.globalAlpha *= f; x.strokeStyle = CINZA; x.lineWidth = 6; x.beginPath(); x.moveTo(710, 172); x.lineTo(840, 318); x.stroke(); x.restore(); seg(745, 275, 805, 215, { cor: ROSA, lw: 13, p: f }); seg(745, 215, 805, 275, { cor: ROSA, lw: 13, p: f }); texto('sem investir, fica fora', 1160, 680, { tam: 44, al: 'right', cor: ROSA, a: f }); }
  },
  // Documento oficial com trecho grifado e carimbo.
  carimbo(c, t, m) {
    fundo('#cfd8ee'); const p = vai(t, 0, 0.8); x.save(); x.translate(600, 420 + 300 * (1 - p)); x.rotate(-0.025); caixa(-410, -350, 820, 700, { r: 4 }); texto(c.cabecalho, -350, -262, { tam: 40 }); seg(-350, -235, 350, -235, { lw: 5 });
    c.linhas.forEach((l, i) => { const a = vai(t, m[i], 0.6), y = -140 + i * 118; caixa(-362, y - 46, (larg(l, 46) + 24) * a, 64, { cor: '#ffe08a', r: 2 }); texto(l, -350, y, { tam: 46, a: mix(0.12, 1, a) }); seg(-350, y + 44, 210 - i * 60, y + 44, { cor: CLARO, lw: 9 }); });
    const k = vai(t, m[m.length - 1] + 0.5, 0.3); if (k) { x.translate(215, 235); x.rotate(-0.16); x.scale(2 - k, 2 - k); traco(arco(0, 0, 130, 90), { cor: ROSA, lw: 9, a: k }); texto(c.selo, 0, 19, { tam: 58, al: 'center', cor: ROSA, a: k }); } x.restore();
  },
  // A venda sobe; o valor pago pelo desenho fica parado.
  parado(c, t, m) {
    fundo(FOLHA); for (let i = 0; i < 12; i++) seg(80 + i * 95, 60, 80 + i * 95, 690, { cor: '#e3e9f6', lw: 3, treme: 0 }); for (let i = 0; i < 7; i++) seg(80, 60 + i * 105, 1125, 60 + i * 105, { cor: '#e3e9f6', lw: 3, treme: 0 }); traco([[80, 60], [80, 690], [1125, 690]], { lw: 6 });
    const p = lim((t - m[0]) / 2.6), A = Array.from({ length: 25 }, (_, i) => [80 + (i / 24) * 940, 600 - 470 * Math.pow(i / 24, 2.4)]), B = Array.from({ length: 25 }, (_, i) => [80 + (i / 24) * 940, 620]); traco(A, { cor: AZUL, lw: 12, p }); traco(B, { cor: ROSA, lw: 12, p: lim((t - m[1]) / 1.4) });
    texto('vendas do anime', 740, 200, { tam: 46, al: 'right', cor: AZUL, a: vai(t, m[0] + 1) }); texto('valor pago pelo desenho', 1020, 585, { tam: 46, al: 'right', cor: ROSA, a: vai(t, m[1]) }); texto('ilustração', 1160, 755, { tam: 28, peso: 500, cor: CINZA, al: 'right' });
  },
  // A folha vira aviao de papel e atravessa o mar.
  viagem(c, t, m) {
    fundo('#a9d2e4'); for (let l = 0; l < 7; l++) traco(Array.from({ length: 25 }, (_, i) => [i * 50, 330 + l * 70 + Math.sin(i * 0.9 + t * 2 + l) * 9]), { cor: '#79aec6', lw: 5, treme: 0 });
    traco([[1240, 380], [1080, 350], [960, 420], [900, 530], [780, 600], [820, 690], [960, 670], [1040, 760], [1240, 760]], { fecha: 1, enche: '#e9dfbf', lw: 6 }); traco([[-40, 300], [170, 280], [330, 350], [350, 460], [380, 560], [390, 650], [230, 860], [-40, 860]], { fecha: 1, enche: '#f3c9a5', lw: 6 }); texto(c.de, 1040, 590, { tam: 48, al: 'center' }); texto(c.para[0], 40, 440, { tam: 44 }); texto(c.para[1], 40, 610, { tam: 44 });
    for (let i = 0; i < 5; i++) { const w = t - m[0] - i * 0.8; if (w <= 0) continue; const u = (w % 4) / 4; const px = mix(940, 370, u), py = 470 - Math.sin(u * Math.PI) * 170 + i * 12; traco([[px - 60, py + 8], [px + 56, py - 36], [px + 22, py + 32], [px + 4, py + 8]], { fecha: 1, enche: '#fff', lw: 5 }); traco([[px - 60, py + 8], [px + 4, py + 8], [px + 56, py - 36]], { lw: 4 }); }
    texto('ilustração, sem escala', 620, 768, { tam: 28, peso: 500, al: 'center' }); texto(c.valor, 600, 135, { tam: 104, al: 'center', a: vai(t, m[1], 0.5) }); texto(c.rotulo, 600, 190, { tam: 38, peso: 500, al: 'center', a: vai(t, m[1], 0.5) });
  },
  // Escada da carreira; a altura de cada degrau esta na escala da renda.
  escada(c, t, m) {
    fundo('#dfe8f8'); const mx = Math.max(...c.degraus.map((q) => q.v)), w = 350; seg(50, 700, 1150, 700, { lw: 6 });
    c.degraus.forEach((q, i) => { const px = 75 + i * w, a = vai(t, m[i], 0.8), h = 430 * (q.v / mx) * a; caixa(px, 698 - h, w, h, { cor: [ROSA, AZUL, MENTA][i], r: 0 }); emPe(px + 66, 698 - h, 0.68, TINTA, a); texto(q.texto, px + 104, 675 - h, { tam: 52, a }); texto(q.sub, px + w / 2, 640, { tam: 32, peso: 500, al: 'center', cor: '#fff', a }); texto(q.nome, px + w / 2, 752, { tam: 34, al: 'center', a }); });
    texto('renda média por ano, em ienes', 60, 64, { tam: 32, peso: 500, cor: TINTA });
  },
  // Gente que comeca a subir e desiste antes do meio.
  desistir(c, t, m) {
    fundo('#fbe3e0'); [[60, 640, 330], [410, 480, 330], [760, 320, 380]].forEach(([px, y, w], i) => { caixa(px, y, w, 800 - y, { cor: ['#e9a5b3', '#d9798f', '#b8486a'][i], r: 0 }); texto(c.degraus[i], px + w / 2, 745, { tam: 38, al: 'center', cor: i === 2 ? '#fff' : TINTA }); });
    for (let i = 0; i < 6; i++) { const s = vai(t, m[0] + i * 0.25, 0.8), fica = i === 3; emPe(100 + i * 50, 640 + (fica ? 0 : 60 * s), 0.72, TINTA, vai(t, i * 0.1) * (fica ? 1 : 1 - s * 0.9)); } for (let i = 0; i < 2; i++) emPe(490 + i * 130, 480, 0.8, TINTA, vai(t, 0.5 + i * 0.2) * (i ? 1 - 0.88 * vai(t, m[1]) : 1)); x.save(); x.setLineDash([12, 12]); x.strokeStyle = TINTA; x.lineWidth = 4; x.globalAlpha = vai(t, m[1]); for (let i = 0; i < 3; i++) { const px = 850 + i * 105; x.beginPath(); x.arc(px, 172, 20, 0, 7); x.stroke(); x.strokeRect(px - 26, 200, 52, 116); } x.restore(); texto('quem vai estar aqui?', 1140, 110, { tam: 46, al: 'right', a: vai(t, m[1]), cor: ROSA }); texto('ilustração', 60, 60, { tam: 28, peso: 500 });
  },
  // Relogio que gira e duas torres de horas na mesma escala.
  horas(c, t, m) {
    fundo(NOITE); const cx = 300, cy = 370, R = 225; x.fillStyle = FOLHA; x.beginPath(); x.arc(cx, cy, R, 0, 7); x.fill(); traco(arco(cx, cy, R, R), { cor: LUZ, lw: 12 }); for (let i = 0; i < 12; i++) { const g = (i * Math.PI) / 6; seg(cx + Math.cos(g) * 185, cy + Math.sin(g) * 185, cx + Math.cos(g) * 206, cy + Math.sin(g) * 206, { lw: 7 }); } const g = t * 1.1; seg(cx, cy, cx + Math.sin(g) * 165, cy - Math.cos(g) * 165, { lw: 9 }); seg(cx, cy, cx + Math.sin(g / 12 + 4) * 105, cy - Math.cos(g / 12 + 4) * 105, { lw: 14, cor: ROSA });
    const mx = Math.max(...c.itens.map((q) => q.v)); c.itens.forEach((q, i) => { const a = vai(t, m[i], 1.1), h = 470 * (q.v / mx) * a, px = 640 + i * 270; caixa(px, 650 - h, 210, h, { cor: i ? '#8fb2ff' : ROSA, r: 0 }); texto(q.texto, px + 105, 625 - h, { tam: 64, al: 'center', cor: '#fff', a }); q.rotulo.split('|').forEach((l, k) => texto(l, px + 105, 695 + k * 38, { tam: 31, peso: 500, al: 'center', cor: '#fff', a })); }); seg(610, 652, 1150, 652, { cor: '#fff', lw: 5 }); texto('horas por mês', 300, 690, { tam: 40, al: 'center', cor: LUZ });
  },
  // A etiqueta de preco vira cracha de funcionario.
  cracha(c, t, m) {
    fundo('#dcefe9'); const p = vai(t, m[0], 0.8); x.save(); x.globalAlpha = 1 - p; x.translate(600, 400 + 500 * p); x.rotate(-0.1 - p); traco([[-300, 0], [-210, -120], [300, -120], [300, 120], [-210, 120]], { fecha: 1, enche: LUZ, lw: 7 }); traco(arco(-215, 0, 20, 20), { enche: '#fff' }); texto(c.de, 55, 20, { tam: 60, al: 'center' }); x.restore();
    if (p) { x.save(); x.globalAlpha = p; x.translate(600, -40); x.rotate(Math.sin(t * 1.6) * 0.03); x.translate(0, -500 * (1 - p)); traco([[-60, -60], [0, 150], [60, -60]], { cor: AZUL, lw: 18 }); caixa(-260, 150, 520, 610, { borda: TINTA, r: 22, lw: 7 }); caixa(-260, 150, 520, 92, { cor: AZUL, r: 22 }); texto(c.para, 0, 212, { tam: 46, al: 'center', cor: '#fff' }); caixa(-110, 280, 220, 230, { cor: '#cfdcf6' }); x.fillStyle = TINTA; x.beginPath(); x.arc(0, 365, 42, 0, 7); x.fill(); x.beginPath(); x.roundRect(-76, 420, 152, 90, [60, 60, 0, 0]); x.fill(); c.itens.forEach((q, i) => texto(q, 0, 580 + i * 62, { tam: 42, al: 'center', a: vai(t, m[i + 1], 0.5) })); x.restore(); }
  },
  // Sala onde o dinheiro e dividido: a porta abre e a silhueta do desenhista aparece do lado de fora.
  porta(c, t, m) {
    fundo(NOITE); x.fillStyle = '#0f1229'; x.fillRect(-60, 690, 1320, 200); const p = vai(t, m[0], 1.4); caixa(610, 130, 400, 562, { cor: '#ffe49a', r: 0 }); x.save(); x.beginPath(); x.rect(610, 130, 400, 562); x.clip(); x.fillStyle = '#a97e52'; x.fillRect(640, 560, 340, 22); x.fillRect(790, 570, 40, 130); [690, 930].forEach((q) => emPe(q, 692, 1.25, '#3a3f73')); for (let i = 0; i < 5; i++) moeda(760 + i * 26, 540 - (i % 2) * 24, 22); x.restore();
    x.fillStyle = '#ffe49a'; x.globalAlpha = 0.3 * p; x.beginPath(); x.moveTo(610, 692); x.lineTo(1010, 692); x.lineTo(700, 860); x.lineTo(60, 860); x.fill(); x.globalAlpha = 1; x.fillStyle = '#4a5190'; x.beginPath(); x.moveTo(1010, 130); x.lineTo(mix(610, 1120, p), 130 - 50 * p); x.lineTo(mix(610, 1120, p), 692 + 60 * p); x.lineTo(1010, 692); x.fill(); traco([[610, 692], [610, 130], [1010, 130], [1010, 692]], { cor: '#8b92cf', lw: 14 });
    emPe(300, 740, 1.6, '#c9cff5'); x.save(); x.translate(378, 560); x.rotate(0.12); folha(-60, -45, 130, 100); passaro(6, 12, 0.32, 0.2, { lw: 3 }); x.restore(); (c.texto || []).forEach((l, i) => texto(l, 60, 120 + i * 78, { tam: 54, cor: i ? LUZ : '#fff', a: vai(t, m[1] + i * 0.5, 0.6) }));
  },
};

function quebra(s, tam, w) { x.font = F(tam); const o = ['']; for (const p of s.split(' ')) { const e = (o[o.length - 1] + ' ' + p).trim(); if (x.measureText(e).width > w && o[o.length - 1]) o.push(p); else o[o.length - 1] = e; } return o; }

window.TIPOS = Object.keys(TIPOS);
window.desenhar = (c, t, dur, prog, marcos) => {
  T = t; x.setTransform(1, 0, 0, 1, 0, 0); x.globalAlpha = 1; x.textBaseline = 'alphabetic'; x.fillStyle = PAPEL; x.fillRect(0, 0, 1920, 1080);
  x.fillStyle = '#e4ddcb'; for (let i = 0; i < 27; i++) x.fillRect(0, i * 42, 1920, 1.5); // pauta da folha
  // quadro
  x.fillStyle = '#d2c9b3'; x.fillRect(674, 104, 1200, 800); x.save(); x.beginPath(); x.rect(660, 90, 1200, 800); x.clip(); x.translate(660, 90);
  const z = 1 + 0.012 * (t / dur); x.translate(600, 400); x.scale(z, z); x.translate(-600, -400); TIPOS[c.cena.tipo](c.cena, t, marcos, dur);
  const f = Math.max(1 - t / 0.2, 1 - (dur - t) / 0.2); if (f > 0) { x.globalAlpha = lim(f); fundo(FOLHA); } x.restore();
  x.strokeStyle = TINTA; x.lineWidth = 7; x.strokeRect(660, 90, 1200, 800);
  // coluna de anotacoes
  const e = vai(t, 0.1, 0.5); let tam = c.titulo.length <= 11 ? 104 : 74, lin; for (;; tam -= 2) { lin = quebra(c.titulo, tam, 540); if (lin.length <= 5 && lin.every((l) => x.measureText(l).width <= 540)) break; }
  x.save(); x.globalAlpha = e; quebra(c.chapeu, 32, 500).forEach((l, i) => { const w = larg(l, 32); caixa(60, 90 + i * 54, w + 36, 50, { cor: TINTA, r: 0 }); texto(l, 78, 126 + i * 54, { tam: 32, cor: '#fff' }); }); x.restore();
  const y0 = 490 - ((lin.length - 1) * tam * 1.05) / 2; lin.forEach((l, i) => texto(l, 60, y0 + i * tam * 1.05 + 16 * (1 - e), { tam, a: e }));
  if (c.apoio) { x.font = F(38, 500); const ap = ['']; for (const p of c.apoio.split(' ')) { const s = (ap[ap.length - 1] + ' ' + p).trim(); if (x.measureText(s).width > 540 && ap[ap.length - 1]) ap.push(p); else ap[ap.length - 1] = s; } const ya = y0 + (lin.length - 1) * tam * 1.05 + 76; ap.forEach((l, i) => texto(l, 60, ya + i * 48, { tam: 38, peso: 500, cor: '#4b4f68', a: vai(t, 0.4, 0.5) })); }
  // regua de 24 quadros como barra de progresso
  for (let i = 0; i < 24; i++) { const px = 60 + i * 75.2, on = lim(prog * 24 - i); caixa(px, 972, 66, 30, { cor: '#ddd5c1', r: 3 }); if (on) caixa(px, 972, 66 * on, 30, { cor: ROSA, r: 3 }); }
};
