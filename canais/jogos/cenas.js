// Canal de jogos. Canvas 1920x1080, tudo em blocos de pixel, desenho proprio.
// desenhar(cena, t, dur, progresso, marcos): t em segundos. Area do desenho: x 110-1810, y 330-1000.
const FUNDO = '#12303a', PISO = '#0c232b', PAINEL = '#1d4753', LINHA = '#3a6b78', CREME = '#fff3d3', OURO = '#ffc93c', CORAL = '#ff7a5c', MENTA = '#7be0a6', CEU = '#8fd3e8', APAG = '#9dbcc3', TINTA = '#0c232b';
const cv = document.getElementById('c'), x = cv.getContext('2d');
const lim = (v) => Math.max(0, Math.min(1, v));
const suave = (v) => 1 - Math.pow(1 - lim(v), 3);
const vai = (t, ini, d = 0.6) => suave((t - ini) / d);
const mix = (a, b, p) => a + (b - a) * p;
const F = (tam, peso = 800) => `${peso} ${tam}px Archivo, 'DejaVu Sans', sans-serif`;
function texto(s, px, py, { tam = 40, cor = CREME, peso = 800, al = 'left', a = 1 } = {}) {
  if (a <= 0) return; x.save(); x.globalAlpha *= a; x.font = F(tam, peso); x.fillStyle = cor; x.textAlign = al; x.fillText(s, px, py); x.restore();
}
function quebra(s, larg) {
  const out = ['']; for (const p of s.split(' ')) { const tent = (out[out.length - 1] + ' ' + p).trim();
    if (x.measureText(tent).width > larg && out[out.length - 1]) out.push(p); else out[out.length - 1] = tent; } return out;
}
const ret = (px, py, w, h, cor, a = 1) => { if (a <= 0 || w <= 0 || h <= 0) return; x.save(); x.globalAlpha *= a; x.fillStyle = cor; x.fillRect(Math.round(px), Math.round(py), Math.round(w), Math.round(h)); x.restore(); };
// Janela com cantos em degrau, como peca de pixel.
function janela(px, py, w, h, { cor = PAINEL, borda = LINHA, a = 1, d = 10 } = {}) {
  if (a <= 0) return; const f = (q, c) => { ret(px + q + d, py + q, w - 2 * q - 2 * d, h - 2 * q, c); ret(px + q, py + q + d, w - 2 * q, h - 2 * q - 2 * d, c); };
  x.save(); x.globalAlpha *= a; f(0, borda); f(d, cor); x.restore();
}
const COR = { o: OURO, O: '#c98a16', c: CORAL, C: '#b9472f', m: MENTA, M: '#3f9d6b', b: CEU, B: '#3f86a0', w: CREME, k: TINTA, g: APAG, G: '#56808b', p: '#f0b48c', r: '#8a5a33', R: '#5f3b20', h: '#a4663a', l: '#6f93a0' };
const S = {
  gente: ['..hhhh..', '.hpppph.', '.hpkpkp.', '.hppppp.', '..pppp..', '.111111.', 'p111111p', '.111111.', '.ll..ll.', '.ll..ll.'],
  moeda: ['..oooo..', '.owwooO.', 'owoooooO', 'owooOooO', 'owooOooO', 'oooooooO', '.ooooOO.', '..OOOO..'],
  gema: ['..bbbb..', '.bwwbbB.', 'bwbbbbBB', 'bbbbbbBB', '.bbbbBB.', '..bbBB..', '...BB...'],
  bau: ['.rrrrrrrrrr.', 'rrRRRRRRRRrr', 'rRrrrrrrrrRr', 'oooooooooooo', 'rRrrrookrrRr', 'rRrrrookrrRr', 'rRrrrrrrrrRr', 'rRRRRRRRRRRr', 'rrrrrrrrrrrr'],
  bauaberto: ['.rrrrrrrrrr.', 'rRRRRRRRRRRr', 'rRkkkkkkkkRr', 'oooooooooooo', 'rkkkkkkkkkkr', 'rRrrrookrrRr', 'rRrrrrrrrrRr', 'rRRRRRRRRRRr', 'rrrrrrrrrrrr'],
  chapeu: ['....cc....', '...cccC...', '...cccC...', '..ccccCC..', '..oooooo..', '..ccccCC..', 'cccccccCCC', '.CCCCCCCC.'],
  espada: ['.......ww', '......wgw', '.....wgw.', '.r..wgw..', '.rrwgw...', '..rrw....', '.r.rr....', 'r...rr...'],
  roupa: ['mm.mm.mm', 'mmmmmmmM', 'mmmmmmmM', '.mmoomM.', '.mmoomM.', '.mmmmmM.', '.mmmmmM.', '.MMMMMM.'],
  nota: ['...oooo.', '...o..o.', '...o..o.', '...o..o.', '.ooo.ooo', 'oooooooo', '.oo..oo.'],
  bandeira: ['wbbbb...', 'wbbbbbb.', 'wbbbbbbb', 'wBBBBB..', 'wBB.....', 'w.......', 'w.......', 'w.......'],
  relogio: ['oooooooo', '.wwwwww.', '.wbbbbw.', '..wbbw..', '...bb...', '..w.bw..', '.w.bb.w.', '.wbbbbw.', 'oooooooo'],
  cadeado: ['..gggg..', '.gg..gg.', '.g....g.', 'oooooooo', 'ooOkkOoo', 'ooOkkOoo', 'ooooooOO', 'OOOOOOOO'],
  escudo: ['mmmmmmmm', 'mwmmmmmM', 'mwmmmmmM', 'mmmmmmmM', 'mmmmmmMM', '.mmmmMM.', '..mmMM..', '...MM...'],
  coroa: ['o..oo..o', 'oo.oo.oo', 'oooooooo', 'oOooooOo', 'oooooooo', 'OOOOOOOO'],
  predio: ['.wwwwww.', 'wwwwwwww', '.b.bb.b.', '.w.ww.w.', '.w.ww.w.', '.w.ww.w.', 'wwwwwwww', 'gggggggg'],
};
const larg = (n) => S[n][0].length;
function sp(n, px, py, e, { a = 1, cor = MENTA, mono } = {}) { // canto superior esquerdo
  if (a <= 0) return; x.save(); x.globalAlpha *= a; px = Math.round(px); py = Math.round(py);
  S[n].forEach((l, j) => { for (let i = 0; i < l.length; i++) { const k = l[i]; if (k === '.') continue; x.fillStyle = mono || (k === '1' ? cor : COR[k]); { const X = Math.round(px + i * e), Y = Math.round(py + j * e); x.fillRect(X, Y, Math.round(px + (i + 1) * e) - X, Math.round(py + (j + 1) * e) - Y); }; } }); x.restore();
}
const spc = (n, cx, cy, e, o) => sp(n, cx - larg(n) * e / 2, cy - S[n].length * e / 2, e, o); // pelo centro
const pulo = (t, i, h = 8) => -h * Math.max(0, Math.round(Math.sin(t * 5 + i * 1.7) * 2) / 2);
const chao = (y = 960) => { ret(0, y, 1920, 1080 - y, PISO); for (let i = 0; i < 40; i++) ret(i * 48, y, 24, 12, LINHA); };
function seta(x1, x2, y, cor, p = 1) { const l = (x2 - x1) * p, s = Math.sign(l || 1); if (!p) return; ret(Math.min(x1, x1 + l), y - 6, Math.abs(l), 12, cor); [0, 1, 2, 3].forEach((k) => ret(x1 + l + k * 12, y - 42 + k * 12, 12, 84 - k * 24, cor)); }
const carimbo = (s, cx, cy, a, cor = CORAL, tam = 56) => { if (!a) return; x.save(); x.translate(cx, cy); x.scale(mix(1.4, 1, a), mix(1.4, 1, a)); x.font = F(tam); const l = x.measureText(s).width; janela(-l / 2 - 40, -tam * 0.9, l + 80, tam * 1.75, { cor, borda: CREME, a }); texto(s, 0, tam * 0.33, { tam, al: 'center', cor: TINTA, a }); x.restore(); };

const TIPOS = {
  // Plateia de bonecos; em "quando" alguns mudam de cor.
  multidao(c, t, m) {
    const g = c.total <= 10, cols = g ? 10 : 20, e = g ? 14 : 8, dx = g ? 168 : 62, on = vai(t, m[0], 0.5); if (g) chao(790);
    for (let i = 0; i < c.total; i++) {
      const col = i % cols, lin = Math.floor(i / cols), a = vai(t, 0.1 + i * (g ? 0.09 : 0.02), 0.3), paga = g ? i === 6 : (i * 37) % 100 < c.acesos;
      const px = (g ? 144 : 120) + col * dx, py = (g ? 648 : 350) + lin * 122;
      sp('gente', px, py + (paga ? pulo(t, i, 14) * on : pulo(t, i, 4)), e, { a: a * (paga ? 1 : mix(1, 0.62, on)), cor: paga && on > 0.4 ? OURO : CEU });
      if (paga && on) spc('moeda', px + e * 4, py - e * 3.5, e * 0.55, { a: on });
    }
    if (g) { texto('9', 144, 540, { tam: 150, cor: CEU, a: on }); texto(c.legA, 256, 540, { tam: 48, cor: CEU, a: on }); texto('1', 1190, 540, { tam: 150, cor: OURO, a: on }); texto(c.legB, 1300, 540, { tam: 48, cor: OURO, a: on }); }
    else { const y = [470, 730]; [[100 - c.acesos, c.legA, CEU], [c.acesos, c.legB, OURO]].forEach((q, i) => { const b = vai(t, m[0] + i * 0.3); texto(String(q[0]), 1440, y[i], { tam: 150, cor: q[2], a: b }); texto(q[1], 1440, y[i] + 62, { tam: 44, a: b }); }); }
  },
  // Bau que enche de moedas. Com "vazio", as moedas somem e o bau apaga.
  cofre(c, t, m) {
    chao(930); const on = vai(t, m[0]), v = c.vazio ? vai(t, m[1], 0.5) : 0;
    for (let i = 0; i < 26; i++) { const q = (t * 0.55 + i * 0.137) % 1, px = 330 + ((i * i * 53 + i * 17) % 270); if (py(q) < 740) spc(c.vazio ? 'gente' : 'moeda', px, py(q), c.vazio ? 5 : 7, { a: (1 - v) * lim(q * 6) * vai(t, 0.2), cor: CEU }); }
    function py(q) { return 320 + 460 * q * q; }
    sp(v > 0.5 ? 'bau' : 'bauaberto', 260, 696, 40 * 0.65, { a: vai(t, 0) * mix(1, 0.45, v) });
    texto(c.valor, 830, 640, { tam: 150, cor: v > 0.5 ? APAG : OURO, a: on }); quebra3(c.rotulo, 48, 900).forEach((l, i) => texto(l, 836, 725 + i * 58, { tam: 48, peso: 500, a: c.vazio ? v : on }));
    if (v) carimbo('SERVIDOR DESLIGADO', 1240, 430, v);
  },
  // Porta aberta e etiqueta de preco que muda de lugar: da porta para dentro.
  porta(c, t, m) {
    chao(930); const a = vai(t, 0), p = vai(t, m[0], 1.4);
    ret(260, 470, 1400, 460, '#24596a', a); for (let i = 0; i < 14; i++) ret(260 + i * 100, 440, 60, 30, '#24596a', a);
    ret(420, 560, 260, 370, TINTA, a); ret(400, 540, 300, 24, OURO, a); ret(680, 560, 70, 370, '#8a5a33', a); ret(735, 740, 10, 24, OURO, a);
    texto(c.placa, 550, 520, { tam: 44, al: 'center', cor: MENTA, a: p });
    ret(980, 560, 580, 290, TINTA, a); ['chapeu', 'roupa', 'nota'].forEach((n, i) => spc(n, 1090 + i * 180, 780, 11, { a }));
    const ex = mix(550, 1270, p), ey = mix(690, 640, p) - 150 * Math.sin(p * Math.PI); x.save(); x.translate(ex, ey); x.rotate(0.08 * Math.sin(t * 3)); janela(-105, -46, 210, 92, { cor: OURO, borda: CREME }); texto('PREÇO', 0, 17, { tam: 46, al: 'center', cor: TINTA }); x.restore();
    const anda = c.final ? mix(300, 1000, lim(t / 9)) : 300; sp('gente', c.final ? anda : 290, 830 + pulo(t, 1, 6), 10, { cor: CORAL, a });
    const k = vai(t, m[1]); if (k && !c.final) { spc('coroa', 330, 795, 9, { a: k }); texto('você', 330, 730, { tam: 40, al: 'center', a: k }); }
    if (k && c.final) for (let i = 0; i < 7; i++) { const b = vai(t, m[1] + i * 0.16, 0.3); janela(1000 + i * 92, 960, 76, 60, { cor: CORAL, borda: CREME, a: b, d: 5 }); }
    if (c.final) texto('de novo, todo dia', 1810, 410, { tam: 44, al: 'right', cor: CORAL, a: k });
  },
  // Mapa de fases: caminho com paradas e o boneco andando.
  mapa(c, t, m, dur) {
    const P = [[220, 860], [530, 690], [840, 840], [1130, 620], [1420, 780], [1690, 520]];
    for (let i = 0; i < 46; i++) { const px = (i * 283) % 1880, py = 350 + ((i * 197) % 620); ret(px, py, 28, 14, i % 3 ? '#1b4450' : '#225867'); }
    const q = lim((t - m[0] + 0.6) / Math.max(1, dur - m[0] - 1)) * 5;
    P.forEach((a, i) => { if (!i) return; const b = P[i - 1]; for (let k = 1; k < 9; k++) ret(mix(b[0], a[0], k / 9) - 8, mix(b[1], a[1], k / 9) - 8, 16, 16, q >= i - 1 + k / 9 ? OURO : LINHA, vai(t, i * 0.1)); });
    P.forEach((a, i) => { const on = q >= i - 0.05, b = vai(t, 0.1 + i * 0.1); janela(a[0] - 46, a[1] - 46, 92, 92, { cor: on ? OURO : PAINEL, borda: on ? CREME : LINHA, a: b }); texto(String(i + 1), a[0], a[1] + 18, { tam: 50, al: 'center', cor: on ? TINTA : APAG, a: b }); texto(c.pontos[i], a[0], a[1] + 100, { tam: 42, al: 'center', a: b }); });
    const i = Math.min(4, Math.floor(q)), f = q - i; sp('gente', mix(P[i][0], P[i + 1][0], f) - 32, mix(P[i][1], P[i + 1][1], f) - 140 + pulo(t, 0, 10), 8, { cor: CORAL });
  },
  // Duas opcoes lado a lado; a terceira marca escolhe a direita.
  escolha(c, t, m) {
    [c.a, c.b].forEach((q, i) => { const a = Math.max(0.25 * vai(t, 0.1), vai(t, m[i])), s = i ? vai(t, m[2]) : 0, px = 130 + i * 860; janela(px, 380 - 16 * s, 800, 540, { a: i ? a : a * mix(1, 0.5, vai(t, m[2])), borda: s > 0.5 ? OURO : LINHA, d: 14 });
      const cx = px + 400, b = i ? a : a * mix(1, 0.5, vai(t, m[2]));
      if (i) { ret(cx - 80, 440, 160, 220, OURO, b); ret(cx - 60, 460, 120, 200, TINTA, b); sp('gente', cx - 40 + 10 * Math.sin(t * 2), 555, 10, { a: b, cor: CORAL }); } else { ret(cx - 80, 440, 160, 220, OURO, b); ret(cx - 60, 460, 120, 200, '#8a5a33', b); spc('moeda', cx, 560, 11, { a: b }); }
      texto(q[0], cx, 760, { tam: 64, al: 'center', a: b, cor: i ? OURO : CREME }); texto(q[1], cx, 835, { tam: 42, peso: 500, al: 'center', a: b }); });
    const s = vai(t, m[2]); if (s) { x.save(); x.translate(1390, 335 + pulo(t, 0, 12)); [0, 1, 2, 3].forEach((k) => ret(-12 * (4 - k), k * 12 - 24, 24 * (4 - k), 12, OURO, s)); x.restore(); }
  },
  // Pilhas de blocos em escala real: cada bloco vale 1 dolar.
  blocos(c, t, m) {
    const s = 76; c.itens.forEach((q, i) => { const y = 440 + i * 270, on = lim((t - m[i]) / 1.3); texto(q[0], 110, y - 24, { tam: 44, peso: 500, a: vai(t, m[i] - 0.3) });
      for (let k = 0; k < Math.ceil(q[1]); k++) { const f = Math.min(1, q[1] - k), b = lim(on * Math.ceil(q[1]) - k); if (b) { ret(110 + k * (s + 10), y, s * f, 120, i ? CEU : OURO, b); ret(110 + k * (s + 10), y + 104, s * f, 16, i ? '#3f86a0' : '#c98a16', b); } }
      texto(q[2], 110 + Math.ceil(q[1]) * (s + 10) + 34, y + 84, { tam: 80, cor: i ? CEU : OURO, a: vai(t, m[i] + 1) }); });
    texto('cada bloco vale 1 dólar', 1810, 980, { tam: 32, peso: 500, cor: APAG, al: 'right', a: vai(t, 1) });
  },
  // Barras de vida em escala real.
  vida(c, t, m) {
    c.itens.forEach((q, i) => { const y = 470 + i * 260, on = vai(t, m[i], 1.2), w = 1180, l = w * q[1] / c.max, cor = i ? OURO : CORAL;
      texto(q[0], 110, y - 26, { tam: 46, peso: 500, a: vai(t, m[i] - 0.3) }); janela(110, y, w + 24, 120, { cor: TINTA, borda: CREME, d: 12, a: vai(t, 0.1 + i * 0.1) });
      x.save(); x.beginPath(); x.rect(122, y + 12, Math.max(6, l * on), 96); x.clip(); for (let k = 0; k < 20; k++) ret(122 + k * 59, y + 12, on ? 55 : 0, 96, cor); if (l < 10) ret(122, y + 12, on ? 10 : 0, 96, cor); x.restore();
      quebra3(q[2], 60, 460).forEach((s, k, v) => texto(s, 1350, y + 82 - (v.length - 1) * 32 + k * 64, { tam: v.length > 1 ? 58 : 80, cor, a: on })); });
  },
  // Palco: um jogador com chapeu se exibe, a plateia enche embaixo.
  palco(c, t, m) {
    ret(560, 650, 800, 40, OURO, vai(t, 0)); ret(600, 690, 720, 60, '#8a5a33', vai(t, 0)); const b = vai(t, m[1]);
    x.save(); x.globalAlpha *= 0.16 * b; x.fillStyle = OURO; x.beginPath(); x.moveTo(900, 330); x.lineTo(1020, 330); x.lineTo(1200, 650); x.lineTo(720, 650); x.fill(); x.restore();
    sp('gente', 904, 510 + pulo(t, 0, 14 * b), 14, { cor: OURO, a: vai(t, 0.2) }); spc('chapeu', 960, 490 + pulo(t, 0, 14 * b), 12, { a: vai(t, 0.4) });
    const on = lim((t - m[0]) / 2.5); for (let i = 0; i < 44; i++) { const a = lim(on * 44 - i + (i < 4 ? 1 : 0)); sp('gente', 120 + (i % 22) * 77 + (i > 21 ? 30 : 0), (i > 21 ? 900 : 790) + pulo(t, i, 12), 8, { a, cor: [CEU, MENTA, CORAL][i % 3] }); }
    texto('quem paga', 520, 600, { tam: 46, cor: OURO, al: 'right', a: vai(t, 0.4) }); texto('a plateia', 1810, 740, { tam: 46, cor: CEU, al: 'right', a: vai(t, m[0] + 0.5) });
  },
  // Vitrine com tres prateleiras; o cursor para na escolhida.
  loja(c, t, m) {
    janela(110, 360, 1700, 600, { cor: '#24596a', a: vai(t, 0), d: 14 }); for (let i = 0; i < 17; i++) ret(110 + i * 100, 336, 100, 54, i % 2 ? CREME : CORAL, vai(t, 0));
    const no = vai(t, m[1]);
    c.itens.forEach((q, i) => { const px = 180 + i * 530, a = vai(t, 0.2 + i * 0.15), sel = i === c.alvo ? vai(t, m[0]) : 0; janela(px, 440, 500, 450, { cor: TINTA, borda: sel > 0.5 ? OURO : LINHA, a: a * (i === c.alvo ? 1 : 0.55), d: 12 }); spc(q[0], px + 250, 600 + pulo(t, i, 10) * sel, 24, { a: a * (i === c.alvo ? mix(1, 0.35, no) : 0.55) }); texto(q[1], px + 250, 840, { tam: 52, al: 'center', a, cor: sel > 0.5 ? OURO : CREME }); });
    if (no) { for (let k = 0; k < 9; k++) { ret(320 + k * 24, 490 + k * 24, 26, 26, CORAL, no); ret(320 + (8 - k) * 24, 490 + k * 24, 26, 26, CORAL, no); } }
  },
  // Mochila: cada item entra num espaco. "copia" repete um item por toda a grade.
  inventario(c, t, m) {
    const n = c.itens.length; c.itens.forEach((q, i) => { const on = vai(t, m[i], 0.5), px = 130 + i * 570; janela(px, 370, 520, c.copia ? 330 : 470, { cor: TINTA, borda: on > 0.5 ? OURO : LINHA, a: vai(t, i * 0.1), d: 12 });
      spc(q[0], px + 260, (c.copia ? 500 : 560) - 60 * (1 - on) + pulo(t, i, 8), c.copia ? 20 : 26, { a: Math.max(0.25 * vai(t, 0.2), on) }); texto(q[1], px + 260, c.copia ? 665 : 785, { tam: 54, al: 'center', a: on }); });
    if (c.copia) { const k = lim((t - m[n]) / 2.2); for (let i = 0; i < 24; i++) { janela(130 + i % 12 * 139, 740 + Math.floor(i / 12) * 122, 128, 112, { cor: TINTA, a: vai(t, 0.3), d: 7 }); spc(c.copia, 194 + i % 12 * 139, 796 + Math.floor(i / 12) * 122, 8, { a: lim(k * 24 - i) }); } }
    else texto('…e o jogo, de graça', 960, 940, { tam: 56, al: 'center', cor: CEU, a: vai(t, m[n]) });
  },
  // Torres de blocos em escala real.
  colunas(c, t, m) {
    const base = 900, H = 500, n = c.itens.length, w = 220; ret(110, base, 1700, 10, LINHA);
    c.itens.forEach((q, i) => { const cx = 110 + 1700 * (i + 0.5) / n, on = vai(t, (m[i] === undefined ? m[0] + i * 0.8 : m[i]), 1), h = Math.max(4, H * q[1] / c.max) * on;
      x.save(); x.beginPath(); x.rect(cx - w / 2, base - h, w, h); x.clip(); for (let k = 0; k < 14; k++) { ret(cx - w / 2, base - (k + 1) * 38, w, 34, q[1] < c.max / 50 ? CORAL : OURO); ret(cx + w / 2 - 24, base - (k + 1) * 38, 24, 34, '#c98a16'); } x.restore();
      texto(q[2], cx, base - h - 26, { tam: 76, al: 'center', a: on, cor: q[1] < c.max / 50 ? CORAL : OURO }); texto(q[0], cx, base + 66, { tam: 44, peso: 500, al: 'center', a: vai(t, 0.2 + i * 0.1) }); });
  },
  // Conta da moeda inventada: dois pacotes, um chapeu, sobra.
  gemas(c, t, m) {
    const a = vai(t, m[0]), b = vai(t, m[1]), d = vai(t, m[2]), s = vai(t, m[3]);
    const pac = (px, al) => { janela(px, 400, 330, 360, { cor: TINTA, borda: CEU, a: al, d: 12 }); for (let i = 0; i < 5; i++) spc('gema', px + 75 + (i % 3) * 90 + (i > 2 ? 45 : 0), 490 + Math.floor(i / 3) * 95, 8, { a: al }); texto('500', px + 165, 715, { tam: 60, al: 'center', cor: CEU, a: al }); };
    pac(120, a); pac(520, d); texto('+', 485, 595, { tam: 56, al: 'center', a: d }); seta(880, 980, 580, OURO, d);
    janela(1050, 400, 330, 360, { cor: TINTA, borda: CORAL, a: b, d: 12 }); spc('chapeu', 1215, 535, 20, { a: b }); texto('700', 1215, 715, { tam: 60, al: 'center', cor: CORAL, a: b });
    janela(1450, 400, 360, 360, { cor: TINTA, borda: OURO, a: s, d: 12 }); for (let i = 0; i < 3; i++) spc('gema', 1540 + i * 90, 535 + pulo(t, i, 10), 9, { a: s }); texto('300', 1630, 715, { tam: 60, al: 'center', cor: OURO, a: s });
    texto('pacotes', 485, 840, { tam: 44, al: 'center', peso: 500, a }); texto('chapéu', 1215, 840, { tam: 44, al: 'center', peso: 500, a: b }); texto('sobra', 1630, 840, { tam: 44, al: 'center', peso: 500, a: s });
    texto('500 + 500 − 700 = 300', 960, 950, { tam: 56, al: 'center', a: s });
  },
  // Etiqueta que mostra a moeda do jogo e depois o valor em dinheiro.
  etiqueta(c, t, m) {
    const p = vai(t, m[1]), n = vai(t, m[0]); janela(210, 390, 520, 500, { cor: TINTA, a: vai(t, 0), d: 12 }); spc('chapeu', 470, 640 + pulo(t, 0, 8), 36, { a: vai(t, 0.1) });
    janela(810, 420, 900, 190, { cor: CEU, borda: CREME, a: vai(t, 0.2), d: 12 }); texto(c.antes, 1260, 550, { tam: 100, al: 'center', cor: TINTA, a: vai(t, 0.2) });
    for (let i = 0; i < 40; i++) ret(840 + (i % 10) * 84, 440 + Math.floor(i / 10) * 38, 84, 38, i % 2 ? '#a9dced' : '#6fb9d1', n * (1 - p) * (0.45 + 0.3 * Math.sin(t * 4 + i * 2)));
    janela(810, 670, 900, 190, { cor: p ? OURO : TINTA, borda: p ? CREME : LINHA, a: Math.max(0.6 * vai(t, 0.4), p), d: 12 }); texto(p > 0.3 ? c.depois : '?', 1260, 800, { tam: 100, al: 'center', cor: p > 0.3 ? TINTA : APAG, a: Math.max(p, 0.6) });
    texto('exemplo fictício', 1710, 940, { tam: 32, peso: 500, cor: APAG, al: 'right' });
  },
  // Trilha do passe: paga, o cadeado abre, os premios acendem um a um.
  passe(c, t, m, dur) {
    const n = c.niveis, pg = vai(t, m[0]), pr = lim((t - m[1]) / Math.max(1.5, dur - m[1] - 1)) * n, it = ['chapeu', 'gema', 'nota', 'roupa', 'gema', 'bandeira', 'gema', 'coroa'];
    texto('PASSE', 110, 420, { tam: 60, cor: pg > 0.5 ? OURO : APAG }); spc('cadeado', 380, 398, 9, { a: 1 - pg }); if (pg) texto('liberado', 340, 420, { tam: 46, peso: 500, a: pg });
    for (let i = 0; i < n; i++) { const px = 110 + i * 214, on = lim(pr - i); janela(px, 480, 200, 260, { cor: on > 0.5 ? '#2f7a5c' : TINTA, borda: on > 0.5 ? OURO : LINHA, a: vai(t, i * 0.06), d: 10 }); spc(it[i], px + 100, 605 + pulo(t, i, 8) * on, 14, { a: mix(0.3, 1, on) * vai(t, i * 0.06) }); janela(px + 62, 800, 76, 76, { cor: on > 0.5 ? OURO : PAINEL, a: vai(t, i * 0.06), d: 8 }); texto(String(i + 1), px + 100, 853, { tam: 42, al: 'center', cor: on > 0.5 ? TINTA : APAG }); }
    ret(150, 910, 1620, 24, TINTA); ret(150, 910, 1620 * pr / n, 24, MENTA); texto('jogando…', 1770, 985, { tam: 40, peso: 500, al: 'right', cor: MENTA, a: vai(t, m[1]) });
  },
  // Paradas numa estrada, um marco por "quando".
  caminho(c, t, m) {
    chao(790); const n = c.pontos.length; let q = 0; m.forEach((v, i) => { if (t > v - 0.5) q = i + vai(t, v - 0.5, 0.9); }); const X = (i) => 330 + i * 1260 / (n - 1);
    c.pontos.forEach((p, i) => { const a = vai(t, m[i]), b = Math.max(a, 0.3 * vai(t, i * 0.1)); ret(X(i) - 8, 620, 16, 170, '#8a5a33', b); janela(X(i) - 230, 400, 460, 230, { cor: a > 0.5 ? CREME : PAINEL, borda: a > 0.5 ? OURO : LINHA, a: b, d: 12 }); texto(p[0], X(i), 505, { tam: 72, al: 'center', cor: TINTA, a }); texto(p[1], X(i), 575, { tam: 38, peso: 500, al: 'center', cor: TINTA, a }); });
    const px = q < 1 ? mix(60, X(0), q) : X(0) + (q - 1) * 1260 / (n - 1); sp('gente', px + 24, 690 + pulo(t, 0, 10), 10, { cor: CORAL });
  },
  // Volta que recomeca: tres paradas e uma moeda girando.
  ciclo(c, t, m) {
    const P = [[400, 520], [1520, 520], [960, 850]]; const L = [[0, 1], [1, 2], [2, 0]];
    L.forEach(([a, b], i) => { for (let k = 1; k < 14; k++) ret(mix(P[a][0], P[b][0], k / 14) - 9, mix(P[a][1], P[b][1], k / 14) - 9, 18, 18, LINHA, vai(t, 0.2 + i * 0.2)); });
    const q = (t * 0.35) % 3, i = Math.floor(q), f = q - i, [a, b] = L[i]; spc('moeda', mix(P[a][0], P[b][0], f), mix(P[a][1], P[b][1], f), 9, { a: vai(t, m[0]) });
    const tm = [m[0], m[2], m[1]], cor = [CORAL, CEU, MENTA]; [0, 1, 2].forEach((k) => { const o = k === 0 ? 0 : k === 1 ? 1 : 2, v = vai(t, tm[o]); janela(P[k][0] - 280, P[k][1] - 85, 560, 170, { cor: v > 0.5 ? cor[k] : PAINEL, borda: v > 0.5 ? CREME : LINHA, a: Math.max(0.5 * vai(t, 0.1), v), d: 12 }); texto(c.nos[k], P[k][0], P[k][1] + 18, { tam: 52, al: 'center', cor: v > 0.5 ? TINTA : APAG }); });
  },
  // Ampulheta e dias de uma semana sendo marcados.
  relogio(c, t, m) {
    const b = vai(t, m[1]); x.save(); x.translate(420, 640); x.rotate(b ? 0.05 * Math.sin(t * 14) * b : 0); spc('relogio', 0, 0, 46, { a: vai(t, 0) }); x.restore(); for (let i = 0; i < 5; i++) ret(410 + (i % 2) * 14, 600 + ((t * 160 + i * 40) % 170), 14, 14, OURO);
    for (let i = 0; i < 14; i++) { const px = 860 + (i % 7) * 136, py = 420 + Math.floor(i / 7) * 150, on = vai(t, m[0] + i * 0.22, 0.3); janela(px, py, 120, 130, { cor: on > 0.5 ? MENTA : TINTA, a: vai(t, i * 0.03), d: 8 }); if (on) sp('gente', px + 32, py + 30 + pulo(t, i, 6), 7, { a: on, cor: CORAL }); }
    texto('voltou, voltou, voltou…', 860, 790, { tam: 46, peso: 500, cor: MENTA, a: vai(t, m[0] + 0.5) }); if (b) carimbo(c.texto, 1330, 890, b);
  },
  // Balao de fala com resumo atribuido.
  fala(c, t, m) {
    chao(930); sp('gente', 210, 670, 26, { cor: OURO, a: vai(t, 0) }); janela(560, 370, 1250, 470, { cor: CREME, borda: OURO, a: vai(t, 0.2), d: 14 }); [0, 1, 2].forEach((k) => ret(560 - k * 20, 700 + k * 20, 30, 24, CREME, vai(t, 0.3)));
    texto(c.quem, 620, 455, { tam: 40, cor: '#b9472f', a: vai(t, 0.3) }); let n = Math.floor(Math.max(0, t - m[0] + 0.3) * 34); c.linhas.forEach((l, i) => { texto(l.slice(0, Math.max(0, n)), 620, 560 + i * 92, { tam: 76, cor: TINTA }); n -= l.length; });
    texto(c.nota, 1810, 900, { tam: 32, peso: 500, cor: APAG, al: 'right', a: vai(t, m[0] + 0.6) });
    if (m[1]) { const b = vai(t, m[1]); texto('menores de 16: só com aval dos pais', 1810, 1010, { tam: 48, al: 'right', cor: OURO, a: b }); }
  },
  // Bau que treme e abre com sorteio rodando.
  bau(c, t, m) {
    chao(930); const ab = vai(t, m[1], 0.4), it = ['chapeu', 'gema', 'nota', 'bandeira', 'gema', 'roupa'], tr = ab ? 0 : Math.round(Math.sin(t * 30) * 4) * (t > m[1] - 1.5 ? 1 : 0);
    sp(ab > 0.4 ? 'bauaberto' : 'bau', 760 + tr, 600, 34, { a: vai(t, 0) }); const roda = t > m[0] - 0.2;
    if (roda && !ab) { [0, 1, 2].forEach((k) => { const px = 420 + k * 540; janela(px - 110, 360, 220, 200, { cor: TINTA, borda: OURO, a: vai(t, m[0] - 0.2), d: 10 }); spc(it[(Math.floor(t * 7) + k * 2) % 6], px, 460, 14); }); }
    if (ab) { for (let i = 0; i < 12; i++) { const g = i * Math.PI / 6; ret(960 + Math.cos(g) * 190 * ab - 8, 470 + Math.sin(g) * 105 * ab - 8, 16, 16, OURO, ab); } spc('gema', 960, 470, 16, { a: ab }); texto('não era o chapéu', 1270, 490, { tam: 54, cor: CORAL, a: ab }); }
    else if (!roda) texto('?', 960, 520, { tam: 200, al: 'center', cor: OURO, a: vai(t, 0.3) });
  },
  // Cem pessoas: quem levou e quem nao levou o premio.
  sorte(c, t, m, dur) {
    const on = vai(t, m[0], 0.8); for (let i = 0; i < 100; i++) { const sem = (i * 41 + 7) % 100 < c.sem, g = lim((t - 2 - (i * 17 % 100) * (m[0] - 3) / 100) * 4), px = 120 + (i % 20) * 62, py = 350 + Math.floor(i / 20) * 122; sp('gente', px, py + (sem ? 0 : pulo(t, i, 8) * g), 8, { a: vai(t, i * 0.01), cor: sem ? (on > 0.4 ? CORAL : APAG) : g > 0.5 ? OURO : APAG }); }
    texto('63', 1440, 470, { tam: 150, cor: OURO, a: vai(t, m[0] - 1) }); texto('levaram o prêmio', 1440, 530, { tam: 42, a: vai(t, m[0] - 1) }); texto('37', 1440, 740, { tam: 150, cor: CORAL, a: on }); texto('saíram sem ele', 1440, 800, { tam: 42, a: on }); texto('resultado médio esperado', 1440, 930, { tam: 30, peso: 500, cor: APAG });
  },
  // Orgao publico de um lado, empresa do outro, valor no meio.
  processo(c, t, m) {
    chao(850); spc('predio', 400, 660, 42, { a: vai(t, 0) }); texto(c.orgao, 400, 440, { tam: 44, al: 'center', a: vai(t, 0.1) });
    janela(1270, 500, 500, 340, { cor: TINTA, borda: CEU, a: vai(t, 0.2), d: 14 }); spc('bau', 1520, 680, 22, { a: vai(t, 0.3) }); texto(c.alvo, 1520, 440, { tam: 44, al: 'center', a: vai(t, 0.2) });
    const a = vai(t, m[0], 0.8), b = vai(t, m[1]); if (a) { for (let k = 0; k < 9; k++) ret(660 + k * 60, 590, 38, 18, CORAL, lim(a * 9 - k)); texto('acusação', 930, 560, { tam: 46, al: 'center', cor: CORAL, a }); }
    if (b) carimbo(c.valor, 930, 710, b, OURO, 64); texto(c.nota, 960, 960, { tam: 44, peso: 500, al: 'center', a: b });
  },
  // Comando generico cujos botoes trocam de funcao.
  botoes(c, t, m) {
    const tro = t > m[0] ? Math.floor((t - m[0]) / 1.1) % 2 : 0, ap = t > m[1] ? vai(t, m[1], 0.25) : 0; const R = [['ver', CEU], ['comprar', CORAL]];
    [0, 1].forEach((i) => { const r = R[(i + tro) % 2], px = 180 + i * 470, d = i === 0 && ap ? 16 : 0; ret(px, 560 + 36, 400, 220, TINTA, vai(t, 0)); janela(px, 540 + d, 400, 220, { cor: r[1], borda: CREME, a: vai(t, i * 0.1), d: 14 }); texto(r[0], px + 200, 672 + d, { tam: 70, al: 'center', cor: TINTA }); texto(i ? 'botão 2' : 'botão 1', px + 200, 500, { tam: 42, al: 'center', peso: 500 }); });
    janela(1180, 400, 630, 480, { cor: TINTA, borda: ap ? CORAL : LINHA, a: vai(t, 0.2), d: 14 }); spc('chapeu', 1495, 570, 24, { a: vai(t, 0.3) }); texto(ap > 0.4 ? 'COMPRADO' : 'só olhando…', 1495, 800, { tam: 64, al: 'center', cor: ap > 0.4 ? CORAL : APAG });
    texto('ilustração do que foi alegado, não é a tela do jogo', 1810, 970, { tam: 32, peso: 500, cor: APAG, al: 'right' });
  },
  // Placas de regra.
  placas(c, t, m) {
    chao(930); c.itens.forEach((q, i) => { const a = vai(t, m[i]), b = Math.max(a, 0.25 * vai(t, 0.1)), cx = 520 + i * 880; ret(cx - 16, 760, 32, 170, '#8a5a33', b); janela(cx - 390, 380 - 30 * (1 - a), 780, 390, { cor: a > 0.5 ? (i ? OURO : CORAL) : PAINEL, borda: CREME, a: b, d: 16 }); texto(q[0], cx, 480, { tam: 48, al: 'center', cor: TINTA, a, peso: 500 }); texto(q[1], cx, 600, { tam: 62, al: 'center', cor: TINTA, a }); texto(q[2], cx, 690, { tam: 62, al: 'center', cor: TINTA, a }); });
  },
  // Cem jogos em grade, os que seguem com caixa acendem.
  grade(c, t, m) {
    const on = lim((t - m[0]) / 1.4); for (let i = 0; i < 100; i++) { const px = 110 + (i % 20) * 64, py = 350 + Math.floor(i / 20) * 122, a = i < c.acesos ? lim(on * c.acesos - i) : 0; janela(px, py, 56, 108, { cor: a > 0.5 ? CORAL : PAINEL, borda: a > 0.5 ? CREME : LINHA, a: vai(t, i * 0.012), d: 6 }); if (a) spc('bau', px + 28, py + 54, 3, { a }); }
    const b = vai(t, m[0]); texto(String(c.acesos), 1450, 500, { tam: 170, cor: CORAL, a: b }); quebra3(c.legA, 42, 340).forEach((l, i) => texto(l, 1456, 565 + i * 50, { tam: 42, a: b })); texto(String(c.total - c.acesos), 1450, 800, { tam: 110, cor: APAG, a: b }); texto(c.legB, 1456, 855, { tam: 42, a: b });
  },
  // Escudo que barra a caixa antes de chegar na crianca.
  barreira(c, t, m) {
    chao(850); const a = vai(t, m[0], 0.5); sp('gente', 300, 710, 14, { cor: MENTA, a: vai(t, 0) }); sp('gente', 460, 740, 11, { cor: OURO, a: vai(t, 0.1) }); texto('crianças e adolescentes', 440, 930, { tam: 40, peso: 500, al: 'center' });
    for (let i = 0; i < 3; i++) { const q = (t * 0.22 + i / 3) % 1, lx = a > 0.3 ? 980 : 640, px = mix(1800, lx, q); spc('bau', px, 760 - (a > 0.3 && q > 0.9 ? (q - 0.9) * 900 : 0), 13, { a: lim((1 - q) * 8) * lim(q * 8) * vai(t, 0) }); }
    texto(c.texto, 1500, 610, { tam: 46, al: 'center', cor: CORAL, a: vai(t, 0.2) }); if (a) { spc('escudo', 800, 640, mix(20, 48, a), { a }); texto('LEI', 800, 640, { tam: 84, al: 'center', cor: TINTA, a }); }
  },
  // Lista de tarefas que se marca sozinha.
  missao(c, t, m) {
    c.itens.forEach((q, i) => { const a = vai(t, m[i]), y = 350 + i * 158, cor = { ok: MENTA, nao: CORAL, alerta: OURO }[q[0]]; janela(110, y, 1700, 136, { cor: TINTA, borda: a > 0.5 ? cor : LINHA, a: Math.max(0.4 * vai(t, i * 0.1), a), d: 10 }); janela(150, y + 32, 72, 72, { cor: a > 0.5 ? cor : PAINEL, borda: CREME, a: Math.max(0.4, a), d: 6 });
      if (a) { const px = 164, py = y + 46, z = 44 / 5; const g = q[0] === 'ok' ? ['....k', '...kk', 'k.kk.', 'kkk..', '.k...'] : q[0] === 'nao' ? ['k...k', '.k.k.', '..k..', '.k.k.', 'k...k'] : ['..k..', '..k..', '..k..', '.....', '..k..']; g.forEach((l, j) => [...l].forEach((k, n) => { if (k === 'k') ret(px + n * z, py + j * z, z + 1, z + 1, TINTA, a); })); }
      texto(q[1], 270, y + 88, { tam: 56, a }); });
  },
  // Catraca com checagem de idade.
  catraca(c, t, m) {
    chao(850); const a = vai(t, m[0]), b = vai(t, m[1]); ret(900, 470, 60, 380, OURO, vai(t, 0)); ret(1180, 470, 60, 380, OURO, vai(t, 0)); janela(860, 360, 420, 130, { cor: a > 0.5 ? CORAL : MENTA, borda: CREME, a: vai(t, 0), d: 12 }); texto(a > 0.5 ? '18+' : 'aberto', 1070, 452, { tam: 76, al: 'center', cor: TINTA });
    ret(960, 660, 220 * a, 34, CORAL); sp('gente', mix(300, 620, vai(t, 0.2, 1.5)), 710, 14, { cor: MENTA }); texto('menor de 18', 670, 640, { tam: 42, al: 'center', cor: MENTA, a }); sp('gente', mix(1240, 1500, lim(t / 5)), 690, 16, { cor: CEU }); texto('idade checada', 1570, 630, { tam: 42, al: 'center', cor: CEU, a });
    texto('volta prevista: 2027, segundo a empresa', 960, 970, { tam: 48, al: 'center', cor: OURO, a: b });
  },
  // Radar que encontra seis pontos.
  radar(c, t, m) {
    const cx = 960, cy = 660; for (let r = 3; r > 0; r--) { x.save(); x.strokeStyle = LINHA; x.lineWidth = 8; x.setLineDash([16, 12]); x.beginPath(); x.ellipse(cx, cy, r * 220, r * 100, 0, 0, 7); x.stroke(); x.restore(); }
    const g = t * 1.6; for (let k = 0; k < 40; k++) ret(cx + Math.cos(g) * k * 16 - 8, cy + Math.sin(g) * k * 7.3 - 8, 16, 16, MENTA, 0.8);
    const P = [[500, 540], [830, 470], [1240, 500], [1500, 640], [1160, 850], [600, 850]]; P.slice(0, c.total).forEach((p, i) => { const a = vai(t, m[0] + i * 0.25, 0.4); janela(p[0] - 62, p[1] - 62, 124, 124, { cor: TINTA, borda: OURO, a, d: 10 }); spc('bau', p[0], p[1], 7, { a }); });
    const b = vai(t, m[1]); if (b) carimbo(c.selo, 960, 665, b, OURO, 58);
  },
  // Porta por onde entram e saem jogadores.
  esvazia(c, t, m) {
    chao(850); ret(820, 420, 280, 430, OURO, vai(t, 0)); ret(850, 450, 220, 400, TINTA, vai(t, 0)); const e = vai(t, m[0]), s = vai(t, m[1]);
    for (let i = 0; i < 9; i++) { const q = (t * 0.28 + i / 9) % 1; sp('gente', mix(100, 890, q), 745 + pulo(t, i, 8), 10, { a: Math.max(e, 0.75) * (1 - 0.7 * s) * lim((1 - q) * 9), cor: MENTA }); sp('gente', mix(960, 1840, q), 745 + pulo(t, i, 8), 10, { a: s * lim(q * 9), cor: CORAL }); }
    seta(220, 700, 600, MENTA, e); texto('entra fácil', 460, 550, { tam: 56, al: 'center', cor: MENTA, a: e }); seta(1220, 1700, 600, CORAL, s); texto('sai fácil', 1460, 550, { tam: 56, al: 'center', cor: CORAL, a: s });
  },
  // Tela de fim com contagem de dias.
  fim(c, t, m) {
    const n = Math.round(c.valor * lim((t - 0.3) / Math.max(1, m[0] - 0.2))); janela(310, 350, 1300, 600, { cor: TINTA, borda: CORAL, a: vai(t, 0), d: 18 });
    for (let i = 0; i < 45; i++) ret(392 + i * 25.4, 860, 18, 46, i < n ? CORAL : LINHA); texto(String(n), 960, 660, { tam: 280, al: 'center', cor: CORAL }); texto(c.rotulo, 960, 770, { tam: 60, al: 'center' });
  },
  // Duas baterias: a de entrada esvazia, a de saida continua cheia.
  energia(c, t, m) {
    const a = vai(t, m[0], 1.6), b = vai(t, m[1]); [[c.a, mix(9, 5, a), CEU], [c.b, 9, CORAL]].forEach((q, i) => { const y = 440 + i * 270; texto(q[0], 110, y - 24, { tam: 50, a: i ? Math.max(b, 0.5) : 1 }); janela(110, y, 1500, 160, { cor: TINTA, borda: CREME, d: 14, a: vai(t, i * 0.1) }); ret(1610, y + 50, 40, 60, CREME); for (let k = 0; k < 10; k++) ret(140 + k * 145, y + 30, 130, 100, q[2], lim(q[1] - k) * (i ? Math.max(b, 0.4) : 1)); });
    texto('ilustração, sem escala', 1810, 980, { tam: 32, peso: 500, cor: APAG, al: 'right' });
  },
};
function quebra3(s, tam, l) { x.save(); x.font = F(tam); const r = quebra(s, l); x.restore(); return r; }

window.TIPOS = Object.keys(TIPOS);
window.desenhar = (c, t, dur, prog, marcos) => {
  x.globalAlpha = 1; x.textBaseline = 'alphabetic'; x.imageSmoothingEnabled = false;
  x.fillStyle = FUNDO; x.fillRect(0, 0, 1920, 1080);
  for (let i = 0; i < 30; i++) for (let j = 0; j < 17; j++) if ((i + j) % 2) ret(i * 64, j * 64, 64, 64, '#143540');
  x.save(); TIPOS[c.cena.tipo](c.cena, t, marcos, dur); x.restore();
  // painel de cima: fase, vida do video e titulo
  ret(0, 0, 1920, 84, PISO); ret(0, 84, 1920, 8, OURO);
  texto(c.chapeu.toUpperCase(), 110, 56, { tam: 36, cor: OURO });
  for (let i = 0; i < 24; i++) ret(1130 + i * 28, 28, 22, 30, i < Math.ceil(prog * 24) ? MENTA : '#24505c');
  const e = vai(t, 0.05, 0.5); x.font = F(92); let tam = 92; if (x.measureText(c.titulo).width > 1700) tam = Math.max(64, Math.floor(92 * 1700 / x.measureText(c.titulo).width));
  texto(c.titulo, 110 - 40 * (1 - e), 208, { tam, a: e }); if (c.apoio) texto(c.apoio, 110, 272, { tam: 40, peso: 500, cor: CEU, a: vai(t, 0.3) });
  // troca de cena em blocos
  const f = Math.max(1 - t / 0.25, 1 - (dur - t) / 0.2); if (f > 0) for (let i = 0; i < 16; i++) for (let j = 0; j < 9; j++) if (((i * 7 + j * 13) % 16) / 16 < f) ret(i * 120, 92 + j * 120, 120, 120, PISO);
};
