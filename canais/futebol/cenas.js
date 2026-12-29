// Canal de futebol e dinheiro: gramado, prancheta e placar. Canvas 1920x1080, tudo depende so do tempo.
// desenhar(cena, t, dur, progresso, marcos). Titulo em cima; area do desenho (coordenadas locais): x 110-1810, y 90-650.
const FUNDO = '#0e3b2c', FAIXA = '#114433', ESCURO = '#07231a', GIZ = '#f4f1e6', AMAR = '#ffd23f', CORAL = '#ff7a59', AGUA = '#7fd8be', CINZA = '#a9c4b6', LINHA = '#2f6b55';
const cv = document.getElementById('c'), x = cv.getContext('2d');
const lim = (v) => Math.max(0, Math.min(1, v));
const suave = (v) => 1 - Math.pow(1 - lim(v), 3);
const vai = (t, ini, d = 0.6) => suave((t - ini) / d);
const mix = (a, b, p) => a + (b - a) * p;
const F = (tam, peso = 800) => `${peso} ${tam}px Archivo, 'DejaVu Sans', sans-serif`;
const br = (n, casas = 0) => n.toFixed(casas).replace('.', ',');

function texto(s, px, py, { tam = 40, cor = GIZ, peso = 800, al = 'left', a = 1 } = {}) {
  x.save(); x.globalAlpha *= a; x.font = F(tam, peso); x.fillStyle = cor; x.textAlign = al; x.fillText(s, px, py); x.restore();
}
function larg(s, tam, peso = 800) { x.save(); x.font = F(tam, peso); const l = x.measureText(s).width; x.restore(); return l; }
function caixa(px, py, w, h, { cor = ESCURO, borda, r = 10, a = 1, lw = 4 } = {}) {
  if (w <= 0 || h <= 0) return;
  x.save(); x.globalAlpha *= a; x.beginPath(); x.roundRect(px, py, w, h, r);
  if (cor) { x.fillStyle = cor; x.fill(); }
  if (borda) { x.strokeStyle = borda; x.lineWidth = lw; x.stroke(); }
  x.restore();
}
function risco(x1, y1, x2, y2, cor = GIZ, lw = 4, p = 1, a = 1, trac) {
  if (p <= 0) return;
  x.save(); x.globalAlpha *= a; x.strokeStyle = cor; x.lineWidth = lw; x.lineCap = trac ? 'butt' : 'round'; if (trac) x.setLineDash(trac);
  x.beginPath(); x.moveTo(x1, y1); x.lineTo(mix(x1, x2, p), mix(y1, y2, p)); x.stroke(); x.restore();
}
function disco(px, py, r, { cor, borda, lw = 5, a = 1 } = {}) {
  if (r <= 0) return;
  x.save(); x.globalAlpha *= a; x.beginPath(); x.arc(px, py, r, 0, 7); if (cor) { x.fillStyle = cor; x.fill(); } if (borda) { x.strokeStyle = borda; x.lineWidth = lw; x.stroke(); } x.restore();
}
function seta(x1, y1, x2, y2, cor, lw = 7, p = 1, trac) {
  if (p <= 0) return; risco(x1, y1, x2, y2, cor, lw, p, 1, trac);
  const g = Math.atan2(y2 - y1, x2 - x1); x.save(); x.translate(mix(x1, x2, p), mix(y1, y2, p)); x.rotate(g); x.fillStyle = cor; x.beginPath(); x.moveTo(24, 0); x.lineTo(-10, -19); x.lineTo(-10, 19); x.fill(); x.restore();
}
function bola(px, py, r, giro = 0, a = 1) {
  if (r <= 0) return;
  x.save(); x.globalAlpha *= a; x.translate(px, py); x.beginPath(); x.arc(0, 0, r, 0, 7); x.fillStyle = GIZ; x.fill(); x.clip(); x.rotate(giro); x.fillStyle = '#16211c';
  const pent = (cx, cy, q, g) => { x.beginPath(); for (let i = 0; i < 5; i++) { const w = g + i * 1.2566; x.lineTo(cx + q * Math.cos(w), cy + q * Math.sin(w)); } x.fill(); };
  pent(0, 0, r * 0.36, 0); x.strokeStyle = '#16211c'; x.lineWidth = Math.max(1.5, r * 0.05);
  for (let i = 0; i < 5; i++) { const w = i * 1.2566; pent(Math.cos(w) * r * 0.98, Math.sin(w) * r * 0.98, r * 0.33, w + Math.PI); x.beginPath(); x.moveTo(Math.cos(w) * r * 0.36, Math.sin(w) * r * 0.36); x.lineTo(Math.cos(w) * r * 0.7, Math.sin(w) * r * 0.7); x.stroke(); }
  x.restore();
}
// Camisa generica: uma cor so, sem escudo, sem listras.
function camisa(px, py, e, cor, a = 1, num) {
  x.save(); x.globalAlpha *= a; x.translate(px, py); x.scale(e, e); x.fillStyle = cor; x.beginPath();
  x.moveTo(-48, -130); x.lineTo(-100, -108); x.lineTo(-168, -28); x.lineTo(-112, 18); x.lineTo(-92, -8); x.lineTo(-92, 140); x.lineTo(92, 140); x.lineTo(92, -8); x.lineTo(112, 18); x.lineTo(168, -28); x.lineTo(100, -108); x.lineTo(48, -130); x.quadraticCurveTo(0, -84, -48, -130); x.fill(); x.restore();
  if (num) texto(num, px, py + 62 * e, { tam: 120 * e, al: 'center', cor: ESCURO, a });
}
const nota = (s, a = 1) => texto(s, 1810, 672, { tam: 28, peso: 500, cor: CINZA, al: 'right', a });

const TIPOS = {
  // Placar de estadio: dois numeros grandes que viram.
  placar(c, t, m) {
    caixa(260, 95, 1400, 520, { cor: ESCURO, borda: GIZ, r: 18, lw: 6 });
    [c.a, c.b].forEach((q, i) => {
      const on = vai(t, m[i], 0.8), px = 610 + i * 700, n = Math.round(q.v * suave((t - m[i]) / 1.1));
      texto(q.nome, px, 185, { tam: 50, al: 'center', cor: i ? CORAL : AGUA });
      caixa(px - 210, 220, 420, 270, { cor: '#0c3024', r: 12 });
      texto(String(on ? n : 0), px, 455, { tam: 270, al: 'center', cor: on ? AMAR : LINHA });
      texto(q.rotulo, px, 560, { tam: 40, peso: 500, al: 'center', a: on });
    });
    texto('x', 960, 395, { tam: 110, al: 'center', cor: CINZA });
    nota(c.nota);
  },
  // Pares de barras em escala real: antes e depois. Uma escala para toda a cena.
  antesdepois(c, t, m) {
    const mx = Math.max(...c.pares.flatMap((p) => [p.de, p.para])), base = 575, n = c.pares.length, H = 335;
    risco(110, base, 1810, base, GIZ, 5, vai(t, 0, 0.8));
    c.pares.forEach((p, i) => {
      const cx = 960 + (i - (n - 1) / 2) * 850, a = vai(t, 0.2 + i * 0.2, 0.8), b = vai(t, m[i], 1), h1 = H * p.de / mx, h2 = H * p.para / mx, cor = p.bom ? AGUA : CORAL;
      caixa(cx - 250, base - h1 * a, 210, h1 * a, { cor: CINZA, r: 4 }); caixa(cx + 40, base - h2 * b, 210, h2 * b, { cor, r: 4 });
      texto(p.tDe, cx - 145, base - h1 - 22, { tam: 48, al: 'center', cor: CINZA, a }); texto(p.tPara, cx + 145, base - h2 - 22, { tam: 60, al: 'center', cor, a: b });
      texto(p.rDe, cx - 145, base + 45, { tam: 34, peso: 500, al: 'center', cor: CINZA, a }); texto(p.rPara, cx + 145, base + 45, { tam: 34, peso: 500, al: 'center', a: b });
      texto(p.nome, cx, 125, { tam: 46, al: 'center', a });
    });
    if (c.nota) nota(c.nota);
  },
  // Prancheta: cada numero e uma jogada diferente, com X, O e setas.
  jogada(c, t, m) {
    caixa(110, 80, 1700, 565, { cor: '#efe9d8', r: 22 }); caixa(820, 58, 280, 54, { cor: '#8f9a94', r: 12 });
    const P = '#1c4a39', V = '#d2452a', a = vai(t, 0.2, 0.7), k = vai(t, m[0], 1.4);
    x.save(); x.globalAlpha *= 0.55 * a; x.strokeStyle = P; x.lineWidth = 4; x.strokeRect(160, 135, 1600, 465); x.beginPath(); x.moveTo(960, 135); x.lineTo(960, 600); x.moveTo(960 + 95, 367); x.arc(960, 367, 95, 0, 7); x.stroke(); x.strokeRect(1510, 232, 250, 270); x.strokeRect(160, 232, 250, 270); x.restore();
    const X = (px, py) => { risco(px - 24, py - 24, px + 24, py + 24, V, 10, a); risco(px + 24, py - 24, px - 24, py + 24, V, 10, a); }, O = (px, py) => disco(px, py, 27, { borda: P, lw: 9, a });
    const T = (s, px, py, o) => texto(s, px, py, { cor: P, tam: 42, ...o });
    if (c.n === 0) { for (let i = 0; i < 4; i++) { const on = vai(t, m[0] + i * 0.35, 0.5), px = 385 + i * 383; disco(px, 367, 105 * on, { cor: P }); texto(String(i + 1), px, 412, { tam: 130, al: 'center', cor: '#efe9d8', a: on }); if (i < 3) seta(px + 125, 367, px + 245, 367, V, 9, vai(t, m[0] + 0.3 + i * 0.35, 0.4)); } }
    if (c.n === 1) { O(480, 250); O(480, 490); X(1240, 270); X(1240, 480); seta(530, 470, 1420, 320, V, 9, k); bola(mix(530, 1450, k), mix(470, 314, k) - 46, 26, k * 9); T('joga agora', 1480, 215, { al: 'center', a: k }); const b = vai(t, m[1], 0.6); for (let i = 0; i < 5; i++) caixa(560 + i * 90, 510, 72, 60, { cor: null, borda: V, r: 6, a: vai(t, m[1] + i * 0.18, 0.4) }); T('paga depois', 1030, 555, { cor: V, a: b }); }
    if (c.n === 2) { O(620, 370); X(1180, 250); X(1180, 490); bola(720, 370, 30, 0, a); seta(780, 370, 1480, 370, V, 9, k, [30, 22]); T('?', 1625, 415, { tam: 150, al: 'center', cor: V, a: k }); for (let i = 0; i < 9; i++) { const q = (t * 0.6 + i * 0.31) % 1; caixa(230 + (i * 83) % 540, 150 + q * 330, 20, 20, { cor: i % 2 ? V : P, r: 3, a: k * (1 - q) }); } T('festa', 290, 555, { a: k }); T('chute', 790, 455, { al: 'center', a: k }); }
    if (c.n === 3) { O(480, 250); O(650, 490); X(1330, 270); X(1330, 490); disco(960, 367, 150, { cor: '#efe9d8', borda: P, lw: 12, a }); const g = t * 2.2 - 1.57; x.save(); x.globalAlpha *= a; x.fillStyle = V + '44'; x.beginPath(); x.moveTo(960, 367); x.arc(960, 367, 138, -1.57, -1.57 + ((t * 2.2) % 6.28)); x.fill(); x.restore(); risco(960, 367, 960 + 118 * Math.cos(g), 367 + 118 * Math.sin(g), V, 11, a); disco(960, 367, 14, { cor: P, a }); }
    if (c.n === 4) { O(330, 480); X(900, 270); X(1120, 480); x.save(); x.strokeStyle = V; x.lineWidth = 8; x.setLineDash([26, 18]); x.beginPath(); for (let i = 0; i <= 60 * k; i++) { const u = i / 60; x.lineTo(mix(390, 1600, u), 480 - 1150 * u * (1 - u)); } x.stroke(); x.restore(); bola(mix(390, 1600, k), 480 - 1150 * k * (1 - k), 32, k * 12); T('lá na frente', 1590, 555, { al: 'center', a: k }); }
  },
  // Camisas genericas entrando no gramado.
  camisas(c, t, m) {
    c.nomes.forEach((n, i) => { const a = vai(t, m[i], 0.7), px = 430 + i * 530; x.save(); x.globalAlpha *= 0.12 * vai(t, 0.1); camisa(px, 320, 1.35, GIZ); x.restore(); camisa(px, 320 + 60 * (1 - a), 1.35, GIZ, a, String(i + 1)); texto(n, px, 600, { tam: 52, al: 'center', a }); });
  },
  // Uma bola corre ate o valor, em escala real a partir do zero.
  corrida(c, t, m) {
    const n = c.itens.length, x0 = 620, x1 = 1500, passo = 540 / n, y0 = 95 + passo / 2;
    risco(x0, 90, x0, 630, GIZ, 5, vai(t, 0, 0.6));
    c.itens.forEach((q, i) => {
      const y = y0 + i * passo, on = vai(t, m[i], 1.2), l = (x1 - x0) * q.v / c.max * on, r = Math.min(34, passo * 0.26), cor = q.cor === 'bom' ? AGUA : q.cor === 'claro' ? GIZ : CORAL;
      const at = vai(t, m[i] - 0.3, 0.5); texto(q.nome, x0 - 35, y + (q.sub ? -2 : 14), { tam: 42, al: 'right', a: at }); if (q.sub) texto(q.sub, x0 - 35, y + 38, { tam: 29, peso: 500, al: 'right', cor: CINZA, a: at });
      if (on > 0) { caixa(x0 + 3, y - 14, l, 28, { cor, r: 0 }); bola(x0 + l + r * 0.6, y, r, l / 40); }
      texto(q.texto, x0 + l + r * 1.8 + 22, y + 18, { tam: 52, cor, a: vai(t, m[i] + 0.4, 0.5) });
    });
    if (c.nota) nota(c.nota);
  },
  // Dez moedas devidas, tres na carteira: bruta e liquida.
  carteira(c, t, m) {
    const usa = vai(t, m[1], 0.9);
    texto('deve', 110, 175, { tam: 44, peso: 500, cor: CINZA, a: vai(t, 0.1) }); texto('tem', 110, 395, { tam: 44, peso: 500, cor: CINZA, a: vai(t, m[1] - 0.8) * (1 - 0.6 * vai(t, m[2], 0.6)) });
    for (let i = 0; i < 10; i++) { const a = vai(t, 0.2 + i * 0.07, 0.4), ab = i >= 7 ? vai(t, m[2] - 0.3, 0.7) : 0, px = 320 + i * 118; disco(px, 160, 48, { cor: CORAL, a: a * (1 - ab * 0.78) }); texto('1', px, 178, { tam: 50, al: 'center', cor: ESCURO, a: a * (1 - ab * 0.78) }); }
    for (let i = 0; i < 3; i++) { const v = vai(t, m[2] - 0.6 + i * 0.12, 0.7), px = 320 + (i + 7 * v) * 118, py = mix(380, 160, v); disco(320 + i * 118, 380, 48, { borda: AGUA, a: usa * v * 0.5 }); disco(px, py, 48, { cor: AGUA, a: usa * (1 - v * 0.85) }); texto('1', px, py + 18, { tam: 50, al: 'center', cor: ESCURO, a: usa * (1 - v * 0.85) }); }
    const a = vai(t, m[0], 0.5), b = vai(t, m[2], 0.5);
    caixa(320, 480, 560, 150, { borda: CORAL, a }); texto('bruta: 10', 600, 575, { tam: 66, al: 'center', cor: CORAL, a });
    caixa(940, 480, 560, 150, { borda: AMAR, a: b }); texto('líquida: 7', 1220, 575, { tam: 66, al: 'center', cor: AMAR, a: b });
  },
  // A conta de cada estudo, em fichas.
  conta(c, t, m) {
    const ficha = (s, px, py, w, cor, a) => { caixa(px, py, w, 130, { cor, r: 12, a }); s.split('|').forEach((l, i, v) => texto(l, px + w / 2, py + (v.length > 1 ? 56 : 80) + i * 46, { tam: 42, al: 'center', cor: ESCURO, a })); };
    const a = vai(t, m[0], 0.5), b = vai(t, m[1], 0.5), d = vai(t, m[1] + 0.9, 0.5), e = vai(t, m[2], 0.6), f = vai(t, m[2] + 0.7, 0.6);
    texto('dívida líquida, na EY', 110, 125, { tam: 42, cor: AMAR, a });
    ficha('tudo o que|o clube deve', 110, 155, 440, CORAL, a); texto('−', 605, 245, { tam: 90, al: 'center', a: b }); ficha('caixa', 660, 155, 300, AGUA, b); texto('−', 1015, 245, { tam: 90, al: 'center', a: d }); ficha('o que ainda|vai receber', 1070, 155, 440, AGUA, d);
    risco(110, 350, 1810, 350, LINHA, 4, vai(t, m[2] - 0.4, 0.8));
    texto('endividamento total, na agência', 110, 430, { tam: 42, cor: AMAR, a: e });
    ficha('contas|vencidas', 110, 460, 440, CORAL, e); texto('+', 605, 550, { tam: 90, al: 'center', a: f }); ficha('contas que ainda|não venceram', 660, 460, 520, CORAL, f);
  },
  // Cartao na mao do arbitro.
  cartao(c, t, m) {
    const a = vai(t, m[0], 0.5), cor = c.cor === 'coral' ? CORAL : AMAR, bal = Math.sin(t * 1.6) * 0.02;
    x.save(); x.translate(480, 380 + 300 * (1 - a)); x.rotate(-0.1 + bal); x.globalAlpha *= a; x.fillStyle = cor; x.beginPath(); x.roundRect(-170, -250, 340, 480, 24); x.fill();
    if (c.valor) texto(c.valor, 0, 30, { tam: 140, al: 'center', cor: ESCURO }); else { risco(-85, -95, 85, 75, ESCURO, 26); risco(85, -95, -85, 75, ESCURO, 26); } x.restore();
    c.linhas.forEach((l, i) => { const b = vai(t, m[i], 0.6); texto(l, 830 + 30 * (1 - b), 270 + i * 120, { tam: 64, a: b, cor: i ? AMAR : GIZ }); });
  },
  // Reforco entra em campo; as parcelas seguem pelas temporadas.
  parcelas(c, t, m) {
    const w = 320, a0 = vai(t, 0.2, 0.6); camisa(270, 270, 1, GIZ, a0, '9'); texto('estreia', 270, 480, { tam: 40, al: 'center', a: a0 });
    c.anos.forEach((n, i) => {
      const px = 490 + i * (w + 14), on = vai(t, m[0] + i * 0.45, 0.6);
      caixa(px, 120, w, 330, { cor: ESCURO, borda: LINHA, a: vai(t, 0.3 + i * 0.1) }); texto(n, px + w / 2, 180, { tam: 38, al: 'center', a: vai(t, 0.3 + i * 0.1) });
      for (let k = 0; k < 4; k++) { const b = vai(t, m[0] + i * 0.45 + k * 0.09, 0.4); caixa(px + 32 + (k % 2) * 134, 215 + Math.floor(k / 2) * 110, 122, 90, { cor: i ? CORAL : AMAR, r: 6, a: b }); texto('parcela', px + 93 + (k % 2) * 134, 270 + Math.floor(k / 2) * 110, { tam: 27, al: 'center', cor: ESCURO, a: b }); }
    });
    const d = vai(t, m[1], 0.7), z = 490 + 4 * w + 42; seta(505, 520, 490 + 2 * w - 10, 520, AMAR, 7, d); texto('quem assina', 505, 590, { tam: 44, cor: AMAR, a: d }); seta(490 + 2 * w + 40, 520, z - 40, 520, CORAL, 7, d); texto('quem paga', 490 + 2 * w + 40, 590, { tam: 44, cor: CORAL, a: d });
    nota('ilustração');
  },
  // Clubes trocando passes, mas o que circula e a cobranca.
  passes(c, t, m) {
    const pos = [[330, 200], [960, 150], [1590, 200], [540, 530], [1380, 530]];
    c.liga.forEach((l, i) => { const [A, B] = [pos[l[0]], pos[l[1]]], on = vai(t, m[0] + i * 0.3, 0.6); risco(A[0], A[1], B[0], B[1], LINHA, 6, on); if (on > 0.9) { const q = ((t * 0.45 + i * 0.23) % 1), px = mix(A[0], B[0], q), py = mix(A[1], B[1], q); caixa(px - 34, py - 22, 68, 44, { cor: AMAR, r: 5 }); texto('R$', px, py + 13, { tam: 32, al: 'center', cor: ESCURO }); } });
    pos.forEach((p, i) => { const on = vai(t, 0.2 + i * 0.12, 0.5), f = i === 4 ? vai(t, m[1], 0.6) : 0, w = 390; caixa(p[0] - w / 2, p[1] - 55, w, 110, { cor: f > 0.5 ? AMAR : GIZ, r: 55, a: on }); texto(c.nos[i], p[0], p[1] + 16, { tam: 44, al: 'center', cor: ESCURO, a: on }); });
    texto('cobra e é cobrado', 1380, 640, { tam: 38, al: 'center', cor: AMAR, a: vai(t, m[1], 0.6) });
    texto('de quem deve para quem recebe', 110, 672, { tam: 28, peso: 500, cor: CINZA, a: vai(t, m[0]) });
  },
  // Duas bolas com area proporcional ao valor.
  bolas(c, t, m) {
    const R = 235, r = R * Math.sqrt(c.b.v / c.a.v), a = vai(t, m[0], 0.9), b = vai(t, m[1], 0.8);
    disco(480, 365, R * a, { borda: GIZ, lw: 6 }); x.save(); x.setLineDash([18, 14]); disco(480, 365, R * a, { cor: '#ffffff14' }); x.restore();
    texto(c.a.texto, 480, 365, { tam: 74, al: 'center', a }); texto(c.a.rotulo, 480, 425, { tam: 40, peso: 500, al: 'center', cor: CINZA, a });
    bola(1010, 365 + R - r - 160 * (1 - b) * Math.abs(Math.cos(t * 5)), r * lim(b * 3), t);
    texto(c.b.texto, 1120, 520, { tam: 96, cor: CORAL, a: b }); texto(c.b.rotulo, 1120, 585, { tam: 42, peso: 500, a: b }); nota('área das bolas proporcional ao valor', a);
  },
  // Elenco custa todo mes; a venda aparece de vez em quando.
  pulso(c, t, m) {
    const base = 370; risco(110, base, 1810, base, GIZ, 4);
    texto('venda de jogador', 110, 125, { tam: 42, cor: AGUA, a: vai(t, m[0]) }); texto('despesa com elenco', 110, 625, { tam: 42, cor: CORAL, a: vai(t, m[1]) });
    for (let i = 0; i < 12; i++) { const px = 125 + i * 142, b = vai(t, m[1] + i * 0.1, 0.4), v = [6, 7].includes(i) ? 1 : 0, talvez = i === 6 || i === 10; caixa(px, base + 5, 112, 165 * b, { cor: CORAL, r: 3 }); if (talvez) { const a = vai(t, m[0] + (i === 10 ? 0.8 : 0), 0.6); if (v) caixa(px, base - 200 * a, 112, 195 * a, { cor: AGUA, r: 3 }); else { x.save(); x.setLineDash([14, 12]); caixa(px, base - 200, 112, 195, { cor: null, borda: AGUA, r: 3, a }); x.restore(); texto('?', px + 56, base - 75, { tam: 90, al: 'center', cor: AGUA, a }); } } }
    nota('ilustração: doze meses');
  },
  // Cronometro que conta dinheiro.
  cronometro(c, t, m) {
    const a = vai(t, 0.1, 0.6), g = t * 1.8 - 1.57; caixa(445, 78, 70, 60, { cor: GIZ, r: 8, a }); disco(480, 380, 245, { cor: ESCURO, borda: GIZ, lw: 16, a });
    for (let i = 0; i < 60; i++) { const w = i * Math.PI / 30, r = i % 5 ? 212 : 196; risco(480 + r * Math.cos(w), 380 + r * Math.sin(w), 480 + 224 * Math.cos(w), 380 + 224 * Math.sin(w), CINZA, i % 5 ? 3 : 7, 1, a); }
    risco(480, 380, 480 + 180 * Math.cos(g), 380 + 180 * Math.sin(g), CORAL, 10, a); disco(480, 380, 18, { cor: CORAL, a });
    c.itens.forEach((q, i) => { const b = vai(t, m[i], 0.6), y = 245 + i * 230; texto(q[0], 850, y, { tam: 100, cor: i ? CORAL : AMAR, a: b }); texto(q[1], 850, y + 58, { tam: 42, peso: 500, a: b }); });
    if (c.nota) nota(c.nota);
  },
  // Dez meses de juros; a taca cobre quantos? Escala real.
  taca(c, t, m) {
    const w = 134, x0 = 420, b0 = 560, a = vai(t, 0.2, 0.7), cobre = c.premio / (c.juros / c.meses), p = vai(t, m[1], 1.6);
    x.save(); x.globalAlpha *= a; x.fillStyle = AMAR; x.beginPath(); x.moveTo(170, 180); x.lineTo(330, 180); x.quadraticCurveTo(325, 345, 268, 375); x.lineTo(268, 430); x.lineTo(310, 465); x.lineTo(190, 465); x.lineTo(232, 430); x.lineTo(232, 375); x.quadraticCurveTo(175, 345, 170, 180); x.fill(); x.strokeStyle = AMAR; x.lineWidth = 14; x.beginPath(); x.arc(168, 245, 40, 1.4, 4.9); x.stroke(); x.beginPath(); x.arc(332, 245, 40, -1.75, 1.75); x.stroke(); x.restore();
    texto(c.tPremio, 250, 540, { tam: 50, al: 'center', cor: AMAR, a: vai(t, m[0]) });
    for (let i = 0; i < c.meses; i++) { const px = x0 + i * (w + 5), on = vai(t, 0.3 + i * 0.08, 0.5), f = lim(p * cobre - i); caixa(px, 200, w, 270, { cor: CORAL, r: 5, a: on }); if (f) caixa(px, 200, w * f, 270, { cor: AMAR, r: 5 }); texto(String(i + 1), px + w / 2, 352, { tam: 60, al: 'center', cor: ESCURO, a: on }); }
    texto('encargos financeiros, mês a mês (média)', x0, 165, { tam: 38, peso: 500, a: vai(t, 0.5) }); texto(c.frase, x0, b0 + 10, { tam: 58, cor: AMAR, a: vai(t, m[1] + 0.8) });
  },
  // Cem cadeiras na arquibancada, cada uma e um real.
  arquibancada(c, t, m) {
    let k = 0; const cores = [CORAL, AMAR, GIZ];
    c.partes.forEach((q, j) => { for (let i = 0; i < q.n; i++, k++) { const col = k % 20, lin = Math.floor(k / 20), px = 110 + col * 55, py = 545 - lin * 92, on = vai(t, m[j] + i * (j ? 0.04 : 0.018), 0.35); caixa(px, py, 45, 48, { cor: LINHA, r: 8, a: vai(t, 0.1) }); caixa(px - 2, py + 52, 49, 14, { cor: LINHA, r: 4 }); if (on) { caixa(px, py, 45, 48, { cor: cores[j], r: 8, a: on }); caixa(px - 2, py + 52, 49, 14, { cor: cores[j], r: 4, a: on }); } }
      const a = vai(t, m[j], 0.5), y = 215 + j * 165; texto(q.valor, 1290, y, { tam: q.valor.length > 8 ? 66 : 92, cor: cores[j], a }); texto(q.nome, 1290, y + 50, { tam: 38, peso: 500, a }); });
    nota(c.nota);
  },
  // Chutao: a bola sai de um ano e so cai vinte anos depois.
  chutao(c, t, m) {
    const x0 = 210, x1 = 1710, y = 540, px = (a) => mix(x0, x1, (a - c.de) / (c.ate - c.de)), p = lim((t - m[0]) / 3), agora = px(c.hoje);
    risco(110, y, 1810, y, GIZ, 6);
    for (let a = c.de; a <= c.ate; a++) { risco(px(a), y, px(a), y + (a % 5 ? 12 : 26), GIZ, 4); if (a % 5 === 0) texto(String(a), px(a), y + 74, { tam: 42, al: 'center', cor: a === c.ate ? AMAR : GIZ }); }
    x.save(); x.strokeStyle = AMAR; x.lineWidth = 7; x.setLineDash([24, 18]); x.beginPath(); for (let i = 0; i <= 80 * p; i++) { const u = i / 80; x.lineTo(mix(x0, x1, u), y - 38 - 1500 * u * (1 - u)); } x.stroke(); x.restore();
    bola(mix(x0, x1, p), y - 38 - 1500 * p * (1 - p), 38, p * 14);
    const h = vai(t, m[1], 0.6); risco(agora, y, agora, y - 130, CORAL, 7, h); texto('hoje', agora, y - 150, { tam: 42, al: 'center', cor: CORAL, a: h }); texto(c.frase, 960, 310, { tam: 74, al: 'center', cor: AMAR, a: vai(t, m[0] + 1.2) });
  },
  // Bola fatiada em proporcao real.
  fatia(c, t, m) {
    const p = vai(t, m[0], 1.2) * c.v, cx = 520, cy = 370, R = 255; disco(cx, cy, R, { cor: GIZ, a: vai(t, 0.1) });
    x.save(); x.fillStyle = CORAL; x.beginPath(); x.moveTo(cx, cy); x.arc(cx, cy, R, -1.5708, -1.5708 + p * 6.2832); x.fill(); x.restore(); disco(cx, cy, R, { borda: ESCURO, lw: 8 });
    const a = vai(t, m[0], 0.6); texto(c.valor, 900, 330, { tam: 150, cor: CORAL, a }); texto(c.rotulo, 900, 400, { tam: 46, peso: 500, a }); texto(c.extra, 900, 510, { tam: 54, cor: AMAR, a: vai(t, m[1] ?? m[0] + 1, 0.6) }); if (c.nota) nota(c.nota);
  },
  // Placa de substituicao erguida na beira do campo.
  substituicao(c, t, m) {
    const s = vai(t, 0.1, 0.8), dy = 260 * (1 - s); risco(960, 535 + dy, 960, 470 + dy, CINZA, 26);
    caixa(260, 110 + dy, 1400, 380, { cor: ESCURO, borda: GIZ, r: 34, lw: 10 }); risco(960, 140 + dy, 960, 460 + dy, LINHA, 5);
    [[c.sai, 'sai', CORAL, 0], [c.entra, 'entra', AGUA, 1]].forEach(([n, r, cor, i]) => { const a = vai(t, m[i], 0.5), px = 610 + i * 700; texto(n, px, 300 + dy, { tam: i ? 150 : 84, al: 'center', cor, a }); texto(r, px, 420 + dy, { tam: 48, al: 'center', cor, a, peso: 500 }); const y = 345 + dy; seta(px + (i ? -60 : 60), y, px + (i ? 60 : -60), y, cor, 8, a); });
    texto(c.frase, 960, 620, { tam: 54, al: 'center', cor: AMAR, a: vai(t, m[2], 0.6) });
  },
  // Uma barra unica partida em pedacos, escala real.
  pilha(c, t, m) {
    const tot = c.partes.reduce((s, q) => s + q.v, 0), W = 1700, cores = [AGUA, CORAL]; let px = 110; const e = vai(t, 0.2, 0.9);
    texto(c.total, 110, 195, { tam: 110, a: e }); texto(c.rTotal, 110 + larg(c.total, 110) + 40, 190, { tam: 44, peso: 500, cor: CINZA, a: e });
    caixa(110, 260, W * e, 190, { cor: CINZA, r: 6 });
    c.partes.forEach((q, i) => { const w = W * q.v / tot, on = vai(t, m[i], 0.8), dir = i === c.partes.length - 1; caixa(px, 260, w * on, 190, { cor: q.cor === 'ruim' ? CORAL : cores[0], r: 6 }); if (i) risco(px, 250, px, 460, FUNDO, 10); const ax = dir ? px + w : px, al = dir ? 'right' : 'left'; texto(q.texto, ax, 530, { tam: 66, al, cor: q.cor === 'ruim' ? CORAL : cores[0], a: on }); texto(q.nome, ax, 585, { tam: 38, peso: 500, al, a: on }); px += w; });
  },
  // Balde: o dinheiro entra por cima, os juros vazam por baixo.
  balde(c, t, m) {
    const cx = 520, v = vai(t, m[0], 0.8), n = 0.62 + 0.03 * Math.sin(t * 2) - 0.14 * v;
    x.save(); x.beginPath(); x.moveTo(300, 200); x.lineTo(740, 200); x.lineTo(680, 530); x.lineTo(360, 530); x.closePath(); x.fillStyle = ESCURO; x.fill(); x.save(); x.clip(); x.fillStyle = AGUA; x.fillRect(280, 530 - 330 * n, 480, 340 * n); x.restore(); x.strokeStyle = GIZ; x.lineWidth = 11; x.stroke(); x.restore();
    for (let i = 0; i < 6; i++) { const q = (t * 0.9 + i / 6) % 1; disco(cx + ((i * 37) % 90) - 45, mix(85, 320, q), 17, { cor: AGUA, a: 1 - q * 0.4 }); }
    for (let i = 0; i < 9; i++) { const q = (t * 1.2 + i / 9) % 1, l = i % 3; disco(420 + l * 100, mix(535, 650, q), 13, { cor: CORAL, a: v * (1 - q * 0.6) }); }
    [420, 520, 620].forEach((q) => caixa(q - 15, 522, 30, 16, { cor: CORAL, r: 3, a: v }));
    c.itens.forEach((q, i) => { const a = vai(t, m[i], 0.6), y = 250 + i * 210; texto(q[0], 900, y, { tam: 84, cor: i ? AMAR : CORAL, a }); texto(q[1], 900, y + 58, { tam: 40, peso: 500, a }); }); nota('balde: ilustração');
  },
  // Gangorra: pagar a divida de um lado, desempenho do outro.
  gangorra(c, t, m) {
    const p = vai(t, m[1], 1.3), q = vai(t, m[2], 1), g = mix(-0.11, 0.11, p); x.save(); x.fillStyle = GIZ; x.beginPath(); x.moveTo(960, 420); x.lineTo(880, 590); x.lineTo(1040, 590); x.fill(); x.restore(); risco(500, 592, 1420, 592, GIZ, 6);
    x.save(); x.translate(960, 415); x.rotate(g); caixa(-660, -14, 1320, 28, { cor: CINZA, r: 14 }); caixa(-640, -154, 400, 140, { cor: AGUA, r: 10 }); texto('pagar a', -440, -95, { tam: 46, al: 'center', cor: ESCURO }); texto('dívida', -440, -45, { tam: 46, al: 'center', cor: ESCURO }); caixa(240, -154, 400, 140, { cor: CORAL, r: 10 }); texto('desempenho', 440, -95, { tam: 46, al: 'center', cor: ESCURO }); texto('em campo', 440, -45, { tam: 46, al: 'center', cor: ESCURO }); x.restore();
    texto(p > 0.5 ? c.b : c.a, 960, 150, { tam: 90, al: 'center', cor: AMAR, a: p > 0.5 ? p : vai(t, m[0]) }); texto(c.r, 960, 200, { tam: 38, peso: 500, al: 'center', a: vai(t, m[0]) }); nota('gangorra: ilustração');
  },
  // Vinte clubes aumentam a aposta juntos; a tabela continua a mesma.
  corridaArmas(c, t, m) {
    const p = vai(t, m[0], 2.2), q = vai(t, m[1], 0.6), base = 590; risco(110, base, 1810, base, GIZ, 5);
    for (let i = 0; i < 20; i++) { const px = 122 + i * 85, h = (205 - i * 7.5) * mix(0.75, 2.1, p) * vai(t, i * 0.03, 0.5), cor = q > 0.5 ? (i === 0 ? AMAR : i > 15 ? CORAL : CINZA) : CINZA; caixa(px, base - h, 66, h, { cor, r: 4 }); texto(String(i + 1), px + 33, base + 44, { tam: 30, al: 'center', cor: q > 0.5 && (i === 0 || i > 15) ? cor : CINZA }); }
    texto('1 campeão', 260, 125, { tam: 50, cor: AMAR, a: q }); texto('4 rebaixados', 1810, 220, { tam: 50, al: 'right', cor: CORAL, a: q }); nota('ilustração: gasto de vinte clubes imaginários');
  },
  // Limite do orcamento que estica.
  elastico(c, t, m) {
    const e = vai(t, m[1], 1.5), px = mix(860, 1500, e) + Math.sin(t * 5) * 10 * e; caixa(150, 180, 34, 330, { cor: GIZ, r: 6 });
    x.save(); x.strokeStyle = AMAR; x.lineWidth = mix(26, 11, e); x.beginPath(); x.moveTo(184, 240); x.quadraticCurveTo(px * 0.6, 240, px, 345); x.quadraticCurveTo(px * 0.6, 450, 184, 450); x.stroke(); x.restore(); bola(px + 62, 345, 62, px / 60);
    risco(860, 130, 860, 560, GIZ, 5, vai(t, 0.2), 1, [20, 16]); texto('limite do orçamento', 840, 125, { tam: 40, peso: 500, al: 'right', a: vai(t, 0.3) });
    c.quem.forEach((n, i) => { const a = vai(t, m[1] + 0.3 + i * 0.4, 0.5); caixa(890 + i * 300, 560, 270, 84, { cor: AGUA, r: 42, a }); texto(n, 1025 + i * 300, 615, { tam: 42, al: 'center', cor: ESCURO, a }); });
  },
  // Camisa sai de campo e a divida some junto.
  saida(c, t, m) {
    const p = vai(t, m[1], 1.6), a = vai(t, m[0], 0.6); caixa(110, 130, 760, 420, { cor: '#efe9d8', r: 8, a }); texto('auditoria, fim de 2012', 160, 205, { tam: 40, cor: ESCURO, a }); risco(160, 235, 820, 235, ESCURO, 4, a); texto(c.valor, 160, 350, { tam: 96, cor: '#d2452a', a }); texto('em dívidas (cerca de)', 160, 410, { tam: 40, peso: 500, cor: ESCURO, a }); [0, 1].forEach((i) => risco(160, 460 + i * 40, 700 - i * 150, 460 + i * 40, '#b9b29c', 12, a));
    risco(1000, 110, 1000, 610, GIZ, 6); camisa(mix(1230, 1600, p), 330, 1.25, GIZ, 1, '9'); seta(1110, 560, 1700, 560, AMAR, 8, p); texto(c.sai, 1405, 635, { tam: 44, al: 'center', cor: AMAR, a: p });
  },
  // Resultado previsto que atravessa a linha do zero, em escala real.
  virada(c, t, m) {
    const zero = 480, esc = 330 / c.de.v, a = vai(t, m[0], 0.9), b = vai(t, m[1], 0.9); risco(110, zero, 1810, zero, GIZ, 5); texto('zero', 110, zero - 18, { tam: 36, peso: 500, cor: CINZA });
    caixa(420, zero - c.de.v * esc * a, 300, c.de.v * esc * a, { cor: AGUA, r: 4 }); caixa(1010, zero, 300, -c.para.v * esc * b, { cor: CORAL, r: 4 });
    texto(c.de.texto, 750, 230, { tam: 60, cor: AGUA, a }); texto(c.de.rotulo, 750, 280, { tam: 36, peso: 500, a }); texto(c.para.texto, 1340, zero + 60, { tam: 60, cor: CORAL, a: b }); texto(c.para.rotulo, 1340, zero + 110, { tam: 36, peso: 500, a: b }); if (c.nota) nota(c.nota);
  },
  // O travessao desce ano a ano: limite da regra, em escala real.
  travessao(c, t, m) {
    const base = 590, H = 470; risco(110, base, 1810, base, GIZ, 5);
    c.itens.forEach((q, i) => { const cx = 400 + i * 560, a = vai(t, m[i], 0.9), y = base - H * mix(0.75, q.v / 100, a), al = vai(t, 0.1 + i * 0.1), cor = i === 2 ? AMAR : GIZ; x.save(); x.globalAlpha *= 0.28 * al; x.strokeStyle = GIZ; x.lineWidth = 2; x.beginPath(); for (let k = 1; k < 12; k++) { x.moveTo(cx - 190 + k * 31.7, y); x.lineTo(cx - 190 + k * 31.7, base); } for (let k = y + 28; k < base; k += 28) { x.moveTo(cx - 190, k); x.lineTo(cx + 190, k); } x.stroke(); x.restore(); [-190, 190].forEach((d) => risco(cx + d, base, cx + d, y, cor, 14, 1, al)); risco(cx - 190, y, cx + 190, y, cor, 16, 1, al); texto(q.v + '%', cx, y - 32, { tam: 88, al: 'center', cor, a }); texto(q.ano, cx, base + 52, { tam: 44, al: 'center', a: al }); });
    nota('');
  },
  // Fecho: a bola no meio e o ano que nao para de virar.
  fecho(c, t, m) {
    disco(960, 370, 270, { borda: LINHA, lw: 6 }); risco(110, 370, 1810, 370, LINHA, 6); const a = vai(t, m[0], 0.8);
    bola(480, 370, 120, t * 0.5, vai(t, 0.1)); const i = Math.max(0, Math.floor((t - m[0]) / 0.45)), ano = i < 9 ? String(2027 + (i % 5)) : '20??';
    caixa(870, 170, 780, 400, { cor: '#efe9d8', r: 18, a }); caixa(870, 170, 780, 92, { cor: CORAL, r: 18, a }); texto('última parcela', 1260, 233, { tam: 50, al: 'center', cor: ESCURO, a }); texto(ano, 1260, 480, { tam: 220, al: 'center', cor: ESCURO, a });
  },
};

window.TIPOS = Object.keys(TIPOS);
window.desenhar = (c, t, dur, prog, marcos) => {
  x.globalAlpha = 1; x.textBaseline = 'alphabetic'; x.setLineDash([]);
  x.fillStyle = FUNDO; x.fillRect(0, 0, 1920, 1080); x.fillStyle = FAIXA; for (let i = 0; i < 6; i++) x.fillRect(i * 320, 0, 160, 1080);
  x.fillStyle = ESCURO; x.fillRect(0, 0, 1920, 335); x.fillStyle = GIZ; x.fillRect(0, 335, 1920, 5);
  x.save(); x.translate(0, 295); TIPOS[c.cena.tipo](c.cena, t, marcos, dur); x.restore();
  const e = vai(t, 0.05, 0.5), dx = -40 * (1 - e), tag = c.chapeu.toUpperCase(), lt = larg(tag, 32);
  caixa(110 + dx, 48, lt + 44, 56, { cor: AMAR, r: 6, a: e }); texto(tag, 132 + dx, 88, { tam: 32, cor: ESCURO, a: e });
  let tam = 104; while (tam > 60 && larg(c.titulo, tam) > 1700) tam -= 2;
  texto(c.titulo, 110 + dx, c.apoio ? 215 : 240, { tam, a: e });
  if (c.apoio) texto(c.apoio, 110, 288, { tam: 42, peso: 500, cor: CINZA, a: vai(t, 0.3, 0.6) });
  risco(110, 1030, 1810, 1030, LINHA, 6); risco(110, 1030, 110 + 1700 * prog, 1030, AMAR, 6); bola(110 + 1700 * prog, 1030, 19, prog * 90);
  const f = Math.max(1 - t / 0.18, 1 - (dur - t) / 0.18); if (f > 0) { x.save(); x.globalAlpha = lim(f); x.fillStyle = ESCURO; x.fillRect(0, 340, 1920, 660); x.restore(); }
};
