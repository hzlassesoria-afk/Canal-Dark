// Cenas prontas. Cada uma recebe g (gravura), t (segundos na cena), d (duração) e o bloco do roteiro.
const { COR, lerp, lim, suave, sai, passo, sorte } = require('./gravura');
const { papel, sombra, tinta, ouro, barro, agua } = COR;

function papeis(g, t, n, topo = 0, base = 1, esc = 1) {
  const r = sorte(41);
  for (let i = 0; i < n; i++) {
    const v = r(.1, .2), f = r(0, 7), k = ((r() + t * v) % 1.1) - .05;
    const x = r(-.05, 1.05) * g.W + Math.sin(t * 1.7 + f) * 60 * g.u, y = lerp(topo, base, k) * g.H;
    g.folha(x, y, r(.45, 1.05) * g.u * esc, Math.sin(t * 2 + f) * .8, Math.cos(t * 3.1 + f));
  }
}
const lugar = (g, x) => g.W * x;

const cenas = {
  panfletos(g, t, d) {
    const { W, H, u } = g, k = t / d;
    g.fundo(papel); g.sol(W * (g.pe ? .5 : .76), H * .3, 128 * u, barro, t * .05); g.ceu(sombra, 0, H * .62, 60, t * 25);
    g.serra(H * .8, 230 * u, 5, sombra, papel, t * 10); g.serra(H * .84, 150 * u, 9, tinta, papel, t * 22);
    g.chao(H * .84); g.casa(W * .2, H * .86, 1.1 * u); g.casa(W * .33, H * .872, .8 * u); g.mandacaru(W * .9, H * .9, 1.1 * u); g.mandacaru(W * .08, H * .92, .8 * u);
    g.aviao(lerp(-.2, 1.1, k * .92 + .05) * W, H * (g.pe ? .33 : .3) + Math.sin(t * 1.4) * 12 * u, 1.25 * u, -.03 + Math.sin(t) * .015);
    papeis(g, t + 6, 34, -.05, .95);
  },
  corrida(g, t) {
    const { W, H, u } = g;
    g.fundo(ouro); g.ceu(papel, 0, H * .55, 46, t * 40); g.serra(H * .8, 210 * u, 12, barro, ouro, t * 14);
    g.aviao(W * .62 + t * 95 * u, H * .2, .85 * u, -.04); g.chao(H * .84, tinta, papel, 60, t * 260);
    papeis(g, t + 9, 26, -.05, .8, 1.15);
    const gente = [[.08, .865, 'corre', { chapeu: 1 }], [.27, .885, 'ergue', { saia: 1, lenco: 1 }], [.45, .862, 'corre', {}], [.62, .89, 'corre', { chapeu: 1 }], [.79, .868, 'ergue', {}], [.95, .885, 'corre', { saia: 1, lenco: 1 }]];
    gente.filter((_, i) => !g.pe || i % 2 === 0 || i === 3).forEach(([x, y, p, o], i) => g.pessoa(lugar(g, g.pe ? .14 + i * .24 : x), H * y + (g.pe ? 20 * u : 0), (g.pe ? 1.75 : 2) * u, p, t * 11 + i * 1.9, { ...o, cor: tinta, corte: papel, roupa: i % 3 === 1 ? barro : '#fbf1d6' }));
    papeis(g, t + 2, 7, -.1, 1.05, 2);
  },
  aviso(g, t, d) {
    const { W, H, u } = g, chega = sai(t / 1.1), e = lerp(.4, g.pe ? 7.4 : 7.2, chega) * u * (1 + t * .008);
    g.fundo(tinta); g.ceu('#3a2415', 0, H, 90, t * 30);
    const alerta = t > d * .56;
    if (alerta) { g.fundo(barro); g.ceu(tinta, 0, H, 80, t * 220); }
    g.em(W / 2, lerp(-H * .2, H * .5, chega), e, lerp(-1.4, -.06, chega) + Math.sin(t * 1.3) * .012, c => {
      g.forma([[-55, -66], [55, -66], [55, 66], [-55, 66]], tinta); g.forma([[-52, -63], [52, -63], [52, 63], [-52, 63]], '#fbf1d6');
      // pictograma: a água embaixo, a seta para o alto
      const s = passo(t, 1.2, 2.2), so = Math.sin(t * 5) * 1.4;
      g.forma([[-46, 34], [-14, 6], [4, 20], [24, -8], [46, 34]], tinta, .4); g.goiva(24, -4, 34, 26, 2.4, '#fbf1d6'); g.goiva(-14, 9, -6, 28, 2.2, '#fbf1d6');
      for (let i = 0; i < 3; i++) for (let k = 0; k < 6; k++) g.goiva(-46 + k * 16, 42 + i * 6, -33 + k * 16, 42 + i * 6 + Math.sin(k + t * 4) * 1.4, 2.6, agua);
      g.com(q => { q.globalAlpha = s; g.forma([[-5, 0 + so], [-5, -30 + so], [-17, -30 + so], [0, -54 + so], [17, -30 + so], [5, -30 + so], [5, 0 + so]].map(([a, b]) => [a + 2, b - 2]), barro, .3); });
    });
  },
  procissao(g, t) {
    const { W, H, u } = g;
    g.fundo(ouro); g.sol(W * .5, H * .4, 210 * u, barro, t * .04); g.ceu(papel, 0, H * .6, 40, t * 8);
    g.serra(H * .82, 90 * u, 21, barro, ouro); g.chao(H * .84, tinta, sombra, 16);
    // chão rachado
    const r = sorte(66); for (let i = 0; i < 26; i++) { let x = r(0, 1) * W, y = lerp(H * .88, H, r()); for (let k = 0; k < 4; k++) { const a = x + r(-60, 60) * u, b = y + r(8, 40) * u; g.goiva(x, y, a, b, 6 * u, ouro); x = a; y = b; } }
    const n = g.pe ? 5 : 9, e = (g.pe ? 1.6 : 1.75) * u;
    for (let i = 0; i < n; i++) { const x = ((i + .5) / n) * W * 1.12 - W * .1 + t * 16 * u; if (i === n - 2) { g.com(c => { c.strokeStyle = tinta; c.lineWidth = 12 * u; c.beginPath(); c.moveTo(x + 56 * u, H * .76); c.lineTo(x + 56 * u, H * .36); c.moveTo(x - 4 * u, H * .43); c.lineTo(x + 116 * u, H * .43); c.stroke(); }); }
      g.pessoa(x, H * .858 + (i % 2) * 18 * u, e, 'reza', t * 3 + i, { saia: i % 2, lenco: i % 2, chapeu: i % 4 === 0 && i !== n - 2, vela: i !== n - 2, corte: papel, roupa: '#fbf1d6' }); }
  },
  chuva(g, t, d, { o = {} }) {
    const { W, H, u } = g, fecha = suave(t / 1.3), forca = passo(t, .5, 1.6) + passo(t, d * .5, d * .75) * .9, raio = (t > d * .52 && t < d * .52 + .16) || (t > d * .52 + .26 && t < d * .52 + .36);
    const f = raio ? '#fff6dc' : t > .9 ? agua : ouro; g.fundo(f); g.ceu(raio ? sombra : t > .9 ? '#34605f' : papel, 0, H * .7, 50, t * 60);
    if (!raio) g.sol(W * .5, H * .3, 150 * u, barro);
    g.serra(H * .82, 120 * u, 21); g.chao(H * .84, tinta, papel, 40);
    g.mandacaru(W * .16, H * .9, 1.7 * u); g.casa(W * .74, H * .9, 1.6 * u, papel, ouro);
    const nn = g.pe ? 4 : 6; for (let i = 0; i < nn; i++) { const x = lerp(i % 2 ? 1.4 : -.4, (i + .5) / nn, fecha) * W; g.nuvem(x + Math.sin(t + i) * 8 * u, H * (.13 + (i % 2) * .1), 1.45 * u); }
    g.contorno = ['#fbf1d6', 4 * u]; if (o.gente) for (let i = 0; i < (g.pe ? 4 : 6); i++) g.pessoa(W * (.2 + i * .12), H * (.93 + (i % 2) * .04), 1.7 * u, 'ergue', t * 5 + i * 1.6, { saia: i % 2, lenco: i % 2, chapeu: i % 3 === 0, roupa: i % 3 === 1 ? barro : '#fbf1d6' });
    if (raio) { const x = W * .6; g.forma([[x, H * .25], [x - 60 * u, H * .48], [x - 10 * u, H * .47], [x - 80 * u, H * .74], [x + 60 * u, H * .42], [x + 10 * u, H * .43], [x + 70 * u, H * .25]], barro, 3); }
    g.chuva(t, forca); const po = passo(t, d * .45, d); if (po > 0) g.agua(H * lerp(1.02, .9, po), t, agua, papel, 1);
  },
  barragem(g, t, d, { o = {} }) {
    const { W, H, u } = g, esc = o.noite, F = o.seco ? papel : sombra, k = lim(t / d), topoX0 = W * (g.pe ? .5 : .56), topoX1 = topoX0 + (g.pe ? 230 : 330) * u, chao = H * .93;
    const alt = H * lerp(...(o.alt || [.46, .425]), k), nivel = H * lerp(...(o.nivel || [.72, .455]), Math.pow(k, .8));
    g.fundo(esc ? '#2a1a12' : F); g.ceu(esc ? '#4a2d1b' : o.seco ? sombra : papel, 0, H * .6, 60, t * (o.seco ? 10 : 50)); if (o.seco) g.sol(W * .24, H * .22, 100 * u, barro, t * .04); else for (let i = 0; i < (g.pe ? 3 : 5); i++) g.nuvem(W * (i + .4) / (g.pe ? 3 : 5) + Math.sin(t * .7 + i) * 10 * u, H * .09, 1.25 * u);
    g.serra(H * .62, 170 * u, 33, esc ? '#38231a' : barro, esc ? '#4a2d1b' : sombra); g.chao(chao, tinta, papel, 26);
    // parede: rampa de pedra, miolo de barro
    const e0 = topoX0 - 330 * u, e1 = Math.min(topoX1 + 470 * u, W * 1.12);
    g.forma([[e0, chao + 10], [topoX0, alt], [topoX1, alt], [e1, chao + 10]], tinta, 2); g.forma([[topoX0 + 40 * u, chao], [topoX0 + 80 * u, alt + 26 * u], [topoX1 - 80 * u, alt + 26 * u], [topoX1 - 30 * u, chao]], barro, 1.5);
    const r = sorte(77); for (let i = 0; i < 120; i++) { const q = r(.06, .97), y = lerp(alt, chao, q), a = lerp(topoX1, e1, q), b = topoX1 - 55 * u, x = r(b + 14 * u, a - 22 * u); if (a - b > 60 * u) g.goiva(x, y, x + r(14, 42) * u, y + r(-7, 7) * u, r(4, 9) * u, papel); }
    for (let i = 0; i < 9; i++) { const y = lerp(alt + 50 * u, chao - 20 * u, i / 8); g.goiva(topoX0 + 92 * u, y, topoX1 - 78 * u, y + 5, 5 * u, sombra); }
    // o rio encosta na parede
    g.com(c => { c.beginPath(); c.moveTo(-10, 0); c.lineTo(topoX0, 0); c.lineTo(topoX0, alt); c.lineTo(e0, chao + 10); c.lineTo(e0, H + 10); c.lineTo(-10, H + 10); c.clip(); g.agua(nivel, t, agua, papel, 1.2, -10, topoX0 + 10, H); });
    if (o.gente === 0) { if (!o.seco) g.chuva(t, .75, papel); return; }
    const nT = g.pe ? 2 : 3; for (let i = 0; i < nT; i++) g.pessoa(lerp(topoX0 + 45 * u, topoX1 - 75 * u, i / (nT - 1)), alt + 3, 1.1 * u, 'cava', t * 7 + i * 1.7, { chapeu: i % 2 === 0, corte: '#fbf1d6' });
    for (let i = 0; i < (g.pe ? 3 : 5); i++) { const q = ((i / (g.pe ? 3 : 5) + t * .045) % 1), x = lerp(e1, topoX1 + 30 * u, q), y = lerp(chao, alt, q); g.pessoa(x - 16 * u, y + 4, 1.05 * u, 'anda', t * 6 + i, { chapeu: 1, trouxa: 1, lado: -1, corte: '#fbf1d6' }); }
    if (!o.seco) g.chuva(t, .75, esc ? '#8d7a5c' : papel); if (o.regua === 0) return;
    // régua: o que falta para transbordar
    const x = W * (g.pe ? .1 : .3), falta = nivel - alt; g.com(() => { g.forma([[x - 5 * u, alt], [x + 5 * u, alt], [x + 5 * u, nivel], [x - 5 * u, nivel]], barro); g.forma([[x - 40 * u, alt - 4 * u], [topoX0, alt - 4 * u], [topoX0, alt + 4 * u], [x - 40 * u, alt + 4 * u]], barro, 1); if (falta > 60 * u) { g.forma([[x - 20 * u, nivel - 28 * u], [x + 20 * u, nivel - 28 * u], [x, nivel]], barro); } });
  },
  rompimento(g, t, d, b) {
    const { W, H, u } = g, q = b.marca || 3.4, a = passo(t, q, q + 1.5), treme = t > q - .5 ? (t < q ? 5 : 15 * (1 - passo(t, q + 1.3, d))) * u : 0, r = g.r;
    const alt = H * .36, chao = H * .92, m = W * (g.pe ? .42 : .37), boca = lerp(0, g.pe ? .34 : .27, a) * W;
    g.com(c => {
      c.translate(r(-treme, treme), r(-treme, treme)); c.translate(m, H * .5); const z = 1 + .1 * suave(t / d); c.scale(z, z); c.translate(-m, -H * .5);
      g.fundo(tinta); g.ceu('#40281a', 0, H * .4, 70, t * 90); g.serra(H * .4, 150 * u, 33, '#38231a', tinta); g.agua(alt - lerp(-34, 12, passo(t, 0, q)) * u, t, agua, papel, 1.5, 0, W, H * .6);
      // parede de frente
      g.forma([[-20, alt], [W + 20, alt], [W + 20, chao], [-20, chao]], barro, 2); const s = sorte(88);
      for (let i = 0; i < 260; i++) { const y = s(alt + 14 * u, chao), x = s(-20, W); g.goiva(x, y, x + s(20, 80) * u, y + s(-6, 6) * u, s(4, 10) * u, i % 3 ? tinta : ouro); }
      // rachadura que cresce e vira boca
      const ra = passo(t, q * .3, q); if (a < .05) { let x = m, y = alt; const z = sorte(5); for (let i = 0; i < 11 * ra; i++) { const x2 = m + (i % 2 ? 1 : -1) * z(12, 46) * u, y2 = y + (chao - alt) / 11; g.forma([[x - 11 * u, y], [x + 11 * u, y], [x2 + 11 * u, y2], [x2 - 11 * u, y2]], tinta, 1); if (i % 3 === 1) g.goiva(x, y, x + z(-110, 110) * u, y + z(30, 90) * u, 11 * u, tinta); x = x2; y = y2; } }
      const lam = passo(t, q * .45, q); if (lam > 0) for (let i = 0; i < 60; i++) { const x = s(0, W), l = s(.2, 1) * (chao - alt) * lam; g.goiva(x, alt - 4, x + s(-14, 14), alt + l, s(8, 22) * u, i % 2 ? agua : papel); }
      if (a > 0) {
        const z = sorte(9), bo = [[m - boca, alt - 30 * u]]; for (let i = 1; i <= 8; i++) bo.push([m - boca * lerp(1, .74, i / 8) + z(-28, 28) * u, lerp(alt, chao, i / 8)]); for (let i = 8; i >= 1; i--) bo.push([m + boca * lerp(1, .74, i / 8) + z(-28, 28) * u, lerp(alt, chao, i / 8)]); bo.push([m + boca, alt - 30 * u]);
        g.com(c => { c.beginPath(); bo.forEach((p, i) => i ? c.lineTo(...p) : c.moveTo(...p)); c.closePath(); c.fillStyle = agua; c.fill(); c.clip(); for (let i = 0; i < 190; i++) { const x = m + z(-1, 1) * boca, k = (z() + t * z(1.6, 2.6)) % 1.2, y = lerp(alt - 60 * u, chao + 60 * u, k), l = z(90, 260) * u; g.goiva(x, y - l * .5, x + (x - m) * .12, y + l * .5, z(7, 20) * u, i % 4 ? papel : tinta); } });
        for (let i = 0; i < 46; i++) { const v = z(.4, 1.2), k = (z() + t * v) % 1, x = m + z(-1, 1) * boca * (1 + k), y = lerp(alt + 60 * u, H, k * k) - Math.sin(k * 3.1) * 130 * u; g.forma([[x, y], [x + z(16, 50) * u, y + z(-12, 12) * u], [x + z(6, 34) * u, y + z(20, 48) * u]], i % 2 ? tinta : barro, 3); }
      }
      g.agua(lerp(chao + 30 * u, H * (g.pe ? .76 : .72), a), t, agua, papel, 3, 0, W, H, lerp(6, 34, a));
      if (a > 0) for (let i = 0; i < 30; i++) { const z = sorte(i + 200), k = (z() + t * 1.5) % 1; g.disco(m + z(-1.5, 1.5) * boca, H * .76 - Math.sin(k * 3.14) * z(60, 240) * u, z(8, 32) * u * (1 - k), i % 3 ? papel : agua, 12, 2); }
      g.chuva(t, .6, '#8d7a5c');
    });
    if (t > q && t < q + .13) g.fundo('#fff6dc');
  },
  mapa(g, t, d, b) {
    const { W, H, u } = g, modo = (b.o || {}).modo; g.fundo(papel);
    // coordenadas reais aproximadas (longitude, latitude)
    const LO = [-39.35, -37.45], LA = [-6.6, -4.15], esc = g.pe ? Math.min(W / 1.9, H * .62 / 2.45) : H * .92 / 2.45, X = lo => W * (g.pe ? .5 : .36) + (lo + 38.4) * esc, Y = la => H * (g.pe ? .47 : .5) - (la + 5.38) * esc;
    const costa = [[-40.6, -2.85], [-38.6, -3.62], [-38.1, -4.2], [-37.75, -4.42], [-37.25, -4.75], [-36.6, -5.05], [-35.4, -5.15]];
    g.forma([...costa.map(([a, b]) => [X(a), Y(b)]), [W * 1.5, -H], [-W, -H]], agua, 1.5);
    g.com(c => { c.beginPath(); [...costa.map(([a, b]) => [X(a), Y(b)]), [W * 1.5, -H], [-W, -H]].forEach((p, i) => i ? c.lineTo(...p) : c.moveTo(...p)); c.clip(); const r = sorte(3); for (let i = 0; i < 90; i++) { const x = r(0, W), y = r(0, H * .5); g.goiva(x, y, x + r(30, 90) * u, y + Math.sin(t * 2 + i) * 5, 4 * u, papel); } });
    const r = sorte(14); for (let i = 0; i < 46; i++) { const x = r(0, W), y = r(H * .3, H * .97); g.goiva(x, y, x + 20 * u, y - 24 * u, 5 * u, sombra); g.goiva(x + 20 * u, y - 24 * u, x + 42 * u, y, 5 * u, sombra); }
    const rio = [[-39.3, -6.36], [-38.91, -6.24], [-38.74, -6.05], [-38.62, -5.89], [-38.55, -5.74], [-38.46, -5.65], [-38.27, -5.4], [-38.1, -5.15], [-37.97, -4.94], [-37.85, -4.72], [-37.77, -4.56], [-37.76, -4.43]].map(([a, b]) => [X(a), Y(b)]);
    const traco = (n, w, cor) => g.com(c => { c.strokeStyle = cor; c.lineWidth = w; c.lineJoin = c.lineCap = 'round'; c.beginPath(); const q = n * (rio.length - 1); c.moveTo(...rio[1]); for (let i = 2; i <= Math.min(rio.length - 1, Math.floor(q)); i++) c.lineTo(...rio[i]); const i = Math.floor(q), f = q - i; if (i >= 1 && i < rio.length - 1) c.lineTo(lerp(rio[i][0], rio[i + 1][0], f), lerp(rio[i][1], rio[i + 1][1], f)); c.stroke(); });
    g.com(c => { c.strokeStyle = tinta; c.lineWidth = (modo === 'vale' ? 13 : 7) * u; c.lineJoin = 'round'; c.beginPath(); if (modo === 'vale') { c.rect(0, Y(lerp(-6.6, -4.2, passo(t, .2, d * .6))), W, H * 2); c.clip(); c.beginPath(); } rio.forEach((p, i) => i ? c.lineTo(...p) : c.moveTo(...p)); c.stroke(); });
    const k = lerp(.1, 1, passo(t, .3, d * .55)), pulso = 1 + Math.sin(t * 6) * .06; if (t > .3 && (!modo || modo === 'perdas')) { traco(k, 84 * u * pulso, tinta); traco(k, 72 * u * pulso, agua); traco(k, 26 * u, papel); traco(k, 14 * u, agua); }
    const cid = [['ORÓS', 1, 1], ['JAGUARIBE', 3, 0], ['JAGUARIBARA', 5, 1], ['LIMOEIRO DO NORTE', 7, 0], ...(modo === 'vale' || modo === 'jaguaruana' || modo === 'distancia' ? [['JAGUARUANA', 8.5, 0]] : [])].filter(c => modo !== 'distancia' || c[1] === 1 || c[1] === 8.5);
    for (const [n, i, dir] of cid) { const [x, y] = i === 8.5 ? [X(-37.8), Y(-4.83)] : rio[i], on = modo === 'jaguaruana' ? i === 8.5 : modo === 'distancia' ? 1 : modo === 'vale' ? 0 : k * (rio.length - 1) >= i - .3; g.disco(x, y, 19 * u, tinta, 18, 1); g.disco(x, y, 11 * u, on ? barro : papel, 14, 1); const lado = g.pe && i === 7 ? 0 : dir; g.escreve(n, x + (lado ? 64 : -64) * u, y + 14 * u, (i === 1 ? 46 : 36) * u, { alinha: lado ? 'left' : 'right', cor: i === 1 || on ? barro : tinta, contorno: papel, largura: 12 * u }); }
    g.sol(...rio[1], 0.1, papel); g.escreve('OCEANO ATLÂNTICO', W * (g.pe ? .72 : .56), H * (g.pe ? .115 : .1), 32 * u, { cor: papel, fonte: 'Texto' });
    if (modo === 'iguatu') { const q = 1 + (t * .8 % 1) * 2.2; g.com(c => { c.globalAlpha = 1 - (q - 1) / 2.2; c.strokeStyle = barro; c.lineWidth = 9 * u; c.beginPath(); c.arc(...rio[0], 24 * u * q, 0, 7); c.stroke(); }); g.disco(...rio[0], 22 * u, barro, 18, 1); g.escreve('IGUATU', rio[0][0], rio[0][1] - 44 * u, 60 * u, { cor: barro, contorno: papel, largura: 14 * u }); }
    if (modo === 'distancia') { const q = passo(t, .3, d * .5), [a, c1] = rio[1], [e, f] = [X(-37.8), Y(-4.83)], P = i => [lerp(a, e, i) + Math.sin(i * Math.PI) * 150 * u, lerp(c1, f, i) + Math.sin(i * Math.PI) * 70 * u]; for (let i = 0; i < 26 * q; i++) { const [x, y] = P(i / 26), [x2, y2] = P((i + .6) / 26); g.goiva(x, y, x2, y2, 15 * u, barro); } }
    if (modo) return; const n = passo(t, d * .5, d * .72); if (n > 0) { const x = W * (g.pe ? .36 : .79), y = H * (g.pe ? .29 : .53), s = lerp(1.25, 1, sai(n)); g.em(x, y, s, -.03, () => { g.forma([[-330 * u, -150 * u], [330 * u, -156 * u], [326 * u, 118 * u], [-326 * u, 122 * u]], tinta, 2); g.escreve('100 MIL', 0, 8 * u, 142 * u, { cor: ouro }); g.escreve('pessoas retiradas do vale', 0, 78 * u, 46 * u, { cor: papel, fonte: 'Texto' }); }); }
  },
  pergunta(g, t, d, b) {
    const { W, H, u } = g; g.fundo(tinta); g.ceu('#38231a', 0, H * .5, 60, t * 12); 
    g.serra(H * .5, 90 * u, 40, '#2d1a10', '#4a2d1b');
    const nv = H * .56; g.casa(W * (g.pe ? .18 : .16), nv + 66 * u, 1.3 * u, sombra); g.casa(W * .87, nv + 86 * u, 1.05 * u, sombra); g.mandacaru(W * (g.pe ? .8 : .72), nv + 150 * u, 1.1 * u, '#0d0704', sombra);
    g.agua(nv, t, agua, papel, .5); const r = sorte(31); for (let i = 0; i < 7; i++) g.folha(((r() * W * 1.2 + t * 26 * u) % (W * 1.2)) - W * .1, nv + r(60, 420) * u, r(.8, 1.7) * u, r(-1, 1) + Math.sin(t + i) * .15, .5);
    // cada número entra junto com a frase que o cita
    const [f1, f2, f3] = b.frases.slice(1).map(f => f.ini), a = passo(t, f1, f1 + .4), z = passo(t, f2, f2 + .4), o = passo(t, f3, f3 + .4), y = H * (g.pe ? .33 : .36), tam = (g.pe ? 150 : 220) * u, X = z * W * (g.pe ? .2 : .17);
    const num = (n, nota, x, k) => g.com(c => { c.globalAlpha = k * (1 - o * .3); g.escreve(n, x, y, tam, { cor: papel, contorno: tinta, largura: 24 * u }); g.escreve(nota, x, y - tam * .98, (g.pe ? 36 : 42) * u, { cor: sombra, fonte: 'Texto', contorno: tinta, largura: 12 * u }); });
    if (a < .05) g.escreve('?', W / 2, y + 40 * u, 330 * u, { cor: papel, contorno: tinta, largura: 24 * u });
    else { num('1.000', 'lista de engenheiros', W / 2 - X, a); if (z > 0) { num('0', 'memorialistas', W / 2 + X * 1.25, z); g.com(c => { c.globalAlpha = z; g.escreve('ou', W / 2 + X * .42, y - tam * .2, tam * .34, { cor: ouro, fonte: 'Texto' }); }); } }
    if (o > 0) g.com(c => { c.globalAlpha = o; g.escreve('SEM NÚMERO OFICIAL', W / 2, y + 130 * u, 74 * u, { cor: ouro, contorno: tinta, largura: 20 * u }); });
  },
  // assinatura do canal: camadas de terra que descobrem o caso
  titulo(g, t, d, b, rot) {
    const { W, H, u } = g; const abre = passo(t, .3, 2.4), cores = [ouro, barro, '#6e2c17', '#3c1d10', tinta];
    g.fundo(papel); g.sol(W * .5, H * .2, 90 * u, barro, t * .04); g.ceu(sombra, 0, H * .3, 26, t * 10); g.mandacaru(W * .13, H * .315, .75 * u); g.casa(W * .84, H * .315, .85 * u);
    const base = H * .3, r = sorte(120);
    cores.forEach((cor, i) => { const y = base + (H - base) * (i / cores.length) * .8 + (1 - abre) * H * .12 * i, p = [[-20, H + 20], [-20, y]]; for (let k = 0; k <= 14; k++) p.push([W * k / 14, y + Math.sin(k * 1.3 + i * 2) * 17 * u + r(-6, 6)]); p.push([W + 20, H + 20]); g.forma(p, cor, 1); const h = (H - base) / cores.length * .8; for (let k = 0; k < 34; k++) { const x = r(0, W), yy = y + r(26, h) * 1; g.goiva(x, yy, x + r(20, 90) * u, yy + r(-6, 6), r(3, 7) * u, cores[(i + 1) % 5] === tinta ? tinta : i > 2 ? barro : papel); } });
    const m = passo(t, 1.1, 2.6), y = H * (g.pe ? .56 : .67), tam = (g.pe ? 270 : 340) * u;
    g.com(c => { c.beginPath(); c.rect(0, y + 70 * u - (tam + 90 * u) * m, W, tam + 200 * u); c.clip(); g.escreve((rot.titulo || '').split(',')[0].toUpperCase(), W / 2, y, tam, { cor: papel, contorno: tinta, largura: 36 * u }); });
    const s = passo(t, 2.5, 3.2); g.com(c => { c.globalAlpha = s; g.escreve((rot.titulo || '').split(',')[1]?.trim() || '', W / 2, y + 128 * u, 104 * u, { cor: ouro, contorno: tinta, largura: 22 * u }); g.escreve('CASO SOTERRADO', W / 2, H * (g.pe ? .72 : .915), 42 * u, { cor: papel, fonte: 'Texto', contorno: tinta, largura: 12 * u }); });
    const k = passo(t, .2, 3); g.folha(W * lerp(.3, g.pe ? .8 : .765, k), lerp(-60 * u, H * (g.pe ? .47 : .42), k) , 1.7 * u, lerp(3, .35, k), lerp(.2, 1, k));
  },
};
module.exports = Object.assign(cenas, require('./cenas-historia'));
Object.defineProperty(cenas, 'pecas', { value: require('fs').readFileSync(require('path').join(__dirname, 'pecas.js'), 'utf8') + papeis, enumerable: false });
