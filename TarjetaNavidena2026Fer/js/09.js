/* =========================================================
   pinturas-sala.js — la sala de la ilustración, por capas:
   pared con ventana, chimenea, libreros, árbol, alfombra, mesa
   con la Mac y los lugares apartados para las cosas del año.
   La luz sale de la chimenea: cálida cerca, azul lejos.
   ========================================================= */
(function () {
  'use strict';
  const P = window.TARJETA, A = P.paint, K = A.K;
  const { cv, rnd, line, dab, brush, glow, vol, sketch, loose, bauble, bulb, shade, path, agua, pluma, velo, mancha, dentro, tr } = A;
  const R = (x, y, w, h) => [[x, y], [x + w, y], [x + w, y + h], [x, y + h]], T = A.tablero, hilo = (...a) => A.hilo(...a), raya = (...a) => A.raya(...a);
  const AZUL = '#33497c', CREMA = '#efe3cd', MAD = '#6b4327', VINO = '#8c2432', ORO = '#cf9f3f';
  const mad = (g, p, o) => vol(g, p, CREMA, Object.assign({ poly: true, l: [.4, .6], sh: .32, hi: .4, gran: false, ink: .55, light: '255,226,176' }, o));
  A.SALA = { W: 2000, H: 1200, ventana: [342, 392, 236, 500] };

  /* ---------- Pared ---------- */
  A.paredSala = () => {
    A.seed(801); const { W, H, ventana: [vx, vy, vw, vh] } = A.SALA, [c, g] = cv(W, H, 1.3), X = x => x + 1000, Y = y => H - y;
    const wg = g.createRadialGradient(1000, 900, 60, 1000, 840, 1180); wg.addColorStop(0, '#555f8c'); wg.addColorStop(.32, '#364b7e'); wg.addColorStop(.62, '#253866'); wg.addColorStop(1, '#141f45'); g.fillStyle = wg; g.fillRect(0, 0, W, H);
    for (let i = 0; i < 130; i++) mancha(g, rnd() * W, rnd() * H, 50 + rnd() * 150, 40 + rnd() * 110, i % 3 ? '110,136,190' : '18,24,66', i % 3 ? .1 : .16, rnd() * 3);
    mancha(g, 1000, 960, 640, 560, '255,164,92', .34);
    const pan = (x, y, w, h, o) => T(g, X(x), Y(y + h), w, h, AZUL, Object.assign({ b: 9, sh: .3, hi: .16, light: '255,206,150', l: [x < 0 ? .9 : .1, .8] }, o));
    for (const [x, w] of [[-976, 220], [-726, 220], [-476, 208], [690, 220], [940, 60]]) { pan(x, 400, w, 670); pan(x, 82, w, 236, { b: 8 }); }
    pan(270, 82, 180, 236, { b: 8 }); pan(470, 82, 190, 236, { b: 8 });
    // pinceladas largas y sueltas, a favor y en contra de la luz
    for (let i = 0; i < 520; i++) { const x = rnd() * W, y = rnd() * H, l = 40 + rnd() * 170, cerca = 1 - Math.min(1, Math.hypot(x - 1000, y - 900) / 900); brush(g, x, y, x + (rnd() - .5) * 9, y + l, 2 + rnd() * 9, i % 2 ? '#141d4a' : cerca > .35 ? '#c79a86' : '#7f95c6', i % 2 ? .1 : .085); }
    // riel, zoclo y moldura del techo
    const tira = (y, h, o) => { vol(g, R(-10, Y(y + h), W + 20, h), '#3d558c', { poly: true, l: [.5, .2], sh: .3, hi: .3, gran: false, light: '255,206,150', ...o }); sketch(g, [[0, Y(y + h)], [W, Y(y + h)]], .6, 2, .6); sketch(g, [[0, Y(y)], [W, Y(y)]], .6, 2, .6); brush(g, 0, Y(y) + 4, W, Y(y) + 4, 6, 'rgba(12,18,52,.35)', .8); };
    tira(344, 22); tira(0, 56); tira(1124, 76); brush(g, 0, Y(1112), W, Y(1112), 2.4, ORO, .8); brush(g, 0, Y(1150), W, Y(1150), 1.4, '#5f78ad', .8);
    // ventana: marco claro y el hueco abierto hacia la nevada
    mad(g, R(X(vx) - 26, Y(vy + vh) - 26, vw + 52, vh + 44), { sh: .4 }); sketch(g, R(X(vx) - 14, Y(vy + vh) - 14, vw + 28, vh + 24), .5, 2, .5, true);
    g.clearRect(X(vx), Y(vy + vh), vw, vh);
    { const x = X(vx), y = Y(vy + vh); g.save(); path(g, R(x, y, vw, vh), 0); g.clip(); for (let k = 0; k < 4; k++) brush(g, x + k * 70 - 20, y + vh, x + k * 70 + 90, y, 6 + rnd() * 9, '#ffffff', .07); const r = g.createLinearGradient(0, y, 0, y + vh); r.addColorStop(0, 'rgba(220,232,255,.06)'); r.addColorStop(1, 'rgba(255,214,150,.16)'); g.fillStyle = r; g.fillRect(x, y, vw, vh); g.restore();
      const pal = (a, b, w, h) => { vol(g, R(a, b, w, h), CREMA, { poly: true, l: [.1, .1], sh: .42, hi: .3, gran: false, ink: .5 }); };
      for (let k = 1; k < 5; k++) pal(x, y + vh * k / 5 - 3.5, vw, 7); for (const k of [1 / 3, 2 / 3]) pal(x + vw * k - 3.5, y, 7, vh);
      for (let r2 = 0; r2 < 5; r2++) for (let k = 0; k < 3; k++) { const ax = x + vw * k / 3 + 4, bx = x + vw * (k + 1) / 3 - 4, yy = y + vh * (r2 + 1) / 5 - (r2 < 4 ? 3 : 0); loose(g, [[ax, yy], [bx, yy], [bx, yy - 5], [ax + (bx - ax) * .5, yy - 8 - rnd() * 4], [ax, yy - 12 - rnd() * 5]], '#eef2fb', .96); }
      sketch(g, R(x, y, vw, vh), .8, 2, .7, true); mad(g, R(x - 40, y + vh + 14, vw + 80, 16), { l: [.3, 0], sh: .5 }); }
    A.grain(g, W, H, .22); return c;
  };

  /* ---------- Cortinas ---------- */
  A.cortinas = () => {
    A.seed(803); const W = 460, H = 980, [c, g] = cv(W, H, 1.5), Y = y => H - y;   // x = 230..690
    const tubo = Y(952); vol(g, R(20, tubo - 5, 420, 10), ORO, { poly: true, l: [.3, 0], sh: .5, hi: .6, light: '255,243,196', gran: false, ink: .6 }); for (const x of [16, 444]) { bauble(g, x, tubo, 9, ORO); }
    for (const s of [0, 1]) {
      const f = p => p.map(([x, y, e]) => [s ? W - x : x, y, e]), izq = [[36, tubo, 1], [58, tubo - 3], [80, tubo + 3], [104, tubo - 3], [128, tubo + 2], [150, tubo, 1], [146, tubo + 130], [118, tubo + 290], [70, tubo + 408, 1], [84, tubo + 440], [100, tubo + 640], [106, Y(14), 1], [70, Y(6)], [30, Y(14), 1], [28, tubo + 600], [38, tubo + 420], [32, tubo + 200]];
      const d = hilo(f(izq)); agua(g, d, VINO, { l: [s ? 0 : 1, .55], sh: .5, hi: .3, r: .5, light: '255,150,110', velos: 6, ink: .7 });
      dentro(g, d, () => { for (let k = 0; k < 6; k++) { const x0 = 52 + k * 17, x1 = 50 + k * 4.6, x2 = 42 + k * 11; const p = f([[x0, tubo], [x0 - 2, tubo + 160], [x1 + 12, tubo + 330], [x1, tubo + 416], [x2, tubo + 560], [x2 + 2, Y(10)]]); raya(g, p, 3.4, { a: .42, col: '#4a0f1e' }); raya(g, p.map(([x, y]) => [x + (s ? -5 : 5), y]), 2.6, { a: .3, col: '#d0606a' }); } mancha(g, s ? W - 60 : 60, tubo + 420, 60, 30, '40,6,24', .5); });
      raya(g, f([[34, tubo + 402], [52, tubo + 418], [76, tubo + 406]]), 7, { a: 1, col: ORO, punta: 0, corte: 0 }); raya(g, f([[34, tubo + 400], [52, tubo + 416], [76, tubo + 404]]), 2, { a: .8, col: '#fff0b8', punta: 0 });
      const bx = s ? W - 44 : 44; for (let k = -2; k < 3; k++) raya(g, [[bx + k * 1.6, tubo + 420], [bx + k * 3, tubo + 452]], 2.2, { a: .95, col: k % 2 ? '#a87b26' : ORO }); dab(g, bx, tubo + 420, 5, 5, ORO, 1);
      for (let k = 0; k < 6; k++) { const x = 42 + k * 21; g.save(); g.strokeStyle = '#a87b26'; g.lineWidth = 2.2; g.beginPath(); g.ellipse(s ? W - x : x, tubo + 1, 4, 9, 0, 0, 7); g.stroke(); g.restore(); }
    }
    A.grain(g, W, H, .2); return c;
  };

  /* ---------- Chimenea ---------- */
  A.chimenea = () => {
    A.seed(805); const W = 580, H = 1200, [c, g] = cv(W, H, 1.7), X = x => x + 290, Y = y => H - y;
    // sombra que el cuerpo de la chimenea echa sobre la pared
    for (const s of [-1, 1]) { const gr = g.createLinearGradient(X(s * 232), 0, X(s * 286), 0); gr.addColorStop(0, 'rgba(10,14,48,.55)'); gr.addColorStop(1, 'rgba(10,14,48,0)'); g.fillStyle = gr; g.fillRect(s > 0 ? X(232) : X(-290), 0, 58, H); }
    const cg = g.createRadialGradient(X(0), Y(430), 40, X(0), Y(500), 760); cg.addColorStop(0, '#8b84a4'); cg.addColorStop(.3, '#5a6a9c'); cg.addColorStop(.7, '#3a5089'); cg.addColorStop(1, '#2a3e70'); g.fillStyle = cg; g.fillRect(X(-232), 0, 464, H);
    for (let i = 0; i < 60; i++) mancha(g, X(-232) + rnd() * 464, rnd() * H, 40 + rnd() * 90, 30 + rnd() * 80, i % 2 ? '150,160,205' : '30,40,96', .1, rnd() * 3);
    T(g, X(-196), Y(1080), 392, 590, '#4a5f97', { b: 10, sh: .24, hi: .22, light: '255,206,150', l: [.5, .9] });
    vol(g, R(X(-240), Y(1200), 480, 76), '#3d558c', { poly: true, l: [.5, .9], sh: .3, hi: .3, gran: false }); sketch(g, [[X(-240), Y(1124)], [X(240), Y(1124)]], .6, 2, .6); brush(g, X(-236), Y(1112), X(236), Y(1112), 2.4, ORO, .8);
    // cuerpo de la chimenea en madera clara
    mad(g, R(X(-222), Y(404), 444, 404), { l: [.5, .7], sh: .26 });
    // mármol verde alrededor del hogar
    vol(g, R(X(-150), Y(318), 300, 318), '#2f5a4a', { poly: true, l: [.5, .8], sh: .4, hi: .45, light: '255,190,120', ink: .6 }); for (let k = 0; k < 26; k++) { const x = X(-150) + rnd() * 300, y = Y(318) + rnd() * 318; raya(g, [[x, y], [x + 12 + rnd() * 16, y + 8 - rnd() * 20], [x + 30 + rnd() * 20, y + 10 - rnd() * 18]], 1, { a: .3, col: '#cfe0d2' }); }
    // hueco del hogar, con arco rebajado
    const boca = hilo([[X(-116), Y(10), 1], [X(-116), Y(244), 1], [X(-60), Y(276)], [X(0), Y(286)], [X(60), Y(276)], [X(116), Y(244), 1], [X(116), Y(10), 1]]);
    g.save(); g.globalCompositeOperation = 'destination-out'; A.poli(g, boca); g.fill(); g.restore();
    for (const [e, w, a] of [[0, 5, 1], [0, 1.2, .9]]) { raya(g, boca.filter((_, i) => i % 8 === 0).concat([boca[boca.length - 1]]), w, { a, col: w > 2 ? ORO : K.ink, punta: 0, corte: 0, amp: 0 }); }
    // pilastras
    for (const s of [-1, 1]) {
      const x = s > 0 ? 152 : -216; mad(g, R(X(x), Y(372), 64, 372), { l: [s > 0 ? 0 : 1, .7], sh: .34 });
      for (let k = 0; k < 4; k++) { brush(g, X(x) + 13 + k * 12.6, Y(330), X(x) + 13 + k * 12.6, Y(70), 3.4, 'rgba(96,84,120,.34)', .8); brush(g, X(x) + 15.6 + k * 12.6, Y(330), X(x) + 15.6 + k * 12.6, Y(70), 1.3, 'rgba(255,250,236,.9)', .8); }
      mad(g, R(X(x) - 6, Y(56), 76, 56), { sh: .4 }); mad(g, R(X(x) - 5, Y(376), 74, 24), { sh: .4 }); sketch(g, [[X(x) - 6, Y(46)], [X(x) + 70, Y(46)]], .5, 1, .5);
    }
    // friso con hojas y repisa
    mad(g, R(X(-222), Y(424), 444, 72), { l: [.5, .9], sh: .28 }); for (const s of [-1, 1]) for (let k = 0; k < 8; k++) { const x = X(s * (14 + k * 15)), y = Y(388 - Math.sin(k / 7 * 3.1) * 9); dab(g, x, y, 8.4, 3.4, 'rgba(120,104,120,.34)', 1, s * -.5); dab(g, x - 1, y - 1.2, 7.4, 2.6, 'rgba(255,250,236,.9)', 1, s * -.5); } dab(g, X(0), Y(388), 7, 7, 'rgba(120,104,120,.4)', 1); dab(g, X(-1), Y(389.5), 5.6, 5.6, 'rgba(255,250,236,.95)', 1);
    mad(g, [[X(-232), Y(438)], [X(232), Y(438)], [X(222), Y(422)], [X(-222), Y(422)]], { sh: .4 }); mad(g, R(X(-246), Y(460), 492, 24), { l: [.5, 0], sh: .4, hi: .6 }); brush(g, X(-222), Y(418), X(222), Y(418), 7, 'rgba(66,54,96,.34)', .8);
    A.grain(g, W, H, .22); return c;
  };
  A.hogar = () => {
    A.seed(807); const W = 270, H = 310, [c, g] = cv(W, H, 1.8); g.fillStyle = '#2a1613'; g.fillRect(0, 0, W, H);
    for (let r = 0; r < 17; r++) for (let k = -1; k < 8; k++) { const x = k * 38 + (r % 2 ? 19 : 0), y = r * 18; vol(g, R(x + 1, y + 1, 36, 16), ['#6d2f22', '#7d3a28', '#5c281f', '#84452e'][Math.floor(rnd() * 4)], { poly: true, sh: .4, hi: .1, gran: false, edge: false }); }
    glow(g, W / 2, 214, 190, '255,150,60', .75); mancha(g, W / 2, 0, 190, 130, '14,6,16', .95); for (const x of [0, W]) mancha(g, x, 150, 60, 200, '14,6,20', .8); mancha(g, W / 2, H, 150, 26, '30,10,8', .8);
    A.grain(g, W, H, .3); return c;
  };
  A.lenos = () => {
    A.seed(809); const W = 230, H = 120, [c, g] = cv(W, H, 2.2);
    const leno = (x1, y1, x2, y2, r, o = {}) => { const d = A.miembro([[x1, y1, r], [(x1 + x2) / 2, (y1 + y2) / 2 - 1, r * 1.03], [x2, y2, r]], { ini: .3, fin: .3 }); agua(g, d, o.col || '#5a3622', { l: [.5, 0], sh: .62, hi: .7, light: '255,150,60', ink: .8, iw: 1, velos: 6 }); dentro(g, d, () => { for (let k = 0; k < 7; k++) { const t = rnd() * .7, s = rnd() - .5, a = [x1 + (x2 - x1) * t, y1 + (y2 - y1) * t + s * r * 1.6], b = [x1 + (x2 - x1) * (t + .28), y1 + (y2 - y1) * (t + .28) + s * r * 1.6]; raya(g, [a, b], 1.1, { a: .6, col: '#24110b' }); } for (let k = 0; k < 9; k++) { const t = .15 + rnd() * .7; dab(g, x1 + (x2 - x1) * t, y1 + (y2 - y1) * t + (rnd() - .3) * r, 3 + rnd() * 7, 1.4 + rnd() * 2, rnd() < .5 ? '#ff8a2a' : '#ffc04a', .75, rnd()); } }); agua(g, hilo([[x1 - r * .42, y1], [x1, y1 - r], [x1 + r * .42, y1], [x1, y1 + r]]), '#b9824e', { l: [.6, .3], sh: .4, hi: .5, light: '255,180,90', ink: .8, gran: false }); for (const k of [.66, .34]) raya(g, hilo([[x1 - r * .42 * k, y1], [x1, y1 - r * k], [x1 + r * .42 * k, y1], [x1, y1 + r * k]]).filter((_, i) => i % 4 === 0), .8, { a: .6 }); };
    mancha(g, 115, 108, 104, 18, '255,120,40', .8); for (let k = 0; k < 60; k++) dab(g, 26 + rnd() * 178, 104 + rnd() * 12, 2 + rnd() * 5, 1.4 + rnd() * 2.6, ['#ff7a24', '#ffb648', '#7a2a14', '#3a1a12'][k % 4], .85, rnd() * 3);
    leno(44, 92, 196, 90, 12); leno(34, 74, 176, 82, 11, { col: '#4d2d1d' }); leno(58, 60, 190, 66, 10.5);
    for (const x of [30, 200]) { brush(g, x, 116, x, 62, 4.6, '#1b1a22', 1); bauble(g, x, 56, 6, ORO); brush(g, x - 12, 116, x + 12, 116, 4, '#1b1a22', 1); }
    A.grain(g, W, H, .22); return c;
  };
  // tres capas de lumbre; en la escena se mecen por separado
  A.llama = n => {
    A.seed(811 + n * 7); const W = 220, H = 250, [c, g] = cv(W, H, 1.8), cap = [['#c8431a', '#e8681f', 200, 1], ['#f28a26', '#fbb03c', 160, .74], ['#ffd25e', '#fff0ae', 104, .5]][n], cx = W / 2, base = H - 8, m = [5, 4, 3][n], an = cap[2], p = [[cx - an / 2, base, 1]];
    for (let k = 0; k < m; k++) { const t = (k + .5) / m, x = cx - an / 2 + an * t, alto = (H - 30) * cap[3] * (.55 + .45 * Math.sin(t * Math.PI)) * (.82 + rnd() * .3), lado = (rnd() - .5) * 26; p.push([x - an / m * .42, base - alto * .4], [x + lado * .5 - 4, base - alto * .72], [x + lado, base - alto, 1], [x + lado * .3 + an / m * .3, base - alto * .6]); if (k < m - 1) p.push([x + an / m * .5, base - alto * (.3 + rnd() * .1)]); } p.push([cx + an / 2, base, 1], [cx, base + 5]);
    const d = hilo(p); mancha(g, cx, base - 60 * cap[3], an * .7, 110 * cap[3], n ? '255,190,80' : '255,120,40', .4); velo(g, d, cap[0], .95, { amp: 1.6 });
    dentro(g, d, () => { const gr = g.createLinearGradient(0, base - H * cap[3], 0, base); gr.addColorStop(0, 'rgba(255,255,255,0)'); gr.addColorStop(.25, cap[1]); gr.addColorStop(1, cap[1]); g.globalAlpha = .75; g.fillStyle = gr; g.fillRect(0, 0, W, H); g.globalAlpha = 1; for (let k = 0; k < 10; k++) { const x = cx + (rnd() - .5) * an * .8, y = base - rnd() * 110 * cap[3]; raya(g, [[x, y], [x + (rnd() - .5) * 12, y - 26], [x + (rnd() - .5) * 18, y - 56 * cap[3]]], 3, { a: .4, col: n === 2 ? '#fffbe0' : '#ffd070' }); } });
    if (!n) pluma(g, d, 1.1, { a: .4, col: '#6d1c0c', corte: .4, punta: 0 }); return c;
  };

  // vapor de la taza: tres hilos suaves
  A.vapor = () => { A.seed(817); const W = 70, H = 120, [c, g] = cv(W, H, 2); for (const [x, w, a] of [[26, 7, .5], [38, 9, .55], [47, 6, .42]]) { const p = []; for (let i = 0; i <= 8; i++) p.push([x + Math.sin(i * .95 + x) * (3 + i * 1.1), 114 - i * 13]); for (let k = 0; k < 4; k++) raya(g, p, w * (1 + k * .5), { a: a * .3, col: '#fbf4ea', punta: .45, corte: 0 }); } return c; };
  A.resplandor = () => { const [c, g] = cv(128, 128, 1), gr = g.createRadialGradient(64, 64, 0, 64, 64, 64); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(.25, 'rgba(255,255,255,.55)'); gr.addColorStop(.6, 'rgba(255,255,255,.14)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); return c; };
  // la misma silueta, pero pura luz de lumbre: se suma encima y titila
  A.luzDe = (c, x, y, r, rgb = '255,150,66') => { const S = c.width / c.lw, n = document.createElement('canvas'), k = .45; n.width = Math.ceil(c.width * k); n.height = Math.ceil(c.height * k); n.lw = c.lw; n.lh = c.lh; const g = n.getContext('2d'); g.scale(k, k); g.drawImage(c, 0, 0); g.globalCompositeOperation = 'source-in'; const gr = g.createRadialGradient(x * S, y * S, 0, x * S, y * S, r * S); gr.addColorStop(0, `rgba(${rgb},1)`); gr.addColorStop(.5, `rgba(${rgb},.42)`); gr.addColorStop(1, `rgba(${rgb},0)`); g.fillStyle = gr; g.fillRect(0, 0, c.width, c.height); return n; };

  /* ---------- Repisa: guirnalda y botas (encima van las fotos) ---------- */
  A.repisa = () => {
    A.seed(813); const W = 580, H = 360, [c, g] = cv(W, H, 4), X = x => x + 290, Y = y => 590 - y;   // y = 230..590
    const bota = (x, y, col, puno, gi) => { g.save(); g.translate(X(x), Y(y)); g.rotate(gi); raya(g, [[4, -8], [8, -16], [12, -6]], 1.6, { a: .9, col: ORO }); const d = hilo([[-15, 0, 1], [17, 0, 1], [16, 46], [17, 66], [8, 88], [-18, 97], [-38, 94], [-42, 80], [-30, 70], [-17, 62], [-15, 40]]); mancha(g, 4, 52, 34, 58, '40,30,80', .3); agua(g, d, col, { l: [s0(x), .6], sh: .5, hi: .42, light: '255,196,140', ink: .75 }); dentro(g, d, () => { velo(g, hilo([[-46, 100], [-44, 76], [-32, 78], [-26, 90], [-24, 102]]), puno, .8); velo(g, hilo([[18, 60], [6, 66], [2, 82], [12, 92], [24, 78]]), puno, .7); for (let k = 0; k < 5; k++) raya(g, [[-14, 22 + k * 9], [2, 25 + k * 9], [17, 22 + k * 9]], 1, { a: .25, col: '#fff0d8' }); }); agua(g, hilo([[-19, -5, 1], [20, -5, 1], [20, 17, 1], [-19, 17, 1]]), puno, { l: [.4, .1], sh: .35, hi: .4, ink: .7, gran: false }); for (let k = 0; k < 9; k++) raya(g, [[-16 + k * 4.2, -3], [-16 + k * 4.2, 15]], .9, { a: .34 }); g.restore(); };
    const s0 = x => x < 0 ? .9 : .1;
    bota(-196, 428, '#8c2432', '#f1e6d2', .03); bota(-142, 426, '#2f5a45', '#f1e6d2', -.03); bota(212, 427, '#2f4778', '#f1e6d2', -.02);
    // guirnalda sobre la orilla
    const l = A.guirnalda(g, `M${X(-250)} ${Y(452)} C${X(-200)} ${Y(426)} ${X(-130)} ${Y(424)} ${X(-84)} ${Y(454)} C${X(-50)} ${Y(424)} ${X(50)} ${Y(424)} ${X(84)} ${Y(454)} C${X(130)} ${Y(424)} ${X(200)} ${Y(426)} ${X(250)} ${Y(452)}`, { e: 1.12, cada: 4 });
    for (const x of [-250, -84, 84, 250]) A.mono(g, X(x), Y(456), .72, '#a3303f');
    A.grain(g, W, H, .2); c.luces = l.map(([x, y]) => [x - 290, 590 - y]); return c;
  };

  /* ---------- Regalos ---------- */
  const caja = (g, x, y, w, h, p, col, lis, o = {}) => {
    vol(g, R(x, y - h, w, h), col, { poly: true, l: [o.der ? .95 : .1, .3], sh: .45, hi: .4, light: '255,206,150', ink: .75 }); vol(g, [[x, y - h], [x + w, y - h], [x + w - p * .4, y - h - p], [x + p * .4, y - h - p]], A.mixHex(col, '#ffffff', .16), { poly: true, sh: .15, hi: .4, ink: .75 });
    if (o.raya) dentro(g, R(x, y - h, w, h), () => { for (let k = 0; k < w / 11; k++) brush(g, x + 5 + k * 11, y - h, x + 5 + k * 11, y, 2.4, o.raya, .5); }); if (o.puntos) dentro(g, R(x, y - h, w, h), () => { for (let a = 0; a < w / 13; a++) for (let b = 0; b < h / 13; b++) dab(g, x + 7 + a * 13 + (b % 2) * 6, y - h + 7 + b * 13, 1.7, 1.7, o.puntos, .85); });
    const m = x + w * (o.c || .5); vol(g, R(m - 5, y - h, 10, h), lis, { poly: true, sh: .35, hi: .3, gran: false, ink: .5 }); if (h > 40) vol(g, R(x, y - h * .56, w, 9), lis, { poly: true, sh: .35, hi: .3, gran: false, ink: .5 }); vol(g, [[m - 5, y - h], [m + 5, y - h], [m + 4, y - h - p], [m - 4, y - h - p]], lis, { poly: true, sh: .1, hi: .4, gran: false, ink: .4 }); A.mono(g, m, y - h - p * .55, o.k || .62, lis, { cola: false });
  };
  A.regalos = () => { A.seed(831); const W = 420, H = 210, [c, g] = cv(W, H, 1.9); mancha(g, 210, 196, 200, 18, '10,10,40', .6); const d = { der: 1 }; caja(g, 40, 176, 110, 76, 15, '#2f5a45', '#d9a93e', { ...d, puntos: '#e9d9a8' }); caja(g, 270, 178, 112, 62, 14, '#efe3cd', '#8c2432', { ...d, raya: '#2f5a45' }); caja(g, 150, 184, 128, 96, 17, '#8c2432', '#f1e6d2', d); caja(g, 66, 100, 72, 34, 11, '#c9973a', '#8c2432', d); caja(g, 296, 116, 66, 38, 11, '#33497c', '#d9a93e', { ...d, puntos: '#cfd8ee' }); caja(g, 18, 198, 74, 44, 11, '#33497c', '#f1e6d2', d); A.grain(g, W, H, .22); return c; };
  /* ---------- Librero ---------- */
  A.librero = lado => {
    A.seed(841 + lado * 17); const W = 300, H = 960, [c, g] = cv(W, H, 1.5), luz = lado ? 0 : 1;
    vol(g, R(6, 8, W - 12, H - 8), MAD, { poly: true, l: [luz, .6], sh: .5, hi: .3, light: '255,190,120', ink: .8 }); const cols = ['#8c2432', '#2f5a45', '#33497c', '#c9973a', '#efe3cd', '#6b4327', '#a3303f', '#3c3f55', '#5a6b4b', '#d7c7a6'];
    const ys = [40, 200, 360, 520, 676], hs = [146, 146, 146, 142, 120];
    ys.forEach((y, f) => {
      g.fillStyle = '#2b1a20'; g.fillRect(24, y, W - 48, hs[f]); mancha(g, W / 2, y + 8, 150, 40, '10,6,24', .7); mancha(g, luz ? W - 30 : 30, y + hs[f] * .6, 130, 80, '255,150,80', .2);
      let x = 28; const fin = W - 28, hueco = (lado && f === 2) || (!lado && f === 1) ? [92, 214] : f === 4 ? [170, 270] : f === 0 ? [30, 96] : null;
      while (x < fin - 10) { if (hueco && x > hueco[0] - 12 && x < hueco[1]) { x = hueco[1]; continue; } const w = 10 + rnd() * 13, h = hs[f] * (.62 + rnd() * .28), col = cols[Math.floor(rnd() * cols.length)], inc = rnd() < .12 ? 5 : 0; if (x + w > fin) break; vol(g, [[x + inc, y + hs[f] - h], [x + w + inc, y + hs[f] - h], [x + w, y + hs[f]], [x, y + hs[f]]], col, { poly: true, l: [luz, .4], sh: .45, hi: .3, light: '255,200,140', gran: false, ink: .7, edge: false }); for (const t of [.16, .22, .8]) line(g, x + inc + 1.4, y + hs[f] - h * (1 - t), x + w + inc - 1.4, y + hs[f] - h * (1 - t), 1, .8, col === '#efe3cd' || col === '#d7c7a6' ? '#8c2432' : '#e3c06a'); x += w + inc + .8; }
      if (f === 0) { const px = 62; agua(g, hilo([[px - 18, y + 100, 1], [px + 18, y + 100, 1], [px + 13, y + 145, 1], [px - 13, y + 145, 1]]), '#c98a52', { sh: .4, hi: .4, ink: .7 }); for (let k = 0; k < 22; k++) { const a = -Math.PI * (.08 + rnd() * .84), l = 26 + rnd() * 40; const e = [px + Math.cos(a) * l * .8, y + 100 + Math.sin(a) * l]; raya(g, [[px, y + 102], [px + Math.cos(a) * l * .4, y + 100 + Math.sin(a) * l * .7], e], 1.2, { col: '#2f5a2c' }); dab(g, e[0], e[1], 8, 3.6, rnd() < .5 ? '#5a8a3c' : '#2f5a2c', .95, a + .3); } }
      if (f === 4) { bauble(g, 196, y + hs[f] - 14, 13, '#a3303f'); bauble(g, 222, y + hs[f] - 11, 10, ORO); bauble(g, 242, y + hs[f] - 9, 8, '#33497c'); }
      mad2(g, R(18, y + hs[f], W - 36, 13)); brush(g, 24, y + 4, W - 24, y + 4, 6, 'rgba(8,4,20,.5)', .8);
    });
    function mad2(g2, p) { vol(g2, p, '#7a4f30', { poly: true, l: [luz, 0], sh: .4, hi: .4, light: '255,200,140', gran: false, ink: .7 }); }
    for (const x of [6, W - 24]) mad2(g, R(x, 8, 18, H - 8)); mad2(g, R(0, 0, W, 26)); T(g, 30, 826, W / 2 - 34, 116, MAD, { b: 7, sh: .3, hi: .3 }); T(g, W / 2 + 4, 826, W / 2 - 34, 116, MAD, { b: 7, sh: .3, hi: .3 }); for (const x of [W / 2 - 12, W / 2 + 12]) bauble(g, x, 880, 4, ORO);
    const l = A.guirnalda(g, `M4 12 C60 44 110 44 150 16 C190 44 240 44 296 12`, { e: .9, cada: 4 }); A.grain(g, W, H, .22); c.luces = l; return c;
  };

  /* ---------- Árbol ---------- */
  A.ARBOL = { cx: 250, pie: 874, estrella: 44 };
  A.arbolSala = () => {
    A.seed(851); const W = 500, H = 890, [c, g] = cv(W, H, 1.7), cx = 250, top = 66, base = 700, pie = A.ARBOL.pie, an = y => 16 + Math.pow((y - top) / (base - top), .92) * 214;
    mancha(g, cx, pie - 8, 190, 20, '8,10,40', .6); agua(g, hilo([[cx - 15, 660, 1], [cx + 15, 660, 1], [cx + 17, pie - 66, 1], [cx - 17, pie - 66, 1]]), '#5a3822', { l: [.95, .1], sh: .55, hi: .4, light: '255,180,110', ink: .7 }); for (let i = 0; i < 9; i++) raya(g, [[cx - 11 + i * 2.8, 690], [cx - 12 + i * 3, pie - 100 + rnd() * 20]], 1, { a: .35, col: '#2c190e' }); agua(g, hilo([[cx - 62, pie - 72, 1], [cx + 62, pie - 72, 1], [cx + 50, pie - 8], [cx, pie - 2], [cx - 50, pie - 8]]), '#7a1f30', { l: [.95, .1], sh: .5, hi: .4, ink: .8 }); agua(g, hilo([[cx - 70, pie - 84, 1], [cx + 70, pie - 84, 1], [cx + 67, pie - 62, 1], [cx, pie - 57], [cx - 67, pie - 62, 1]]), '#8a2737', { l: [.95, .1], sh: .45, hi: .5, light: '255,190,120', ink: .8 }); raya(g, [[cx - 57, pie - 36], [cx, pie - 30], [cx + 57, pie - 36]], 3, { a: .9, col: ORO, punta: 0 });
    // sombra de fondo para que no se transparente
    g.save(); g.fillStyle = '#152c27'; A.poli(g, hilo([[cx, top], [cx + 60, 212], [cx + 104, 382], [cx + 134, 548], [cx + 150, 664], [cx, 694], [cx - 150, 664], [cx - 134, 548], [cx - 104, 382], [cx - 60, 212]])); g.fill(); g.restore();
    const rama = (x, y, a, l, luz) => { for (let k = 0; k < 9; k++) { const t = k / 8, px = x + Math.cos(a) * l * t, py = y + Math.sin(a) * l * t + t * t * 7; for (const s of [-1, 1]) { const b = a + s * (.95 - t * .5), q = l * .26 * (1.15 - t * .7), v = .55 + luz * .75 + rnd() * .3 - (s > 0 ? .16 : 0); brush(g, px, py, px + Math.cos(b) * q, py + Math.sin(b) * q + 3, 2.2, `rgb(${46 * v + luz * 34 | 0},${98 * v + luz * 12 | 0},${66 * v | 0})`, .92); } } };
    // ramas oscuras en la orilla y abajo, para que el árbol termine en picos y no en un corte
    for (let i = 0; i < 46; i++) { const s = i / 45 * 2 - 1; for (const q of [0, 1]) rama(cx + s * (150 - q * 26) + (rnd() - .5) * 10, 672 - Math.abs(s) * 14 - q * 24 + rnd() * 10, Math.PI / 2 - s * .95 + (rnd() - .5) * .3, 58 + rnd() * 26, -.3); }
    for (let i = 0; i < 26; i++) for (const s of [-1, 1]) { const y = 240 + i * 17; rama(cx + s * an(y) * .56, y, Math.PI / 2 - s * (1 + rnd() * .25), 34 + an(y) * .24, -.28); }
    for (let f = 0; f < 25; f++) { const y = top + 14 + (base - top - 30) * f / 24, w = an(y), n = Math.max(3, Math.round(w / 13)); for (let k = 0; k <= n; k++) { const s = (k / n) * 2 - 1, x = cx + s * w * .58, a = Math.PI / 2 - s * 1.02 + (rnd() - .5) * .3, luz = Math.max(0, .5 + s * .5) * (.55 + rnd() * .5); rama(x, y + Math.abs(s) * -6, a, 24 + w * .24 + rnd() * 9, luz); } }
    g.save(); g.globalCompositeOperation = 'source-atop'; for (let i = 0; i < 26; i++) mancha(g, cx - 40 - rnd() * 130, 240 + rnd() * 450, 40, 60, '12,20,70', .16); mancha(g, cx + 210, 600, 210, 300, '255,160,80', .3); mancha(g, cx - 190, 570, 150, 310, '16,24,84', .4); g.restore();
    const luces = [], onda = [];
    for (let s = 0; s < 6; s++) { const y0 = 164 + s * 89, w = an(y0 + 26) * .86, d = hilo([[cx - w, y0 + 8], [cx - w * .45, y0 + 44], [cx + w * .2, y0 + 46], [cx + w * .72, y0 + 18], [cx + w, y0 - 12]], false); onda.push(d); raya(g, d.filter((_, i) => i % 8 === 0), 7.6, { a: .95, col: s % 2 ? '#a3303f' : '#d6ab4c', punta: .06, corte: 0 }); raya(g, d.filter((_, i) => i % 8 === 0).map(([x, y]) => [x, y - 2]), 1.8, { a: .7, col: s % 2 ? '#e88a86' : '#fff0b8', punta: .06 }); }
    const cols = ['#a3303f', '#d9a93e', '#f1e6d2', '#33497c', '#b8323a', '#d9a93e']; for (let i = 0; i < 54; i++) { const f = (i + rnd() * .6) / 54, y = top + 74 + f * (base - top - 74), w = an(y) * .9, x = cx + Math.sin(i * 2.4) * w * (.3 + rnd() * .66), r = 6 + f * 5 + rnd() * 2.6; line(g, x, y - r - 6, x, y - r, .8, .7); bauble(g, x, y, r, cols[i % 6]); }
    for (let i = 0; i < 74; i++) { const f = i / 74, y = top + 40 + f * (base - top - 40), w = an(y) * .95, x = cx + Math.sin(i * 1.93 + 1) * w * (.2 + rnd() * .8); bulb(g, x, y, 2.4); luces.push([x, y]); }
    for (const [x, y] of [[cx - 70, 306], [cx + 62, 430], [cx - 104, 556], [cx + 118, 612], [cx + 14, 234]]) A.mono(g, x, y, .62, '#a3303f');
    { const st = []; for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 14 : 33; st.push([cx + Math.cos(a) * r, 44 + Math.sin(a) * r, 1]); } glow(g, cx, 44, 74, '255,214,130', .7); agua(g, hilo(st), '#e3b84c', { l: [.6, .3], hi: .7, sh: .35, light: '255,246,200', ink: .8, gran: false }); for (let i = 0; i < 5; i++) { const a = -Math.PI / 2 + i * Math.PI * .4; line(g, cx, 44, cx + Math.cos(a) * 30, 44 + Math.sin(a) * 30, .8, .4); } }
    A.grain(g, W, H, .22); c.luces = luces; return c;
  };

  /* ---------- Piso y alfombra (vistos desde arriba; la escena los acuesta) ---------- */
  A.pisoSala = () => {
    A.seed(861); const W = 2000, H = 1300, [c, g] = cv(W, H, 1.05); g.fillStyle = '#5a3a28'; g.fillRect(0, 0, W, H);
    for (let k = 0; k < W / 50; k++) { const x = k * 50; let y = -rnd() * 300; while (y < H) { const l = 280 + rnd() * 320, col = ['#6b4630', '#5f3d2a', '#754e36', '#583724', '#694329'][Math.floor(rnd() * 5)]; g.fillStyle = col; g.fillRect(x, y, 50, l); for (let q = 0; q < 7; q++) { const a = x + 4 + rnd() * 42; brush(g, a, y + rnd() * l * .5, a + (rnd() - .5) * 5, y + l * (.5 + rnd() * .5), .8 + rnd() * 2, rnd() < .5 ? '#8a6044' : '#3f2618', .24); } line(g, x, y, x + 50, y, 1, .6); y += l; } line(g, x, 0, x, H, 1.1, .6); }
    for (let i = 0; i < 80; i++) mancha(g, rnd() * W, rnd() * H, 60 + rnd() * 160, 50 + rnd() * 120, i % 2 ? '200,140,96' : '24,16,54', i % 2 ? .1 : .16);
    mancha(g, 1000, 60, 620, 560, '255,150,70', .5); mancha(g, 1000, 40, 300, 260, '255,190,100', .4); for (const x of [0, W]) mancha(g, x, 700, 560, 900, '14,16,62', .62); mancha(g, 1000, H, 1200, 420, '14,16,62', .5); { const d = g.createLinearGradient(0, 0, 0, 40); d.addColorStop(0, 'rgba(10,8,34,.6)'); d.addColorStop(1, 'rgba(10,8,34,0)'); g.fillStyle = d; g.fillRect(0, 0, W, 40); }
    // piedra del hogar
    vol(g, R(752, 40, 496, 112), '#8d8590', { poly: true, l: [.5, 0], sh: .35, hi: .6, light: '255,190,120', ink: .8 }); for (const x of [876, 1000, 1124]) sketch(g, [[x, 40], [x, 152]], .9, 2, .6);
    A.grain(g, W, H, .22); return c;
  };
  A.alfombra = () => {
    A.seed(863); const W = 1000, H = 600, [c, g] = cv(W, H, 1.5), f = 22; for (const x of [0, W - f]) for (let y = 8; y < H - 8; y += 5.4) raya(g, x ? [[W - f, y], [W - 4, y + (rnd() - .5) * 7]] : [[f, y], [4, y + (rnd() - .5) * 7]], 2.2, { a: .95, col: '#d9c9a6' });
    const cap = (e, col, o) => vol(g, R(f + e, 4 + e, W - 2 * f - 2 * e, H - 8 - 2 * e), col, { poly: true, l: [.5, 0], sh: .35, hi: .3, light: '255,190,130', edge: true, ink: .3, ...o });
    cap(0, '#24386b'); cap(16, '#d8c39a', { hi: .2 }); cap(24, '#7a1f30'); cap(66, '#d8c39a', { hi: .2 }); cap(74, '#24386b'); cap(92, '#8a2635');
    const flor = (x, y, k, a = '#d8b45c', b = '#f1e6d2') => { for (let i = 0; i < 6; i++) { const t = i / 6 * 6.28; dab(g, x + Math.cos(t) * 7 * k, y + Math.sin(t) * 7 * k, 5 * k, 3 * k, a, .95, t); } dab(g, x, y, 3.6 * k, 3.6 * k, b, 1); };
    for (let k = 0; k < 21; k++) { const x = f + 48 + k * (W - 2 * f - 96) / 20; for (const y of [50, H - 50]) { flor(x, y, 1, k % 2 ? '#d8b45c' : '#6f8f6a'); if (k < 20) raya(g, [[x + 12, y], [x + 22, y - 7], [x + 32, y]], 1.6, { a: .8, col: '#d8c39a' }); } } for (let k = 1; k < 12; k++) { const y = 50 + k * (H - 100) / 12; for (const x of [f + 46, W - f - 46]) flor(x, y, 1, k % 2 ? '#d8b45c' : '#6f8f6a'); }
    const cx = W / 2, cy = H / 2; for (const [r, col] of [[1, '#24386b'], [.86, '#d8b45c'], [.8, '#2f5a45'], [.52, '#d8c39a'], [.47, '#7a1f30']]) { const p = []; for (let i = 0; i < 32; i++) { const t = i / 32 * 6.28, q = 1 + .1 * Math.cos(t * 8); p.push([cx + Math.cos(t) * 232 * r * q, cy + Math.sin(t) * 124 * r * q]); } agua(g, hilo(p), col, { sh: .15, hi: .15, ink: .35, amp: .5 }); }
    for (let i = 0; i < 16; i++) { const t = i / 16 * 6.28; flor(cx + Math.cos(t) * 154, cy + Math.sin(t) * 82, .9, '#d8b45c'); } flor(cx, cy, 3.4); for (const sx of [-1, 1]) for (const sy of [-1, 1]) for (let k = 0; k < 5; k++) { const x = cx + sx * (292 + (k % 3) * 44), y = cy + sy * (70 + Math.floor(k / 3) * 60 + (k % 2) * 26); flor(x, y, 1.1, k % 2 ? '#d8b45c' : '#7a93b8'); raya(g, [[x - 20 * sx, y + 10 * sy], [x - 8 * sx, y + 3 * sy], [x + 14 * sx, y + 16 * sy]], 1.6, { a: .7, col: '#6f8f6a' }); }
    for (let i = 0; i < 1500; i++) { const x = f + rnd() * (W - 2 * f), y = 6 + rnd() * (H - 12); line(g, x, y, x + rnd() * 1.4, y + 3 + rnd() * 3, .6, .22, i % 2 ? '#12183e' : '#e8cfa6'); }
    A.grain(g, W, H, .28); return c;
  };
})();
