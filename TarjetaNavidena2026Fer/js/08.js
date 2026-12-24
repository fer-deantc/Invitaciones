/* =========================================================
   pinturas-sobre.js — la pared y el piso del recibidor, el sobre
   con su lacre, la nota con la indicación y la postal.
   ========================================================= */
(function () {
  'use strict';
  const P = window.TARJETA, A = P.paint, K = A.K;
  const { cv, rnd, line, dab, brush, glow, vol, sketch, bauble, bulb, grain, path, agua, pluma, velo, mancha, dentro, tablero, laton, rect: R } = A;
  const T = () => window.NAVIDAD;

  /* ---------- Guirnalda con el follaje de la posada ---------- */
  A.guirnalda = (g, pts, o = {}) => {
    const e = o.e || 1, q = A.pts(pts, 5.4 * e), luces = [], cada = o.cada || 4;
    if (o.sombra !== false) for (const [x, y] of q) dab(g, x + 4 * e, y + 7 * e, 11 * e, 5 * e, 'rgba(40,40,70,.1)', 1);
    for (const [x, y] of q) for (let k = 0; k < 7; k++) { const luz = rnd() < .45; dab(g, x + (rnd() - .5) * 18 * e, y + (rnd() - .5) * 14 * e, 7.6 * e, 3 * e, luz ? (rnd() < .5 ? '#6d9a45' : '#5a8a3c') : (rnd() < .5 ? '#2f5a2c' : '#24482a'), .92, rnd() * 3); }
    for (let i = 0; i < q.length; i += 3) { const [x, y] = q[i], a = rnd() * 6.3; line(g, x, y, x + Math.cos(a) * 9 * e, y + Math.sin(a) * 7 * e, .5 * e, .4); }
    for (let i = 2; i < q.length; i += cada * 2) bauble(g, q[i][0] + (rnd() - .5) * 6 * e, q[i][1] + 5 * e, 4.8 * e, (i / cada) % 4 < 2 ? '#d9a93e' : '#b8323a');
    for (let i = 4; i < q.length; i += cada) { const x = q[i][0] + (rnd() - .5) * 8 * e, y = q[i][1] + (rnd() - .5) * 6 * e; bulb(g, x, y, 1.7 * e); luces.push([x, y]); }
    return luces;
  };

  /* ---------- Pared del recibidor ---------- */
  // misma escala que la puerta (320 = 1 m); la puerta va centrada y se ve por el hueco
  A.PARED = { W: 2240, H: 1120, cx: 1120, dy: 136 };
  A.pared = () => {
    A.seed(521); const { W, H, cx, dy } = A.PARED, [c, g] = cv(W, H, 1.2), by = 800;
    const wg = g.createRadialGradient(cx, 400, 100, cx, 460, 1250); wg.addColorStop(0, '#f9ebce'); wg.addColorStop(.5, '#eaddc4'); wg.addColorStop(1, '#b9b3ad'); g.fillStyle = wg; g.fillRect(0, 0, W, H);
    for (let x = 22; x < W; x += 76) { g.save(); g.globalAlpha = .2; g.fillStyle = '#cdb98e'; path(g, R(x, -10, 38, by + 10), 2.4); g.fill(); g.restore(); line(g, x, 0, x + (rnd() - .5) * 2, by, .45, .16, '#8a7550'); line(g, x + 38, 0, x + 38 + (rnd() - .5) * 2, by, .45, .16, '#8a7550'); }
    for (let i = 0; i < 110; i++) mancha(g, rnd() * W, rnd() * by, 60 + rnd() * 170, 40 + rnd() * 110, i % 3 ? '255,248,228' : '150,132,120', i % 3 ? .24 : .07, rnd() * 3);
    // luz de la lámpara sobre la pared
    mancha(g, 1566, 640, 330, 380, '255,226,160', .6);
    // moldura del techo
    vol(g, R(-10, -6, W + 20, 40), '#f1e6d1', { poly: true, sh: .2, gran: false }); sketch(g, [[0, 34], [W, 34]], .6, 2, .5); brush(g, 0, 40, W, 40, 6, 'rgba(90,90,120,.25)', .8);
    // lambrín
    const lg = g.createLinearGradient(0, by, 0, H); lg.addColorStop(0, '#f2e8d4'); lg.addColorStop(1, '#cfc8c0'); g.fillStyle = lg; g.fillRect(0, by, W, H - by);
    for (let x = 34; x < W - 60; x += 172) tablero(g, x, by + 40, 142, 206, '#eadfc9', { b: 8, sh: .24, hi: .3 });
    vol(g, R(-10, by - 10, W + 20, 24), '#f4ead7', { poly: true, l: [.5, 0], sh: .25, gran: false }); sketch(g, [[0, by - 10], [W, by - 10]], .6, 2, .55); sketch(g, [[0, by + 14], [W, by + 14]], .6, 2, .55); brush(g, 0, by + 20, W, by + 20, 5, 'rgba(80,80,115,.3)', .8);
    vol(g, R(-10, H - 50, W + 20, 60), '#efe4cf', { poly: true, l: [.5, 0], sh: .35, gran: false }); sketch(g, [[0, H - 50], [W, H - 50]], .7, 2, .6); line(g, 0, H - 40, W, H - 40, .5, .4);

    /* perchero: abrigo camel y bufanda escocesa */
    mancha(g, 612, 700, 130, 230, '40,44,90', .28);
    vol(g, R(470, 548, 276, 32), '#8a5a34', { poly: true, l: [.3, .1], sh: .45, ink: .7 }); for (let k = 0; k < 6; k++) line(g, 474, 552 + k * 4.6, 742, 552 + k * 4.6 + (rnd() - .5) * 3, .5, .25, '#4a2c16');
    for (const x of [512, 608, 704]) { g.save(); g.strokeStyle = '#a87a22'; g.lineWidth = 5; g.beginPath(); g.moveTo(x, 562); g.quadraticCurveTo(x, 584, x + 10, 580); g.stroke(); g.strokeStyle = '#ffeeb8'; g.lineWidth = 1.4; g.stroke(); g.restore(); dab(g, x, 562, 5, 5, '#cf9f3f', 1); }
    agua(g, 'M566 604 C540 622 526 688 520 770 L514 858 C524 868 544 868 552 860 L570 730 Z', '#a9794a', { sh: .6, hi: .2, ink: .6 });
    agua(g, 'M650 604 C676 622 688 688 694 770 L700 858 C690 868 670 868 662 860 L646 730 Z', '#a9794a', { sh: .7, hi: .15, ink: .6 });
    agua(g, 'M608 574 C590 576 572 590 562 610 C546 664 540 730 536 800 L528 952 C566 968 650 968 688 952 L680 800 C676 730 670 664 654 610 C644 590 626 576 608 574 Z', '#c79a64', { l: [.25, .15], sh: .55, hi: .4, ink: .75, iw: 1.2 });
    dentro(g, 'M608 574 C590 576 572 590 562 610 C546 664 540 730 536 800 L528 952 C566 968 650 968 688 952 L680 800 C676 730 670 664 654 610 C644 590 626 576 608 574 Z', () => { velo(g, 'M612 640 C616 740 616 860 622 970 L700 970 L690 700 L650 600 Z', '#6a4522', .22); for (const [x, y] of [[596, 740], [596, 800], [596, 860]]) { dab(g, x, y, 5, 5, '#5a3a1e', 1); dab(g, x - 1.4, y - 1.4, 1.4, 1.4, '#e8c998', .9); } });
    pluma(g, 'M612 636 C614 740 614 860 618 958', 1.1, { a: .6 });
    agua(g, 'M608 578 C594 582 580 594 572 610 L560 668 L588 654 L612 706 Z', '#b98a55', { sh: .4, ink: .7 }); agua(g, 'M608 578 C624 582 638 594 646 610 L656 668 L630 654 L612 706 Z', '#a9794a', { sh: .5, ink: .7 });
    pluma(g, 'M548 842 L586 836', 1, { a: .5 }); pluma(g, 'M636 836 L676 842', 1, { a: .5 });
    const buf = (d, col) => { agua(g, d, col, { sh: .5, hi: .3, ink: .7 }); dentro(g, d, () => { for (let k = 0; k < 12; k++) line(g, 680, 588 + k * 24, 744, 592 + k * 24, 2.2, .4, '#1f4d35'); for (const x of [692, 706, 722]) line(g, x, 580, x + 2, 880, 2, .45, '#d9a93e'); }); };
    buf('M704 572 C716 578 726 596 728 620 L736 806 L708 808 L702 620 Z', '#7d1e2e'); buf('M704 572 C692 578 686 596 686 620 L682 846 L712 850 L714 620 Z', '#943040');
    for (let k = 0; k < 8; k++) line(g, 684 + k * 3.8, 848, 683 + k * 3.9, 866, 1.3, .8, '#943040');

    /* consola con lámpara, arbolito y espejo */
    mancha(g, 1650, 560, 130, 150, '60,50,70', .25);
    agua(g, A.arco(1656, 540, 86, 112, 0, Math.PI * 2, 40), '#c79a3c', { l: [.25, .1], sh: .5, hi: .6, ink: .75 });
    { const m = A.arco(1656, 540, 70, 95, 0, Math.PI * 2, 40), mg = g.createLinearGradient(1586, 440, 1726, 640); mg.addColorStop(0, '#e9eef6'); mg.addColorStop(.5, '#b9c4d8'); mg.addColorStop(1, '#e6d3ae'); g.save(); path(g, m, .4); g.clip(); g.fillStyle = mg; g.fillRect(1570, 430, 180, 230); for (let k = 0; k < 5; k++) brush(g, 1576 + k * 30, 640, 1640 + k * 30, 440, 6 + rnd() * 12, '#ffffff', .2); mancha(g, 1600, 640, 90, 90, '255,220,150', .7); g.restore(); sketch(g, [...m, m[0]], .7, 2, .6); }
    for (const x of [1512, 1764]) agua(g, `M${x - 9} 892 L${x + 9} 892 L${x + 5} 1112 L${x - 5} 1112 Z`, '#7a4a28', { sh: .5, ink: .7 });
    mancha(g, 1640, 1000, 160, 70, '40,40,70', .18);
    agua(g, 'M1496 862 L1782 862 L1782 898 L1496 898 Z', '#8a5631', { l: [.25, 0], sh: .5, ink: .7 }); for (const x of [1560, 1718]) { dab(g, x, 881, 4.4, 4.4, '#cf9f3f', 1); dab(g, x - 1.2, 879.6, 1.4, 1.4, '#fff3c4', 1); }
    pluma(g, 'M1638 864 L1638 897', .9, { a: .5 });
    agua(g, 'M1484 846 L1794 846 L1794 863 L1484 863 Z', '#a8703f', { l: [.25, 0], sh: .4, hi: .5, ink: .8, iw: 1.1 });
    // lámpara de latón con pantalla crema
    agua(g, 'M1540 846 C1540 838 1552 836 1558 834 C1552 822 1546 806 1548 792 C1550 778 1560 772 1562 760 L1572 760 C1574 772 1584 778 1586 792 C1588 806 1582 822 1576 834 C1582 836 1594 838 1594 846 Z', '#c99a3a', { l: [.25, .2], sh: .55, hi: .7, ink: .75 });
    agua(g, 'M1536 652 L1598 652 L1628 764 C1600 772 1534 772 1506 764 Z', '#f6dfae', { l: [.45, .7], sh: .12, hi: .8, light: '255,246,206', ink: .7 }); for (let k = 1; k < 7; k++) pluma(g, `M${1536 + k * 8.8} 654 L${1506 + k * 17.4} 766`, .5, { a: .25 });
    // libros y arbolito
    agua(g, 'M1604 832 L1660 832 L1660 846 L1604 846 Z', '#1f4d35', { sh: .4, ink: .7 }); agua(g, 'M1608 818 L1656 818 L1656 832 L1608 832 Z', '#7d1e2e', { sh: .4, ink: .7 }); line(g, 1612, 825, 1652, 825, 1, .7, '#d9a93e');
    agua(g, 'M1688 812 L1736 812 L1730 846 L1694 846 Z', '#a3303f', { sh: .5, ink: .75 }); brush(g, 1687, 813, 1737, 813, 5, '#d9a93e', .95);
    for (let i = 0; i < 15; i++) { const t = i / 14, y = 700 + t * 106, w = 4 + t * 38; for (let k = 0; k < 9; k++) { const s = k % 2 ? 1 : -1, dx = s * rnd() * w; dab(g, 1712 + dx, y + Math.abs(dx) / w * 6, 4 + rnd() * w * .22, 2.4 + rnd() * 2.4, s < 0 ? (rnd() < .5 ? '#6d9a45' : '#4f7f3c') : (rnd() < .5 ? '#2f5a2c' : '#24482a'), .85, s * (.3 + rnd() * .4)); } }
    for (let i = 0; i < 14; i++) { const y = 718 + rnd() * 84, w = (y - 700) / 106 * 34; (i % 2 ? bauble : bulb)(g, 1712 + (rnd() * 2 - 1) * w, y, i % 2 ? 3 : 1.4, i % 4 === 1 ? '#d9a93e' : i % 2 ? '#b8323a' : undefined); }
    { const st = []; for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 4 : 10; st.push([1712 + Math.cos(a) * r, 692 + Math.sin(a) * r]); } A.loose(g, st, '#f1c453', 1); sketch(g, st, .6, 1, .7, true); }

    /* sombra que echa el marco de la puerta y el hueco por donde se ve */
    for (const x of [cx - 288, cx + 288]) mancha(g, x, 760, 40, 420, '50,50,90', .3);
    g.save(); g.globalCompositeOperation = 'destination-out'; g.beginPath(); g.ellipse(cx, 278 + dy, 252, 168, 0, Math.PI, 0); g.lineTo(cx + 274, 278 + dy); g.lineTo(cx + 274, H + 4); g.lineTo(cx - 274, H + 4); g.lineTo(cx - 274, 278 + dy); g.closePath(); g.fill(); g.restore();
    grain(g, W, H, .28); return c;
  };

  /* ---------- Piso de duela con tapete ---------- */
  // x a lo ancho, y se aleja de la puerta; se pinta dos veces (todo, y de cerca con más resolución)
  A.PISO = { W: 2240, H: 1280, cx: 1120, cerca: [800, 40, 640, 560] };
  const duela = (g) => {
    const { W, H, cx } = A.PISO; A.seed(531);
    g.fillStyle = '#a8703f'; g.fillRect(0, 0, W, H);
    for (let x = -10, i = 0; x < W; i++) {
      const w = 50 + rnd() * 10; let y = -rnd() * 500;
      while (y < H) {
        const h = 420 + rnd() * 420, col = A.mixHex('#c18a55', '#87572f', rnd() * .8), lg = g.createLinearGradient(x, 0, x + w, 0); lg.addColorStop(0, A.shade(col, 1.1)); lg.addColorStop(1, A.shade(col, .88)); g.fillStyle = lg; g.fillRect(x, y, w, h);
        for (let k = 0; k < 9; k++) { const vx = x + 4 + rnd() * (w - 8), s = rnd() * 6.3, q = []; for (let t = 0; t <= 12; t++) q.push([vx + Math.sin(t * .8 + s) * 2.2, y + h * t / 12]); pluma(g, q, .5 + rnd() * .8, { col: rnd() < .6 ? '#6b3f20' : '#e2b27c', a: .2 + rnd() * .2, corte: .3 }); }
        if (rnd() < .45) { const nx = x + w * (.3 + rnd() * .4), ny = y + h * rnd(); for (let r = 7; r > 1; r -= 1.7) { g.save(); g.strokeStyle = '#5a3418'; g.globalAlpha = .4; g.lineWidth = .7; g.beginPath(); g.ellipse(nx, ny, r * .7, r * 1.6, 0, 0, 6.3); g.stroke(); g.restore(); } dab(g, nx, ny, 1.4, 3, '#4a2812', .7); }
        line(g, x, y, x + w, y, 1, .6, '#3c2212'); dab(g, x + 7, y + 6, 1.1, 1.1, '#3c2212', .7); dab(g, x + w - 7, y + 6, 1.1, 1.1, '#3c2212', .7);
        y += h;
      }
      line(g, x, 0, x + (rnd() - .5), H, 1.4, .55, '#3c2212'); line(g, x + 1.6, 0, x + 1.6, H, .7, .3, '#f0c794'); x += w;
    }
    for (let i = 0; i < 70; i++) mancha(g, rnd() * W, rnd() * H, 60 + rnd() * 180, 40 + rnd() * 120, rnd() < .5 ? '255,222,170' : '40,34,80', .13, rnd() * 3);
    // luz: la lámpara calienta el centro; por los vidrios laterales entra la hora azul
    mancha(g, cx + 40, 420, 760, 560, '255,214,150', .42);
    for (const s of [-1, 1]) for (let k = 0; k < 3; k++) { const q = [[cx + s * (206 + k * 5), 0], [cx + s * (268 - k * 5), 0], [cx + s * (384 - k * 9), 500], [cx + s * (276 + k * 9), 500]], lg = g.createLinearGradient(0, 60, 0, 480); lg.addColorStop(0, 'rgba(176,200,246,.13)'); lg.addColorStop(.5, 'rgba(176,200,246,.07)'); lg.addColorStop(1, 'rgba(176,200,246,0)'); g.fillStyle = lg; path(g, q, 2); g.fill(); }
    const og = g.createRadialGradient(cx, 460, 380, cx, 520, 1250); og.addColorStop(0, 'rgba(34,26,62,0)'); og.addColorStop(1, 'rgba(34,26,62,.62)'); g.fillStyle = og; g.fillRect(0, 0, W, H);
    const pg = g.createLinearGradient(0, 0, 0, 70); pg.addColorStop(0, 'rgba(24,20,50,.62)'); pg.addColorStop(1, 'rgba(24,20,50,0)'); g.fillStyle = pg; g.fillRect(0, 0, W, 70);
    // tapete verde con greca dorada
    const x0 = cx - 212, y0 = 118, w = 424, h = 268;
    mancha(g, cx + 8, y0 + h / 2 + 10, w * .62, h * .66, '20,14,40', .55);
    agua(g, R(x0, y0, w, h), '#214f38', { amp: 1.2, l: [.3, .2], sh: .4, hi: .22, ink: .7, iw: 1.2, gran: false });
    dentro(g, R(x0, y0, w, h), () => {
      for (let i = 0; i < 2600; i++) { const x = x0 + rnd() * w, y = y0 + rnd() * h, l = 3 + rnd() * 4; line(g, x, y, x + (rnd() - .5) * 2, y + l, .6, .2 + rnd() * .2, rnd() < .5 ? '#0f2f20' : '#5f9470'); }
      const cenefa = (m, a, col) => { const q = R(x0 + m, y0 + m, w - 2 * m, h - 2 * m); pluma(g, [...q, q[0]], a, { col, a: .92, punta: 0, corte: 0 }); };
      cenefa(17, 5, '#d0a03a'); cenefa(27, 2.6, '#8d2634'); cenefa(37, 1.4, '#e6c778');
      for (let k = 0; k < 24; k++) for (const y of [y0 + 27, y0 + h - 27]) dab(g, x0 + 33 + k * (w - 66) / 23, y, 2.2, 2.2, '#f0d68c', .9);
      for (let k = 1; k < 14; k++) for (const x of [x0 + 27, x0 + w - 27]) dab(g, x, y0 + 27 + k * (h - 54) / 14, 2.2, 2.2, '#f0d68c', .9);
    });
    for (let k = 0; k < 66; k++) for (const s of [0, 1]) { const y = y0 + 3 + k * (h - 6) / 65; line(g, s ? x0 + w : x0, y, (s ? x0 + w : x0) + (s ? 1 : -1) * (13 + rnd() * 4), y + (rnd() - .5) * 4, 1.6, .85, rnd() < .5 ? '#e2cfa0' : '#c9b27c'); }
  };
  A.piso = () => { const { W, H } = A.PISO, [c, g] = cv(W, H, 1.1); duela(g); grain(g, W, H, .28); return c; };
  A.pisoCerca = () => { const [x, y, w, h] = A.PISO.cerca, [c, g] = cv(w, h, 3.4); g.save(); g.translate(-x, -y); duela(g); g.restore(); grain(g, w, h, .3); return c; };

  /* ---------- El sobre ---------- */
  const PAPEL = '#f4ebd8'; A.SOBRE = { W: 900, H: 600, tapa: 392 };
  const V = 'M0 0 L418 318 C438 333 462 333 482 318 L900 0 L900 600 L0 600 Z';
  const fibras = (g, w, h, n) => { for (let i = 0; i < n; i++) { const x = rnd() * w, y = rnd() * h, a = rnd() * 6.3; line(g, x, y, x + Math.cos(a) * 9, y + Math.sin(a) * 9, .5, .12, '#8a7550'); } };
  // forro azul de la hora azul, con estrellas doradas
  const forro = (g, w, h) => {
    const lg = g.createLinearGradient(0, 0, w * .3, h); lg.addColorStop(0, '#2a4a8a'); lg.addColorStop(1, '#16295a'); g.fillStyle = lg; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 70; i++) dab(g, rnd() * w, rnd() * h, 30 + rnd() * 70, 20 + rnd() * 50, rnd() < .5 ? 'rgba(110,150,220,.1)' : 'rgba(8,16,50,.12)', 1, rnd() * 3);
    for (let f = 0, y = 26; y < h; y += 46, f++) for (let x = f % 2 ? 58 : 22; x < w; x += 72) { const s = 5 + rnd() * 3.4, st = []; for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4 + .2, r = i % 2 ? s * .34 : s; st.push([x + Math.cos(a) * r, y + Math.sin(a) * r]); } A.loose(g, st, '#e8c05a', 1); dab(g, x + 30, y + 18, 1.3, 1.3, '#e8c05a', .8); }
  };
  A.sobreAtras = () => {
    A.seed(541); const { W, H } = A.SOBRE, [c, g] = cv(W, H, 1.8);
    agua(g, R(2, 2, W - 4, H - 4), '#e6dbc4', { sh: .3, ink: .7, iw: 1.8, amp: 1 }); dentro(g, R(16, 14, W - 32, H - 28), () => forro(g, W, H));
    const s = g.createLinearGradient(0, 120, 0, 420); s.addColorStop(0, 'rgba(8,12,36,0)'); s.addColorStop(1, 'rgba(8,12,36,.55)'); g.fillStyle = s; g.fillRect(16, 14, W - 32, H - 28);
    grain(g, W, H, .28); return c;
  };
  A.sobreFrente = () => {
    A.seed(543); const { W, H } = A.SOBRE, [c, g] = cv(W, H, 1.8);
    // los dos lados y, encima, el doblez de abajo
    for (const s of [0, 1]) { const q = A.tr('M0 0 L418 318 C430 328 430 340 420 350 L0 600 Z', s ? W : 0, 0, s ? -1 : 1, 1); agua(g, q, PAPEL, { l: s ? [.2, .2] : [.2, .3], sh: s ? .34 : .2, hi: .35, ink: .7, iw: 1.8, amp: 1, r: .9 }); }
    for (let k = 0; k < 3; k++) velo(g, 'M0 590 L416 290 C438 274 462 274 484 290 L900 590 L900 600 L0 600 Z', '#5a5878', .07, { amp: 4 });
    agua(g, 'M0 600 L420 306 C440 292 460 292 480 306 L900 600 Z', '#f7efde', { l: [.3, .7], sh: .24, hi: .5, ink: .75, iw: 1.9, amp: 1, r: .9 });
    velo(g, 'M0 600 L300 390 L420 306 C440 292 460 292 480 306 L560 362 L450 420 Z', '#fffaf0', .3, { amp: 3 });
    dentro(g, V, () => fibras(g, W, H, 260));
    sketch(g, [[2, 2], [2, 598], [898, 598], [898, 2]], 1.6, 2, .7);
    grain(g, W, H, .3); return c;
  };
  A.solapa = (dentroF) => {
    A.seed(547); const W = 900, H = 400, [c, g] = cv(W, H, 1.8), d = 'M2 2 L898 2 L486 372 C464 392 436 392 414 372 Z';
    if (dentroF) { agua(g, d, '#e9dfca', { sh: .3, ink: .7, iw: 1.8 }); dentro(g, 'M38 12 L862 12 L474 358 C460 370 440 370 426 358 Z', () => forro(g, W, H)); }
    else {
      agua(g, d, '#f8f0df', { l: [.35, .12], sh: .3, hi: .6, ink: .8, iw: 2, amp: 1, r: .9 }); dentro(g, d, () => fibras(g, W, H, 130));
      brush(g, 40, 22, 420, 362, 3, 'rgba(255,253,245,.8)', .7); velo(g, 'M898 2 L486 372 C478 380 468 385 458 387 L860 2 Z', '#6d6a86', .16);
    }
    grain(g, W, H, .3); return c;
  };
  /* ---------- La "A" de Abac ----------
     El trazo sale del ícono: las dos piernas y, al centro, el lente de cristal. (x, y) es su centro; h, su altura. */
  const PIERNAS = 'M582.4 155.8 L441.7 155.8 L243 725.8 L368.3 725.8 L411.2 587.5 L438.9 498.3 L510.9 266.4 L513.2 266.4 L585 498.3 L612.7 587.5 L655.5 725.8 L781 725.8 Z',
    LENTE = 'M553.2 559.7 C547.9 542.2 541.8 526.1 534.8 511.6 C527.8 497.1 520.2 485.0 512.1 475.4 C503.9 485.0 496.3 497.1 489.3 511.6 C482.3 526.1 476.2 542.2 470.9 559.7 C465.7 577.3 461.6 595.7 458.7 614.8 C455.7 633.9 454.3 652.8 454.3 671.4 C454.3 690.1 455.7 708.8 458.7 727.9 C461.6 747.0 465.7 765.4 470.9 783.1 C476.2 800.7 482.3 816.8 489.3 831.4 C496.3 846.0 503.9 858.1 512.1 867.8 C520.2 858.1 527.8 846.0 534.8 831.4 C541.8 816.8 547.9 800.7 553.2 783.1 C558.4 765.4 562.5 747.0 565.5 727.9 C568.4 708.8 569.8 690.0 569.8 671.4 C569.8 652.9 568.4 633.9 565.5 614.8 C562.5 595.7 558.5 577.3 553.2 559.7 Z';
  const letraA = (x, y, h) => { const e = h / 720; return [PIERNAS, LENTE].map(d => A.tr(d, x - 512 * e, y - 515.8 * e, e)); };
  // impresa en azul, con el lente transparente
  A.abac = (g, x, y, h) => {
    const [p, l] = letraA(x, y, h), k = h / 88; velo(g, p.map(([u, v]) => [u + 1.6 * k, v + 2 * k]), '#6d6a86', .2);
    agua(g, p, '#2f7fd6', { l: [.35, .1], sh: .42, hi: .4, light: '150,208,255', amp: .3, ew: .7, ink: .55, iw: .7 * k, gran: false, velos: 3 });
    velo(g, l, '#8fc0f2', .9, { amp: .2 }); dentro(g, l, () => { mancha(g, x - 3 * k, y + 8 * k, 5 * k, 24 * k, '255,255,255', .7); mancha(g, x + 5 * k, y + 28 * k, 8 * k, 24 * k, '30,84,180', .5); }); pluma(g, [...l, l[0]], .7 * k, { a: .5, punta: 0, corte: .2, amp: .2, col: '#1c3f86' });
  };
  A.lacre = () => {
    A.seed(551); const W = 190, H = 190, [c, g] = cv(W, H, 3), q = []; for (let i = 0; i < 40; i++) { const a = i / 40 * 6.283; q.push([95 + Math.cos(a) * (76 + Math.sin(a * 3 + 1) * 4 + Math.sin(a * 7) * 2.4), 95 + Math.sin(a) * (74 + Math.cos(a * 4) * 4 + rnd() * 2)]); }
    dab(g, 100, 103, 78, 76, 'rgba(60,20,24,.4)', 1); A.wv(g, q, '#9c1f2d', { l: [.3, .2], sh: .55, hi: .35, ink: .8, iw: 1.2, gran: false });
    dab(g, 95, 95, 55, 54, '#7d1623', .7); sketch(g, [...A.arco(95, 95, 55, 54, 0, 6.283, 34)], 1.3, 2, .55); g.save(); g.strokeStyle = '#d8626c'; g.globalAlpha = .75; g.lineWidth = 2; g.beginPath(); g.ellipse(95, 95.6, 55, 54, 0, .5, 2.6); g.stroke(); g.restore();
    // la "A" de Abac, marcada en la cera: sombra abajo a la derecha, luz arriba a la izquierda
    for (const [k, q] of letraA(95, 97, 80).entries()) for (const [d, col] of [[1.7, 'rgba(56,6,14,.8)'], [-1.2, 'rgba(244,156,160,.9)'], [0, k ? '#c2404e' : '#b02a3a']]) { g.save(); g.fillStyle = col; A.poli(g, q.map(([x, y]) => [x + d, y + d])); g.fill(); g.restore(); }
    dab(g, 58, 50, 17, 6.5, 'rgba(255,220,214,.6)', 1, -.75); dab(g, 41, 72, 4, 7, 'rgba(255,220,214,.4)', 1, .3); grain(g, W, H, .2); return c;
  };
  A.sombraSobre = () => { const [c, g] = cv(256, 192, 1); mancha(g, 128, 96, 128, 96, '20,12,36', .95); return c; };

  /* ---------- La nota con la indicación ---------- */
  A.nota = (hacia = 'izq') => {
    A.seed(557); const W = 480, H = 320, [c, g] = cv(W, H, 2.4), arriba = hacia === 'arriba', b = R(14, 12, 440, 288);
    dab(g, W / 2 + 6, H / 2 + 10, 218, 138, 'rgba(24,14,36,.16)', 1); agua(g, b, '#f7efdc', { l: [.3, .15], sh: .22, hi: .5, ink: .6, iw: 1.4, amp: 1.2, r: .9 }); dentro(g, b, () => fibras(g, W, H, 60));
    for (const [m, a] of [[13, 1.6], [21, .8]]) { const q = R(14 + m, 12 + m, 440 - 2 * m, 288 - 2 * m); pluma(g, [...q, q[0]], a, { a: .8, punta: 0, amp: .8, col: '#2b1f16' }); }
    g.save(); g.textAlign = 'center'; g.fillStyle = '#2b1f16'; g.font = '300 60px "Cormorant", Georgia, serif'; const cx = arriba ? 234 : 246, y0 = arriba ? 176 : 144; g.fillText(T().nota[0], cx, y0); g.font = 'italic 300 60px "Cormorant", Georgia, serif'; g.fillText(T().nota[1], cx, y0 + 60); g.restore();
    if (arriba) { pluma(g, 'M234 122 C230 104 238 88 234 60', 4, { col: '#7a2832', a: .95 }); pluma(g, 'M218 80 C226 72 232 64 234 56 C238 66 244 74 252 80', 4, { col: '#7a2832', a: .95 }); }
    else { pluma(g, 'M320 240 C276 258 220 258 162 246', 4, { col: '#7a2832', a: .95 }); pluma(g, 'M186 226 C176 236 168 242 156 245 C168 250 178 256 188 268', 4, { col: '#7a2832', a: .95 }); }
    grain(g, W, H, .28); return c;
  };

  // tarjetita pegada en la puerta
  A.notaPuerta = () => {
    A.seed(559); const W = 480, H = 210, [c, g] = cv(W, H, 2.4), b = R(28, 36, 424, 146);
    dab(g, W / 2 + 6, H / 2 + 14, 208, 74, 'rgba(24,6,18,.3)', 1); agua(g, b, '#f7efdc', { l: [.3, .15], sh: .22, hi: .5, ink: .6, iw: 1.4, amp: 1.2, r: .9 }); dentro(g, b, () => fibras(g, W, H, 40));
    for (const [m, a] of [[10, 1.6], [17, .8]]) { const q = R(28 + m, 36 + m, 424 - 2 * m, 146 - 2 * m); pluma(g, [...q, q[0]], a, { a: .8, punta: 0, amp: .8, col: '#2b1f16' }); }
    g.save(); g.textAlign = 'center'; g.fillStyle = '#2b1f16'; g.font = '300 62px "Cormorant", Georgia, serif'; g.fillText(T().puerta, W / 2, 128); g.restore();
    // cinta
    g.save(); g.translate(W / 2, 38); g.rotate(-.05); g.globalAlpha = .9; agua(g, R(-46, -15, 92, 30), '#d9c28e', { l: [.4, .2], sh: .16, hi: .4, ink: .45, iw: 1, amp: .8 }); g.restore();
    grain(g, W, H, .28); return c;
  };

  /* ---------- La postal ---------- */
  const TIT = '"Cormorant Upright", Georgia, serif', LET = '"Cormorant", Georgia, serif';
  A.POSTAL = { W: 1500, H: 1000, hueco: [646, 52, 802, 896] };
  A.postal = () => {
    A.seed(561); const { W, H, hueco: [hx, hy, hw, hh] } = A.POSTAL, [c, g] = cv(W, H, 1.7);
    // cartulina crema, con luz arriba a la izquierda
    const lg = g.createLinearGradient(0, 0, W, H); lg.addColorStop(0, '#fbf5e6'); lg.addColorStop(.6, '#f4ebd6'); lg.addColorStop(1, '#e9dec7'); g.fillStyle = lg; g.fillRect(0, 0, W, H);
    for (let i = 0; i < 46; i++) mancha(g, rnd() * W, rnd() * H, 90 + rnd() * 200, 60 + rnd() * 140, '255,252,240', .3, rnd() * 3); fibras(g, W, H, 420);
    // guirnalda sobre el mensaje
    c.luces = A.guirnalda(g, 'M74 66 C150 126 240 130 320 80 C400 130 490 126 566 66', { e: 1.25, sombra: false });
    for (const [x, y, s] of [[72, 64, 1], [568, 64, 1], [320, 80, .86]]) A.mono(g, x, y, s, '#a3303f');
    // el mensaje, con letra delgada
    const cx = 320, t = T().mensaje, k = t.indexOf(', '), a = k < 0 ? t : t.slice(0, k + 1), b = k < 0 ? '' : t.slice(k + 2), cabe = (txt, tam, f) => { g.font = f(tam); const w = g.measureText(txt).width; if (w > 500) g.font = f(tam * 500 / w); g.fillText(txt, cx, y); };
    let y = 452; g.save(); g.textAlign = 'center'; g.fillStyle = '#8a2230'; cabe(a, 82, n => `300 ${n}px ${TIT}`); y += 40;
    pluma(g, `M${cx - 118} ${y} C${cx - 50} ${y - 5} ${cx + 40} ${y + 5} ${cx + 118} ${y - 1}`, 1.1, { col: '#b8924c', a: .95 }); y += 74;
    g.fillStyle = '#33261c'; cabe(b, 56, n => `300 ${n}px ${LET}`); y += 148;
    g.translate(cx + 8, y); g.rotate(-.04); g.font = `italic 300 78px ${LET}`; g.fillStyle = '#7a2832'; g.fillText(T().firma, 0, 0); g.restore();
    // ramita en la esquina
    A.ramita(g, 566, 936, 1.15);
    // marco de la ilustración
    for (const [m, a, al] of [[13, 2.2, .85], [21, .9, .7]]) { const q = R(hx - m, hy - m, hw + 2 * m, hh + 2 * m); pluma(g, [...q, q[0]], a, { a: al, punta: 0, amp: .9, col: '#2b1f16' }); }
    g.fillStyle = '#26304a'; g.fillRect(hx, hy, hw, hh);
    sketch(g, [[3, 3], [W - 3, 3], [W - 3, H - 3], [3, H - 3], [3, 3]], 1.4, 2, .5);
    A.abac(g, 100, 904, 88);   // la "A" de Abac, en la esquina
    grain(g, W, H, .3); c.finMensaje = y; return c;
  };
  A.ramita = (g, x, y, s = 1) => {
    for (const [a, l] of [[-2.75, 92], [-2.2, 70], [-1.62, 62]]) { const ex = x + Math.cos(a) * l * s, ey = y + Math.sin(a) * l * s; brush(g, x, y, ex, ey, 2.2 * s, '#4a3222', .9); for (let k = 1; k < 15; k++) { const t = k / 15, px = x + (ex - x) * t, py = y + (ey - y) * t; for (const d of [-1, 1]) { const b = a + d * (.62 + rnd() * .3), n = (21 - t * 9) * s; brush(g, px, py, px + Math.cos(b) * n, py + Math.sin(b) * n, 1.5 * s, rnd() < .5 ? '#4f7f3c' : rnd() < .5 ? '#2f5a2c' : '#6d9a45', .92); } } }
    for (const [dx, dy, r, col] of [[-12, -12, 9, '#b8323a'], [6, -20, 8, '#d9a93e'], [-4, 4, 8.4, '#b8323a']]) { bauble(g, x + dx * s, y + dy * s, r * s, col); }
  };
  // orilla de la ilustración impresa: el papel se come el borde de forma irregular
  A.orilla = () => {
    A.seed(563); const { hueco: [, , hw, hh] } = A.POSTAL, m = 12, W = hw + 2 * m, H = hh + 2 * m, [c, g] = cv(W, H, 1.6); g.fillStyle = '#f6eedb'; g.fillRect(0, 0, W, H);
    g.globalCompositeOperation = 'destination-out'; const b = A.pts(R(m + 5, m + 5, hw - 10, hh - 10).map((p, i) => (i ? 'L' : 'M') + p[0] + ' ' + p[1]).join(' ') + ' Z', 4);
    for (let k = 0; k < 4; k++) { g.globalAlpha = k ? .5 : 1; A.poli(g, A.pulso(b.map(([x, y]) => [x + (rnd() - .5) * 1.4, y + (rnd() - .5) * 1.4]), k ? 2.6 : 1.2, 70)); g.fill(); }
    g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; g.strokeStyle = '#1a1d30'; for (let k = 0; k < 2; k++) { g.globalAlpha = .22; g.lineWidth = 1.2; A.poli(g, A.pulso(b, 1.6, 60)); g.stroke(); }
    grain(g, W, H, .25); return c;
  };
})();
