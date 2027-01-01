// Desenha cada cena num canvas 1920x1080. Tudo depende so do tempo, entao o video sai sempre igual.
// desenhar(cena, t, dur, progresso): t em segundos. Area do desenho: x 110-1810, y 90-650.
const VERM = '#ff4d4d', BRANCO = '#ffffff', CREME = '#e6e2d8', APAG = '#6d7280', PAINEL = '#1b1f29', LINHA = '#343a48', VERDE = '#5fc79a';
const cv = document.getElementById('c'), x = cv.getContext('2d');
const lim = (v) => Math.max(0, Math.min(1, v));
const suave = (v) => 1 - Math.pow(1 - lim(v), 3);
const vai = (t, ini, d = 0.6) => suave((t - ini) / d);
const mix = (a, b, p) => a + (b - a) * p;
const F = (tam, peso = 800) => `${peso} ${tam}px Archivo, 'DejaVu Sans', sans-serif`;

function texto(s, px, py, { tam = 40, cor = BRANCO, peso = 800, al = 'left', a = 1 } = {}) {
  x.save(); x.globalAlpha *= a; x.font = F(tam, peso); x.fillStyle = cor; x.textAlign = al; x.fillText(s, px, py); x.restore();
}
function caixa(px, py, w, h, { cor = PAINEL, borda, r = 14, a = 1, lw = 3 } = {}) {
  x.save(); x.globalAlpha *= a; x.beginPath(); x.roundRect(px, py, w, h, r);
  if (cor) { x.fillStyle = cor; x.fill(); }
  if (borda) { x.strokeStyle = borda; x.lineWidth = lw; x.stroke(); }
  x.restore();
}
function risco(x1, y1, x2, y2, cor, lw = 4, p = 1, a = 1) {
  if (p <= 0) return;
  x.save(); x.globalAlpha *= a; x.strokeStyle = cor; x.lineWidth = lw; x.lineCap = 'round';
  x.beginPath(); x.moveTo(x1, y1); x.lineTo(mix(x1, x2, p), mix(y1, y2, p)); x.stroke(); x.restore();
}
function quebra(s, larg) {
  const out = ['']; for (const p of s.split(' ')) {
    const tent = (out[out.length - 1] + ' ' + p).trim();
    if (x.measureText(tent).width > larg && out[out.length - 1]) out.push(p); else out[out.length - 1] = tent;
  } return out;
}

const quebra2 = (s) => s.split('|');

// Aviao generico de lado, sem marca. O nariz aponta para a direita.
function aviao(px, py, e, cor, rot = 0, a = 1) {
  x.save(); x.globalAlpha *= a; x.translate(px, py); x.rotate(rot); x.scale(e, e); x.fillStyle = cor;
  x.beginPath(); x.moveTo(-235, -22); x.lineTo(-285, -130); x.lineTo(-232, -130); x.lineTo(-150, -34); x.fill();
  x.beginPath(); x.moveTo(-262, -22); x.quadraticCurveTo(-255, -36, -225, -36); x.lineTo(170, -36); x.quadraticCurveTo(245, -34, 262, -4); x.quadraticCurveTo(250, 30, 180, 32); x.lineTo(-120, 32); x.quadraticCurveTo(-215, 20, -262, -22); x.fill();
  x.fillStyle = '#0d1017'; for (let i = 0; i < 13; i++) { x.beginPath(); x.roundRect(-150 + i * 25, -19, 11, 15, 4); x.fill(); } x.beginPath(); x.moveTo(203, -24); x.lineTo(228, -14); x.lineTo(196, -12); x.fill();
  x.fillStyle = '#8a90a0'; x.beginPath(); x.moveTo(50, 12); x.lineTo(-20, 12); x.lineTo(-130, 92); x.lineTo(-88, 92); x.fill(); x.beginPath(); x.roundRect(-42, 40, 74, 30, 14); x.fill();
  x.restore();
}

// Sandalia de dedo generica vista de cima, sem marca. "solta" (0 a 1) afasta a tira; "larg" achata a sola para o giro.
function sandalia(px, py, e, { sola = CREME, tira = VERM, borda = VERM, solta = 0, larg = 1, rot = 0, a = 1 } = {}) {
  x.save(); x.globalAlpha *= a; x.translate(px, py); x.rotate(rot); x.scale(e, e);
  const forma = (k) => { x.beginPath(); x.moveTo(0, -262 * k); x.bezierCurveTo(115 * k, -262 * k, 128 * k, -130 * k, 104 * k, -20); x.bezierCurveTo(84 * k, 70, 104 * k, 130, 92 * k, 190 * k); x.bezierCurveTo(78 * k, 275 * k, -78 * k, 275 * k, -92 * k, 190 * k); x.bezierCurveTo(-104 * k, 130, -84 * k, 70, -104 * k, -20); x.bezierCurveTo(-128 * k, -130 * k, -115 * k, -262 * k, 0, -262 * k); x.fill(); };
  x.save(); x.scale(Math.max(0.04, larg), 1); x.fillStyle = borda; forma(1); x.fillStyle = sola; forma(0.92);
  x.fillStyle = '#0d101755'; [[0, -165], [-72, 40], [72, 40]].forEach(([u, v]) => { x.beginPath(); x.arc(u, v, 9, 0, 7); x.fill(); }); x.restore();
  x.translate(0, -70 * solta); x.globalAlpha *= 1 - 0.25 * solta; x.lineCap = 'round'; x.lineJoin = 'round';
  [['#0d1017aa', 38, 6], [tira, 26, 0]].forEach(([cor, lw, dy]) => { x.strokeStyle = cor; x.lineWidth = lw; x.beginPath(); x.moveTo(-84, 44 + dy); x.quadraticCurveTo(-62, -80 + dy, 0, -160 + dy); x.quadraticCurveTo(62, -80 + dy, 84, 44 + dy); x.stroke(); });
  x.restore();
}

const TIPOS = {
  // Comunicado: o papel sobe, as linhas aparecem e o trecho importante e grifado.
  documento(c, t, m) {
    const p = vai(t, 0, 0.9), y0 = mix(720, 90, p), w = 1000, x0 = 460;
    caixa(x0, y0, w, 565, { cor: '#efeae0', r: 6 });
    texto(c.cabecalho, x0 + 70, y0 + 85, { tam: 34, cor: '#1b1f29' });
    risco(x0 + 70, y0 + 110, x0 + w - 70, y0 + 110, '#1b1f29', 3);
    const larg = [860, 820, 850, 560];
    larg.forEach((l, i) => risco(x0 + 74, y0 + 165 + i * 42, x0 + 74 + l, y0 + 165 + i * 42, '#c6bfb0', 12, vai(t, 0.8 + i * 0.35, 0.8)));
    const g = vai(t, m[0], 0.9);
    x.save(); x.font = F(58); const lt = x.measureText(c.grifo).width; x.restore();
    x.fillStyle = '#ff4d4d'; x.fillRect(x0 + 62, y0 + 330, (lt + 24) * g, 78);
    texto(c.grifo, x0 + 74, y0 + 389, { tam: 58, cor: g > 0.5 ? '#fff' : '#1b1f29', a: vai(t, m[0] - 0.5, 0.4) });
    [840, 700].forEach((l, i) => risco(x0 + 74, y0 + 455 + i * 42, x0 + 74 + l, y0 + 455 + i * 42, '#c6bfb0', 12, vai(t, 2.2 + i * 0.35, 0.8)));
  },
  // Contagem de dias; o ultimo vira o desfecho.
  dias(c, t, m, dur) {
    const n = c.total, w = 168, gap = (1700 - n * w) / (n - 1), y = 250;
    for (let i = 0; i < n; i++) {
      const px = 110 + i * (w + gap), on = vai(t, m[0] + i * 0.22, 0.35), fim = i === n - 1 ? vai(t, m[1], 0.5) : 0;
      caixa(px, y, w, 220, { borda: LINHA, a: vai(t, i * 0.05, 0.4) });
      if (on) caixa(px, y + 220 * (1 - on), w, 220 * on, { cor: '#e6e2d8' });
      if (fim) caixa(px - 8 * fim, y - 8 * fim, w + 16 * fim, 220 + 16 * fim, { cor: VERM, a: fim });
      texto(String(i + 1), px + w / 2, y + 138, { tam: 88, al: 'center', cor: fim > 0.5 ? '#fff' : on > 0.6 ? '#1b1f29' : APAG });
    }
    texto(c.inicio, 110, 200, { tam: 38, peso: 500, cor: CREME, a: vai(t, m[0], 0.5) });
    texto(c.fim, 1810, 200, { tam: 46, al: 'right', cor: VERM, a: vai(t, m[1], 0.5) });
  },
  // Queda entre dois valores reais.
  queda(c, t, m) {
    const x0 = 330, x1 = 1750, y0 = 170, y1 = y0 + (600 - y0) * (1 - c.para / c.de), base = 600;
    risco(x0, base, x1 + 60, base, LINHA, 4);
    texto('R$ 0', x0 - 30, base + 12, { tam: 34, peso: 500, cor: APAG, al: 'right' });
    const a = vai(t, 0.2, 1.1), b = lim((t - m[0]) / 1.1), e = b * b * (3 - 2 * b), xm = 900;
    risco(x0, y0, xm, y0, BRANCO, 10, a);
    if (b > 0) risco(xm, y0, xm + 120, y1, VERM, 10, e);
    const r = vai(t, m[0] + 1.1, 0.9); risco(xm + 120, y1, x1, y1, VERM, 10, r);
    texto(c.rotuloDe, x0, y0 - 34, { tam: 40, a, peso: 500, cor: CREME });
    texto(c.textoDe, x0 - 30, y0 + 16, { tam: 48, al: 'right', a });
    texto(c.rotuloPara, x1, y1 - 100, { tam: 40, al: 'right', peso: 500, cor: CREME, a: r });
    texto(c.textoPara, x1, y1 - 34, { tam: 64, al: 'right', cor: VERM, a: r });
  },
  // Folhas de balanco; a lupa passa e revela o que estava escondido.
  lupa(c, t, m, dur) {
    const cols = 5, lin = 8, w = 320, h = 62, rev = vai(t, m[0], 0.8);
    const lx = 960 + Math.sin(t * 0.9) * mix(620, 60, rev), ly = 360 + Math.cos(t * 1.3) * mix(150, 10, rev), R = mix(135, 190, rev);
    const grade = (dentro) => {
      for (let i = 0; i < lin; i++) for (let j = 0; j < cols; j++) {
        const px = 120 + j * (w + 20), py = 100 + i * (h + 6), alvo = (i * 7 + j * 3) % 5 === 0;
        caixa(px, py, w, h, { cor: dentro && alvo ? VERM : PAINEL, r: 6, a: vai(t, (i + j) * 0.04, 0.4) });
        risco(px + 22, py + h / 2, px + 90 + ((i * 53 + j * 91) % 150), py + h / 2, dentro && alvo ? '#fff' : LINHA, 10);
      }
    };
    grade(false);
    x.save(); x.beginPath(); x.arc(lx, ly, R, 0, 7); x.clip(); x.fillStyle = '#0d1017'; x.fillRect(0, 0, 1920, 1080);
    x.translate(lx, ly); x.scale(1.25, 1.25); x.translate(-lx, -ly); grade(true); x.restore();
    x.strokeStyle = CREME; x.lineWidth = 14; x.beginPath(); x.arc(lx, ly, R, 0, 7); x.stroke();
    risco(lx + R * 0.74, ly + R * 0.74, lx + R * 0.74 + 100, ly + R * 0.74 + 100, CREME, 26);
    if (rev > 0) { x.save(); x.font = F(76); const l = x.measureText(c.revela).width; x.restore();
      caixa(960 - l / 2 - 40, 300, l + 80, 124, { cor: VERM, a: rev }); texto(c.revela, 960, 388, { tam: 76, al: 'center', a: rev }); }
  },
  // Quem paga quem: cada passo acende uma seta com algo andando nela.
  fluxo(c, t, m) {
    const pos = [[330, 470], [960, 210], [1590, 470]], w = 380, h = 140;
    c.passos.forEach((p, i) => {
      const A = pos[p.de], B = pos[p.para], on = vai(t, m[i], 0.7); if (!on) return;
      const dx = B[0] - A[0], dy = B[1] - A[1], d = Math.hypot(dx, dy), nx = -dy / d, ny = dx / d;
      const horizontal = Math.abs(dy) < 5, k = horizontal ? 0.33 : 0.36;
      const off = p.desvio || 0, ax = A[0] + dx * k + nx * off, ay = A[1] + dy * k + ny * off, bx = B[0] - dx * k + nx * off, by = B[1] - dy * k + ny * off;
      const cor = p.alerta ? VERM : CREME, ang = Math.atan2(dy, dx);
      risco(ax, ay, bx, by, cor, 6, on);
      if (on > 0.95) { x.save(); x.translate(bx, by); x.rotate(ang); x.fillStyle = cor; x.beginPath(); x.moveTo(26, 0); x.lineTo(-8, -18); x.lineTo(-8, 18); x.fill(); x.restore();
        const q = ((t - m[i]) * 0.7) % 1; x.fillStyle = cor; x.beginPath(); x.arc(mix(ax, bx, q), mix(ay, by, q), 13, 0, 7); x.fill(); }
      texto(p.texto, p.tx, p.ty, { tam: 38, al: 'center', cor, a: on });
    });
    c.nos.forEach((n, i) => {
      const [px, py] = pos[i], a = vai(t, i === 1 && !c.juntos ? m[1] - 0.6 : 0.15 + i * 0.15, 0.5);
      caixa(px - w / 2, py - h / 2, w, h, { borda: i === 1 ? VERM : CREME, a }); texto(n, px, py + 18, { tam: 52, al: 'center', a });
    });
  },
  // Uma etiqueta some e outra toma o lugar.
  troca(c, t, m) {
    const p = vai(t, m[0], 0.7), y = 330;
    caixa(210, y - 130, 1500, 260, { borda: p > 0.5 ? VERM : LINHA });
    x.save(); x.beginPath(); x.rect(210, y - 130, 1500, 260); x.clip();
    texto(c.de, 960, y + 28 - 260 * p, { tam: 84, al: 'center', cor: CREME, a: vai(t, 0.2, 0.5) });
    texto(c.para, 960, y + 28 + 260 * (1 - p), { tam: 84, al: 'center', cor: VERM });
    x.restore();
    texto(c.rotulo, 960, 150, { tam: 40, peso: 500, al: 'center', cor: APAG, a: vai(t, 0.2, 0.5) });
    if (c.extra) { const e = vai(t, m[1], 0.5); texto(c.extra, 960, 560 - 20 * (1 - e), { tam: 60, al: 'center', a: e }); }
  },
  // Pares de barras, sem escala: so a direcao importa.
  barras(c, t, m) {
    c.grupos.forEach((g, i) => {
      const gx = 330 + i * 760, on = vai(t, m[i], 1);
      const hA = 430 * g.real, hB = mix(430 * g.real, 430 * g.mostrado, on), base = 570;
      const e = vai(t, 0.2 + i * 0.15, 0.7);
      caixa(gx, base - hA * e, 200, hA * e, { cor: '#4a5162', r: 4 }); caixa(gx + 250, base - hB * e, 200, hB * e, { cor: g.mostrado > g.real ? VERDE : VERM, r: 4 });
      risco(gx - 30, base, gx + 480, base, LINHA, 4);
      texto('real', gx + 100, base + 46, { tam: 32, peso: 500, cor: APAG, al: 'center' }); texto('no balanço', gx + 350, base + 46, { tam: 32, peso: 500, cor: APAG, al: 'center' });
      texto(g.nome, gx + 225, 110, { tam: 48, al: 'center', a: e });
    });
    texto('ilustração, sem escala', 1810, 668, { tam: 28, peso: 500, cor: APAG, al: 'right' });
  },
  // Faixa de anos.
  anos(c, t, m) {
    const x0 = 180, x1 = 1740, n = c.ate - c.de, px = (a) => mix(x0, x1, (a - c.de) / n), y = 390;
    const p = vai(t, m[0], 1.8), fim = c.ate;
    risco(x0, y, x1, y, LINHA, 6, vai(t, 0.1, 1));
    if (p > 0) { x.fillStyle = VERM; x.fillRect(mix(px(fim), px(c.curto), p), y - 70, px(fim) - mix(px(fim), px(c.curto), p), 140);
      const q = vai(t, m[0] + 1.6, 0.8), w = (px(c.curto) - px(c.longo)) * q; x.globalAlpha = 0.45; x.fillRect(px(c.curto) - w, y - 70, w, 140); x.globalAlpha = 1; }
    for (let a = c.de; a <= c.ate; a++) { const on = vai(t, 0.1 + (a - c.de) * 0.08, 0.4); risco(px(a), y + 84, px(a), y + 104, APAG, 4, 1, on); texto(String(a), px(a), y + 156, { tam: 38, al: 'center', cor: CREME, peso: 500, a: on }); }
    texto(c.rotulo, px(fim), y - 110, { tam: 42, al: 'right', a: vai(t, 0.8, 0.5) });
  },
  // Proporcao real em quadrados. Com "aviso", destaca os ultimos em vermelho.
  proporcao(c, t, m) {
    const s = 96, g = 14, cols = c.colunas, y0 = 105, base = c.aviso ? CREME : VERM, luz = c.aviso ? VERM : VERDE;
    for (let i = 0; i < c.total; i++) {
      const px = 110 + (i % cols) * (s + g), py = y0 + Math.floor(i / cols) * (s + g), a = vai(t, 0.2 + i * 0.05, 0.4), alvo = c.aviso ? i >= c.total - c.acesos : i < c.acesos, aceso = alvo ? vai(t, m[0], 0.6) : 0;
      caixa(px, py, s, s, { cor: base, r: 6, a: a * mix(1, alvo || c.aviso ? 1 : 0.38, vai(t, m[0], 0.6)) });
      if (aceso) caixa(px, py, s, s, { cor: luz, r: 6, a: aceso });
    }
    const lx = 110 + cols * (s + g) + 70;
    caixa(lx, 200, 52, 52, { cor: base, r: 6, a: vai(t, 0.6, 0.5) }); texto(c.legendaTotal, lx + 80, 244, { tam: 48, a: vai(t, 0.6, 0.5) });
    const b = vai(t, m[0], 0.6); caixa(lx, 330, 52, 52, { cor: luz, r: 6, a: b }); texto(c.legendaAceso, lx + 80, 374, { tam: 48, a: b });
    texto(c.nota, lx, 500, { tam: 36, peso: 500, cor: APAG, a: vai(t, 1.2, 0.5) });
  },
  // Marcos no tempo.
  marcos(c, t, m) {
    const y = 330, x0 = 230, x1 = 1690, tot = c.pontos[c.pontos.length - 1].dia - c.pontos[0].dia, p = lim(t / Math.max(1, m[0] + 0.4));
    const px = (d) => mix(x0, x1, (d - c.pontos[0].dia) / tot);
    risco(x0, y, x1, y, LINHA, 6); risco(x0, y, x1, y, VERM, 8, suave(p) * 0.999);
    c.pontos.forEach((q, i) => { const on = lim((suave(p) - (q.dia - c.pontos[0].dia) / tot + 0.1) * 12), ult = i === c.pontos.length - 1, cima = i % 2;
      x.fillStyle = on ? VERM : LINHA; x.beginPath(); x.arc(px(q.dia), y, (ult ? 30 : 20) * mix(0.6, 1, on), 0, 7); x.fill();
      const al = i === 0 ? 'left' : ult ? 'right' : 'center', tx = px(q.dia) + (i === 0 ? -20 : ult ? 30 : 0), ty = cima ? y - 130 : y + 100;
      texto(q.data, tx, ty, { tam: 54, al, a: on, cor: ult ? VERM : BRANCO }); texto(q.texto, tx, ty + 54, { tam: 38, peso: 500, al, a: on, cor: CREME }); });
  },
  // Palavra riscada e substituida.
  risca(c, t, m) {
    texto(c.de, 960, 270, { tam: 120, al: 'center', cor: vai(t, m[0], 0.5) > 0.5 ? APAG : BRANCO, a: vai(t, 0.2, 0.6) });
    x.font = F(120); const l = x.measureText(c.de).width; risco(960 - l / 2 - 20, 232, 960 + l / 2 + 20, 232, VERM, 14, vai(t, m[0], 0.5));
    const b = vai(t, m[1], 0.45); if (b) { x.save(); x.translate(960, 520); x.scale(mix(1.5, 1, b), mix(1.5, 1, b)); texto(c.para, 0, 0, { tam: 210, al: 'center', cor: VERM, a: b }); x.restore(); }
  },
  // Lucro e prejuizo na mesma escala.
  saldo(c, t, m) {
    const zero = 175, esc = 430 / Math.abs(c.depois), a = vai(t, m[0], 0.8), b = vai(t, m[1], 1.4);
    risco(300, zero, 1620, zero, CREME, 4); texto('zero', 280, zero + 12, { tam: 34, peso: 500, cor: APAG, al: 'right' });
    x.fillStyle = VERDE; x.fillRect(560, zero - c.antes * esc * a, 260, c.antes * esc * a);
    x.fillStyle = VERM; x.fillRect(1100, zero, 260, Math.abs(c.depois) * esc * b);
    texto(c.textoAntes, 690, zero + 70, { tam: 46, al: 'center', a }); texto(c.rotuloAntes, 690, zero + 120, { tam: 34, peso: 500, cor: CREME, al: 'center', a });
    texto(c.textoDepois, 1060, 540, { tam: 46, al: 'right', cor: VERM, a: b }); texto(c.rotuloDepois, 1060, 590, { tam: 34, peso: 500, cor: CREME, al: 'right', a: b });
  },
  // Duas linhas que se separam.
  divergencia(c, t, m, dur) {
    const p = lim(t / (dur * 0.75)), x0 = 200, x1 = 1330;
    const linha = (f, cor) => { x.strokeStyle = cor; x.lineWidth = 11; x.lineJoin = 'round'; x.beginPath(); let yy; for (let i = 0; i <= 200 * p; i++) { const u = i / 200; yy = f(u); i ? x.lineTo(mix(x0, x1, u), yy) : x.moveTo(x0, yy); } x.stroke(); const px = mix(x0, x1, p); x.fillStyle = cor; x.beginPath(); x.arc(px, yy, 17, 0, 7); x.fill(); return [px, yy]; };
    risco(x0, 640, x1 + 420, 640, LINHA, 4); risco(x0, 90, x0, 640, LINHA, 4);
    const A = linha((u) => 370 - 230 * u * u - 14 * Math.sin(u * 14), VERDE), B = linha((u) => 370 + 210 * u * u + 8 * Math.sin(u * 11), VERM);
    texto(c.a, A[0] + 40, A[1] + 16, { tam: 48, cor: VERDE }); texto(c.b, B[0] + 40, B[1] + 16, { tam: 48, cor: VERM });
    texto('ilustração', 1750, 684, { tam: 28, peso: 500, cor: APAG, al: 'right' });
  },
  // Plataforma no mar: a broca desce ate a rocha. Com "oleo", ele sobe pelo poco.
  poco(c, t, m) {
    const mar = 270, fundo = 450, px = 620, d = vai(t, 0.5, 2.6), o = c.oleo ? vai(t, m[0], 1.6) : 0;
    x.fillStyle = '#16283c'; x.fillRect(110, mar, 1700, fundo - mar); x.fillStyle = '#2b2622'; x.fillRect(110, fundo, 1700, 200);
    x.fillStyle = '#201c19'; x.beginPath(); x.ellipse(px, 590, 330, 40, 0, 0, 7); x.fill();
    if (c.oleo) { x.fillStyle = '#e0a030'; x.globalAlpha = o; x.beginPath(); x.ellipse(px, 590, 330 * o, 40 * o, 0, 0, 7); x.fill(); x.globalAlpha = 1; }
    x.strokeStyle = '#4b7ba6'; x.lineWidth = 5; x.beginPath(); for (let i = 110; i <= 1810; i += 10) { const y = mar + 6 * Math.sin(i / 45 + t * 2); i > 110 ? x.lineTo(i, y) : x.moveTo(i, y); } x.stroke();
    risco(px, 200, px, 585, APAG, 16, d); risco(px, 585, px, 200, '#e0a030', 8, o);
    [-120, 120].forEach((q) => risco(px + q, 210, px + q, 330, CREME, 14)); caixa(px - 180, 185, 360, 34, { cor: CREME, r: 4 });
    risco(px - 55, 185, px, 95, CREME, 9); risco(px + 55, 185, px, 95, CREME, 9); risco(px - 30, 145, px + 30, 145, CREME, 7); caixa(px + 85, 135, 80, 50, { cor: VERM, r: 4 });
    const a = vai(t, m[0], 0.6); texto(c.valor, 1090, 390, { tam: 96, a, cor: c.oleo ? '#e0a030' : BRANCO }); texto(c.rotulo, 1090, 510, { tam: 42, peso: 500, cor: CREME, a });
  },
  // Muitos avisos se acumulando, um quadro por anuncio.
  anuncios(c, t, m, dur) {
    const cols = 11, w = 142, h = 96, n = c.total * lim((t - m[0]) / (dur * 0.45));
    for (let i = 0; i < c.total; i++) {
      const on = lim(n - i), px = 110 + (i % cols) * 156, py = 100 + Math.floor(i / cols) * 110;
      caixa(px, py, w, h, { borda: LINHA, r: 6, lw: 2, a: 0.6 }); if (!on) continue;
      caixa(px, py, w, h, { cor: '#e6e2d8', r: 6, a: on }); risco(px + 18, py + 28, px + 90, py + 28, VERM, 10, on); risco(px + 18, py + 52, px + 122, py + 52, '#b9b2a3', 7, on); risco(px + 18, py + 72, px + 104, py + 72, '#b9b2a3', 7, on);
    }
  },
  // Cotacao: pontos reais ligados por retas, na escala real.
  linha(c, t, m) {
    const x0 = 250, x1 = 1680, base = 600, topo = 150, a0 = c.pontos[0].ano, a1 = c.ate, mx = 24;
    const P = c.pontos.map((q) => [mix(x0, x1, (q.ano - a0) / (a1 - a0)), base - (base - topo) * q.v / mx]);
    [0, 10, 20].forEach((v) => { const y = base - (base - topo) * v / mx; risco(x0, y, x1 + 60, y, LINHA, 3); texto('R$ ' + v, x0 - 30, y + 12, { tam: 32, peso: 500, cor: APAG, al: 'right' }); });
    for (let a = Math.ceil(a0); a <= a1; a++) texto(String(a), mix(x0, x1, (a - a0) / (a1 - a0)), base + 50, { tam: 32, peso: 500, cor: APAG, al: 'center' });
    P.forEach((q, i) => {
      const on = vai(t, m[i], 0.6), cor = i && c.pontos[i].v < c.pontos[i - 1].v ? VERM : BRANCO;
      if (i) risco(P[i - 1][0], P[i - 1][1], q[0], q[1], cor, 10, vai(t, m[i] - 0.7, 0.8));
      if (on) { x.fillStyle = cor; x.beginPath(); x.arc(q[0], q[1], 16 * on, 0, 7); x.fill(); }
      texto(c.pontos[i].texto, q[0] + (c.pontos[i].dx || 0), q[1] + (c.pontos[i].dy || -36), { tam: 44, al: c.pontos[i].al || 'center', cor, a: on });
    });
    texto('valores nas datas marcadas; as retas só ligam os pontos', 1740, 100, { tam: 28, peso: 500, cor: APAG, al: 'right' });
  },
  // Barras deitadas na mesma escala, com valor e rotulo.
  comparar(c, t, m) {
    const mx = Math.max(...c.itens.map((i) => i.v)), h = 120, passo = 260;
    c.itens.forEach((q, i) => {
      const y = 175 + i * passo, on = vai(t, m[i], 1.1), cor = q.alerta ? VERM : CREME, l = Math.max(6, 1240 * q.v / mx);
      texto(q.rotulo, 110, y - 24, { tam: 42, peso: 500, cor: CREME, a: vai(t, m[i], 0.5) });
      if (on) caixa(110, y, l * on, h, { cor, r: 4 }); texto(q.texto, 110 + l * on + 36, y + 80, { tam: 60, cor, a: on });
    });
  },
  // Um boneco para cada grupo de pessoas; "quando" muda a cor deles.
  pessoas(c, t, m) {
    const cols = 10;
    for (let i = 0; i < c.total; i++) {
      const px = 205 + (i % cols) * 168, py = 120 + Math.floor(i / cols) * 108, a = vai(t, 0.2 + i * 0.025, 0.4), on = vai(t, m[0] + (i % 17) * 0.06, 0.5);
      x.save(); x.globalAlpha *= a; x.fillStyle = on > 0.5 ? VERM : CREME; x.beginPath(); x.arc(px, py, 19, 0, 7); x.fill(); x.beginPath(); x.roundRect(px - 31, py + 25, 62, 48, [28, 28, 6, 6]); x.fill(); x.restore();
    }
    texto(c.nota, 1810, 668, { tam: 30, peso: 500, cor: APAG, al: 'right', a: vai(t, 1, 0.5) });
  },
  // Empresa no centro e as irmas em volta; com segundo "quando", a crise se espalha.
  rede(c, t, m) {
    const cx = 960, cy = 365, pos = [[400, 190], [1520, 190], [400, 540], [1520, 540]];
    c.irmas.forEach((n, i) => {
      const a = vai(t, m[0] + i * 0.45, 0.5), ruim = c.alerta ? vai(t, m[1] + i * 0.35, 0.7) : 0, [px, py] = pos[i];
      risco(cx, cy, px, py, LINHA, 6, a); risco(cx, cy, px, py, VERM, 8, ruim);
      caixa(px - 270, py - 75, 540, 150, { borda: ruim > 0.8 ? VERM : CREME, a }); texto(n[0], px, py - 4, { tam: 50, al: 'center', a }); texto(n[1], px, py + 44, { tam: 34, peso: 500, cor: CREME, al: 'center', a });
    });
    const a = vai(t, 0.1, 0.5), v = c.alerta ? vai(t, m[1] - 0.4, 0.5) : 0;
    caixa(cx - 210, cy - 90, 420, 180, { cor: v > 0.5 ? VERM : '#e6e2d8', a }); texto(c.centro, cx, cy + 28, { tam: 84, al: 'center', cor: v > 0.5 ? '#fff' : '#1b1f29', a });
  },
  // Lista de posicoes, uma em destaque.
  ranking(c, t, m) {
    for (let i = 0; i < c.total; i++) {
      const y = 100 + i * 78, alvo = i + 1 === c.posicao, on = alvo ? vai(t, m[0], 0.6) : 0, a = vai(t, 0.1 + i * 0.1, 0.4);
      caixa(110, y, 1700, 64, { r: 4, a }); if (on) caixa(110, y, 1700 * on, 64, { cor: VERM, r: 4 });
      texto(i + 1 + 'º', 150, y + 47, { tam: 42, a, cor: on > 0.5 ? '#fff' : APAG });
      if (alvo) { texto(c.nome, 290, y + 47, { tam: 44, a: on }); texto(c.valor, 1770, y + 47, { tam: 44, al: 'right', a: on }); } else risco(290, y + 32, 560 + ((i * 97) % 260), y + 32, LINHA, 14, 1, a);
    }
  },
  // Do possivel ao comprovado: cada degrau e mais estreito.
  funil(c, t, m) {
    c.niveis.forEach((n, i) => {
      const a = vai(t, m[i], 0.6), l = 1500 - i * 360, y = 100 + i * 185, ult = i === c.niveis.length - 1;
      caixa(960 - (l / 2) * a, y, l * a, 160, { cor: ult ? '#5fc79a' : i ? '#3a4152' : '#232836', r: 6, a });
      texto(n[0], 960, y + 74, { tam: 56, al: 'center', a, cor: ult ? '#0d1017' : BRANCO }); texto(n[1], 960, y + 124, { tam: 34, peso: 500, al: 'center', a, cor: ult ? '#0d1017' : CREME });
    });
  },
  // Pecas que caem uma sobre a outra; em cada "quando", mais uma cai.
  domino(c, t, m) {
    const base = 560, n = c.pecas.length, passo = 1500 / n;
    risco(110, base, 1810, base, LINHA, 5);
    c.pecas.forEach((q, i) => {
      const px = 230 + i * passo, b = lim((t - m[i]) / 0.7), ang = b * b * 1.05, a = vai(t, 0.1 + i * 0.12, 0.4);
      x.save(); x.globalAlpha *= a; x.translate(px + 70, base); x.rotate(ang); x.fillStyle = b > 0.1 ? VERM : CREME; x.beginPath(); x.roundRect(-70, -330, 70, 330, 8); x.fill(); x.restore();
      texto(q[0], px, base + 58, { tam: 40, a: vai(t, m[i], 0.5) }); texto(q[1], px, base + 100, { tam: 32, peso: 500, cor: CREME, a: vai(t, m[i], 0.5) });
    });
  },
  // Perguntas que entram uma a uma.
  perguntas(c, t, m) {
    c.itens.forEach((q, i) => { const a = vai(t, m[i], 0.6), y = 180 + i * 185; caixa(110, y - 82, 1700, 150, { a, r: 6 }); caixa(110, y - 82, 14, 150 * a, { cor: VERM, r: 0 }); texto(q, 180, y + 14, { tam: 58, a }); });
  },
  // Motor em corte: o rotor gira cada vez mais rapido.
  motor(c, t, m) {
    const a = vai(t, 0, 0.6), cx = c.texto ? 560 : 960, cy = 370, g = t * t * 0.25 + t * 0.8;
    x.save(); x.globalAlpha *= a; x.fillStyle = CREME; x.beginPath(); x.arc(cx, cy, 250, 0, 7); x.fill();
    for (let i = 0; i < 24; i++) { x.save(); x.translate(cx, cy); x.rotate(i * Math.PI / 12); x.fillStyle = CREME; x.fillRect(-13, -276, 26, 40); x.restore(); }
    x.fillStyle = '#0d1017'; x.beginPath(); x.arc(cx, cy, 208, 0, 7); x.fill();
    for (let i = 0; i < 12; i++) { x.save(); x.translate(cx, cy); x.rotate(i * Math.PI / 6); x.fillStyle = '#c9803f'; x.beginPath(); x.roundRect(-26, -200, 52, 52, 8); x.fill(); x.restore(); }
    x.translate(cx, cy); x.rotate(Math.min(g, 400)); x.fillStyle = PAINEL; x.beginPath(); x.arc(0, 0, 134, 0, 7); x.fill(); x.fillStyle = VERM; for (let i = 0; i < 4; i++) { x.rotate(Math.PI / 2); x.beginPath(); x.roundRect(-20, -124, 40, 84, 8); x.fill(); } x.fillStyle = CREME; x.beginPath(); x.arc(0, 0, 34, 0, 7); x.fill(); x.restore();
    if (c.texto) { const b = vai(t, m[0], 0.6); quebra2(c.texto).forEach((l, i) => texto(l, 960, 350 + i * 84, { tam: 76, a: b })); if (c.nota) texto(c.nota, 960, 540, { tam: 36, peso: 500, cor: CREME, a: b }); }
  },
  // Tres engrenagens que se encaixam, uma por "quando".
  engrenagens(c, t, m) {
    c.pecas.forEach((q, i) => {
      const a = vai(t, m[i], 0.7), sombra = 0.16 * vai(t, 0.2 + i * 0.2, 0.6), px = 465 + i * 495, dir = i % 2 ? -1 : 1, junto = t > m[c.pecas.length - 1] ? (t - m[c.pecas.length - 1]) * 0.5 : 0;
      x.save(); x.globalAlpha *= Math.max(a, sombra); x.translate(px, 320); x.rotate(dir * junto + (i % 2 ? Math.PI / 16 : 0)); x.fillStyle = i === 1 ? VERM : CREME;
      for (let k = 0; k < 16; k++) { x.rotate(Math.PI / 8); x.beginPath(); x.roundRect(-19, -262, 38, 60, 6); x.fill(); } x.beginPath(); x.arc(0, 0, 216, 0, 7); x.fill(); x.restore();
      const cor = i === 1 ? '#fff' : '#0d1017'; texto(q[0], px, 350, { tam: 150, al: 'center', cor, a }); texto(q[1], px, 420, { tam: 38, peso: 500, al: 'center', cor, a }); texto(q[2], px, 640, { tam: 40, al: 'center', a });
    });
  },
  // Cardume que atravessa o mar, com numeros reais ao lado.
  peixes(c, t, m) {
    caixa(110, 90, 1700, 560, { cor: '#16283c', r: 6 });
    x.save(); x.beginPath(); x.rect(110, 90, 1700, 560); x.clip();
    for (let i = 0; i < 15; i++) {
      const px = 60 + ((i * 397 + t * (70 + (i % 4) * 22)) % 1900), py = 140 + ((i * 173) % 460), e = 0.7 + (i % 3) * 0.3, ab = Math.sin(t * 7 + i) * 8;
      x.save(); x.translate(px, py); x.scale(e, e); x.globalAlpha *= c.itens ? 0.35 : 0.9; x.fillStyle = i % 4 ? '#8fa6bd' : VERM; x.beginPath(); x.ellipse(0, 0, 48, 21, 0, 0, 7); x.fill(); x.beginPath(); x.moveTo(-38, 0); x.lineTo(-76, -22 + ab); x.lineTo(-76, 22 + ab); x.fill(); x.fillStyle = '#0d1017'; x.beginPath(); x.arc(28, -5, 4, 0, 7); x.fill(); x.restore();
    }
    x.restore();
    (c.itens || []).forEach((q, i) => { const a = vai(t, m[i], 0.6), px = 535 + i * 850; texto(q[0], px, 380, { tam: 150, al: 'center', a }); texto(q[1], px, 450, { tam: 42, peso: 500, al: 'center', cor: CREME, a }); });
  },
  // Nucleo no centro; o que e vizinho fica no anel, o que e de outro mundo fica fora e sai de cena.
  aneis(c, t, m) {
    const cx = 960, cy = 370; x.save(); x.globalAlpha *= vai(t, 0.1); x.fillStyle = '#ffffff0a'; x.strokeStyle = VERDE; x.lineWidth = 4; x.setLineDash([16, 14]); x.beginPath(); x.ellipse(cx, cy, 580, 275, 0, 0, 7); x.fill(); x.stroke(); x.restore();
    x.save(); x.globalAlpha *= vai(t, 0.2); x.fillStyle = VERM; x.beginPath(); x.arc(cx, cy, 108, 0, 7); x.fill(); x.restore(); texto(c.centro, cx, cy + 16, { tam: 48, al: 'center', a: vai(t, 0.3) });
    const v = [[660, 270], [1260, 270], [660, 480], [1260, 480]];
    c.dentro.forEach((n, i) => { const a = vai(t, m[0] + i * 0.4, 0.5); caixa(v[i][0] - 160, v[i][1] - 42, 320, 84, { borda: VERDE, a }); texto(n, v[i][0], v[i][1] + 13, { tam: 36, al: 'center', a }); });
    (c.fora || []).forEach((n, i) => { const a = vai(t, m[1] + i * 0.4, 0.5), sai = c.sai ? vai(t, m[2], 1.2) : 0, px = (i ? 1660 : 260) + (i ? 1 : -1) * sai * 90, py = i ? 610 : 130; caixa(px - 150, py - 40, 300, 80, { borda: VERM, a: a * (1 - sai * 0.75) }); texto(n, px, py + 13, { tam: 36, al: 'center', cor: VERM, a: a * (1 - sai * 0.75) }); });
  },
  // Contador mecanico que sobe ate um numero real.
  contador(c, t, m) {
    const p = suave((t - m[0]) / 2.6), n = Math.round(c.valor * p), s = String(n).padStart(String(c.valor).length, '0').split(''), w = Math.min(190, 1480 / s.length), g = 34, grupos = Math.floor((s.length - 1) / 3), ini = 960 - (s.length * w + grupos * g) / 2;
    s.forEach((d, i) => { const px = ini + i * w + g * (grupos - Math.floor((s.length - 1 - i) / 3)); caixa(px + 6, 200, w - 12, 260, { cor: '#e6e2d8', r: 10, a: vai(t, i * 0.06, 0.4) }); texto(d, px + w / 2, 395, { tam: 190, al: 'center', cor: '#0d1017', a: vai(t, i * 0.06, 0.4) }); risco(px + 6, 330, px + w - 6, 330, '#0d101733', 3); if (i && (s.length - i) % 3 === 0) texto('.', px - g / 2, 456, { tam: 130, al: 'center', cor: VERM, a: vai(t, 0.5) }); });
    texto(c.rotulo, 960, 560, { tam: 52, al: 'center', a: vai(t, m[0], 0.6) });
  },
  // Carros em fila: um por "quando".
  carros(c, t, m) {
    risco(110, 520, 1810, 520, LINHA, 6);
    for (let i = 0; i < 3; i++) {
      const a = vai(t, m[i], 0.9), sombra = 0.16 * vai(t, 0.2 + i * 0.2, 0.6), px = 430 + i * 530 - 60 * (1 - a), gira = a * 6;
      x.save(); x.globalAlpha *= Math.max(a, sombra); x.translate(px, 455); x.fillStyle = i === 1 ? VERM : CREME; x.beginPath(); x.moveTo(-205, 30); x.quadraticCurveTo(-205, -60, -120, -72); x.quadraticCurveTo(-70, -175, 15, -175); x.quadraticCurveTo(95, -170, 118, -70); x.quadraticCurveTo(205, -55, 205, 30); x.closePath(); x.fill();
      x.fillStyle = '#0d1017'; x.beginPath(); x.moveTo(-84, -78); x.quadraticCurveTo(-50, -146, 4, -148); x.lineTo(4, -78); x.fill(); x.beginPath(); x.moveTo(20, -78); x.lineTo(20, -148); x.quadraticCurveTo(74, -142, 90, -78); x.fill();
      for (const r of [-120, 120]) { x.save(); x.translate(r, 28); x.rotate(gira); x.fillStyle = '#0d1017'; x.beginPath(); x.arc(0, 0, 48, 0, 7); x.fill(); x.fillStyle = '#8a90a0'; x.beginPath(); x.arc(0, 0, 26, 0, 7); x.fill(); x.fillStyle = '#0d1017'; x.fillRect(-4, -24, 8, 48); x.restore(); } x.restore();
      texto(c.nomes[i], px, 610, { tam: 46, al: 'center', a });
    }
  },
  // Esteira: cada etapa entra na linha ate virar o produto.
  esteira(c, t, m) {
    const n = c.etapas.length, w = 1700 / n; caixa(110, 430, 1700, 46, { cor: '#343a48', r: 23 });
    for (let i = 0; i < 24; i++) { const px = 130 + ((i * 71 + t * 60) % 1660); risco(px, 436, px + 18, 470, '#0d1017', 5); }
    c.etapas.forEach((q, i) => { const a = vai(t, m[i], 0.6), px = 110 + w * (i + 0.5), ult = i === n - 1; caixa(px - w * 0.42, 190 - 50 * (1 - a), w * 0.84, 236, { cor: ult ? VERM : PAINEL, borda: ult ? null : CREME, a, r: 10 }); texto(q, px, 325 - 50 * (1 - a), { tam: 46, al: 'center', a }); });
    if (c.nota) texto(c.nota, 960, 580, { tam: 40, peso: 500, cor: CREME, al: 'center', a: vai(t, m[n - 1], 0.6) });
  },
  // Leilao: a plateia espera, uma unica placa sobe e o martelo bate.
  leilao(c, t, m) {
    const b = m[1] === undefined ? 0 : lim((t - m[1]) / 0.35), g = 0.5 * (1 - b * b), on = vai(t, m[0], 0.7);
    x.save(); x.globalAlpha *= vai(t, 0.1); caixa(150, 400, 300, 30, { cor: '#3a4152', r: 6 }); x.translate(570, 322); x.rotate(g); caixa(-330, -14, 330, 28, { cor: '#c9803f', r: 12 }); caixa(-330, -78, 120, 156, { cor: '#c9803f', r: 14 }); caixa(-338, -52, 136, 14, { cor: '#e0a030', r: 4 }); x.restore();
    if (b >= 1) { const o = lim((t - m[1] - 0.35) / 0.6); for (let i = 0; i < 5; i++) { const an = Math.PI * (1.12 + i * 0.19), r = 160 + 60 * o; risco(300 + Math.cos(an) * r, 400 + Math.sin(an) * r * 0.9, 300 + Math.cos(an) * (r + 36), 400 + Math.sin(an) * (r + 36) * 0.9, VERM, 8, 1, 1 - o); } }
    for (let i = 0; i < 9; i++) {
      const alvo = i === 4, px = 200 + i * 190, a = vai(t, 0.1 + i * 0.07, 0.4), cor = alvo && on > 0.5 ? VERM : '#3a4152', bal = Math.sin(t * 1.1 + i * 2) * 4;
      if (alvo && on) { const py = mix(620, 455, on); risco(px + 62, 640, px + 62, py, cor, 16); caixa(px + 2, py - 78, 120, 84, { cor: '#e6e2d8', r: 8, a: on }); texto('1', px + 62, py - 14, { tam: 60, al: 'center', cor: VERM, a: on }); }
      x.save(); x.globalAlpha *= a; x.fillStyle = cor; x.beginPath(); x.arc(px, 555 + bal, 38, 0, 7); x.fill(); x.beginPath(); x.roundRect(px - 66, 602 + bal, 132, 70 - bal, [50, 50, 0, 0]); x.fill(); x.restore();
    }
    caixa(1000, 110, 810, 250, { borda: on > 0.5 ? VERM : LINHA, a: vai(t, 0.2) });
    texto(c.espera, 1405, 250, { tam: 46, peso: 500, al: 'center', cor: APAG, a: vai(t, 0.3) * (1 - on) }); texto(c.valor, 1405, 235, { tam: 82, al: 'center', a: on }); texto(c.rotulo, 1405, 305, { tam: 38, peso: 500, al: 'center', cor: CREME, a: on });
  },
  // Quem elege quem, de baixo para cima. Com "votos", mostra a votacao do colegio, um ponto por pessoa.
  colegio(c, t, m) {
    const ponto = (px, py, r, cor, a) => { x.save(); x.globalAlpha *= a; x.fillStyle = cor; x.beginPath(); x.arc(px, py, r, 0, 7); x.fill(); x.restore(); };
    if (c.votos) {
      for (let i = 0; i < c.total; i++) { const sim = i < c.votos ? vai(t, m[0] + i * 0.006, 0.4) : 0; ponto(135 + (i % 20) * 48, 115 + Math.floor(i / 20) * 49, 17, sim > 0.5 ? VERDE : '#4a5162', vai(t, 0.1 + i * 0.004, 0.4)); }
      const a = vai(t, m[0], 0.6); texto(c.valor, 1180, 330, { tam: 150, cor: VERDE, a }); texto(c.rotulo, 1180, 410, { tam: 44, a }); texto(c.nota, 1180, 480, { tam: 34, peso: 500, cor: APAG, a: vai(t, 0.8) }); return;
    }
    const a = [0, 1, 2, 3].map((i) => vai(t, m[i], 0.6)), cx = 1165;
    for (let i = 0; i < 240; i++) ponto(535 + (i % 60) * 21.4, 545 + Math.floor(i / 60) * 24, 7, CREME, vai(t, m[0] + (i % 60) * 0.012, 0.4));
    for (let i = 0; i < 220; i++) ponto(538 + (i % 44) * 29.2, 345 + Math.floor(i / 44) * 28, 10, '#8fa6bd', vai(t, m[1] + (i % 44) * 0.015, 0.4));
    for (let i = 0; i < 7; i++) ponto(cx - 330 + i * 110, 245, 30, VERM, vai(t, m[2] + i * 0.08, 0.4));
    caixa(cx - 250, 90, 500, 84, { cor: '#e6e2d8', a: a[3] }); texto(c.niveis[3], cx, 148, { tam: 48, al: 'center', cor: '#1b1f29', a: a[3] });
    [[600, 0], [418, 1], [260, 2]].forEach(([y, i]) => texto(c.niveis[i], 110, y, { tam: 40, a: a[i] }));
    [[525, 480, 1], [325, 290, 2], [205, 184, 3]].forEach(([y0, y1, i]) => { risco(cx, y0, cx, y1 + 8, CREME, 6, a[i]); if (a[i] > 0.9) { x.fillStyle = CREME; x.beginPath(); x.moveTo(cx, y1 - 6); x.lineTo(cx - 14, y1 + 14); x.lineTo(cx + 14, y1 + 14); x.fill(); } });
  },
  // Rotas que saem de um ponto e cruzam o mundo; um aviao percorre cada arco.
  rotas(c, t, m) {
    const ox = 420, oy = 560; x.save(); x.globalAlpha *= vai(t, 0); x.strokeStyle = '#232836'; x.lineWidth = 3;
    x.beginPath(); x.rect(110, 90, 1700, 560); x.clip(); for (let i = -4; i <= 4; i++) { x.beginPath(); x.ellipse(960, 900, Math.abs(i) * 260, 810, 0, 0, 7); x.stroke(); } for (let i = 0; i < 5; i++) { x.beginPath(); x.ellipse(960, 900, 1300, 810 - i * 125, 0, 0, 7); x.stroke(); } x.restore();
    c.destinos.forEach((d, i) => {
      const ini = m[0] + i * 0.45, p = vai(t, ini, 1.5), [n, dx, dy] = d, qx = (ox + dx) / 2, qy = Math.min(oy, dy) - 170; if (p <= 0) return;
      const B = (u) => [(1 - u) * (1 - u) * ox + 2 * u * (1 - u) * qx + u * u * dx, (1 - u) * (1 - u) * oy + 2 * u * (1 - u) * qy + u * u * dy];
      x.save(); x.strokeStyle = VERM; x.lineWidth = 5; x.beginPath(); x.moveTo(ox, oy); for (let k = 1; k <= 60 * p; k++) x.lineTo(...B(k / 60)); x.stroke(); x.restore();
      const f = vai(t, ini + 1.3, 0.4); x.save(); x.globalAlpha *= f; x.fillStyle = BRANCO; x.beginPath(); x.arc(dx, dy, 13, 0, 7); x.fill(); x.restore(); texto(n, dx + 28, dy + 14, { tam: 40, a: f });
      const u = p < 1 ? p : 0.5 + 0.42 * Math.sin((t - ini) * 0.5 + i), A = B(u), C = B(Math.min(1, u + 0.02)), volta = p >= 1 && Math.cos((t - ini) * 0.5 + i) < 0;
      x.save(); x.translate(A[0], A[1]); x.rotate(Math.atan2(C[1] - A[1], C[0] - A[0])); if (volta) x.scale(-1, 1); aviao(0, 0, 0.17, CREME); x.restore();
    });
    x.fillStyle = VERM; x.beginPath(); x.arc(ox, oy, 20, 0, 7); x.fill(); texto(c.origem, ox - 40, oy + 16, { tam: 46, al: 'right', a: vai(t, 0.2) });
    texto('ilustração, fora de escala', 1810, 640, { tam: 28, peso: 500, cor: APAG, al: 'right' });
  },
  // A empresa partida em duas: o aviao sobe leve, o bloco de dividas fica no chao.
  cisao(c, t, m) {
    const s = vai(t, m[0], 2.2), d = vai(t, m[1], 0.6), bx = 110, by = 370, px = mix(880, 1330, s), py = mix(520, 265, s) + Math.sin(t * 1.4) * 6 * s;
    risco(110, 632, 1810, 632, LINHA, 6); x.save(); for (let i = 0; i < 12; i++) { const qx = 1810 - ((i * 150 + t * 90 * s) % 1700); risco(qx, 632, qx - 50 * lim((qx - 110) / 50), 632, APAG, 6); } x.restore();
    if (s < 0.25) risco(bx + 520, by + 180, px - 300, py - 10, CREME, 12, 1, 1 - s * 4);
    caixa(bx, by, 560, 258, { cor: d > 0.5 ? VERM : '#3a4152', r: 8, a: vai(t, 0.1) });
    texto(c.divida, bx + 280, by + 130, { tam: 88, al: 'center', a: d }); texto(c.rotuloDivida, bx + 280, by + 195, { tam: 38, peso: 500, al: 'center', a: d });
    aviao(px, py, mix(1.05, 1.3, s), CREME, -0.13 * s, vai(t, 0.2)); texto(c.leva, 1330, 490, { tam: 48, al: 'center', a: vai(t, m[0] + 0.9, 0.6) }); texto(c.rotuloLeva, 1330, 545, { tam: 38, peso: 500, cor: CREME, al: 'center', a: vai(t, m[0] + 0.9, 0.6) });
  },
  // Par de sandalias: a tira solta, a sola vira do avesso e o par fica de uma cor so. Com "virado", ja comeca virado.
  chinelo(c, t, m) {
    const q = c.virado ? 1 : lim((t - m[0]) / 2.6), solta = Math.sin(Math.PI * lim(q * 1.0)), g = lim((q - 0.25) / 0.5), larg = Math.abs(Math.cos(Math.PI * g)), v = g > 0.5, a = vai(t, 0, 0.6);
    [[420, -0.07], [720, 0.07]].forEach(([px, rot], i) => sandalia(px, 372 + (1 - a) * 60 + Math.sin(t * 1.3 + i) * 4, 1.04, { sola: v ? VERM : CREME, borda: v ? CREME : VERM, tira: VERM, solta, larg, rot, a }));
    const d = c.virado ? vai(t, m[0], 0.6) : vai(t, m[0] + 1.9, 0.6), n = c.virado ? 0 : vai(t, 0.4, 0.6) * (1 - vai(t, m[0] + 1.2, 0.5));
    if (c.antes) { texto(c.antes[0], 980, 360, { tam: 84, a: n }); texto(c.antes[1], 980, 430, { tam: 42, peso: 500, cor: CREME, a: n }); }
    texto(c.depois[0], 980, 360, { tam: 84, cor: VERM, a: d }); texto(c.depois[1], 980, 430, { tam: 42, peso: 500, cor: CREME, a: d });
  },
  // O mesmo tipo de produto no cestao e no expositor, com luz em cima.
  vitrine(c, t, m) {
    const a = vai(t, m[0], 0.7), b = vai(t, m[1], 0.9), cores = [CREME, '#8fa6bd', '#4a5162', '#c9803f'];
    for (let i = 0; i < 11; i++) { const k = vai(t, m[0] + i * 0.07, 0.5); sandalia(215 + (i % 6) * 88 + (i > 5 ? 40 : 0), (i > 5 ? 270 : 345) - 90 * (1 - k), 0.36, { sola: cores[i % 4], borda: '#343a48', tira: cores[(i + 2) % 4], rot: ((i * 47) % 100) / 32 - 1.5, a: k }); }
    x.save(); x.globalAlpha *= a; x.fillStyle = '#3a4152'; x.beginPath(); x.moveTo(130, 370); x.lineTo(770, 370); x.lineTo(700, 560); x.lineTo(200, 560); x.fill(); for (let i = 1; i < 8; i++) risco(130 + i * 80, 378, 200 + i * 62.5, 552, '#0d1017', 5); x.restore();
    texto(c.antes, 450, 630, { tam: 44, al: 'center', a, cor: CREME });
    x.save(); x.globalAlpha *= b * 0.16; x.fillStyle = CREME; x.beginPath(); x.moveTo(1330, 90); x.lineTo(1450, 90); x.lineTo(1690, 560); x.lineTo(1090, 560); x.fill(); x.restore();
    caixa(1180, 470, 420, 90, { cor: '#e6e2d8', r: 6, a: b }); caixa(1180, 470, 420, 16, { cor: VERM, r: 4, a: b });
    [[1310, -0.08], [1470, 0.08]].forEach(([px, rot]) => sandalia(px, 300 - 40 * (1 - b), 0.58, { sola: VERM, borda: CREME, tira: VERM, rot, a: b }));
    texto(c.depois, 1390, 630, { tam: 44, al: 'center', a: b }); texto('ilustração', 1810, 630, { tam: 28, peso: 500, cor: APAG, al: 'right' });
  },
  // Colunas em escala real a partir do zero, uma por "quando" (ou todas em sequencia se faltar).
  colunas(c, t, m) {
    const n = c.itens.length, mx = Math.max(...c.itens.map((i) => i.v)), base = 560, alt = 385, w = Math.min(210, 1500 / n * 0.7), passo = 1700 / n;
    risco(110, base, 1810, base, LINHA, 5);
    c.itens.forEach((q, i) => {
      const px = 110 + passo * (i + 0.5), on = vai(t, m[i] === undefined ? m[m.length - 1] + (i - m.length + 1) * 0.5 : m[i], 0.9), h = Math.max(4, alt * q.v / mx), cor = q.alerta ? VERM : q.bom ? VERDE : CREME;
      if (on > 0) caixa(px - w / 2, base - h * on, w, h * on, { cor, r: 4 });
      texto(q.texto, px, base - h * on - 22, { tam: 52, al: 'center', cor, a: on }); texto(q.rotulo, px, base + 50, { tam: 38, peso: 500, al: 'center', cor: CREME, a: vai(t, 0.1 + i * 0.08, 0.5) });
    });
    texto(c.nota, 1810, 662, { tam: 28, peso: 500, cor: APAG, al: 'right', a: vai(t, 0.6) });
  },
  // Pegadas que caminham pelos marcos da historia, um por "quando".
  passos(c, t, m) {
    const n = c.pontos.length, passo = 1500 / (n - 1), total = (n - 1) * 5 + 1, curva = (u) => 375 + 34 * Math.sin(u * Math.PI * 2);
    for (let k = 0; k < total; k++) {
      const i = Math.min(n - 2, Math.floor(k / 5)), fr = (k - i * 5) / 5, quando = mix(m[i], m[i + 1], fr), a = vai(t, quando, 0.35), u = k / (total - 1), marco = k % 5 === 0;
      if (a) sandalia(210 + 1500 * u, curva(u) + (k % 2 ? 26 : -26), 0.17, { sola: marco ? VERM : '#4a5162', borda: marco ? VERM : '#4a5162', tira: '#0d1017', rot: Math.PI / 2, a });
    }
    c.pontos.forEach((q, i) => { const a = vai(t, m[i], 0.6), al = i === 0 ? 'left' : i === n - 1 ? 'right' : 'center', px = 210 + passo * i + (i === 0 ? -60 : i === n - 1 ? 60 : 0), y = i % 2 ? 560 : 190; texto(q[0], px, y, { tam: 64, al, a }); texto(q[1], px, y + 52, { tam: 36, peso: 500, cor: CREME, al, a }); });
  },
};

window.TIPOS = Object.keys(TIPOS);
window.desenhar = (c, t, dur, prog, marcos) => {
  x.globalAlpha = 1; x.textBaseline = 'alphabetic';
  x.fillStyle = '#0d1017'; x.fillRect(0, 0, 1920, 1080);
  x.save(); const z = 1 + 0.018 * (t / dur); x.translate(960, 370); x.scale(z, z); x.translate(-960, -370);
  TIPOS[c.cena.tipo](c.cena, t, marcos, dur); x.restore();
  const e = vai(t, 0.1, 0.6), dy = 24 * (1 - e);
  const grande = c.titulo.length <= 14, tam = grande ? 170 : 80;
  x.font = F(tam); const lin = quebra(c.titulo, 1700); let y = c.apoio ? 900 : 950; y -= (lin.length - 1) * tam * 1.06;
  texto(c.chapeu.toUpperCase(), 110, y - tam * 0.72 - 34 + dy, { tam: 32, cor: VERM, a: e });
  lin.forEach((l, i) => texto(l, 110, y + i * tam * 1.06 + dy, { tam, a: e }));
  if (c.apoio) texto(c.apoio, 110, 962 + dy, { tam: 42, peso: 500, cor: CREME, a: vai(t, 0.4, 0.6) });
  x.fillStyle = '#ffffff30'; x.fillRect(110, 1005, 1700, 5); x.fillStyle = VERM; x.fillRect(110, 1005, 1700 * prog, 5);
  const f = Math.max(1 - t / 0.2, 1 - (dur - t) / 0.2); if (f > 0) { x.globalAlpha = lim(f); x.fillStyle = '#0d1017'; x.fillRect(0, 0, 1920, 1000); }
};
