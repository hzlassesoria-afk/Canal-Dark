// Estilo do Caso Soterrado: xilogravura de cordel. Tinta escura, papel antigo, cortes de goiva.
const { createCanvas, GlobalFonts } = require('@napi-rs/canvas');
const path = require('path');
const fonte = (p, n) => GlobalFonts.registerFromPath(path.join(__dirname, 'node_modules/@fontsource', p), n);
fonte('alfa-slab-one/files/alfa-slab-one-latin-400-normal.woff2', 'Titulo');
fonte('zilla-slab/files/zilla-slab-latin-600-normal.woff2', 'Texto');

const COR = { papel: '#ecd9b0', sombra: '#d3b67f', tinta: '#1d110a', ouro: '#d8962a', barro: '#a8401d', agua: '#23494a' };
const lerp = (a, b, t) => a + (b - a) * t;
const lim = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const suave = t => { t = lim(t); return t * t * (3 - 2 * t); };
const sai = t => 1 - Math.pow(1 - lim(t), 3);
const passo = (t, a, b) => suave((t - a) / (b - a));

function sorte(semente) {
  let s = (semente * 2654435761) >>> 0 || 1;
  return (a = 0, b = 1) => {
    s = (s + 0x6D2B79F5) >>> 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return a + (b - a) * (((t ^ (t >>> 14)) >>> 0) / 4294967296);
  };
}

class Gravura {
  constructor(W, H) {
    this.W = W; this.H = H; this.pe = H > W; this.u = Math.min(W, H) / 1080;
    this.tela = createCanvas(W, H); this.c = this.tela.getContext('2d');
    this.folhas = [1, 2, 3].map(i => this.textura(i));
    this.veios = [1, 2, 3].map(i => this.madeira(i));
  }
  // manchas e fibras do papel
  textura(n) {
    const t = createCanvas(this.W, this.H), c = t.getContext('2d'), r = sorte(90 + n);
    for (let i = 0; i < 1500; i++) {
      c.fillStyle = r() < .5 ? 'rgba(90,55,20,.10)' : 'rgba(255,248,225,.14)';
      c.fillRect(r(0, this.W), r(0, this.H), r(1, 9), r(1, 2.4));
    }
    const g = c.createRadialGradient(this.W / 2, this.H / 2, Math.min(this.W, this.H) * .42, this.W / 2, this.H / 2, Math.hypot(this.W, this.H) * .56);
    g.addColorStop(0, 'rgba(60,28,8,0)'); g.addColorStop(1, 'rgba(60,28,8,.42)');
    c.fillStyle = g; c.fillRect(0, 0, this.W, this.H);
    return t;
  }
  // falhas de tinta: pontinhos claros por cima da impressão
  madeira(n) {
    const t = createCanvas(this.W, this.H), c = t.getContext('2d'), r = sorte(300 + n);
    c.fillStyle = 'rgba(236,217,176,.5)';
    for (let i = 0; i < 1100; i++) { const w = r(2, 26); c.fillRect(r(0, this.W), r(0, this.H), w, r(.6, 1.7)); }
    return t;
  }
  // o tremor da gravura muda 6 vezes por segundo
  comeca(t) { this.contorno = null; this.t = t; this.f = Math.floor(t * 6); this.r = sorte(this.f % 3 + 1); }
  fundo(cor = COR.papel) { this.c.fillStyle = cor; this.c.fillRect(0, 0, this.W, this.H); }
  termina() {
    this.c.drawImage(this.veios[this.f % 3], 0, 0);
    this.c.drawImage(this.folhas[0], 0, 0);
  }
  com(f) { this.c.save(); f(this.c); this.c.restore(); }
  em(x, y, esc, giro, f) { this.com(c => { c.translate(x, y); c.rotate(giro); c.scale(esc, esc); f(c); }); }

  // corte de goiva: risco que começa e termina em ponta
  goiva(x1, y1, x2, y2, w, cor) {
    const c = this.c, dx = x2 - x1, dy = y2 - y1, l = Math.hypot(dx, dy) || 1, nx = -dy / l * w / 2, ny = dx / l * w / 2;
    const mx = (x1 + x2) / 2, my = (y1 + y2) / 2;
    c.fillStyle = cor; c.beginPath(); c.moveTo(x1, y1);
    c.quadraticCurveTo(mx + nx * 2, my + ny * 2, x2, y2); c.quadraticCurveTo(mx - nx * 2, my - ny * 2, x1, y1); c.fill();
  }
  forma(pts, cor, tremor = 0, fecha = true) {
    const c = this.c; c.fillStyle = cor; c.beginPath();
    pts.forEach(([x, y], i) => { x += this.r(-tremor, tremor); y += this.r(-tremor, tremor); i ? c.lineTo(x, y) : c.moveTo(x, y); });
    if (fecha) c.closePath(); c.fill();
  }
  disco(x, y, raio, cor, lados = 40, tremor = 2) {
    const p = []; for (let i = 0; i < lados; i++) { const a = i / lados * Math.PI * 2; p.push([x + Math.cos(a) * raio, y + Math.sin(a) * raio]); }
    this.forma(p, cor, tremor);
  }
  // sol de cordel, com raios em ponta
  sol(x, y, raio, cor = COR.barro, giro = 0) {
    for (let i = 0; i < 28; i++) {
      const a = i / 28 * Math.PI * 2 + giro, b = i % 2 ? 1.95 : 1.55;
      const p = (d, o) => [x + Math.cos(a + o) * raio * d, y + Math.sin(a + o) * raio * d];
      this.forma([p(1.1, -.07), p(b, 0), p(1.1, .07)], cor, 1.5 * this.u);
    }
    this.disco(x, y, raio, cor);
    for (let i = 0; i < 11; i++) { const k = -1 + (i + .5) / 5.5, h = Math.sqrt(1 - k * k) * raio * .82; this.goiva(x - h, y + k * raio * .9, x + h * this.r(.2, .9), y + k * raio * .9, 4 * this.u, COR.papel); }
  }
  ceu(cor, y0 = 0, y1 = this.H * .7, n = 60, anda = 0) {
    const r = sorte(17 + this.f % 3);
    for (let i = 0; i < n; i++) {
      const y = lerp(y0, y1, i / n) + r(-4, 4), l = r(.06, .3) * this.W, x = ((r(0, 1.3) * this.W + anda * (1 + i % 3 * .4)) % (this.W * 1.4)) - this.W * .2;
      this.goiva(x, y, x + l, y + r(-3, 3), r(2, 6) * this.u, cor);
    }
  }
  // serra de tinta com cortes que descem pela encosta
  serra(base, alt, semente, cor = COR.tinta, corte = COR.papel, anda = 0, n = 8) {
    const r = sorte(semente), W = this.W, p = [[-W * .2, this.H + 20]], pico = [];
    for (let i = 0; i <= n; i++) { const q = [-W * .2 + W * 1.4 * i / n - anda, base - (i % 2 ? r(.55, 1) : r(.05, .4)) * alt]; p.push(q); pico.push(q); }
    p.push([W * 1.2, this.H + 20]); this.forma(p, cor, 1.5);
    for (let i = 1; i < n; i += 2) for (let k = 0; k < 9; k++) {
      const [x, y] = pico[i], lado = (k - 3) * W * .012, d = r(.25, .8) * alt;
      this.goiva(x + lado * .3, y + 14 * this.u + Math.abs(lado) * .3, x + lado * 2.4, y + d + Math.abs(lado) * .5, r(3, 8) * this.u, corte);
    }
  }
  chao(y, cor = COR.tinta, corte = COR.papel, n = 70, anda = 0) {
    this.forma([[-20, y], [this.W * .3, y - 8 * this.u], [this.W * .7, y + 7 * this.u], [this.W + 20, y], [this.W + 20, this.H + 20], [-20, this.H + 20]], cor, 2);
    const r = sorte(55);
    for (let i = 0; i < n; i++) {
      const k = Math.pow(r(), .7), yy = lerp(y + 14 * this.u, this.H, k), l = lerp(.02, .13, k) * this.W;
      let x = (r(-.1, 1.1) * this.W - anda * (.4 + k)) % (this.W * 1.2); if (x < -this.W * .15) x += this.W * 1.2;
      this.goiva(x, yy + this.r(-1, 1), x + l, yy + r(-4, 4), lerp(2, 7, k) * this.u, corte);
    }
  }
  mandacaru(x, y, e, cor = COR.tinta, corte = COR.papel) {
    const c = this.c, tubo = (pts, w) => { c.strokeStyle = cor; c.lineWidth = w; c.lineCap = c.lineJoin = 'round'; c.beginPath(); pts.forEach((p, i) => i ? c.lineTo(...p) : c.moveTo(...p)); c.stroke(); };
    this.em(x, y, e, 0, () => {
      tubo([[0, 10], [0, -260]], 34); tubo([[0, -80], [-62, -92], [-66, -190]], 26); tubo([[0, -120], [58, -132], [62, -240]], 26); tubo([[-66, -130], [-104, -140], [-106, -200]], 18);
      for (const [a, b, t, w] of [[-6, -245, -10, 5], [7, -235, -20, 4], [-66, -186, -106, 4], [62, -234, -148, 4]]) this.goiva(a, b, a, t, w, corte);
    });
  }
  casa(x, y, e, corte = COR.papel, luz = null) {
    this.em(x, y, e, 0, () => {
      this.forma([[-90, 0], [-90, -84], [90, -84], [90, 0]], COR.tinta, 1); this.forma([[-112, -76], [-60, -146], [60, -146], [112, -76]], COR.tinta, 1);
      for (let i = -4; i <= 4; i++) this.goiva(i * 13, -138, i * 22, -88, 5, corte);
      this.forma([[-20, 0], [-20, -56], [14, -56], [14, 0]], luz || corte); this.forma([[40, -34], [40, -60], [68, -60], [68, -34]], luz || corte); this.forma([[-70, -34], [-70, -60], [-42, -60], [-42, -34]], luz || corte);
    });
  }
  // gente em silhueta. pose: anda | corre | ergue | cava | reza
  // fio claro em volta da figura, para ela não sumir no fundo escuro. Ligue com g.contorno = [cor, espessura]
  fio(fn) {
    if (!this.contorno || this._fio) return fn(); const c = this.c, [cor, k] = this.contorno, P = Object.getPrototypeOf(c), nomes = ['fillStyle', 'strokeStyle'];
    this._fio = 1; for (const n of nomes) { const d = Object.getOwnPropertyDescriptor(P, n); Object.defineProperty(c, n, { configurable: true, get() { return d.get.call(c); }, set() { d.set.call(c, cor); } }); c[n] = cor; }
    for (const [x, y] of [[-k, 0], [k, 0], [0, -k], [0, k]]) this.com(() => { c.translate(x, y); for (const n of nomes) c[n] = cor; fn(); });
    for (const n of nomes) delete c[n]; fn(); this._fio = 0;
  }
  pessoa(...a) { this.fio(() => this._pessoa(...a)); }
  _pessoa(x, y, e, pose, fase, o = {}) {
    const c = this.c, cor = o.cor || COR.tinta, corte = o.corte || COR.papel, lado = o.lado || 1;
    const osso = (a, b, w) => { c.strokeStyle = cor; c.lineWidth = w; c.lineCap = 'round'; c.beginPath(); c.moveTo(...a); c.lineTo(...b); c.stroke(); };
    const membro = (de, l1, a1, l2, a2, w) => { const j = [de[0] + Math.sin(a1) * l1, de[1] + Math.cos(a1) * l1], f = [j[0] + Math.sin(a2) * l2, j[1] + Math.cos(a2) * l2]; osso(de, j, w); osso(j, f, w * .85); return f; };
    const s = Math.sin(fase), corre = pose === 'corre', amp = corre ? .85 : pose === 'anda' || pose === 'reza' ? .4 : .12;
    this.com(() => {
      c.translate(x, y - Math.abs(Math.cos(fase)) * (corre ? 9 : 3) * e); c.scale(e * lado, e);
      const q = [0, -78], om = [corre ? 13 : pose === 'cava' ? 17 : 3, -148];
      membro(q, 40, s * amp, 40, s * amp - (corre ? .7 : .15) * Math.max(0, -s) - .05, 15); membro(q, 40, -s * amp, 40, -s * amp - (corre ? .7 : .15) * Math.max(0, s) - .05, 15);
      const corpo = o.saia ? [[om[0] - 17, om[1] - 5], [om[0] + 17, om[1] - 5], [16, -92], [33, -30], [-33, -30], [-16, -92]] : [[om[0] - 23, om[1] - 5], [om[0] + 23, om[1] - 5], [19, -66], [-19, -66]];
      const mx = corpo.reduce((a, q) => a + q[0], 0) / corpo.length, my = corpo.reduce((a, q) => a + q[1], 0) / corpo.length;
      this.forma(corpo, cor); this.forma(corpo.map(([a, b]) => [mx + (a - mx) * .74, my + (b - my) * .84]), o.roupa || corte);
      if (o.saia) this.goiva(-13, -92, 14, -92, 8, cor); else this.goiva(-15, -76, 15, -76, 7, cor);
      if (pose === 'ergue') { membro(om, 32, 2.5 + s * .2, 30, 2.9 + s * .25, 11); membro(om, 32, -2.5 + s * .2, 30, -2.9 + s * .25, 11); }
      else if (pose === 'corre') { membro(om, 32, 2.2 + s * .3, 30, 2.7 + s * .3, 11); membro(om, 30, -s * .9, 28, -s * .9 + 1.2, 11); }
      else if (pose === 'cava') { const m = membro(om, 32, 1 + s * .5, 30, 1.5 + s * .6, 11); osso([m[0] - 34, m[1] - 30], [m[0] + 30, m[1] + 34], 6); this.forma([[m[0] + 20, m[1] + 30], [m[0] + 42, m[1] + 22], [m[0] + 50, m[1] + 48], [m[0] + 30, m[1] + 52]], cor); }
      else { const m = membro(om, 28, .5, 28, 2.1, 11); if (o.vela) { osso(m, [m[0], m[1] - 26], 6); this.forma([[m[0] - 7, m[1] - 30], [m[0], m[1] - 54 - this.r(0, 7)], [m[0] + 7, m[1] - 30]], COR.ouro); } }
      const cab = [om[0] + (corre ? 7 : pose === 'reza' ? 8 : 2), om[1] - 25];
      c.fillStyle = cor; c.beginPath(); c.arc(cab[0], cab[1], 16, 0, 7); c.fill();
      if (o.chapeu) { this.forma([[cab[0] - 31, cab[1] - 6], [cab[0] + 31, cab[1] - 6], [cab[0] + 15, cab[1] - 13], [cab[0] + 11, cab[1] - 28], [cab[0] - 11, cab[1] - 28], [cab[0] - 15, cab[1] - 13]], cor); this.goiva(cab[0] - 22, cab[1] - 8, cab[0] + 22, cab[1] - 8, 4, corte); }
      if (o.lenco) { this.forma([[cab[0] - 18, cab[1] + 24], [cab[0] - 19, cab[1] - 8], [cab[0], cab[1] - 21], [cab[0] + 14, cab[1] - 12], [cab[0] + 4, cab[1] + 4], [cab[0] + 2, cab[1] + 24]], cor); this.goiva(cab[0] - 10, cab[1] - 10, cab[0] - 11, cab[1] + 16, 4, corte); }
      if (o.trouxa) { const S = [[-34, -18], [-28, -44], [22, -48], [32, -22], [20, -13], [-22, -11]].map(([a, b]) => [cab[0] + a, cab[1] + b]); this.forma(S, cor); this.forma(S.map(([a, b]) => [cab[0] + (a - cab[0]) * .78, cab[1] - 30 + (b - cab[1] + 30) * .68]), COR.sombra); }
    });
  }
  aviao(x, y, e, giro = 0) {
    this.em(x, y, e, giro, c => {
      const casco = [[-262, -26], [-200, -42], [-60, -56], [90, -56], [150, -48], [168, -38], [204, -30], [222, -10], [214, 8], [180, 20], [60, 30], [-90, 18]];
      this.forma([[-190, -36], [-226, -84], [-262, -112], [-290, -108], [-292, -30]], COR.tinta, 1); this.forma(casco, COR.tinta, 1);
      this.forma([[-300, -20], [-306, -34], [-216, -36], [-206, -22]], COR.tinta, 1); this.goiva(-272, -98, -226, -46, 7, COR.papel);
      for (let i = 0; i < 7; i++) this.forma([[-116 + i * 34, -36], [-98 + i * 34, -37], [-98 + i * 34, -20], [-116 + i * 34, -19]], COR.papel);
      this.forma([[148, -40], [166, -31], [170, -18], [146, -20]], COR.papel); this.goiva(-214, -8, 150, 4, 8, COR.papel);
      // asa larga e motor redondo
      this.forma([[-6, 10], [-96, 74], [-88, 90], [-24, 92], [96, 22]], COR.tinta, 1); this.goiva(-62, 78, 48, 28, 7, COR.papel);
      this.forma([[12, 26], [30, 12], [104, 12], [116, 24], [116, 48], [104, 60], [30, 58], [12, 46]], COR.tinta, 1); this.goiva(100, 20, 100, 54, 7, COR.papel); this.goiva(28, 26, 84, 26, 5, COR.papel);
      this.disco(124, 36, 9, COR.tinta, 12, 0); const h = 66 * (.35 + .65 * Math.abs(Math.sin(this.t * 31))); c.globalAlpha = .75; this.goiva(128, 36 - h, 128, 36 + h, 9, COR.tinta);
    });
  }
  folha(x, y, e, giro, vira = 1) {
    this.em(x, y, e, giro, c => {
      c.scale(1, Math.max(.12, Math.abs(vira)));
      this.forma([[-34, -46], [34, -46], [34, 46], [-34, 46]], COR.tinta); this.forma([[-30, -42], [30, -42], [30, 42], [-30, 42]], '#fbf1d6');
      for (let i = 0; i < 5; i++) this.goiva(-22, -28 + i * 14, i === 4 ? 4 : 22, -28 + i * 14, 5, COR.tinta);
    });
  }
  chuva(t, forca = 1, cor = COR.papel, y1 = this.H) {
    const r = sorte(700), n = Math.round(230 * forca);
    for (let i = 0; i < n; i++) {
      const v = r(1.7, 2.7), l = r(50, 130) * this.u, y = ((r() + t * v) % 1.15) * y1 - l, x = r(-.05, 1.25) * this.W - y * .22;
      this.goiva(x, y, x - l * .22, y + l, r(2.5, 5) * this.u, cor);
    }
  }
  nuvem(x, y, e, cor = COR.tinta, corte = COR.papel) {
    this.em(x, y, e, 0, () => {
      for (const [a, b, r] of [[-190, 10, 74], [-92, -34, 104], [40, -46, 118], [160, -6, 90], [240, 26, 54], [-20, 30, 100]]) this.disco(a, b, r, cor, 22, 2);
      for (const [a, b, r] of [[-190, 10, 54], [-92, -34, 82], [40, -46, 94], [160, -6, 68]]) for (let k = 0; k < 3; k++) {
        const q = r - k * 19, c = this.c; if (q < 14) continue; c.strokeStyle = corte; c.lineWidth = 5.5 - k; c.lineCap = 'round'; c.beginPath(); c.arc(a, b, q, 3.5 + k * .15, 5.7 - k * .2); c.stroke();
      }
    });
  }
  // água: faixa de tinta com ondas cavadas. alt(x) devolve o nível
  agua(nivel, t, cor = COR.agua, corte = COR.papel, vel = 1, x0 = 0, x1 = this.W, y1 = this.H, amp = 9) {
    const c = this.c, u = this.u, on = x => nivel + Math.sin(x * .011 / u + t * 3 * vel) * amp * u + Math.sin(x * .027 / u - t * 4 * vel) * amp * .45 * u;
    const p = [[x0, y1 + 4]]; for (let x = x0; x <= x1; x += 16 * u) p.push([x, on(x)]); p.push([x1, on(x1)], [x1, y1 + 4]); this.forma(p, cor);
    this.com(() => {
      c.beginPath(); p.forEach((q, i) => i ? c.lineTo(...q) : c.moveTo(...q)); c.clip();
      const r = sorte(812), L = x1 - x0; if (L < 4) return;
      for (let i = 0; i < L / (9 * u); i++) {
        const k = r(), y = lerp(nivel + 16 * u, y1, k), l = r(40, 150) * u * (1 + k); let x = x0 + (((r() * L * 1.3 + t * 90 * vel * u * (1 + k)) % (L * 1.3)) - L * .15);
        this.goiva(x, y, x + l, y + Math.sin(i + t * 3) * 5 * u, lerp(3, 8, k) * u, corte);
      }
    });
  }
  escreve(txt, x, y, tam, o = {}) {
    const c = this.c; c.font = `${tam}px ${o.fonte || 'Titulo'}`; c.textAlign = o.alinha || 'center'; c.textBaseline = 'alphabetic';
    if (o.contorno) { c.lineJoin = 'round'; c.strokeStyle = o.contorno; c.lineWidth = o.largura || tam * .22; c.strokeText(txt, x, y); }
    c.fillStyle = o.cor || COR.tinta; c.fillText(txt, x, y); return c.measureText(txt).width;
  }
  // etiqueta de lugar e data, carimbada no canto
  letreiro(linhas, t) {
    if (t < .25 || !linhas) return; const c = this.c, u = this.u, e = sai((t - .25) / .35), tam = [46 * u, 36 * u];
    let w = 0; linhas.forEach((l, i) => { c.font = `${tam[i ? 1 : 0]}px ${i ? 'Texto' : 'Titulo'}`; w = Math.max(w, c.measureText(l).width); });
    const h = (linhas.length > 1 ? 136 : 88) * u, x = this.pe ? (this.W - w - 72 * u) / 2 : 72 * u, y = this.pe ? 210 * u : 72 * u;
    this.com(() => {
      c.beginPath(); c.rect(x - 9, y - 9, (w + 90 * u) * e, h + 18); c.clip();
      this.forma([[x, y], [x + w + 72 * u, y + 3], [x + w + 70 * u, y + h], [x + 3, y + h - 3]], COR.papel, 1.5); this.forma([[x, y], [x + 14 * u, y], [x + 14 * u, y + h], [x, y + h]], COR.barro, 1);
      linhas.forEach((l, i) => this.escreve(l, x + 40 * u, y + (i ? 112 : 61) * u, tam[i ? 1 : 0], { alinha: 'left', fonte: i ? 'Texto' : 'Titulo' }));
    });
  }
  legenda(txt, alt = .735) {
    if (!txt) return; const c = this.c, tam = 60 * this.u; c.font = `${tam}px Titulo`;
    const lin = ['']; for (const p of txt.split(' ')) { const j = (lin[lin.length - 1] + ' ' + p).trim(); if (c.measureText(j).width > this.W * .84 && lin[lin.length - 1]) lin.push(p); else lin[lin.length - 1] = j; }
    lin.forEach((l, i) => this.escreve(l, this.W / 2, this.H * alt + i * tam * 1.2, tam, { cor: '#fff6dc', contorno: COR.tinta }));
  }
}
module.exports = { Gravura, COR, lerp, lim, suave, sai, passo, sorte };
