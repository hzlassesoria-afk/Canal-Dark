// Três miniaturas de Orós, 1280x720.   node miniaturas-oros.js pasta
const fs = require('fs'), { Gravura, COR, lerp, sorte } = require('./gravura');
const { papel, sombra, tinta, ouro, barro, agua } = COR, claro = '#fbf1d6', pasta = process.argv[2] || 'saida';
const folhao = (g, x, y, e, giro) => g.em(x, y, e, giro, () => { g.forma([[-36, -48], [36, -48], [36, 48], [-36, 48]], tinta, .6); g.forma([[-33, -45], [33, -45], [33, 45], [-33, 45]], claro, .6); for (let i = 0; i < 6; i++) g.goiva(-24, -31 + i * 12, i === 5 ? 2 : 24, -31 + i * 12, 4, tinta); });
const desenhos = {
  // 1. avião, céu de papéis e uma pessoa de costas segurando um deles
  '1-aviao'(g) {
    const { W, H, u } = g; g.fundo(ouro); g.ceu(papel, 0, H * .7, 50, 3); g.sol(W * .67, H * .4, 200 * u, barro, .1);
    g.serra(H * .8, 130 * u, 7, barro, papel); g.chao(H * .86); g.casa(W * .56, H * .885, 1.1 * u); g.casa(W * .9, H * .9, 1.3 * u);
    const r = sorte(23); for (let i = 0; i < 26; i++) g.folha(W * r(.36, 1.02), H * r(.05, .84), r(.55, 1.5) * u, r(-.9, .9), r(.35, 1));
    g.aviao(W * .69, H * .25, 1.75 * u, -.07);
    // de costas: camisa clara, suspensório, chapéu
    g.em(W * .2, H * 1.02, 1.02 * u, 0, c => {
      const braco = (a, b, d, w, cor) => { c.strokeStyle = cor; c.lineWidth = w; c.lineCap = 'round'; c.lineJoin = 'round'; c.beginPath(); c.moveTo(...a); c.lineTo(...b); c.lineTo(...d); c.stroke(); };
      braco([150, -420], [285, -500], [300, -690], 104, tinta); braco([150, -420], [285, -500], [298, -640], 72, claro);
      g.forma([[-250, 40], [-225, -330], [-165, -455], [-60, -500], [60, -500], [165, -455], [225, -330], [250, 40]], tinta, 3);
      g.forma([[-222, 40], [-198, -322], [-148, -430], [-55, -472], [55, -472], [148, -430], [198, -322], [222, 40]], claro, 3);
      g.forma([[-118, -452], [-88, -462], [30, -190], [78, 40], [36, 40], [-8, -180]], barro, 2); g.forma([[118, -452], [88, -462], [-30, -190], [-78, 40], [-36, 40], [8, -180]], barro, 2);
      for (let i = 0; i < 9; i++) { const y = -330 + i * 42; g.goiva(-205, y, -150, y + 14, 7, sombra); g.goiva(205, y, 150, y + 14, 7, sombra); }
      g.forma([[-50, -480], [-46, -560], [46, -560], [50, -480]], tinta, 1); g.disco(0, -600, 88, tinta, 40, 1);
      g.forma([[-205, -628], [205, -628], [150, -668], [-150, -668]], tinta, 2); g.forma([[-108, -655], [-88, -778], [0, -752], [88, -778], [108, -655]], tinta, 2);
      g.goiva(-170, -642, 170, -642, 12, papel); g.goiva(-92, -684, 92, -684, 16, barro);
      folhao(g, 320, -790, 2.5, .14); g.disco(302, -700, 40, tinta, 18, 1); for (let i = 0; i < 3; i++) g.goiva(276 + i * 22, -722, 278 + i * 22, -694, 6, papel);
    });
  },
  // 2. a parede abrindo, dois homens pequenos em cima
  '2-parede'(g) {
    const { W, H, u } = g, alt = H * .44, m = W * .3, b = W * .17, s = sorte(88), z = sorte(9); g.fundo(ouro); g.ceu(papel, 0, alt, 40, 5); g.serra(alt, 120 * u, 33, '#8a5a1c', ouro); g.agua(alt - 14 * u, 1, agua, papel, 1, 0, W, H * .6);
    g.forma([[-20, alt], [W + 20, alt], [W + 20, H + 20], [-20, H + 20]], barro, 2);
    for (let i = 0; i < 170; i++) { const y = s(alt + 14 * u, H), x = s(-20, W); g.goiva(x, y, x + s(30, 90) * u, y + s(-6, 6) * u, s(5, 12) * u, i % 3 ? tinta : ouro); }
    const bo = [[m - b, alt - 26 * u]]; for (let i = 1; i <= 7; i++) bo.push([m - b * lerp(1, .7, i / 7) + z(-40, 40) * u, lerp(alt, H + 20, i / 7)]); for (let i = 7; i; i--) bo.push([m + b * lerp(1, .7, i / 7) + z(-40, 40) * u, lerp(alt, H + 20, i / 7)]); bo.push([m + b, alt - 26 * u]);
    g.forma(bo.map(([x, y]) => [x + (x > m ? 14 : -14) * u, y]), tinta, 3);
    g.com(c => { c.beginPath(); bo.forEach((q, i) => i ? c.lineTo(...q) : c.moveTo(...q)); c.closePath(); c.fillStyle = agua; c.fill(); c.clip(); for (let i = 0; i < 130; i++) { const x = m + z(-1, 1) * b, y = z(alt - 40 * u, H), l = z(120, 300) * u; g.goiva(x, y - l / 2, x + (x - m) * .12, y + l / 2, z(9, 24) * u, i % 4 ? claro : tinta); } });
    for (let i = 0; i < 26; i++) { const x = m + z(-1.3, 1.3) * b, y = z(H * .55, H), q = z(20, 54) * u; g.forma([[x, y], [x + q, y - q * .3], [x + q * .7, y + q * .8]], i % 2 ? tinta : barro, 3); }
    g.pessoa(W * .575, alt - 8 * u, 1.9 * u, 'corre', 1.1, { chapeu: 1 }); g.pessoa(W * .73, alt - 8 * u, 1.9 * u, 'corre', 2.4, { roupa: barro });
    g.escreve('FALTARAM', W * .72, H * .68, 148 * u, { cor: claro, contorno: tinta, largura: 44 * u }); g.escreve('10 METROS', W * .72, H * .89, 148 * u, { cor: ouro, contorno: tinta, largura: 48 * u });
  },
  // 3. a folha boiando na água escura
  '3-papel'(g) {
    const { W, H, u } = g; g.fundo(agua); g.agua(-20, 1.2, '#16302f', '#6f9490', .4, 0, W, H, 5);
    g.em(W * .23, H * .52, 7 * u, -.2, c => { for (let i = 1; i < 4; i++) { c.strokeStyle = papel; c.lineWidth = 2; c.globalAlpha = .62 - i * .14; c.strokeRect(-40 - i * 9, -52 - i * 9, 80 + i * 18, 104 + i * 18); } }); folhao(g, W * .23, H * .52, 7 * u, -.2);
    g.escreve('CHOVEU', W * .705, H * .49, 206 * u, { cor: claro, contorno: tinta, largura: 50 * u }); g.escreve('PAPEL', W * .705, H * .74, 246 * u, { cor: ouro, contorno: tinta, largura: 54 * u });
  },
};
for (const [n, f] of Object.entries(desenhos)) { const g = new Gravura(1280, 720); g.comeca(1); f(g); g.termina(); fs.writeFileSync(`${pasta}/miniatura-${n}.jpg`, g.tela.toBuffer('image/jpeg', 92)); }
