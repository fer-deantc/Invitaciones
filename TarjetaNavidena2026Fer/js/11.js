/* =========================================================
   pinturas-yo.js — Fer de espaldas en su sillón, mirando la
   chimenea, en tres cuartos.
   El cuerpo sale de un esqueleto con medidas reales: cada
   articulación tiene su lugar en el espacio (f hacia la lumbre,
   l hacia su izquierda, h hacia arriba) y se proyecta con la misma
   cámara del sillón. Encima de esa guía se pinta la ropa.
   Escala: 3.6 unidades = 1 cm, la que pide la cabeza (23 cm de alto). La espalda, el
   cuello y el brazo salen del mismo esqueleto (cuerpo/pose.py) y vienen en cuadros.js.
   La cara no se ve: solo pelo, oreja, nuca, la orilla de la mejilla, hombro, brazo y piernas.
   ========================================================= */
(function () {
  'use strict';
  const P = window.TARJETA, A = P.paint;
  const { cv, dab, brush, agua, velo, mancha, dentro, poli, hilo, miembro, raya, recorta, rnd } = A, osc = A.shadeHex, hyp = Math.hypot;

  // el origen del sillón (su centro, en el piso) queda en (OX, OY) del lienzo
  const OX = 340, OY = 500, W = 560, H = 640, S = 2.6;
  // sillón girado 38°; la cámara está a 700 de alto y 1400 de distancia
  const SN = .6157, CS = .788, HC = 700, DC = 1400, kz = (f, l) => DC / (DC + CS * f - SN * l);
  const q = (f, l, h) => { const k = kz(f, l); return [OX - (SN * f + CS * l) * k, OY - HC - (h - HC) * k]; };
  const lienzo = () => cv(W, H, S);
  const PIEL = '#e9b48d', CUERO = '#a5622f', MARINO = '#18284f', BEIGE = '#d9bf93', CREMA = '#f6ead0', ROJO = '#b8323c', MARINO2 = '#1f3268';

  /* ---------- El esqueleto ---------- */
  // muslo 42 cm, pantorrilla 41.5; la rodilla derecha descansa sobre la izquierda y el pie izquierdo va plano en el piso
  const J = { hombro: [-72, 94, 342], codo: [4.5, 118, 262], tobI: [217, 71, 37.4], tobD: [181, 115, 97] };
  const aqui = p => { const [x, y] = q(...p); return [x - OX, OY - y]; };   // respecto al centro del sillón, y hacia arriba
  const Y = A.YO = { W, H, ox: OX, oy: OY, S, cuello: [14.8, 348], tobD: aqui(J.tobD) };

  /* ---------- Del espacio al papel ---------- */
  // línea central [f, l, h, radio] -> anillos [x, y, radio] ya con perspectiva
  const tubo = (p, n = 14) => {
    const o = []; for (let i = 0; i < p.length - 1; i++) { const a = p[Math.max(0, i - 1)], b = p[i], c = p[i + 1], d = p[Math.min(p.length - 1, i + 2)];
      for (let s = i ? 1 : 0; s <= n; s++) { const t = s / n, t2 = t * t, t3 = t2 * t, v = b.map((_, j) => .5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t2 + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t3)), [x, y] = q(v[0], v[1], v[2]); o.push([x, y, v[3] * kz(v[0], v[1])]); } }
    return o;
  };
  const rumbo = (e, i) => { const a = e[Math.max(0, i - 5)], b = e[Math.min(e.length - 1, i + 5)], l = hyp(b[0] - a[0], b[1] - a[1]) || 1; return [(b[0] - a[0]) / l, (b[1] - a[1]) / l]; };
  // cada anillo se ve como elipse; b dice qué tan de frente está
  const anillos = (e, b) => e.map(([x, y, r], i) => { const [dx, dy] = rumbo(e, i), o = []; for (let k = 0; k < 22; k++) { const a = k / 22 * 6.2832, u = Math.cos(a) * r, v = Math.sin(a) * r * b; o.push([x - dy * u + dx * v, y + dx * u + dy * v]); } return o; });
  // une varias formas (polígonos o {c: círculos}) y devuelve su contorno
  const silueta = (formas, su = 4) => {
    const e = 2; let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; for (const f of formas) for (const p of f.c || f) { const r = f.c ? p[2] : 0; x0 = Math.min(x0, p[0] - r); y0 = Math.min(y0, p[1] - r); x1 = Math.max(x1, p[0] + r); y1 = Math.max(y1, p[1] + r); }
    x0 -= 3; y0 -= 3; const w = Math.ceil((x1 - x0 + 3) * e), h = Math.ceil((y1 - y0 + 3) * e), c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d', { willReadFrequently: true }); g.scale(e, e); g.translate(-x0, -y0);
    for (const f of formas) { g.beginPath(); if (f.c) for (const [x, y, r] of f.c) { g.moveTo(x + r, y); g.arc(x, y, r, 0, 6.2832); } else { f.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.closePath(); } g.fill(); if (!f.c) { g.lineWidth = .5; g.stroke(); } }
    const d = g.getImageData(0, 0, w, h).data, on = (x, y) => x >= 0 && y >= 0 && x < w && y < h && d[(y * w + x) * 4 + 3] > 127;
    let sx = -1, sy = 0; for (; sy < h; sy++) { for (let x = 0; x < w; x++) if (on(x, sy)) { sx = x; break; } if (sx >= 0) break; }
    const o = []; let x = sx, y = sy, dx = 1, dy = 0; do { o.push([x, y]); x += dx; y += dy; const rx = -dy, ry = dx, px = x + (dx - 1) / 2, py = y + (dy - 1) / 2; if (on(px - rx / 2, py - ry / 2)) { const t = dx; dx = dy; dy = -t; } else if (!on(px + rx / 2, py + ry / 2)) { dx = rx; dy = ry; } } while ((x !== sx || y !== sy) && o.length < 60000);
    const n = o.length, sm = a => a.map((_, i) => { let X = 0, Y = 0; for (let j = -su; j <= su; j++) { const p = a[(i + j + n) % n]; X += p[0]; Y += p[1]; } return [X / (2 * su + 1), Y / (2 * su + 1)]; });
    return sm(sm(o)).filter((_, i) => i % 3 === 0).map(([a, b]) => [a / e + x0, b / e + y0]);
  };
  // superficie de una manga o pierna: s a lo largo (0 a 1), t a lo ancho (-1 a 1); los anillos se curvan como lo que son
  const funda = (e, b) => { const n = e.length; return (s, t) => { const v = Math.max(0, Math.min(n - 1, s * (n - 1))), i = Math.min(n - 2, Math.floor(v)), k = v - i, a = e[i], z = e[i + 1], [dx, dy] = rumbo(e, i), r = a[2] + (z[2] - a[2]) * k, u = Math.sin(t * 1.5708) * r, w = Math.cos(t * 1.5708) * r * b; return [a[0] + (z[0] - a[0]) * k - dy * u + dx * w, a[1] + (z[1] - a[1]) * k + dx * u + dy * w]; }; };
  // franja de color a lo largo de una funda, con la orilla suelta
  const franja = (g, f, t0, t1, col, a, s0 = 0, s1 = 1, o = {}) => { const p = [], r = [], n = 26, f1 = rnd() * 6, f2 = rnd() * 6; for (let i = 0; i <= n; i++) { const u = i / n, s = s0 + (s1 - s0) * u, pu = o.pareja ? 1 : Math.pow(Math.max(0, Math.sin(Math.PI * Math.min(.98, Math.max(.02, u)))), .4), m = t0 + (o.onda == null ? .1 : o.onda) * (Math.sin(u * 9 + f1) * .6 + Math.sin(u * 21 + f2) * .4); p.push(f(s, t1 + (m - t1) * pu)); r.push(f(s, t1)); } velo(g, p.concat(r.reverse()), col, a, { amp: .6 }); };
  // pedazo de un contorno, entre los puntos más cercanos a dos lugares (para entintar solo donde hace falta)
  const tramo = (d, a, b, largo) => { const n = d.length, cerca = p => { let m = 1e9, j = 0; d.forEach(([x, y], i) => { const l = hyp(x - p[0], y - p[1]); if (l < m) { m = l; j = i; } }); return j; }, i = cerca(a), j = cerca(b), ida = (j - i + n) % n, dir = (ida <= n / 2) !== !!largo ? 1 : -1, t = dir > 0 ? ida : n - ida, o = []; for (let k = 0; k <= t; k += 2) o.push(d[(i + dir * k + n * 2) % n]); return o; };
  const SOMBRA = '#0b1138', TIBIA = '#e09a62';

  /* ---------- Cuero ---------- */
  const cuero = (g, d, o = {}) => agua(g, d, o.col || CUERO, Object.assign({ l: [.05, .15], sh: .55, hi: .45, r: .8, light: '255,206,140', velos: 5, amp: .7, ink: .72, iw: 1, ew: 1 }, o));
  const tachuelas = (g, p, cada = 9, r = 1.7) => { let s = cada / 2; for (let i = 1; i < p.length; i++) { s += hyp(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]); if (s >= cada) { s = 0; dab(g, p[i][0] + .5, p[i][1] + .8, r * 1.05, r * 1.05, '#3a1f10', .75); dab(g, p[i][0], p[i][1], r, r, '#d2a044', 1); dab(g, p[i][0] - r * .3, p[i][1] - r * .35, r * .42, r * .36, '#fff3c9', 1); } } };
  const pata = (g, x, y, h) => agua(g, hilo([[x - 9.5, y - h, 1], [x + 9.5, y - h, 1], [x + 7.4, y - h * .45], [x + 4.8, y, 1], [x - 4.8, y, 1], [x - 7.4, y - h * .45]]), '#4a2a18', { l: [.1, .2], sh: .5, hi: .45, ink: .7, iw: .9, gran: false });

  /* ---------- Costado izquierdo y brazo del sillón ---------- */
  A.sillonLado = () => {
    A.seed(931); const [c, g] = lienzo();
    pata(g, ...q(76, 116, 0), 56); pata(g, ...q(-106, 114, 0), 60);
    const lado = hilo([[...q(-127, 117, 48), 1], [...q(90, 131, 48), 1], q(94, 133, 110), q(94, 134, 180), [...q(94, 136, 222), 1], q(0, 137, 232), [...q(-127, 117, 240), 1]]);
    cuero(g, lado, { l: [0, .1], sh: .5, hi: .4 });
    dentro(g, lado, () => {
      mancha(g, ...q(-96, 130, 90), 44, 150, '40,22,62', .42); mancha(g, ...q(92, 132, 150), 20, 130, '255,170,90', .4); mancha(g, ...q(0, 134, 214), 110, 24, '40,18,40', .34, .5);
      raya(g, [q(80, 133, 64), q(83, 134, 130), q(80, 135, 200)], .9, { a: .42, col: '#4a2410' }); raya(g, [q(78, 133, 64), q(81, 134, 130), q(78, 135, 200)].map(([x, y]) => [x + 1.6, y]), .8, { a: .3, col: '#f0be84' });
      raya(g, [q(40, 132, 96), q(-20, 132, 88), q(-84, 131, 98)], .7, { a: .2, col: '#4a2410' }); raya(g, [q(56, 133, 170), q(10, 134, 160), q(-40, 133, 168)], .7, { a: .18, col: '#4a2410' });
      for (let i = 0; i < 16; i++) { const f = -100 + rnd() * 180, h = 60 + rnd() * 140; raya(g, [q(f, 133, h), q(f + 6 + rnd() * 8, 133, h + 3 * (rnd() - .5))], .6, { a: .13, col: rnd() < .5 ? '#4a2410' : '#f4c68e' }); }
    });
    // rollo del brazo: un cilindro visto de arriba y de lado
    const disco = (f, l, h, r) => { const o = []; for (let i = 0; i < 24; i++) { const a = i / 24 * 6.2832; o.push(q(f, l + Math.cos(a) * r, h + Math.sin(a) * r)); } return o; }, fr = u => [-124 + 222 * u, 121, 231 - 5 * u, 20 + 2 * u];
    const rollo = silueta(Array.from({ length: 74 }, (_, i) => disco(...fr(i / 73))));
    cuero(g, rollo, { l: [.05, .25], hi: .66, sh: .5, r: .8 }); const sr = (u, a) => { const [f, l, h, r] = fr(u); return q(f, l + Math.cos(a) * r, h + Math.sin(a) * r); };
    dentro(g, rollo, () => {
      for (const [a0, al] of [[.62, .13], [.34, .17], [.02, .2]]) { const p = [], z = rnd() * 6; for (let i = 0; i <= 20; i++) p.push(sr(i / 20, a0 + .09 * Math.sin(i * .5 + z))); for (let i = 20; i >= 0; i--) p.push(sr(i / 20, -.9)); velo(g, p, '#4a1f1c', al, { amp: 1.6 }); }
      for (let k = 0; k < 9; k++) { const u = .05 + k * .115; raya(g, [sr(u, 2.1), sr(u + .01, 1.2), sr(u, .3), sr(u - .01, -.4)], .7, { a: .2, col: '#4a2410' }); }
      raya(g, [sr(.03, 1.3), sr(.26, 1.34), sr(.5, 1.3)], 3, { a: .24, col: '#ffdca8', punta: .45 }); raya(g, [sr(.66, 1.3), sr(.8, 1.28), sr(.96, 1.22)], 3.4, { a: .34, col: '#ffdca8', punta: .4 }); mancha(g, ...sr(.96, .8), 18, 26, '255,186,110', .5);
    });
    raya(g, [sr(.01, -.62), sr(.5, -.66), sr(.985, -.62)], 1, { a: .5, col: '#4a2410' });
    // la punta de atrás del rollo, de frente a nosotros
    { const d = disco(-125, 121, 231, 20); cuero(g, d, { col: '#8f5228', l: [.2, .1], sh: .4, hi: .3, iw: .9 }); raya(g, disco(-125.4, 121, 231, 13.5).slice(2, 22), .8, { a: .5, col: '#3f1d0e' }); const [x, y] = q(-126, 121, 231); dab(g, x + .5, y + .8, 2.4, 2.4, '#3a1f10', .75); dab(g, x, y, 2.2, 2.2, '#d2a044', 1); dab(g, x - .7, y - .7, .9, .8, '#fff3c9', 1); }
    const hil = (a, b, h0, h1) => hilo([q(a, 135, h0), q((a + b) / 2, 136, (h0 + h1) / 2), q(b, 133, h1)], false);
    tachuelas(g, hil(90, -118, 205, 211), 9.5, 1.5); tachuelas(g, hilo([q(88, 132, 58), q(-116, 124, 58)], false), 9.5, 1.5);
    A.grain(g, W, H, .2); return recorta(c, S, 150, 200, 200, 420);
  };

  /* ---------- Respaldo: la parte de atrás, donde va la foto con los nombres ---------- */
  const E_ = [[1, -13], [13, -17], [19, -25], [13, -31], [5, -27], [0, -14], [5, -2], [15, -1], [23, -8]], R_ = [[[1, -28], [1, -14], [0, 0]], [[1, -15], [7, -25], [17, -28]]];
  const de = (t, dx) => t.map(([x, y]) => [x + dx, y]);
  const FER = [[[11, -57], [7, -30], [3, 1]], [[-5, -54], [14, -58], [37, -60]], [[5, -31], [17, -33], [29, -35]], de(E_, 37), ...R_.map(t => de(t, 67))];
  const TACHE = [[[-13, -18], [38, -27], [95, -23]], [[-9, -34], [46, -26], [98, -37]]];
  const GERRY = [[[45, -46], [34, -57], [17, -56], [4, -41], [1, -20], [11, -3], [30, -1], [43, -13], [44, -26]], [[27, -25], [36, -27], [52, -26]], de(E_, 56), ...R_.map(t => de(t, 87)), ...R_.map(t => de(t, 111)), [[134, -28], [138, -12], [146, -6], [154, -12], [160, -29]], [[160, -29], [156, -3], [146, 19], [131, 23], [126, 13]]];

  // brochazo de pintura: parejo, con la punta redonda y la presión que va y viene
  const brocha = (g, p, w, col, a = 1, o = {}) => { const e = hilo(p, false, .16), n = e.length, f1 = rnd() * 6, f2 = rnd() * 6; g.save(); g.globalAlpha = a; g.fillStyle = col; g.beginPath(); for (let i = 0; i < n; i++) { const u = i / (n - 1), r = w / 2 * (.92 + .1 * Math.sin(i * .0103 + f1) + .06 * Math.sin(i * .0297 + f2)) * (o.fina ? Math.min(1, .35 + u * 6, .35 + (1 - u) * 5) : Math.min(1, .8 + u * 4, .7 + (1 - u) * 4)); g.moveTo(e[i][0] + r, e[i][1]); g.arc(e[i][0], e[i][1], r, 0, 6.283); } g.fill(); g.restore(); };

  A.sillonRespaldo = () => {
    A.seed(932); const [c, g] = lienzo(), B = (l, h, f = -125) => q(f, l, h);
    pata(g, ...q(-108, -112, 0), 58);
    // la parte de atrás: hombros redondos, cintura a la altura de los brazos y una curva suave arriba
    const per = (k, f = -125) => { const b = (l, h) => B(l, h, f); return [[...b(119 - k, 48 + k * .7), 1], b(119 - k, 140), b(119 - k, 230), b(121 - k, 284), b(121 - k, 326), b(114 - k * .85, 357 - k * .5), b(97 - k * .5, 372 - k * .95), b(68, 379 - k), b(34, 385 - k), b(0, 388 - k), b(-34, 385 - k), b(-68, 379 - k), b(-97 + k * .5, 372 - k * .95), b(-114 + k * .85, 357 - k * .5), b(-121 + k, 326), b(-121 + k, 284), b(-119 + k, 230), b(-119 + k, 140), [...b(-119 + k, 48 + k * .7), 1]]; }, tabla = hilo(per(0));
    // el canto: lo grueso del respaldo, que se ve del lado de su brazo
    { const canto = silueta(Array.from({ length: 13 }, (_, i) => hilo(per(1.5, -125 + i * 2.4), true, 3)), 3); cuero(g, canto, { col: '#b06a35', l: [.02, .2], hi: .6, sh: .3 });
      dentro(g, canto, () => { const e = (f, d) => [[119, 236], [121, 284], [121, 324], [114, 355], [97, 370], [68, 377], [34, 383], [0, 386]].map(([l, h]) => B(l - d, h - d * .4, f)); raya(g, e(-101, 0), 1.6, { a: .5, col: '#ffd39a', punta: .3 }); raya(g, e(-116, 0), .9, { a: .34, col: '#4a2410', punta: .3 }); mancha(g, ...B(120, 262, -108), 16, 60, '52,24,40', .34, .4); }); }
    cuero(g, tabla, { l: [.2, .1], hi: .46, sh: .38, r: .95, iw: 1.1 });
    dentro(g, tabla, () => {
      mancha(g, ...B(20, 280), 110, 170, '255,204,140', .16); mancha(g, ...B(-80, 80), 90, 110, '46,24,66', .3); mancha(g, ...B(60, 60), 100, 60, '46,24,66', .28);
      for (const [l, h, r, w] of [[108, 328, 56, 9], [-108, 320, 56, 9]]) mancha(g, ...B(l, h), w, r, '60,28,20', .2);
      for (const [a, b, d] of [[[98, 120], [64, 112], [26, 118]], [[-104, 200], [-84, 194], [-64, 198]], [[104, 262], [90, 256], [78, 260]], [[-20, 80], [-56, 74], [-94, 82]], [[-100, 352], [-86, 346], [-74, 350]], [[30, 206], [0, 200], [-26, 205]]]) raya(g, [B(...a), B(...b), B(...d)], .8, { a: .24, col: '#4a2410' });
      for (let i = 0; i < 34; i++) { const l = (rnd() - .5) * 200, h = 70 + rnd() * 292; raya(g, [B(l, h), B(l - 5 - rnd() * 8, h + 3 * (rnd() - .5))], .6, { a: .14, col: rnd() < .5 ? '#4a2410' : '#f4c68e' }); }
    });
    const orilla = k => hilo(per(k), false, 2);
    raya(g, orilla(4.5).filter((_, i) => i % 9 === 0), 1, { a: .5, col: '#4a2410' }); raya(g, orilla(3.2).filter((_, i) => i % 9 === 0), 1.2, { a: .5, col: '#f3c48b' });
    tachuelas(g, orilla(10.5), 10, 1.8); tachuelas(g, hilo([B(106, 58), B(-106, 58)], false), 10, 1.8);
    A.grain(g, W, H, .2); return recorta(c, S, 250, 50, 290, 590);
  };

  /* la foto del respaldo: chica, con cinta y chueca; los nombres van dentro, en su margen blanco.
     Va en su propia hoja, con más resolución, porque la vista se puede acercar a ella */
  A.fotoSillon = foto => {
    A.seed(934); const cu = 2, ch = 302, w = 80, h = 105.5, r = .07, cs = Math.cos(r), sn = Math.sin(r), en = (x, y) => q(-126, -(cu + x * cs - y * sn), ch + x * sn + y * cs);
    const esq = [en(-w / 2, h / 2), en(w / 2, h / 2), en(w / 2, -h / 2), en(-w / 2, -h / 2)], X = esq.map(p => p[0]), Yy = esq.map(p => p[1]), x0 = Math.min(...X), x1 = Math.max(...X), y0 = Math.min(...Yy) - 5, y1 = Math.max(...Yy), M0 = 12;
    const [c, g] = cv(x1 - x0 + 2 * M0, y1 - y0 + 2 * M0, 9, 1); g.translate(M0 - x0, M0 - y0); c.org = [x0 - M0, y0 - M0];
    // su lugar respecto al centro del sillón (centro y tamaño), y hacia dónde van su ancho y su alto, que están en perspectiva
    c.zona = [(x0 + x1) / 2 - OX, OY - (y0 + y1) / 2, x1 - x0, y1 - y0]; c.papel = [w, h]; c.ejes = [0, 1].map(k => { const s = k ? [1, 1, -1, -1] : [-1, 1, 1, -1], t = k ? h : w; return [0, 1].map(j => esq.reduce((v, p, i) => v + s[i] * p[j], 0) / (2 * t) * (j ? -1 : 1)); });
    g.save(); g.translate(2, 3.4); velo(g, esq, '#2a120c', .5, { amp: .4 }); g.translate(-.6, -1.4); velo(g, esq, '#2a120c', .32, { amp: .3 }); g.restore();
    agua(g, hilo(esq.map(p => [...p, 1]), true, 5), '#f8f1e1', { l: [.2, .1], sh: .1, hi: .3, amp: .2, ink: .5, iw: .6, gran: false, light: '255,246,226' });
    const M = 6, F = 68; A.fotoEn(g, foto, en(-w / 2 + M, h / 2 - M), en(w / 2 - M, h / 2 - M), en(w / 2 - M, h / 2 - M - F), en(-w / 2 + M, h / 2 - M - F));
    const cinta = (x, y, an, l, gr) => { const co = Math.cos(an), si = Math.sin(an), p = (s, t) => en(x + s * co - t * si, y + s * si + t * co), t = []; for (let i = 0; i <= 5; i++) t.push(p(-l / 2 + (i % 2) * 1.4, -gr / 2 + gr * i / 5)); for (let i = 0; i <= 5; i++) t.push(p(l / 2 - (i % 2) * 1.4, gr / 2 - gr * i / 5));
      g.save(); g.translate(.6, 1.1); velo(g, t, '#2a120c', .28, { amp: .15 }); g.restore(); g.save(); g.globalAlpha = .84; agua(g, t, '#ecd9a6', { l: [.2, .1], sh: .16, hi: .3, amp: .15, gran: false, ink: .28, iw: .45, doble: false }); g.restore(); };
    cinta(1, h / 2 + 1, .06, 35, 12.5);
    // "Fer" tachado y "Gerry", con plumón, chiquitos
    const escribe = (T, x0, y0, e, gi, gr, col) => { const c2 = Math.cos(gi), s2 = Math.sin(gi); for (const t of T) brocha(g, t.map(([x, y]) => { const a = x * e, b = -y * e; return en(x0 + a * c2 - b * s2, y0 + a * s2 + b * c2); }), gr, col, .95, { fina: 1 }); };
    escribe(FER, -32.7, -40, .23, .03, 1.3, '#2a2430'); escribe(TACHE, -32.7, -40, .23, .03, 1.2, '#b3222f'); escribe(GERRY, -4.4, -41.2, .23, .05, 1.3, '#2a2430');
    g.setTransform(9, 0, 0, 9, 0, 0); A.grain(g, c.lw, c.lh, .14); return c;
  };

  /* pega una foto en cuatro puntos (sin deformar: el cuadro es casi un paralelogramo) */
  A.fotoEn = (g, im, a, b, z, d) => {
    g.save(); poli(g, [a, b, z, d]); g.clip();
    if (im) { const w = im.naturalWidth || im.width, h = im.naturalHeight || im.height; g.transform((b[0] - a[0]) / w, (b[1] - a[1]) / w, (d[0] - a[0]) / h, (d[1] - a[1]) / h, a[0], a[1]); g.imageSmoothingQuality = 'high'; g.drawImage(im, -1, -1, w + 2, h + 2); }
    else { g.fillStyle = '#e9dfc9'; g.fillRect(-9999, -9999, 19999, 19999); }
    g.restore(); raya(g, [a, b, z, d, a].map(p => [...p, 1]), .6, { a: .45, corte: 0, punta: 0 });
  };

  /* ---------- Suéter navideño azul marino ---------- */
  const lana = (g, d, o = {}) => agua(g, d, o.col || MARINO, Object.assign({ l: [.04, .22], sh: .5, hi: .4, r: .8, light: '74,98,166', velos: 5, amp: .8, ink: .78, iw: 1, ew: 1 }, o));
  const linea = (g, f, s, w, col, a = 1, t0 = -1, t1 = 1) => { const p = []; for (let i = 0; i <= 12; i++) p.push(f(s, t0 + (t1 - t0) * i / 12)); raya(g, p, w, { a, col, punta: 0, corte: 0, amp: .15 }); };
  const zigzag = (g, f, s, ds, n, w, col) => { const p = []; for (let i = 0; i <= n; i++) p.push([...f(s + (i % 2 ? ds : 0), -1 + 2 * i / n), 1]); raya(g, p, w, { a: 1, col, punta: 0, corte: 0, amp: .1 }); };
  // copito tejido sobre la manga: se angosta hacia las orillas, como la tela
  const copo = (g, f, s, t, ds, dt, w, col) => { for (let k = 0; k < 3; k++) { const a = k * Math.PI / 3 + .52, c = Math.cos(a), z = Math.sin(a); raya(g, [f(s - z * ds, t - c * dt), f(s, t), f(s + z * ds, t + c * dt)], w, { a: 1, col, punta: 0, corte: 0, amp: 0 }); } };
  const greca = (g, f, s0, k, n, m) => { linea(g, f, s0, 2.6, ROJO); zigzag(g, f, s0 + .05 * k, .06 * k, n * 2 + 1, 1.6, CREMA); linea(g, f, s0 + .15 * k, 1.1, CREMA, .9); for (let i = 0; i < m; i++) copo(g, f, s0 + .26 * k, -.78 + 1.56 * i / (m - 1), .062 * k, .78 / m, 1.5, CREMA); linea(g, f, s0 + .37 * k, 1.1, CREMA, .9); zigzag(g, f, s0 + .47 * k, -.06 * k, n * 2 + 1, 1.6, CREMA); linea(g, f, s0 + .52 * k, 2.6, ROJO); };
  const tejido = (g, d, f, n, filas) => dentro(g, d, () => { for (let i = 0; i < filas; i++) for (let j = 0; j < n; j++) { const s = (i + .5) / filas, t = -1 + (2 * j + 1) / n, a = f(s, t - .5 / n), b = f(s + .5 / filas, t), z = f(s, t + .5 / n); raya(g, [a, b, z], .6, { a: .2, col: rnd() < .5 ? '#0b1434' : '#7f93cf', punta: 0, corte: 0, amp: 0 }); } });
  // pliegue: una sombra que nace fina, engorda y se pierde, con su filo de luz
  const pliegue = (g, p, w, a = .5, col = SOMBRA, luz = '#6f86c8') => { const e = hilo(p, false, 1.2), n = e.length, A1 = [], B1 = []; for (let i = 0; i < n; i++) { const u = i / (n - 1), r = w * Math.pow(Math.sin(Math.PI * Math.min(1, .08 + u * .92)), .8), x = e[Math.max(0, i - 1)], z = e[Math.min(n - 1, i + 1)], l = hyp(z[0] - x[0], z[1] - x[1]) || 1; A1.push([e[i][0] - (z[1] - x[1]) / l * r, e[i][1] + (z[0] - x[0]) / l * r]); B1.push(e[i]); } velo(g, A1.concat(B1.slice().reverse()), col, a, { amp: .3 }); raya(g, B1.filter((_, i) => i % 4 === 0).map(([x, y]) => [x - .2, y - 1.1]), .8, { a: a * .55, col: luz, punta: .4 }); };

  const cadena = e => ({ c: e }), sinPuntas = (e, m) => e.slice(0, e.length - m);

  // hoja del tamaño de la pieza, con más resolución: Fer se ve de cerca
  const hoja = (x, y, w, h, e = 3.6) => { const [c, g] = cv(w, h, e); g.translate(-x, -y); c.org = [x, y]; return [c, g]; };

  /* ---------- Pantalón beige ---------- */
  const pana = (g, d, o = {}) => agua(g, d, BEIGE, Object.assign({ l: [.05, .3], sh: .4, hi: .42, r: .8, light: '255,232,190', velos: 5, amp: .6, ink: .78, iw: 1, ew: 1 }, o));
  const TELA = '#5b3f49', LUZT = '#fff0cf';
  const calcetin = (g, e) => { const d = silueta(anillos(e, .5), 3), f = funda(e, .5); agua(g, d, '#f6eedb', { l: [.1, .2], sh: .22, hi: .3, gran: false, ink: .7, iw: .85, amp: .3 }); dentro(g, d, () => { for (let i = 0; i < 9; i++) { const t = -.9 + 1.8 * i / 8; raya(g, [f(0, t), f(1, t)], .7, { a: .26, col: '#7d6a55', punta: 0 }); } linea(g, f, .42, 3, ROJO); franja(g, f, .1, -1.05, '#8a6a62', .26, 0, 1, { pareja: 1 }); }); };

  // pierna izquierda: el pie va en el piso
  A.yoPiernaI = () => {
    A.seed(936); const [c, g] = hoja(110, 236, 260, 210), muslo = tubo([[-8, 35, 194, 28.5], [52, 41, 183, 27.6], [104, 47, 171, 25.4], [141, 51, 164, 22.6]]), mu = silueta([cadena(muslo)]), fm = funda(muslo, .4);
    pana(g, mu); dentro(g, mu, () => { franja(g, fm, .1, -1.08, TELA, .34, 0, 1); mancha(g, ...fm(.3, .2), 90, 46, '60,38,60', .55, .2); pliegue(g, [fm(.62, .9), fm(.68, .2), fm(.64, -.6)], 2.8, .4, TELA, LUZT); pliegue(g, [fm(.3, .9), fm(.38, .2), fm(.34, -.6)], 2.8, .36, TELA, LUZT); });
    const eje = tubo([[143, 51, 165, 22.8], [150, 53, 150, 22.8], [168, 58, 118, 22], [188, 63, 84, 20.2], [203, 67, 59, 19]]), d = silueta([cadena(sinPuntas(eje, 13)), ...anillos(eje, .52)]), f = funda(eje, .52);
    pana(g, d);
    dentro(g, d, () => {
      franja(g, f, .0, -1.08, TELA, .3, 0, 1); franja(g, f, -.45, -1.08, TELA, .34, 0, 1); franja(g, f, .74, 1.08, '#ffc079', .5, 0, 1);
      mancha(g, ...f(.2, -.2), 40, 40, '60,38,60', .5);   // sombra de la pierna cruzada
      pliegue(g, [f(.5, .9), f(.58, .1), f(.54, -.7)], 2.6, .4, TELA, LUZT); pliegue(g, [f(.78, .95), f(.86, .3), f(.82, -.5)], 2.8, .42, TELA, LUZT); pliegue(g, [f(.88, -.9), f(.93, -.2), f(.88, .5)], 2.6, .4, TELA, LUZT);
      raya(g, [f(.1, -.18), f(.5, -.12), f(.99, -.1)], .8, { a: .34, col: '#7a5a40' }); linea(g, f, .945, .8, '#7a5a40', .5);
    });
    A.grain(g, W, H, .18); return c;
  };
  // pierna derecha: cruzada sobre la izquierda, con la rodilla arriba
  A.yoPiernaD = () => {
    A.seed(946); const [c, g] = hoja(110, 196, 270, 200), eje = tubo([[-14, -24, 200, 29.5], [42, 11, 206, 29], [82, 36, 211, 27.4], [104, 48, 215, 25], [120, 58, 206, 23.6], [132, 70, 184, 22.8], [146, 84, 158, 22], [161, 97, 131, 20.2], [172, 107, 111, 19]]), d = silueta([cadena(sinPuntas(eje, 13)), ...anillos(eje.slice(-24), .4)]), f = funda(eje, .4);
    pana(g, d);
    dentro(g, d, () => {
      franja(g, f, .05, -1.08, TELA, .28, .48, 1); franja(g, f, -.4, -1.08, TELA, .34, .48, 1); franja(g, f, .74, 1.08, '#ffc079', .55, .48, 1);
      mancha(g, ...f(0.475, .1), 46, 30, '60,38,60', .34);
      // la rodilla estira la tela: los pliegues salen de atrás de ella
      pliegue(g, [f(0.595, -.95), f(0.64, -.2), f(0.625, .6)], 3.4, .46, TELA, LUZT); pliegue(g, [f(0.64, -.98), f(0.715, -.3), f(0.745, .4)], 3.2, .42, TELA, LUZT); pliegue(g, [f(0.715, -.95), f(0.805, -.4), f(0.865, .2)], 2.8, .36, TELA, LUZT);
      pliegue(g, [f(0.895, .95), f(0.932, .2), f(0.91, -.6)], 2.8, .44, TELA, LUZT); pliegue(g, [f(0.948, -.95), f(0.962, -.2), f(0.94, .5)], 2.4, .4, TELA, LUZT);
      raya(g, [f(0.625, .3), f(0.812, .22), f(0.992, .16)], .8, { a: .34, col: '#7a5a40' }); linea(g, f, .974, .8, '#7a5a40', .5);
    });
    A.grain(g, W, H, .18); return c;
  };

  /* ---------- Nike Killshot 2: piel blanca, gamuza clara, palomita marino y suela caramelo ----------
     u: del talón (0) a la punta (121); v: hacia el lado que vemos; h: hacia arriba.
     La planta no es simétrica (afuera es más curva que adentro): así se distingue el izquierdo del derecho. */
  const PLANTA = [[0, 1.5, 1.5], [1, 6, 5.6], [3, 10, 9.2], [8, 15, 13], [20, 18, 15.6], [40, 18.4, 14], [58, 18.8, 13], [74, 21.6, 16.6], [88, 23, 19.4], [102, 20.4, 18], [112, 14.4, 14.4], [118, 7, 9.6], [121, .5, 3.5]];
  const ALTO = [[0, 25, 31], [3, 33, 36.5], [8, 36, 38.5], [16, 33, 0], [26, 29.4, 0], [36, 29.6, 0], [44, 32, 44], [52, 31.5, 41], [62, 29, 36.4], [74, 25, 30.6], [86, 21.4, 26], [98, 18.6, 22.4], [108, 15.6, 18.6], [116, 13, 15], [121, 11.6, 12.2]];
  const lee = (t, u, j) => { let i = 0; while (i < t.length - 2 && u > t[i + 1][0]) i++; const a = t[i], b = t[i + 1], k = Math.max(0, Math.min(1, (u - a[0]) / (b[0] - a[0]))); return a[j] + (b[j] - a[j]) * k; };
  const cruz = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], unit = a => { const l = Math.hypot(...a); return a.map(v => v / l); };
  const ET = .87;   // el tenis se midió a 4.2 unidades por centímetro
  const tenis = (g, tob, d, n, izq) => {
    d = unit(d); const dn = d[0] * n[0] + d[1] * n[1] + d[2] * n[2]; n = unit(n.map((v, i) => v - dn * d[i])); const s = cruz(n, d), T = tob.map((v, i) => v - ET * (29 * d[i] + 43 * n[i]));
    const sube = u => u > 86 ? 5 * ((u - 86) / 35) ** 2 : 0, pt = (u, v, h) => { const z = h + sube(u); if (u < 30 && h > 12) u += (1 - u / 30) * 3.6 * Math.pow((h - 12) / 24, 1.5); return q(...[0, 1, 2].map(i => T[i] + ET * (d[i] * u + s[i] * v + n[i] * z))); };
    const wv = u => lee(PLANTA, u, izq ? 1 : 2), wf = u => lee(PLANTA, u, izq ? 2 : 1), Hr = u => lee(ALTO, u, 1), Ht = u => u > 12 && u < 40 ? 0 : lee(ALTO, u, 2);
    const US = Array.from({ length: 49 }, (_, i) => 121 * (.5 - .5 * Math.cos(Math.PI * i / 48)));
    const an = (u, h) => { const r = Hr(u); if (h <= r) return 1 - .32 * Math.pow(Math.max(0, (h - 9.5) / (r - 9.5)), 2.2); const t = Ht(u); return t > h ? .68 * Math.sqrt(1 - ((h - r) / (t - r)) ** 2) : 0; };
    // suela y corte, como rebanadas apiladas
    const vuelta = (h, e) => [...US.map(u => pt(u, wv(u) + e, h)), ...US.slice().reverse().map(u => pt(u, -wf(u) - e, h))], suela = silueta(Array.from({ length: 11 }, (_, h) => vuelta(h, h < 2 ? -1 : .8)), 3), reb = [];
    for (let h = 9.5; h <= 44; h += 1) { let tr = []; const cierra = () => { if (tr.length > 1) reb.push([...tr.map(u => pt(u, (wv(u) - .6) * an(u, h), h)), ...tr.slice().reverse().map(u => pt(u, -(wf(u) - .6) * an(u, h), h))]); tr = []; }; for (const u of US) an(u, h) > 0 && Math.max(Hr(u), Ht(u)) >= h ? tr.push(u) : cierra(); cierra(); }
    const corte = silueta(reb, 3), lado = (u, h) => pt(u, (wv(u) - .3) * an(u, h), h), arriba = (u, m) => { const a = (wv(u) - .6) * .68, b = -(wf(u) - .6) * .68; return pt(u, a + (b - a) * m, Hr(u) + (Math.max(Ht(u), Hr(u)) - Hr(u)) * Math.pow(Math.sin(Math.PI * m), .7)); };
    // vuelta del talón, de este lado hacia el otro
    const tal = [[14, 1], [10, 1], [6, 1], [3, 1], [1, 1], [0, 0], [1, -1], [3, -1], [6, -1]], talon = (k, h) => { const x = k * (tal.length - 1), i = Math.min(tal.length - 2, Math.floor(x)), t = x - i, f = j => { const [u, z] = tal[j], w = (z > 0 ? wv(u) : z < 0 ? wf(u) : 0) * z; return pt(u, w * an(u, Math.min(h, Hr(u))), h); }, a = f(i), b = f(i + 1); return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]; };
    // suela caramelo
    agua(g, suela, '#c98743', { l: [.1, 0], sh: .5, hi: .45, light: '255,222,160', gran: false, ink: .82, iw: .85, amp: .25 });
    dentro(g, suela, () => { raya(g, [...tal].reverse().map((_, i) => talon(1 - i / 8, 5)).concat([30, 50, 70, 90, 108, 118].map(u => pt(u, wv(u) + .9, 4.6))), .8, { a: .5, col: '#6b3c16', corte: .1 }); for (let i = 0; i < 13; i++) { const u = 92 + i * 2.1; raya(g, [pt(u, wv(u) + .9, 1), pt(u, wv(u) + .9, 4.6)], .6, { a: .4, col: '#6b3c16', punta: 0 }); } mancha(g, ...talon(.6, 4), 16, 9, '60,24,30', .4); });
    // corte de piel
    agua(g, corte, '#fbf7ec', { l: [.15, .1], sh: .36, hi: .35, light: '255,240,214', gran: false, ink: .82, iw: .9, amp: .25 });
    dentro(g, corte, () => {
      const gam = p => { const z = hilo(p, true, 1.4); velo(g, z, '#d3ccc0', .85, { amp: .15 }); raya(g, z.filter((_, i) => i % 3 === 0), .6, { a: .45, corte: .1 }); };
      gam([lado(121, 9.6), lado(116, 9.6), lado(104, 9.6), [...lado(92, 9.6), 1], lado(95, 17), lado(100, Hr(100)), arriba(102, .4), arriba(103, .8), pt(110, -8, 18), pt(119, -4, 14)]);   // puntera
      gam([[...lado(50, 31), 1], lado(62, 27), lado(74, 22.6), [...lado(84, 18), 1], [...arriba(86, .16), 1], arriba(74, .16), arriba(62, .16), [...arriba(48, .14), 1]]);                   // ojales
      gam([[...lado(30, 9.6), 1], lado(26, 19), lado(18, 25), [...talon(.02, 30), 1], talon(.25, 28), talon(.5, 26), [...talon(1, 26), 1], [...talon(1, 9.6), 1], talon(.5, 9.6), talon(.2, 9.6)]);       // talón
      { const z = talon(.55, 24); mancha(g, z[0], z[1], 26, 24, '70,78,128', .36); const y = lado(40, 13); mancha(g, y[0], y[1], 34, 7, '70,78,128', .22); }
      const lu = lado(96, 20); mancha(g, lu[0], lu[1], 24, 16, '255,206,140', .42);
      // talonera marino
      agua(g, hilo([[...talon(.2, 24), 1], talon(.45, 23.4), [...talon(.86, 24), 1], [...talon(.84, 36), 1], talon(.52, 37), [...talon(.24, 35), 1]], true, 1.4), MARINO2, { sh: .25, hi: .25, gran: false, ink: .6, iw: .6, amp: .1 });
      for (let i = 0; i < 4; i++) raya(g, [talon(.4 + i * .085, 28), talon(.41 + i * .085, 32)], .9, { a: .9, col: '#f3ede0', punta: 0, corte: 0, amp: 0 });
      // palomita
      const caja = [[100, 0], [60, 18], [34, 30], [20, 35], [9, 35], [2, 29], [1, 20], [6, 9], [12, 2], [10, 10], [11, 16], [17, 19], [28, 17], [60, 9]], sw = hilo(caja.map(([x, y], i) => i === 0 || i === 8 ? [x, y, 1] : [x, y])).map(([x, y]) => lado(80 - x * .64, 29 - y * .44));
      agua(g, sw, MARINO2, { l: [.1, .1], sh: .2, hi: .26, gran: false, ink: .6, iw: .55, amp: .1 });
    });
    // boca del tenis, por dentro, y lengüeta
    const orF = [6, 12, 20, 28, 36, 43].map(u => pt(u, -wf(u) * .64, Hr(u))), orN = [43, 36, 28, 20, 12, 7].map(u => pt(u, wv(u) * .66, Hr(u))), atras = pt(2.4, 0, 36.6), boca = hilo([...orF, ...orN, atras], true, 1.4);
    { const l = hilo([pt(56, 9, 36), pt(46, 9, 41), [...pt(41, 8, 46), 1], [...pt(41, -8, 46), 1], pt(46, -9, 41), pt(56, -8, 36)], true, 1.4); agua(g, l, '#f4efe2', { sh: .3, hi: .3, gran: false, ink: .75, iw: .75, amp: .15 }); }
    agua(g, boca, '#3a3f63', { sh: .4, hi: .1, gran: false, ink: .7, iw: .75, amp: .15 });
    // agujetas
    for (let i = 0; i < 5; i++) { const u = 51 + i * 7.4, a = arriba(u, .1), m = arriba(u + 1.4, .45), b = arriba(u + .6, .82); raya(g, [a, [m[0], m[1] - 1.6], b], 2.5, { a: 1, col: '#fffdf6', punta: .1, corte: 0, amp: .1 }); raya(g, [[a[0], a[1] + 1.4], [m[0], m[1] - .2], [b[0], b[1] + 1.4]], .6, { a: .55, corte: 0 }); }
    return { cerca: [atras, ...orN.slice().reverse()], orilla: () => { const p = [pt(5, -wf(5) * .62, 37), atras, ...orN.slice().reverse()]; raya(g, p, 3, { a: 1, col: '#f3ecdc', punta: .1, corte: 0, amp: .1 }); raya(g, p.map(([x, y]) => [x, y + 1.7]), .7, { a: .6, corte: .1 }); raya(g, p.map(([x, y]) => [x, y - 1.6]), .7, { a: .7, corte: .1 }); } };
  };
  // el calcetín sale de la boca del tenis: la orilla de acá lo tapa
  const pie = (g, tob, d, n, izq, cal) => { const t = tenis(g, tob, d, n, izq), x = t.cerca.map(p => p[0]), top = Math.min(...t.cerca.map(p => p[1])) - 90; g.save(); g.beginPath(); t.cerca.forEach(([a, b], i) => i ? g.lineTo(a, b) : g.moveTo(a, b)); g.lineTo(Math.min(...x) - 60, t.cerca[t.cerca.length - 1][1]); g.lineTo(Math.min(...x) - 60, top); g.lineTo(Math.max(...x) + 60, top); g.lineTo(Math.max(...x) + 60, t.cerca[0][1]); g.closePath(); g.clip(); calcetin(g, tubo(cal)); g.restore(); t.orilla(); };
  A.yoTenisI = () => { A.seed(937); const [c, g] = hoja(86, 360, 150, 116, 4.8); { const [x, y] = q(245, 78, 0); mancha(g, x, y + 4, 54, 15, '10,8,34', .62, .28); } pie(g, J.tobI, [.965, .262, 0], [0, 0, 1], true, [[200, 66, 64, 14.4], [212, 70, 44, 13.2], [215, 71, 26, 13]]); A.grain(g, W, H, .14); return c; };
  A.yoTenisD = () => { A.seed(947); const [c, g] = hoja(58, 316, 140, 104, 4.8); pie(g, J.tobD, [.965, .2, -.12], [.18, -.34, .92], false, [[171, 106, 114, 14.4], [181, 115, 97, 13.2], [186, 119, 84, 13]]); A.grain(g, W, H, .14); return c; };


  /* ---------- Cabeza, de espaldas ----------
     Solo pelo, oreja y la varilla de los lentes. Va en dos hojas, las dos delante del cuello: primero la cara, con la quijada
     que nace bajo la oreja, y encima el pelo con la oreja.
     El cuello viene con el cuerpo (cuadros.js); sus medidas y las de la cabeza están en cuerpo/figura.py. */
  const hojaCabeza = () => { const [c, g] = cv(120, 146, 4.2); g.translate(62, 74); c.org = [62, 74 + 44]; return [c, g]; };
  const v = p => p.map(([x, y, n]) => n ? [x, -y, 1] : [x, -y]);
  const piel = (g, d, o = {}) => agua(g, d, o.col || PIEL, Object.assign({ l: [.05, .3], hi: .5, sh: .36, r: .8, light: '255,220,176', velos: 4, amp: .4, ew: .8, ink: .78, iw: .95, gran: false }, o));
  const acaba = (c, g) => { g.translate(-62, -74); A.grain(g, 120, 146, .16); return c; };
  // la cara en perfil perdido: pómulo, mejilla y quijada
  A.yoCara = () => {
    const [c, g] = hojaCabeza(); A.seed(939);
    // calcada de la línea que trazó Fer: el frente baja casi derecho desde el pelo (fr), la barbilla da vuelta redonda y la quijada corre plana hasta el cuello (qu)
    const fr = [[-46.8, 24.4], [-48.2, 20], [-48.5, 13], [-49.4, 5.6], [-49.4, -1.4], [-48.4, -8.4], [-47, -15.4], [-44.6, -21.4]], qu = [[-40.6, -25], [-34, -25.7], [-26, -25.8], [-19, -25.6], [-14.6, -24.8], [-10.6, -22]];
    const ca = hilo(v([[-20, 20, 1], [...fr[0], 1], ...fr.slice(1), ...qu, [-8, -14, 1]]));
    // sombra de la quijada, solo sobre el cuello
    dentro(g, v([[-21.4, -22], [-20, -31], [-18.6, -40], [4, -40], [4, -22]]), () => mancha(g, -15, -26, 13, 6.5, '122,60,58', .5));
    piel(g, ca, { sh: .12, hi: .42, ink: 0, ew: .3 }); dentro(g, ca, () => {
      // luz de la lumbre en el pómulo, color en el cachete y sombra suave bajo la quijada y la oreja
      mancha(g, -47, 2, 7, 15, '255,176,106', .5); mancha(g, -46.5, 22, 4, 6, '255,176,106', .3); mancha(g, -39.5, -3, 8, 8, '214,110,86', .28);
      mancha(g, -27, -25.4, 17, 4, '143,74,70', .34); mancha(g, -15.5, -17, 6.5, 9, '143,74,70', .36); mancha(g, -21, 21, 6, 8, '122,58,58', .3);
    });
    // un solo trazo, firme por fuera, que se adelgaza al llegar al cuello
    raya(g, v([...fr, ...qu.slice(0, 3)]), 1.15, { a: .85, punta: .5, corte: 0, amp: .1 }); raya(g, v(qu.slice(1)), 1, { a: .66, punta: .2, corte: 0, amp: .1 });
    return acaba(c, g);
  };
  A.yoCabeza = () => {
    const w = 120, h = 146, [c, gc] = hojaCabeza(), [cp, g] = hojaCabeza(), ray = (p, a, o) => raya(g, v(p), a, o); A.seed(1076577707);
    // pelo: una sola masa peinada, en pocos bloques anchos; adelante levanta, a los lados pasa sobre la oreja y atrás baja hasta cerca del suéter
    const pe = hilo(v([[-30, 9], [-39, 12.6], [-47.4, 20.4], [-46, 30.4, 1], [-53.4, 36.6], [-51.4, 49], [-40, 54.4, 1], [-35, 62.4], [-19, 67.4], [-3.4, 63.8, 1], [6.6, 66.4], [21.6, 63], [35, 52.4], [43.2, 38], [45.2, 22], [43, 8.6], [38.4, -2.6], [33, -11.6], [29.2, -19], [26.4, -26], [21.6, -30.4], [16.6, -30], [12.4, -27, 1], [7, -29], [1, -27.6], [-3.6, -23.2, 1], [-8.4, -23], [-13.6, -18.8], [-17, -11.4], [-19.6, -2.6], [-22, 6], [-28, 2], [-31, -6], [-33.5, -3], [-33, 6]]));
    agua(g, pe, '#241b1c', { l: [.12, .2], sh: .4, hi: .3, light: '196,128,84', amp: .4, ew: .9, gran: false, ink: .8, iw: 1 });
    dentro(g, pe, () => {
      // cada bloque es una onda ancha que nace y termina en punta
      const fr = (p, a, col, al) => { const u = hilo(v(p), false, 1.2), n = u.length, x = [], y = []; for (let i = 0; i < n; i++) { const s = u[Math.max(0, i - 1)], t = u[Math.min(n - 1, i + 1)], l = hyp(t[0] - s[0], t[1] - s[1]) || 1, k = a * Math.pow(Math.sin(Math.PI * i / (n - 1)), .66) / 2; x.push([u[i][0] - (t[1] - s[1]) / l * k, u[i][1] + (t[0] - s[0]) / l * k]); y.push([u[i][0] + (t[1] - s[1]) / l * k, u[i][1] - (t[0] - s[0]) / l * k]); } velo(g, x.concat(y.reverse()), col, al, { amp: .3 }); };
      const CAL = '#9a6542', FRI = '#57597a', MED = '#4d3b3b';
      // de la coronilla hacia el frente, con la luz de la lumbre
      fr([[25, 49], [10, 50], [-6, 58.4], [-21, 57.6], [-36, 59.4]], 9, CAL, .48); fr([[22, 40], [5, 42], [-12, 49.4], [-29, 45], [-50, 43.6]], 10.6, CAL, .56); fr([[14, 31], [-3, 30.6], [-18, 37.4], [-31, 29.4], [-45, 25]], 9, CAL, .42); fr([[4, 23.4], [-11, 20], [-22, 23.8], [-38, 15]], 6.6, MED, .9);
      // atrás, con la luz fría de la ventana; y a la nuca caen tres, cada uno con su punta
      fr([[21, 53.6], [33, 48.6], [39.8, 36], [41, 20]], 8.6, FRI, .48); fr([[25, 37], [35, 22], [33.6, 4], [25.6, -11], [20.6, -28]], 11, FRI, .42);
      fr([[9, 27], [14.6, 11], [7.8, -6], [4.8, -27]], 11.6, MED, .9); fr([[-6, 18], [-12, 5], [-8.4, -7], [-10, -21]], 7.4, CAL, .3);
      for (const p of [[[-46, 30.4], [-33, 35], [-17, 30.4], [0, 36]], [[-40, 54.4], [-26, 51.2], [-11, 54.4], [7, 46]], [[-3.4, 63.8], [8, 60.4], [19, 51]], [[-27, 12.4], [-14, 15.6], [-2, 12], [9, 21]], [[12.4, -27], [16.4, -12], [22.4, 4], [20, 16]], [[-3.6, -23.2], [-1.2, -10], [-3.8, 3], [0, 13]]]) ray(p, 1.2, { a: .7, col: '#0e0a0c', punta: .5, corte: .05 });
      mancha(g, 6, 27, 30, 9, '10,6,14', .28); mancha(g, 8, 22, 28, 9, '20,12,18', .36);
    });
    // sombra del pelo sobre la nuca
    dentro(gc, v([[-20, 0], [-19, -34], [24, -28], [23, -10], [10, 6]]), () => { for (const [x, y, rx, ry, a] of [[-14, 15, 8, 9, .4], [-4, 23, 10, 9, .5], [8, 27, 11, 9, .55], [19, 26, 9, 9, .5]]) mancha(gc, x, y, rx, ry, '104,46,44', a); });
    gc.drawImage(cp, -62, -74, w, h);
    // oreja y la varilla de los lentes
    mancha(gc, -19.5, 11, 5.5, 12, '132,66,58', .34, .3);
    velo(gc, v([[-35.4, 9], [-27, 8], [-27, -4], [-30.4, -5.6], [-33, -1]]), '#2a1f1f', .95, { amp: .1 });
    const or = hilo(v([[-32, 1], [-30, 8], [-24, 10], [-19, 6], [-18.5, -2], [-21, -10], [-25.5, -16], [-30, -14], [-31.5, -6]])); piel(gc, or, { col: '#e2a582', sh: .42, hi: .42 }); raya(gc, v([[-29, 3], [-25, 6.4], [-21.4, 2], [-22.4, -7]]), .8, { a: .6 }); raya(gc, v([[-28.6, -3], [-25.6, -3.6], [-25.6, -10]]), .7, { a: .5 }); mancha(gc, -26, 4, 4, 7, '150,60,56', .4);
    const va = hilo(v([[-51.2, 8.6, 1], [-50.8, 5, 1], [-34, 6.2], [-22, 8.6], [-18.4, 4.6], [-16.4, 5.8], [-19, 11.6], [-28, 10.6]])); agua(gc, va, '#2f1c15', { l: [.1, 0], sh: .3, hi: .45, amp: .15, gran: false, ink: .7, iw: .7, light: '220,150,90' });
    return acaba(c, gc);
  };
})();
