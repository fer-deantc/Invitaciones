/* =========================================================
   pinturas-cosas.js — lo que rodea a Fer: la mesita con la Mac y
   las manzanas verdes, el vestido en el piso, el cuadro de la
   familia, el de Abac y los portarretratos de la repisa.
   ========================================================= */
(function () {
  'use strict';
  const P = window.TARJETA, A = P.paint;
  const { cv, rnd, dab, brush, line, vol, agua, velo, mancha, dentro, poli, hilo, raya } = A, osc = A.shadeHex, mez = A.mixHex;
  // listón de ancho parejo
  const liston = (g, p, w, col) => { g.save(); g.strokeStyle = col; g.lineWidth = w; g.lineJoin = 'round'; g.lineCap = 'butt'; poli(g, hilo(p, false, 1.4), false); g.stroke(); g.restore(); };
  const R = (x, y, w, h) => [[x, y], [x + w, y], [x + w, y + h], [x, y + h]];

  /* ---------- Mesita, MacBook y manzanas ----------
     x a la derecha, h hacia arriba, d hacia nosotros; vista desde arriba, como el resto del cuarto */
  A.MESITA = { W: 370, H: 380, ox: 185, oy: 332, mac: [128, 158] };
  const q = (x, h, d) => { const k = 920 / (920 - d); return [185 + x * k, 332 - 560 - (h - 560) * k]; };
  const MANZANA = 'M318.7 268.7c-.2-36.7 16.4-64.4 50-84.8-18.8-26.9-47.2-41.7-84.7-44.6-35.5-2.8-74.3 20.7-88.5 20.7-15 0-49.4-19.7-76.4-19.7C63.3 141.2 4 184.8 4 273.5q0 39.3 14.4 81.2c12.8 36.7 59 126.7 107.2 125.2 25.2-.6 43-17.9 75.8-17.9 31.8 0 48.3 17.9 76.4 17.9 48.6-.7 90.4-82.5 102.6-119.3-65.2-30.7-61.7-90-61.7-91.9z', HOJITA = 'M262.1 104.5c27.3-32.4 24.8-61.9 24-72.5-24.1 1.4-52 16.4-67.9 34.9-17.5 19.8-27.8 44.3-25.6 71.9 26.1 2 49.9-11.4 69.5-34.3z';

  // una manzana verde: hombros, hoyuelo, rabito
  const manzana = (g, x, y, r, gi = 0, hoja = false) => {
    g.save(); g.translate(x, y); g.rotate(gi); const d = hilo([[0, -.74 * r], [-.42 * r, -.96 * r], [-.92 * r, -.66 * r], [-1.02 * r, -.06 * r], [-.78 * r, .62 * r], [-.32 * r, .93 * r], [0, .86 * r], [.32 * r, .93 * r], [.78 * r, .62 * r], [1.02 * r, -.06 * r], [.92 * r, -.66 * r], [.42 * r, -.96 * r]], true, 1.4);
    agua(g, d, '#8fbf38', { l: [.24, .2], hi: .62, sh: .42, r: .8, light: '246,255,176', velos: 3, amp: .3, ink: .8, iw: .95, gran: false });
    dentro(g, d, () => { mancha(g, .4 * r, .5 * r, .8 * r, .6 * r, '40,92,24', .42); mancha(g, 0, -.72 * r, .4 * r, .2 * r, '62,92,20', .62); for (let i = 0; i < 12; i++) dab(g, (rnd() - .5) * 1.7 * r, (rnd() - .4) * 1.5 * r, .5, .5, '#f2f7c4', .7); dab(g, -.44 * r, -.36 * r, .2 * r, .3 * r, '#ffffff', .72, .5); });
    raya(g, [[0, -.7 * r], [.04 * r, -.98 * r], [.16 * r, -1.26 * r]], 2.3, { a: 1, col: '#5a3a1c', punta: .1, corte: 0 });
    if (hoja) agua(g, hilo([[.12 * r, -1.08 * r, 1], [.42 * r, -1.42 * r], [.92 * r, -1.4 * r, 1], [.62 * r, -1.04 * r]], true, 1), '#4c8a34', { l: [.2, .1], hi: .4, sh: .3, amp: .1, ink: .75, iw: .7, gran: false });
    g.restore();
  };

  A.mesita = () => {
    A.seed(951); const { W, H } = A.MESITA, [c, g] = cv(W, H, 3), HW = 140, HD = 66, T = 130;
    mancha(g, 188, 338, 168, 26, '8,8,40', .55);
    const pata = (x, d) => { const [a, b] = q(x, 0, d), [, t] = q(x, 88, d), k = 920 / (920 - d), h = b - t; agua(g, hilo([[a - 7 * k, t, 1], [a + 7 * k, t, 1], [a + 7.4 * k, t + h * .16], [a + 4.6 * k, t + h * .24], [a + 7.6 * k, t + h * .36], [a + 4.4 * k, t + h * .82], [a + 6 * k, t + h * .92], [a + 4 * k, b, 1], [a - 4 * k, b, 1], [a - 6 * k, t + h * .92], [a - 4.4 * k, t + h * .82], [a - 7.6 * k, t + h * .36], [a - 4.6 * k, t + h * .24], [a - 7.4 * k, t + h * .16]]), '#5a3521', { l: [.1, .1], sh: .55, hi: .4, light: '255,190,120', ink: .8, gran: false }); };
    for (const [x, d] of [[-122, -52], [122, -52], [-124, 54], [124, 54]]) pata(x, d);
    const madera = (p, col, o = {}) => vol(g, p, col, { poly: true, l: [.15, 0], sh: .42, hi: .45, light: '255,206,140', ink: .8, ...o });
    madera([q(-130, 122, 58), q(130, 122, 58), q(130, 86, 58), q(-130, 86, 58)], '#623b21', { sh: .5 });
    { const p = [q(-62, 116, 59), q(62, 116, 59), q(62, 92, 59), q(-62, 92, 59)]; madera(p, '#6e4427', { sh: .3, hi: .3 }); const [bx, by] = q(0, 104, 60); dab(g, bx + .8, by + 1.2, 4.4, 4.4, '#24140c', .7); dab(g, bx, by, 4, 4, '#d2a044', 1); dab(g, bx - 1.2, by - 1.3, 1.4, 1.2, '#fff3c9', 1); }
    const tapa = [q(-HW, T, -HD), q(HW, T, -HD), q(HW, T, HD), q(-HW, T, HD)]; madera(tapa, '#8f5d39', { hi: .5, sh: .34 });
    dentro(g, tapa, () => { for (let k = 0; k < 46; k++) { const d = (rnd() - .5) * 2 * HD, x = -HW + rnd() * 1.6 * HW, a = q(x, T, d), b = q(x + 50 + rnd() * 90, T, d + (rnd() - .5) * 3); brush(g, ...a, ...b, .8 + rnd(), rnd() < .5 ? '#b67e52' : '#5a3521', .3); } });
    const canto = [q(-HW, T, HD), q(HW, T, HD), q(HW, T - 10, HD), q(-HW, T - 10, HD)]; madera(canto, '#774a2d', { sh: .3, hi: .45, gran: false }); brush(g, ...q(-HW + 6, T - 1.4, HD), ...q(HW - 6, T - 1.4, HD), 1.6, 'rgba(255,228,184,.65)', .85);

    /* la Mac: la pantalla ve hacia Fer y la tapa hacia nosotros */
    const fi = 16 * Math.PI / 180, cs = Math.cos(fi), sn = Math.sin(fi), L = 74, F = 98, in_ = 13 * Math.PI / 180, cx = -52, cd = 26, tp = (u, v, s = 0) => { const n = v * Math.sin(in_) + s, x = cx + u * cs + n * sn, d = cd - u * sn + n * cs; return q(x, T + 5 + v * Math.cos(in_), d); }, base = (u, w, h) => q(cx + u * cs - w * sn, T + h, cd - u * sn - w * cs);
    // sombra y luz fría de la pantalla sobre la madera
    { const [a, b] = q(cx, T, cd + 6); mancha(g, a + 2, b + 3, 88, 11, '18,10,30', .6, -.13); const [e, f] = q(cx - 30, T, -40); dentro(g, tapa, () => mancha(g, e, f, 110, 20, '150,196,255', .5)); }
    vol(g, [base(-L, 0, 0), base(L, 0, 0), base(L, 70, 0), base(-L, 70, 0)], '#6f7585', { poly: true, sh: .3, hi: .2, gran: false, ink: .6 });
    vol(g, [base(-L, 0, 5), base(L, 0, 5), base(L, 70, 5), base(-L, 70, 5)], '#cfd5e0', { poly: true, l: [.1, .1], sh: .1, hi: .6, light: '226,240,255', gran: false, ink: .75 });
    vol(g, [base(-L + 2, -.5, 5), base(L - 2, -.5, 5), base(L - 2, -.5, 0), base(-L + 2, -.5, 0)], '#8d94a4', { poly: true, sh: .3, hi: .3, gran: false, ink: .7 });
    const red = (k, s) => { const o = [], r = 9 - k * .6, a = L - k, b = F - k, z = k * .5; for (const [cu, cv_, a0] of [[a - r, b - r, 0], [-a + r, b - r, 1], [-a + 3, z + 3, 2], [a - 3, z + 3, 3]]) { const rr = a0 < 2 ? r : 3; for (let i = 0; i <= 5; i++) { const t = (a0 + i / 5) * Math.PI / 2; o.push(tp(cu + Math.cos(t) * rr, cv_ + Math.sin(t) * rr, s)); } } return o; };
    velo(g, red(0, -3), '#5f6575', 1, { amp: 0 }); const tapaM = red(0, 0);
    agua(g, tapaM, '#c3cad6', { l: [.16, .12], hi: .62, sh: .4, r: .95, light: '252,250,246', velos: 3, amp: .2, ink: .85, iw: 1.1, gran: false });
    dentro(g, tapaM, () => { const a = tp(-L, F * .5), b = tp(L, F * .2); mancha(g, a[0], a[1], 40, 70, '255,206,150', .34); mancha(g, b[0], b[1] + 6, 70, 40, '52,62,108', .3); g.save(); g.fillStyle = 'rgba(255,255,255,.2)'; poli(g, [tp(-20, F), tp(16, F), tp(-26, 0), tp(-62, 0)]); g.fill(); g.restore(); });
    raya(g, red(2.2, 0).slice(0, 12), 1.3, { a: .85, col: '#ffffff', corte: 0, punta: .1 });
    // la manzanita
    { const e = .04, a = p => A.pts(p, 5).map(([x, y]) => tp((x - 187) * e, F * .5 - (y - 258) * e)), cu = a(MANZANA), ho = a(HOJITA); for (const p of [cu, ho]) { g.save(); g.translate(.35, .5); velo(g, p, '#ffffff', .75, { amp: 0 }); g.restore(); velo(g, p, '#59627a', 1, { amp: 0 }); velo(g, p, '#4d566d', 1, { amp: 0 }); } dentro(g, cu, () => { const [x, y] = tp(-4, F * .55); mancha(g, x, y, 7, 6, '176,188,220', .5); }); }

    /* el tazón */
    const [bx, by] = q(88, 176, 4), rx = 51, ry = 20.5, [, bb] = q(88, 131, 4), el = (kx, ky, a0, a1, n = 22) => { const o = []; for (let i = 0; i <= n; i++) { const t = a0 + (a1 - a0) * i / n; o.push([bx + Math.cos(t) * rx * kx, by + Math.sin(t) * ry * ky]); } return o; };
    mancha(g, bx + 2, bb + 5, 46, 11, '18,10,30', .6);
    agua(g, el(1, 1, 0, 6.283, 40), '#d8cbb0', { sh: .4, hi: .2, gran: false, ink: .8, iw: .9 });
    for (const [x, y, r, gi, h] of [[-25, -13, 16.5, -.3], [4, -19, 17, .1], [30, -12, 16, .35], [-9, -36, 16.5, -.15, 1], [16, -34, 16, .3], [-35, 0, 15.5, -.4], [38, 0, 14.5, .4], [-13, -4, 18, .12, 1], [18, -3, 17.5, -.12]]) manzana(g, bx + x, by + y, r, gi, h);
    const taz = [...el(1, 1, 0, Math.PI, 26), ...hilo([[bx - rx, by, 1], [bx - rx * .93, by + 16], [bx - rx * .68, by + 32], [bx - 25, bb - 3], [bx - 23, bb + 3, 1], [bx, bb + 8], [bx + 23, bb + 3, 1], [bx + 25, bb - 3], [bx + rx * .68, by + 32], [bx + rx * .93, by + 16], [bx + rx, by, 1]], false, 2)];
    agua(g, taz, '#f3ead6', { l: [.12, .2], hi: .4, sh: .5, r: .9, light: '255,240,214', velos: 4, amp: .3, ink: .85, iw: 1.1, gran: false });
    dentro(g, taz, () => { for (const [k, w, col] of [[8.5, 3.6, '#2a4180'], [14, 1.2, '#2a4180']]) raya(g, el(1, 1, .02, Math.PI - .02).map(([x, y]) => [bx + (x - bx) * (1 - k * .0035), y + k]), w, { a: .95, col, punta: 0, corte: 0 }); mancha(g, bx + 30, by + 30, 30, 26, '46,40,90', .3); });
    raya(g, el(1, 1, .05, Math.PI - .05), 1.6, { a: .9, col: '#fffaf0', corte: 0 }); raya(g, el(1, 1, .02, Math.PI - .02).map(([x, y]) => [x, y + 1.6]), .8, { a: .6, corte: .2 });
    A.grain(g, W, H, .16); return c;
  };

  /* ---------- Vestido mexicano, aventado en el piso ----------
     Está de frente a nosotros para que se entienda de un vistazo: escote, dos mangas, cintura con moño y falda con olán.
     Cada punto (u a lo ancho, v del cuello al olán) tiene su lugar en el piso y la altura de su pliegue. */
  A.VESTIDO = { W: 352, H: 214, ox: 144, oy: 40 };
  A.vestido = () => {
    A.seed(961); const { W, H, ox, oy } = A.VESTIDO, [c, g] = cv(W, H, 5);
    const AZ = '#1c94bf', NOCHE = '#0f3d5c', CLARO = '#a9dfe6', PISO = .5, sv = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); }, sen = Math.sin, cos = Math.cos;
    // el eje sobre el piso: el torso cayó casi derecho y la falda se fue un poco hacia la lumbre
    const ang = v => 1.44 + .1 * sen(v * .03) - .4 * sv(90, 160, v) + .16 * sv(190, 300, v), EJE = [[0, 0]]; for (let v = 0; v < 360; v++) { const a = ang(v); EJE.push([EJE[v][0] + cos(a), EJE[v][1] + sen(a)]); }
    const eje = v => { const i = Math.max(0, Math.min(358, Math.floor(v))), t = v - i; return [EJE[i][0] + (EJE[i + 1][0] - EJE[i][0]) * t, EJE[i][1] + (EJE[i + 1][1] - EJE[i][1]) * t]; };
    const lugar = (u, v) => { const [x, z] = eje(v), a = ang(v); return [x + sen(a) * u, z - cos(a) * u]; }, piso = (X, Z, h = 0) => [ox + X, oy + Z * PISO - h];
    const CIN = 118, B = 276, hw = v => 35 + 74 * Math.pow(Math.max(0, (v - CIN) / (B - CIN)), .82);
    // pliegues de la falda: nacen en la cintura y se abren hacia el olán
    const DOB = [[-.83, 10, .11], [-.6, 6, .05], [-.27, 14, .13], [.02, 7, .055], [.3, 12, .1], [.63, 15, .12], [.88, 7, .06]], cresta = (a, v) => a + (.05 * sen(v * .032 + a * 9) + .02 * sen(v * .09 + a * 23)) * sv(CIN, CIN + 70, v);
    const alto = (u, v) => { if (v < CIN) { const t = u / 50; return 9 * Math.max(0, 1 - t * t) + 2.4 * sen(v * .16 + t * 2.4) * Math.max(0, 1 - t * t); } const t = u / hw(v); let h = (4 * Math.max(0, 1 - t * t) + 5 * (1 - sv(CIN, CIN + 50, v)) + 3 * sen(v * .11 + t * 9)) * (1 - sv(B - 70, B + 4, v)); for (const [a, z, w] of DOB) h += z * sv(CIN + 8, B - 26, v) * Math.exp(-(((t - cresta(a, v)) / w) ** 2)); return h; };
    const f = (u, v, h) => piso(...lugar(u, v), h == null ? alto(u, v) : h), ft = (t, v, h) => f(hw(v) * t, v, h), bajo = (t, k = 0) => B - 18 * t * t + 7 * sen(t * 5 + .4) + 4 * sen(t * 13 + 1) + k * (1 - .5 * sv(.82, 1, Math.abs(t))), OLA = 30;
    // pinta algo plano (una flor) acostado sobre la tela
    const sobre = (u, v, fn) => { const p = f(u, v), h = alto(u, v), a = f(u + 3, v, h + (alto(u + 9, v) - alto(u - 9, v)) / 15), b = f(u, v + 3, h); g.save(); g.transform((a[0] - p[0]) / 3, (a[1] - p[1]) / 3, (b[0] - p[0]) / 3, (b[1] - p[1]) / 3, p[0], p[1]); fn(); g.restore(); };
    const chris = (r, gi = 0) => { g.rotate(gi); dab(g, .8, 1.4, r * .84, r * .82, NOCHE, .5); for (const [k, n, col, a] of [[1, 15, '#6fc0d2', 0], [.74, 12, CLARO, .2], [.5, 9, '#d6f3f2', .1]]) for (let i = 0; i < n; i++) { const t = i / n * 6.283 + a; dab(g, cos(t) * r * k * .68, sen(t) * r * k * .68, r * k * .36, r * .13, col, .96, t); } dab(g, 0, 0, r * .26, r * .25, NOCHE, 1); for (let i = 0; i < 5; i++) dab(g, cos(i * 1.26) * r * .13, sen(i * 1.26) * r * .13, r * .05, r * .05, '#e8c25a', 1); };
    const hojas = (a, l) => { for (const s of [-1, 0, 1]) { const t = a + s * .75, p = hilo([[0, 0, 1], [cos(t - .32) * l * .55, sen(t - .32) * l * .55], [cos(t) * l, sen(t) * l, 1], [cos(t + .32) * l * .55, sen(t + .32) * l * .55]], true, 1.2); velo(g, p, NOCHE, .95, { amp: .2 }); raya(g, [[0, 0], [cos(t) * l * .85, sen(t) * l * .85]], .7, { a: .7, col: '#4f9db4' }); } };
    const flor = (r, col, ce = '#f2c14e') => { for (let i = 0; i < 6; i++) { const t = i / 6 * 6.283; dab(g, cos(t) * r * .62, sen(t) * r * .62, r * .52, r * .38, col, 1, t); } dab(g, 0, 0, r * .34, r * .34, ce, 1); };
    const tela = (d, o = {}) => agua(g, d, AZ, { l: [.86, .1], hi: .44, sh: .46, r: .85, light: '214,240,232', velos: 5, amp: .4, ink: .9, iw: 1.25, gran: false, ...o });
    const arruga = (p, w = 2, a = .36) => { raya(g, p, w, { a, col: '#0b2c50', punta: .45 }); raya(g, p.map(([x, y]) => [x + 1.3, y - 1.5]), w * .6, { a: a * .95, col: '#d8f6f3', punta: .45 }); };

    /* sombra pegada al piso */
    { const s = [f(-30, 4, 0), f(-60, 16, 0), f(-52, 60, 0), f(-40, 116, 0)]; for (let i = 0; i <= 6; i++) { const v = CIN + (B - CIN) * i / 6; s.push(ft(-1, v, 0)); } for (let i = 0; i <= 12; i++) { const t = -1 + i / 6; s.push(ft(t, bajo(t, OLA), 0)); } for (let i = 6; i >= 0; i--) { const v = CIN + (B - CIN) * i / 6; s.push(ft(1, v, 0)); } s.push(f(40, 116, 0), f(52, 60, 0), f(60, 16, 0), f(30, 4, 0)); velo(g, hilo(s).map(([x, y]) => [x - 5, y + 5]), '#0a0c28', .4, { amp: 1 }); mancha(g, ...f(-14, 214, -8), 132, 48, '8,8,34', .46, .1); mancha(g, ...f(0, 44, -8), 108, 22, '8,8,34', .4); }

    /* mangas cortas y abombadas, abiertas a los lados; se ve el hueco por donde sale el brazo */
    const manga = (u, v, a, s, luz) => {
      const [x0, z0] = lugar(u, v), d = [cos(a), sen(a)], n = [-d[1] * s, d[0] * s], m = (l, w, h = 0) => piso(x0 + d[0] * l + n[0] * w, z0 + d[1] * l + n[1] * w, h), en = (l, w, h, fn) => { const p2 = m(l, w, h); g.save(); g.transform(d[0], d[1] * PISO, n[0], n[1] * PISO, p2[0], p2[1]); fn(); g.restore(); };
      // w < 0 es la orilla de arriba (el hombro) y w > 0 la de la axila
      const boca = []; for (let i = 0; i <= 20; i++) { const t = i / 20 * 6.283; boca.push(m(74 + 5 * cos(t), 1 + 25 * sen(t), 9 + 8 * cos(t + (n[1] > 0 ? 0 : 3.14)) * .2 + 4 * cos(t))); }
      const p = hilo([m(-12, -20, 6), m(10, -27, 12), m(34, -34, 13), m(58, -32, 11), [...m(73, -24, 9), 1], m(76, -8, 13), m(77, 8, 13), [...m(74, 26, 7), 1], m(56, 34, 8), m(32, 35, 9), m(10, 30, 8), m(-12, 22, 6)]);
      velo(g, p.map(([x, y]) => [x - 4, y + 7]), '#0a0c28', .36, { amp: .8 }); tela(p, luz);
      dentro(g, p, () => {
        en(26, 6, 9, () => hojas(.5, 21)); en(14, -10, 9, () => hojas(3.4, 19)); en(58, -4, 9, () => hojas(1.2, 17)); en(34, -10, 9, () => chris(16, 1)); en(48, 17, 8, () => chris(12.5, 2)); en(12, 16, 8, () => chris(10)); en(62, -18, 8, () => chris(9)); en(62, 2, 9, () => chris(7.5));
        for (const w of [-20, -4, 14]) arruga([m(0, w * .6, 8), m(34, w * 1.25, 13), m(70, w, 10)], 2.1, .38);
        for (const w of [-14, 4, 20]) raya(g, [m(75, w, 11), m(62, w * 1.1, 12), m(54, w * 1.2, 12)], 1.2, { a: .5, col: '#0b2440', punta: .4 });
        mancha(g, ...m(26, 34, 0), 44, 11, '10,30,70', .42);
      });
      { const b = [m(70, -26, 9), m(73, -8, 13), m(74, 8, 13), m(71, 27, 7)]; liston(g, b, 6.4, '#c9323f'); liston(g, b, 1.5, '#f2c14e'); }
      agua(g, boca, '#0d3049', { sh: .3, hi: .05, gran: false, ink: .85, iw: 1 }); liston(g, [...boca, boca[0], boca[1]], 1.5, '#e8505b');
    };
    manga(-46, 30, 3.3, -1, { sh: .56, hi: .34 });
    manga(46, 32, .74, 1, {});

    /* falda: primero el hueco oscuro del olán, luego el olán crema plisado y encima la tela de flores */
    const N = 72, T = i => -1 + 2 * i / N;
    { const d = []; for (let i = 0; i <= N; i++) { const v = bajo(T(i), OLA); d.push(ft(T(i), v)); } for (let i = N; i >= 0; i--) { const v = bajo(T(i), OLA - 2); d.push(ft(T(i), v, -1)); } velo(g, d, '#33283f', .95, { amp: .2 }); }
    { const d = [], w = (t, k) => bajo(t, k + 2.4 * sen(t * 52)); for (let i = 0; i <= 2 * N; i++) { const t = -1 + i / N; d.push(ft(t, w(t, OLA))); } for (let i = N; i >= 0; i--) d.push(ft(T(i), bajo(T(i), -8))); agua(g, d, '#f6ecd7', { l: [.85, .1], hi: .42, sh: .4, light: '255,246,226', gran: false, ink: .9, iw: 1.15 });
      dentro(g, d, () => { for (let i = 1; i < 46; i++) { const t = -1 + 2 * i / 46; raya(g, [ft(t, bajo(t, 1)), ft(t + .008 * sen(i * 2.3), bajo(t, OLA - 1))], .9, { a: .42, col: '#7d6a55', punta: .3 }); } for (const [a, z, k] of DOB) { const p = [], q2 = []; for (let i = 0; i <= 5; i++) { const v = bajo(a, OLA * i / 5), r = cresta(a, v); p.push(ft(r - k * .5, v)); q2.unshift(ft(r - k * 2.1, v)); } velo(g, [...p, ...q2], '#5d5078', .2 + z * .012, { amp: .2 }); } const s = []; for (let i = 0; i <= N; i++) s.push(ft(T(i), bajo(T(i), 3))); raya(g, s.filter((_, i) => i % 3 === 0), 3.4, { a: .3, col: '#4a3f5c', punta: 0, corte: 0 }); }); }
    const borde = []; for (let i = 0; i <= 18; i++) { const v = CIN - 2 + (bajo(-1) - CIN + 2) * i / 18; borde.push(f(-hw(v) + 2.4 * sen(i * 1.1), v)); } for (let i = 1; i < N; i++) borde.push(ft(T(i), bajo(T(i)))); for (let i = 18; i >= 0; i--) { const v = CIN - 2 + (bajo(1) - CIN + 2) * i / 18; borde.push(f(hw(v) + 2.2 * sen(i * .9 + 1), v)); }
    tela(borde, { ink: .95 });
    dentro(g, borde, () => {
      for (const [u, v, a, l] of [[-46, 216, 2.4, 27], [4, 190, -1, 25], [48, 214, .5, 27], [-24, 250, 1.8, 24], [34, 256, 1.1, 24], [-14, 156, 3.4, 18], [18, 160, -.2, 18], [-78, 246, 2.7, 21], [80, 236, .3, 20]]) sobre(u, v, () => hojas(a, l));
      for (const [u, v, r] of [[4, 226, 20], [-44, 196, 16], [42, 190, 16], [-14, 178, 12.5], [18, 170, 11], [-70, 232, 16], [66, 226, 16], [-30, 246, 14], [40, 246, 15], [-4, 146, 9.5], [6, 260, 12], [-60, 262, 11], [84, 252, 11], [-92, 256, 9], [-30, 156, 9], [30, 146, 8]]) sobre(u, v, () => chris(r, u));
      // sombra del lado del árbol, luz del lado de la lumbre
      for (const [a, z, k] of DOB) { const so = [], s2 = [], lu = [], l2 = [], cr = []; for (let i = 0; i <= 16; i++) { const v = CIN + 6 + (B + 8 - CIN - 6) * i / 16, r = cresta(a, v), ab = sv(CIN, CIN + 90, v); so.push(ft(r - k * .55 * ab, v)); s2.unshift(ft(r - k * .55 * ab - .17 * ab, v)); lu.push(ft(r - k * .1, v)); l2.unshift(ft(r + k * .95 * ab, v)); cr.push(ft(r - k * .62 * ab, v)); } velo(g, [...so, ...s2], '#0a2a4e', .24 + z * .014, { amp: .5 }); velo(g, [...lu, ...l2], '#d6f4ee', .2 + z * .008, { amp: .5 }); raya(g, cr.filter((_, i) => i % 2 === 0), 1.25, { a: .62, col: '#0b2440', punta: .4 }); }
      for (const p of [[[-26, 126], [-34, 142], [-52, 158]], [[6, 124], [10, 144], [4, 168]], [[24, 124], [36, 138], [54, 152]], [[-62, 200], [-46, 210], [-30, 204]], [[44, 236], [60, 230], [74, 214]], [[-20, 214], [-8, 206], [8, 212]], [[-80, 236], [-66, 226], [-58, 238]], [[20, 196], [34, 206], [50, 200]], [[-6, 244], [10, 238], [22, 246]], [[-44, 168], [-30, 176], [-18, 170]], [[34, 160], [46, 172], [58, 170]]]) arruga(p.map(([u, v]) => f(u, v)), 2, .4);
      for (const [u, v, a, b, gi, col, k] of [[-50, 188, 20, 7, .5, '8,32,64', .34], [-40, 182, 18, 5, .5, '214,244,238', .34], [30, 218, 22, 7, -.5, '8,32,64', .32], [38, 212, 18, 5, -.5, '214,244,238', .36], [-16, 236, 18, 6, .2, '8,32,64', .28]]) mancha(g, ...f(u, v), a, b, col, k, gi);
      mancha(g, ...f(0, CIN + 6), 50, 11, '8,30,58', .6); mancha(g, ...f(-86, 236), 40, 24, '10,30,80', .34);
      const l1 = []; for (let i = 0; i <= N; i++) l1.push(ft(T(i), bajo(T(i), -7))); liston(g, l1, 6, '#c9323f'); liston(g, l1, 1.6, '#f2c14e'); const l3 = []; for (let i = 0; i <= N; i++) l3.push(ft(T(i), bajo(T(i), -19))); liston(g, l3, 2.2, '#f2c14e');
    });

    /* torso: por el escote se ve el revés de la espalda */
    agua(g, hilo([f(-29, 3, 6), f(0, -7, 5), f(29, 3, 6), f(23, 22, 6), f(0, 33, 7), f(-23, 22, 6)]), '#0f4664', { sh: .5, hi: .1, gran: false, ink: .8 }); liston(g, [f(-28, 2, 6.6), f(-14, -4.6, 5.6), f(0, -6.6, 5.4), f(14, -4.6, 5.6), f(28, 2, 6.6)], 2.6, '#b52936');
    const co = [[-28, 3, 1], [-44, 5], [-58, 14, 1], [-54, 34], [-48, 62], [-42, 92], [-36, CIN + 3, 1], [0, CIN + 6], [36, CIN + 3, 1], [42, 92], [48, 62], [54, 34], [58, 14, 1], [44, 5], [28, 3, 1], [22, 22], [0, 33], [-22, 22]];
    const cu = hilo(co.map(([u, v, n]) => [...f(u, v), n])); tela(cu, { ink: .95 });
    dentro(g, cu, () => {
      for (const [u, v, a] of [[-30, 104, 2.6], [28, 106, .4], [-44, 60, 3.4], [44, 62, -.3]]) sobre(u, v, () => hojas(a, 16)); for (const [u, v, r] of [[-24, 96, 12], [25, 94, 12], [0, 108, 10], [-40, 76, 9], [40, 76, 9]]) sobre(u, v, () => chris(r, u));
      const pe = hilo([[-38, -4], [-44, 20], [-37, 48], [-20, 68], [0, 75], [20, 68], [37, 48], [44, 20], [38, -4], [0, -12]].map(([u, v]) => f(u, v))); velo(g, pe, '#14284f', .97, { amp: .3 }); raya(g, pe.filter((_, i) => i % 5 === 0), 2.6, { a: 1, col: '#f2c14e', punta: 0, corte: 0 });
      for (const [u, v, r, col] of [[-35, 22, 8.4, '#e8505b'], [-29, 42, 9.4, '#f39ab0'], [-12, 56, 9, '#f2a33c'], [9, 57, 9.4, '#e8505b'], [28, 43, 9.2, '#f39ab0'], [35, 23, 8.4, '#f2a33c']]) sobre(u, v, () => flor(r, col, col === '#f2a33c' ? '#c9323f' : '#f2c14e')); for (const [u, v] of [[-34, 32], [-21, 50], [-1, 63], [19, 51], [33, 33], [0, 46]]) sobre(u, v, () => { dab(g, 0, 0, 4.6, 2.1, '#7fbf6a', 1, u); dab(g, 2, 2, 4, 1.9, '#7fbf6a', 1, u + 1); });
      for (const p of [[[-42, 84], [-16, 92], [6, 84]], [[-34, 112], [-8, 102], [18, 110]], [[40, 80], [26, 92], [8, 97]], [[-46, 58], [-36, 72], [-28, 80]], [[46, 56], [38, 68], [30, 78]]]) arruga(p.map(([u, v]) => f(u, v)), 2, .36);
      mancha(g, ...f(-46, 70), 16, 34, '10,30,70', .44);
    });
    { const e = [[-28, 3], [-22, 22], [0, 33], [22, 22], [28, 3]].map(([u, v]) => f(u, v)); raya(g, e, 3.8, { a: 1, col: '#c9323f', punta: 0, corte: 0 }); liston(g, e, 1, '#ffd9a0'); }
    // cinta de la cintura, con su moño y las puntas sueltas sobre la falda
    { const p = hilo([f(-39, 108), f(-18, 114), f(4, 116), f(22, 114), f(39, 108), f(38, 122), f(21, 130), f(2, 132), f(-19, 130), f(-38, 122)]); agua(g, p, '#c9323f', { l: [.85, .1], hi: .4, sh: .4, gran: false, ink: .9, iw: 1.1 }); const [x, y] = f(-4, 122, 14); for (const [q2, col] of [[[[x, y], [x - 9, y + 13], [x - 6, y + 25], [x - 17, y + 39]], '#b52936'], [[[x, y], [x + 8, y + 15], [x + 17, y + 24], [x + 15, y + 40]], '#c9323f']]) { raya(g, q2, 7.2, { a: .8, col: '#4a0f1c', punta: 0, corte: 0 }); raya(g, q2, 5.6, { a: 1, col, punta: 0, corte: 0 }); } A.mono(g, x, y, .74, '#d43d49', { cola: false }); }
    A.grain(g, W, H, .16); return c;
  };

  /* ---------- Cuadro de la familia ----------
     Marco delgado y paspartú con aire abajo para la leyenda. */
  A.CUADRO = { W: 316, H: 278 };
  A.cuadroFamilia = (foto, leyenda) => {
    A.seed(971); const { W, H } = A.CUADRO, [c, g] = cv(W, H, 5.2), M = 14; mancha(g, W / 2 + 4, H / 2 + 11, 172, 152, '8,10,40', .5);
    const m = (e, col, o) => vol(g, R(M + e, M + e, W - 2 * M - 2 * e, H - 2 * M - 2 * e), col, { poly: true, l: [.5, 1], sh: .5, hi: .55, light: '255,236,176', gran: false, ink: .7, iw: .9, ...o });
    m(0, '#a87b2c'); m(4, '#d2a548', { hi: .7 }); m(9, '#a07328');
    const pas = R(M + 12, M + 12, W - 2 * M - 24, H - 2 * M - 24); vol(g, pas, '#f5ecd8', { poly: true, l: [.5, .8], sh: .14, hi: .3, ink: .6, light: '255,250,236' }); dentro(g, pas, () => brush(g, M + 12, M + 13, W - M - 12, M + 13, 5, 'rgba(60,44,70,.32)', .8));
    const fx = M + 26, fy = M + 25, fw = W - 2 * fx, fh = fw * .75 - 2;
    if (foto) A.fotoEn(g, foto, [fx, fy], [fx + fw, fy], [fx + fw, fy + fh], [fx, fy + fh]); else vol(g, R(fx, fy, fw, fh), '#e6dcc6', { poly: true, l: [.4, .7], sh: .2, hi: .3, ink: .7 });
    g.save(); g.fillStyle = '#33211a'; g.textAlign = 'center'; g.font = '300 23px "Cormorant", Georgia, serif'; g.fillText(leyenda, W / 2, fy + fh + 22); g.restore();
    A.grain(g, W, H, .14); return c;
  };

  // sombra suave para poner en el piso, debajo de los muebles
  A.sombra = () => { const [c, g] = cv(160, 160, 1), r = g.createRadialGradient(80, 80, 0, 80, 80, 80); r.addColorStop(0, 'rgba(12,10,40,.72)'); r.addColorStop(.45, 'rgba(12,10,40,.4)'); r.addColorStop(1, 'rgba(12,10,40,0)'); g.fillStyle = r; g.fillRect(0, 0, 160, 160); return c; };

  /* ---------- Marcos de las fotos, cada uno distinto ----------
     w y h son los de la foto; el marco va por fuera. El punto de apoyo queda en c.pie. */
  A.pedazo = (im, [x0, y0, x1, y1], w) => { if (!im) return null; const c = document.createElement('canvas'), W = im.naturalWidth, H = im.naturalHeight, g = c.getContext('2d'); c.width = w; c.height = Math.round(w * (y1 - y0) * H / ((x1 - x0) * W)); g.imageSmoothingQuality = 'high'; g.drawImage(im, x0 * W, y0 * H, (x1 - x0) * W, (y1 - y0) * H, 0, 0, w, c.height); return c; };
  A.marco = (foto, w, h, tipo) => {
    const b = { nogal: 10, plata: 11, negro: 15, rojo: 10, verde: 10, dorado: 10, abac: 19 }[tipo], M = 16, W = w + 2 * b + 2 * M, H = h + 2 * b + 2 * M; A.seed(980 + w); const [c, g] = cv(W, H, tipo === 'abac' ? 3.6 : tipo === 'dorado' ? 7 : 10), x = M, y = M, X = W - 2 * M, Y = H - 2 * M;
    mancha(g, W / 2 + 6, H - M + 1, X * .56, 7, '20,14,40', .6); mancha(g, W / 2 + 5, H / 2 + 6, X * .58, Y * .58, '20,14,40', .4);
    const an = (e, col, o) => vol(g, R(x + e, y + e, X - 2 * e, Y - 2 * e), col, { poly: true, l: [.3, .9], sh: .45, hi: .5, light: '255,226,170', gran: false, ink: .8, iw: .8, ...o });
    if (tipo === 'nogal') { an(0, '#7a4a2a'); an(3, '#9a6338'); an(b - 2.6, '#d9ab4a'); dentro(g, R(x + 1, y + 1, X - 2, Y - 2), () => { for (let i = 0; i < 64; i++) { const t = rnd() * X, u = rnd() * Y, z = rnd() < .5, o = 1.4 + rnd() * 5.4, d = rnd() * .7 - .35, l = 12 + rnd() * 20, col = rnd() < .6 ? '#5a3320' : '#c08a58', gr = .22 + rnd() * .3; if (i % 2) { const v = z ? y + o : y + Y - o; brush(g, x + t, v, x + t + l, v + d, gr, col, .34); } else { const v = z ? x + o : x + X - o; brush(g, v, y + u, v + d, y + u + l, gr, col, .34); } } }); }
    if (tipo === 'plata') { an(0, '#8f97a6', { light: '255,250,240', hi: .7 }); an(3.4, '#c9cfda', { light: '255,255,250', hi: .7 }); const p = [[x + 3, y + 3], [x + X - 3, y + 3], [x + X - 3, y + Y - 3], [x + 3, y + Y - 3], [x + 3, y + 3]]; for (let k = 0; k < 4; k++) { const [a, d] = [p[k], p[k + 1]], n = Math.round(Math.hypot(d[0] - a[0], d[1] - a[1]) / 5.4); for (let i = 0; i < n; i++) { const u = i / n, px = a[0] + (d[0] - a[0]) * u, py = a[1] + (d[1] - a[1]) * u; dab(g, px + .4, py + .5, 2.3, 2.3, '#5d6474', 1); dab(g, px, py, 2, 2, '#dfe4ec', 1); dab(g, px - .6, py - .7, .8, .7, '#ffffff', 1); } } an(b - 2.4, '#7f8796'); }
    if (tipo === 'negro') { an(0, '#2a2526', { hi: .35 }); an(5, '#f4ebd8', { sh: .16, hi: .3, light: '255,250,236' }); }
    if (tipo === 'rojo') { an(0, '#8c1f2c'); an(2.6, '#b52f3c'); an(b - 3, '#dcb050'); }
    if (tipo === 'verde') { an(0, '#1f4a38'); an(2.6, '#2f6a50'); an(b - 2.8, '#dcb050'); }
    if (tipo === 'dorado') { an(0, '#a87b2c', { light: '255,236,176' }); an(2.8, '#d2a548', { hi: .7, light: '255,236,176' }); an(b - 3, '#a07328', { light: '255,236,176' }); }
    if (tipo === 'abac') { an(0, '#6a4026'); an(2.4, '#8f5c34'); an(6, '#d9ab4a', { hi: .7 }); an(8, '#f5ecd8', { sh: .14, hi: .3, light: '255,250,236', iw: .6 }); }
    const a = [M + b, M + b]; A.fotoEn(g, foto, a, [a[0] + w, a[1]], [a[0] + w, a[1] + h], [a[0], a[1] + h]);
    // un filo de luz en el vidrio, sin tapar las caras
    if (tipo !== 'abac') dentro(g, R(a[0], a[1], w, h), () => { const b = g.createLinearGradient(0, a[1], 0, a[1] + h * .62); b.addColorStop(0, 'rgba(255,255,255,.13)'); b.addColorStop(.45, 'rgba(255,255,255,.06)'); b.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = b; poli(g, [[a[0] + w * .8, a[1]], [a[0] + w * .94, a[1]], [a[0] + w * .78, a[1] + h * .64], [a[0] + w * .7, a[1] + h * .64]]); g.fill(); });
    A.grain(g, W, H, .14); c.pie = [W / 2, H - M]; return c;
  };

  /* ---------- Luz indirecta ----------
     El resplandor que se derrama por las cuatro orillas de un marco de w por h, hasta r unidades: fuerte junto a la orilla y cada vez más tenue. */
  A.luzMarco = (w, h, r) => {
    A.seed(991); const e = .75, W = w + 2 * r, H = h + 2 * r, [c, g] = cv(W, H, e, 1), im = g.createImageData(c.width, c.height), d = im.data, f = [rnd() * 6.3, rnd() * 6.3, rnd() * 6.3];
    for (let j = 0, i = 0; j < c.height; j++) for (let k = 0; k < c.width; k++, i += 4) {
      const x = Math.abs((k + .5) / e - W / 2) - w / 2, y = Math.abs((j + .5) / e - H / 2) - h / 2, s = Math.hypot(Math.max(0, x), Math.max(0, y)) / r; d[i] = d[i + 1] = d[i + 2] = 255; if (s >= 1) continue;
      const v = (1 - s) ** 2 * (.5 + .5 / (1 + (s / .34) ** 2)) * (1 + .07 * Math.sin(k * .05 + f[0]) + .06 * Math.sin(j * .06 + f[1]) + .05 * Math.sin((k + j) * .034 + f[2])); d[i + 3] = Math.max(0, Math.min(255, v * 214 + rnd() * 1.4 - .7));
    }
    g.putImageData(im, 0, 0); return c;
  };
})();
