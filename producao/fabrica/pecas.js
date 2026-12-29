// Peças do cordel usadas pelas cenas: igreja, canoa, jipe, caminhão, ícones, textos.
const { COR, lerp, lim, suave, sai, passo, sorte } = require('./gravura');
const { papel, sombra, tinta, ouro, barro, agua } = COR, claro = '#fbf1d6', noite = '#2a1a12', risco = '#4a2d1b';
const p = {
  papeis(g, t, n, topo = -.05, base = .95, esc = 1) {
    const r = sorte(41);
    for (let i = 0; i < n; i++) { const v = r(.1, .2), f = r(0, 7), k = ((r() + t * v) % 1.1) - .05; g.folha(r(-.05, 1.05) * g.W + Math.sin(t * 1.7 + f) * 60 * g.u, lerp(topo, base, k) * g.H, r(.45, 1.05) * g.u * esc, Math.sin(t * 2 + f) * .8, Math.cos(t * 3.1 + f)); }
  },
  rachado(g, y0, cor = ouro, n = 26) { const r = sorte(66), { W, H, u } = g; for (let i = 0; i < n; i++) { let x = r(0, 1) * W, y = lerp(y0, H, r()); for (let k = 0; k < 4; k++) { const a = x + r(-60, 60) * u, b = y + r(8, 40) * u; g.goiva(x, y, a, b, 6 * u, cor); x = a; y = b; } } },
  // céu pronto: dia, noite ou chuva
  ceu(g, m, t) {
    const { W, H, u } = g;
    if (m === 'noite') { g.fundo(noite); g.ceu(risco, 0, H * .6, 40, t * 8); const q = sorte(12); for (let i = 0; i < 36; i++) { const x = q(0, W), y = q(0, H * .42), s = q(3, 7) * u; g.goiva(x - s, y, x + s, y, 3 * u, papel); g.goiva(x, y - s, x, y + s, 3 * u, papel); } }
    else if (m === 'chuva') { g.fundo(agua); g.ceu('#34605f', 0, H * .7, 50, t * 60); }
    else if (m === 'chuva-noite') { g.fundo(noite); g.ceu(risco, 0, H * .7, 60, t * 60); }
    else if (m === 'claro') { g.fundo(papel); g.ceu(sombra, 0, H * .62, 50, t * 14); }
    else { g.fundo(ouro); g.ceu(papel, 0, H * .6, 44, t * 12); }
  },
  nuvens(g, t, y = .1, n = g.pe ? 4 : 6) { for (let i = 0; i < n; i++) g.nuvem((i + .5) / n * g.W + Math.sin(t + i) * 8 * g.u, g.H * (y + (i % 2) * .06), 1.3 * g.u); },
  igreja(g, x, y, e, luz = papel, cor = tinta) {
    g.em(x, y, e, 0, () => {
      g.forma([[-70, 0], [-70, -190], [-35, -250], [0, -190], [0, 0]], cor, 1); g.forma([[-10, 0], [-10, -130], [70, -178], [150, -130], [150, 0]], cor, 1);
      g.forma([[-39, -246], [-39, -300], [-31, -300], [-31, -246]], cor); g.forma([[-54, -286], [-54, -278], [-16, -278], [-16, -286]], cor);
      g.forma([[-50, -140], [-50, -172], [-35, -186], [-20, -172], [-20, -140]], luz); g.forma([[52, 0], [52, -58], [70, -76], [88, -58], [88, 0]], luz); g.disco(70, -122, 13, luz, 12, 1);
      for (let i = 0; i < 4; i++) g.goiva(-58, -112 + i * 26, -12, -110 + i * 26, 5, luz); for (let i = 0; i < 3; i++) { g.goiva(12, -30 - i * 26, 38, -30 - i * 26, 5, luz); g.goiva(104, -30 - i * 26, 136, -30 - i * 26, 5, luz); }
    });
  },
  // tronco de gente sentada ou de busto
  busto(g, x, y, e, o = {}) {
    g.em(x, y, e, 0, c => {
      const L = o.lado || 1; c.scale(L, 1); g.forma([[-22, 0], [-20, -52], [20, -52], [22, 0]], tinta, 1); g.forma([[-15, -4], [-14, -44], [14, -44], [15, -4]], o.roupa || claro);
      c.fillStyle = tinta; c.beginPath(); c.arc(2, -70, 16, 0, 7); c.fill();
      if (o.chapeu) { g.forma([[-29, -76], [33, -76], [17, -83], [13, -98], [-9, -98], [-13, -83]], tinta); g.goiva(-20, -78, 24, -78, 4, papel); }
      if (o.lenco) { g.forma([[-16, -46], [-17, -78], [2, -91], [16, -82], [6, -66], [4, -46]], tinta); g.goiva(-8, -80, -9, -54, 4, papel); }
      if (o.remo != null) { const s = Math.sin(o.remo) * .5; c.strokeStyle = tinta; c.lineCap = 'round'; c.lineWidth = 7; c.beginPath(); c.moveTo(16, -44); c.lineTo(44 + s * 16, -34); c.stroke(); c.lineWidth = 6; c.beginPath(); c.moveTo(20 + s * 40, -96); c.lineTo(66 - s * 30, 46); c.stroke(); g.forma([[58 - s * 30, 30], [74 - s * 30, 26], [80 - s * 36, 66], [62 - s * 36, 70]], tinta); }
    });
  },
  canoa(g, x, y, e, gente, t, giro = 0) {
    g.em(x, y, e, giro + Math.sin(t * 1.6) * .03, () => {
      gente.forEach((o, i) => p.busto(g, lerp(-95, 95, gente.length < 2 ? .5 : i / (gente.length - 1)), -2, o.crianca ? .68 : .95, o));
      g.forma([[-176, -26], [-140, -10], [140, -10], [178, -28], [138, 34], [-132, 34]], tinta, 1.5); g.goiva(-138, 4, 140, 4, 7, papel); g.goiva(-118, 20, 120, 20, 5, sombra);
    });
  },
  ondas(g, x, y, t, cor = barro, dir = 1, e = 1) { const c = g.c; g.com(() => { c.strokeStyle = cor; c.lineCap = 'round'; for (let i = 0; i < 3; i++) { const k = (t * .9 + i / 3) % 1; c.globalAlpha = 1 - k; c.lineWidth = 11 * g.u * e; c.beginPath(); c.arc(x, y, (40 + k * 190) * g.u * e, dir > 0 ? -.55 : Math.PI - .55, dir > 0 ? .55 : Math.PI + .55); c.stroke(); } }); },
  corneta(g, x, y, e, dir = 1) { g.em(x, y, e, 0, c => { c.scale(dir, 1); g.forma([[-26, -13], [4, -15], [58, -46], [66, -46], [66, 46], [58, 46], [4, 15], [-26, 13]], tinta, 1); g.goiva(10, -10, 54, -34, 6, papel); g.goiva(12, 0, 54, 0, 6, papel); g.goiva(10, 10, 54, 34, 6, papel); }); },
  poste(g, x, y, e, t) { g.em(x, y, e, 0, () => g.forma([[-8, 10], [-6, -330], [6, -330], [8, 10]], tinta, 1)); p.corneta(g, x + 20 * e, y - 316 * e, e, 1); p.corneta(g, x - 20 * e, y - 316 * e, e, -1); p.ondas(g, x + 70 * e, y - 316 * e, t); p.ondas(g, x - 70 * e, y - 316 * e, t, barro, -1); },
  roda(g, x, y, r, t) { g.disco(x, y, r, tinta, 22, 1); g.disco(x, y, r * .52, papel, 14, 1); for (let i = 0; i < 4; i++) { const a = t * 9 + i * Math.PI / 2; g.goiva(x, y, x + Math.cos(a) * r * .5, y + Math.sin(a) * r * .5, 6, tinta); } },
  jipe(g, x, y, e, t, alto = true) {
    g.em(x, y + Math.sin(t * 17) * 2 * e, e, 0, () => {
      g.forma([[-150, -44], [-146, -104], [38, -106], [52, -88], [148, -80], [154, -40]], tinta, 1.5); g.goiva(-132, -84, 30, -86, 7, papel); g.goiva(60, -68, 140, -62, 6, papel);
      p.busto(g, -6, -96, .85, { chapeu: 1 }); g.forma([[30, -104], [56, -172], [64, -170], [42, -100]], tinta); g.forma([[-146, -100], [-140, -196], [-132, -196], [-134, -100]], tinta); g.forma([[-146, -200], [66, -182], [66, -170], [-146, -186]], tinta, 1);
      if (alto) { p.corneta(g, 6, -222, .95, 1); } g.disco(144, -64, 11, ouro, 12, 1); p.roda(g, -92, -34, 38, t); p.roda(g, 96, -34, 38, t);
    });
    if (alto) p.ondas(g, x + 76 * e, y - 222 * e, t);
  },
  caminhao(g, x, y, e, t, luz) {
    if (luz) g.com(c => { c.globalAlpha = .8; g.forma([[x + 226 * e, y - 74 * e], [x + 1300 * e, y - 180 * e], [x + 1300 * e, y + 60 * e], [x + 226 * e, y - 50 * e]], ouro, 2); });
    g.em(x, y + Math.sin(t * 15) * 2.5 * e, e, 0, () => {
      g.forma([[-250, -52], [-256, -180], [70, -180], [70, -52]], tinta, 1.5); for (let i = 0; i < 4; i++) g.goiva(-240, -160 + i * 27, 58, -160 + i * 27, 9, i % 2 ? sombra : papel); for (let i = 0; i < 5; i++) g.forma([[-240 + i * 66, -180], [-230 + i * 66, -226 - (i % 2) * 16], [-184 + i * 66, -226 - (i % 3) * 9], [-178 + i * 66, -180]], i % 2 ? barro : tinta, 1.5);
      g.forma([[80, -52], [80, -196], [152, -196], [176, -118], [226, -108], [232, -48]], tinta, 1.5); g.forma([[98, -128], [98, -178], [142, -178], [158, -128]], luz ? ouro : papel); p.busto(g, 122, -126, .55, { chapeu: 1 }); g.disco(226, -80, 11, ouro, 12, 1); g.goiva(94, -92, 200, -88, 7, papel);
      for (const a of [-190, -100, 158]) p.roda(g, a, -40, 42, t);
    });
  },
  fogo(g, x, y, e, t) { g.em(x, y, e, 0, () => { g.forma([[-60, 8], [54, -8], [58, 4], [-56, 20]], tinta, 1); g.forma([[-54, -8], [60, 8], [56, 20], [-58, 4]], tinta, 1); for (const [l, a, cor] of [[46, 120, barro], [30, 84, ouro], [15, 46, claro]]) g.forma([[-l, 0], [-l * .8, -a * .4 - g.r(0, 14)], [-l * .3, -a * .5], [g.r(-8, 8), -a - g.r(0, 26)], [l * .4, -a * .5], [l * .8, -a * .45 - g.r(0, 14)], [l, 0]], cor, 3); }); },
  figueira(g, x, y, e, t) {
    g.em(x, y, e, 0, c => {
      c.strokeStyle = tinta; c.lineCap = c.lineJoin = 'round'; for (const [q, w] of [[[[0, 60], [-8, -150]], 74], [[[-8, -120], [-120, -270], [-210, -300]], 38], [[[0, -140], [100, -280], [214, -330]], 40], [[[-6, -150], [-20, -330], [30, -430]], 36], [[[-120, -270], [-130, -370]], 24], [[[100, -280], [110, -390]], 24]]) { c.lineWidth = w; c.beginPath(); q.forEach((a, i) => i ? c.lineTo(...a) : c.moveTo(...a)); c.stroke(); }
      const r = sorte(19); for (const [a, b, R] of [[-230, -350, 96], [-120, -440, 104], [20, -490, 116], [150, -440, 100], [246, -370, 92]]) { g.disco(a + Math.sin(t + a) * 4, b, R, tinta, 20, 4); for (let i = 0; i < 13; i++) { const q = r(0, 6.3), l = r(.2, .8) * R, X = a + Math.cos(q) * l, Y = b + Math.sin(q) * l; g.goiva(X - 13, Y + 8, X + 13, Y - 8, 11, i % 3 ? papel : ouro); } }
      for (let i = 0; i < 5; i++) g.goiva(-30 + i * 13, -10, -30 + i * 9, -130, 6, papel); g.forma([[-150, -232], [150, -240], [150, -222], [-150, -214]], tinta, 1); g.goiva(-140, -226, 140, -232, 5, papel);
    });
  },
  // boia: câmara de ar de pneu
  boia(g, x, y, r, achata = 1) { g.em(x, y, 1, 0, c => { c.scale(1, achata); g.disco(0, 0, r, tinta, 24, 1.5); c.save(); c.globalCompositeOperation = 'source-over'; g.disco(0, 0, r * .48, agua, 18, 1); c.restore(); c.strokeStyle = papel; c.lineWidth = r * .09; c.beginPath(); c.arc(0, 0, r * .76, 3.6, 5.6); c.stroke(); }); },
  quebra(g, txt, tam, larg, fonte = 'Titulo') { const c = g.c; c.font = `${tam}px ${fonte}`; const l = ['']; for (const w of txt.split(' ')) { const j = (l[l.length - 1] + ' ' + w).trim(); if (c.measureText(j).width > larg && l[l.length - 1]) l.push(w); else l[l.length - 1] = j; } return l; },
  linhas(g, txt, x, y, tam, larg, o = {}) { const l = p.quebra(g, txt, tam, larg, o.fonte); l.forEach((s, i) => g.escreve(s, x, y + (i - (o.topo ? 0 : (l.length - 1) / 2)) * tam * 1.16, tam, o)); return l.length; },
  // régua vertical com medida
  regua(g, x, y0, y1, txt, cor = barro, lado = 1, k = 1, tam = 62) { const u = g.u, ym = lerp(y1, y0, k); g.forma([[x - 5 * u, y1], [x + 5 * u, y1], [x + 5 * u, ym], [x - 5 * u, ym]], cor); for (const y of [y1, ym]) g.forma([[x - 26 * u, y - 5 * u], [x + 26 * u, y - 5 * u], [x + 26 * u, y + 5 * u], [x - 26 * u, y + 5 * u]], cor); if (txt && k > .9) g.escreve(txt, x + lado * 40 * u, (y0 + y1) / 2 + tam * .35 * u, tam * u, { cor, alinha: lado > 0 ? 'left' : 'right', contorno: papel, largura: 16 * u }); },
  tracejado(g, x0, x1, y, cor, w = 8, k = 1) { const u = g.u, n = Math.floor((x1 - x0) / (44 * u) * k); for (let i = 0; i < n; i++) g.forma([[x0 + i * 44 * u, y - w * u / 2], [x0 + i * 44 * u + 27 * u, y - w * u / 2], [x0 + i * 44 * u + 27 * u, y + w * u / 2], [x0 + i * 44 * u, y + w * u / 2]], cor); },
  icone(g, nome, x, y, e, t) {
    g.em(x, y, e, 0, c => {
      const caixa = (a, b, cc, d, cor) => g.forma([[a, b], [cc, b], [cc, d], [a, d]], cor, .8);
      const I = {
        pote() { g.forma([[-30, -86], [30, -86], [26, -66], [70, -20], [60, 50], [32, 86], [-32, 86], [-60, 50], [-70, -20], [-26, -66]], tinta, 1); g.goiva(-46, -14, 46, -14, 9, papel); g.goiva(-50, 10, 50, 10, 6, papel); g.goiva(-20, 74, -48, 34, 8, papel); },
        milho() { for (const s of [-1, 1]) { g.forma([[0, 90], [s * 34, 10], [s * 84, -40], [s * 30, 80]], tinta, 1); g.goiva(s * 6, 78, s * 64, -18, 6, papel); } g.forma([[-26, 50], [-32, -30], [-12, -88], [12, -88], [32, -30], [26, 50]], tinta, 1); for (let i = 0; i < 6; i++) for (let k = -1; k < 2; k++) g.disco(k * 15, -58 + i * 18, 6.5, ouro, 7, .6); },
        prato() { g.em(0, 10, 1, 0, q => { q.scale(1, .55); g.disco(0, 0, 100, tinta, 30, 1); g.disco(0, 0, 84, claro, 30, 1); g.disco(0, 0, 56, tinta, 26, 1); g.disco(0, 0, 50, claro, 26, 1); }); },
        telegrama() { caixa(-90, -62, 90, 62, tinta); caixa(-82, -54, 82, 54, claro); g.escreve('TELEGRAMA', 0, -22, 22); for (let i = 0; i < 3; i++) g.goiva(-66, 4 + i * 17, 62 - i * 30, 4 + i * 17, 7, tinta); },
        radio() { g.forma([[-90, 74], [-90, -30], [-60, -70], [60, -70], [90, -30], [90, 74]], tinta, 1); g.disco(-28, 6, 42, papel, 22, 1); for (let i = 0; i < 5; i++) g.goiva(-60, -18 + i * 12, 4, -18 + i * 12, 6, tinta); caixa(26, -36, 74, -10, ouro); g.disco(50, 26, 15, papel, 14, 1); g.goiva(56, -70, 84, -140, 7, tinta); },
        celular() { caixa(-52, -96, 52, 96, tinta); caixa(-43, -78, 43, 74, claro); const s = 1 + Math.sin(t * 9) * .06; g.forma([[0, -52 * s], [34 * s, 10 * s], [-34 * s, 10 * s]], barro); caixa(-4, -30, 4, -8, claro); caixa(-4, -4, 4, 3, claro); g.goiva(-32, 32, 32, 32, 8, tinta); g.goiva(-32, 50, 16, 50, 8, tinta); },
        papel() { g.folha(0, 0, 1.75, Math.sin(t * 2) * .08, 1); }, jipe() { p.jipe(g, 0, 74, .62, t, true); }, caminhao() { p.caminhao(g, 8, 70, .46, t); },
        radiadora() { p.corneta(g, -10, 0, 1.35, 1); p.ondas(g, 80 / 1, 0, t, barro, 1, .5 / g.u); },
        tesoura() { caixa(-84, -80, 30, 60, tinta); caixa(-77, -73, 23, 53, claro); for (let i = 0; i < 5; i++) g.goiva(-64, -50 + i * 20, 10, -50 + i * 20, 7, tinta); caixa(-20, -40, 86, 84, tinta); caixa(-13, -33, 79, 77, claro); for (let i = 0; i < 4; i++) g.goiva(0, -10 + i * 20, 66, -10 + i * 20, 7, barro); },
        foto() { caixa(-92, -72, 92, 72, tinta); caixa(-82, -62, 82, 62, claro); caixa(-70, -50, 70, 50, ouro); g.forma([[-70, 50], [-70, 10], [-24, -22], [10, 14], [36, -4], [70, 26], [70, 50]], tinta, 1); g.disco(36, -26, 12, barro, 14, 1); },
        placa() { caixa(-100, -48, 100, 48, tinta); g.goiva(-84, -36, 84, -36, 5, ouro); g.escreve('DNOCS', 0, 18, 50, { cor: ouro }); g.disco(-86, 34, 5, papel, 8); g.disco(86, 34, 5, papel, 8); },
      }; I[nome]();
    });
  },
};
module.exports = p;

for (const n of ['igreja', 'busto', 'canoa', 'jipe', 'caminhao']) { const f = module.exports[n]; module.exports[n] = (g, ...a) => g.fio(() => f(g, ...a)); }
