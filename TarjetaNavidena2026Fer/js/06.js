/* =========================================================
   pincel.js — dibujar con curvas usando el mismo motor de acuarela.
   Las formas se escriben como trazos SVG ("M… C… Z") y se pintan con
   la receta de la posada: capas de lavado que no coinciden del todo,
   luz cálida de un lado, sombra azul del otro, granulado, borde de
   pigmento y tinta suelta (aquí con plumilla: engorda y adelgaza).
   ========================================================= */
(function () {
  'use strict';
  const P = window.TARJETA, A = P.paint, K = A.K, { rnd, shade, dab, bbox } = A;

  /* curva -> puntos (respeta las esquinas) */
  const memo = new Map();
  const pts = A.pts = (d, paso = 2.4) => {
    if (typeof d !== 'string') return d;
    const k = paso + '|' + d; if (memo.has(k)) return memo.get(k);
    const t = d.match(/[a-zA-Z]|-?(?:\d+\.?\d*|\.\d+)/g), out = []; let i = 0, c = 'M', x = 0, y = 0, x0 = 0, y0 = 0, px = 0, py = 0, prev = '';
    const num = () => parseFloat(t[i++]);
    const recta = (a, b) => { const sx = x, sy = y, n = Math.max(1, Math.ceil(Math.hypot(a - sx, b - sy) / (paso * 2))); for (let s = 1; s <= n; s++) out.push([sx + (a - sx) * s / n, sy + (b - sy) * s / n]); x = a; y = b; };
    const cub = (x1, y1, x2, y2, x3, y3) => { const n = Math.max(3, Math.ceil((Math.hypot(x1 - x, y1 - y) + Math.hypot(x2 - x1, y2 - y1) + Math.hypot(x3 - x2, y3 - y2)) / paso)); for (let s = 1; s <= n; s++) { const u = s / n, v = 1 - u; out.push([v * v * v * x + 3 * v * v * u * x1 + 3 * v * u * u * x2 + u * u * u * x3, v * v * v * y + 3 * v * v * u * y1 + 3 * v * u * u * y2 + u * u * u * y3]); } px = x2; py = y2; x = x3; y = y3; };
    while (i < t.length) {
      if (/[a-zA-Z]/.test(t[i])) c = t[i++];
      const r = c === c.toLowerCase(), C = c.toUpperCase(), ox = r ? x : 0, oy = r ? y : 0, lee = n => { const a = []; for (let q = 0; q < n; q++) a.push(num() + (q % 2 ? oy : ox)); return a; };
      if (C === 'M') { [x, y] = lee(2); x0 = x; y0 = y; out.push([x, y]); c = r ? 'l' : 'L'; }
      else if (C === 'L') recta(...lee(2));
      else if (C === 'H') recta(ox + num(), y);
      else if (C === 'V') recta(x, oy + num());
      else if (C === 'C') cub(...lee(6));
      else if (C === 'S') { const s = /[CS]/.test(prev), a = lee(4); cub(s ? 2 * x - px : x, s ? 2 * y - py : y, ...a); }
      else if (C === 'Q') { const a = lee(4); cub(x + 2 / 3 * (a[0] - x), y + 2 / 3 * (a[1] - y), a[2] + 2 / 3 * (a[0] - a[2]), a[3] + 2 / 3 * (a[1] - a[3]), a[2], a[3]); }
      else if (C === 'Z') { if (Math.hypot(x - x0, y - y0) > .01) recta(x0, y0); }
      prev = C;
    }
    memo.set(k, out); return out;
  };
  // mueve, escala y gira una forma
  A.tr = (d, x = 0, y = 0, sx = 1, sy = sx, r = 0) => { const c = Math.cos(r), s = Math.sin(r); return pts(d).map(([a, b]) => { a *= sx; b *= sy; return [x + a * c - b * s, y + a * s + b * c]; }); };
  // el pulso: desplaza el contorno con ondas suaves, no punto por punto
  const pulso = A.pulso = (q, amp, lam = 30) => {
    if (!amp) return q; const f = [rnd() * 6.3, rnd() * 6.3, rnd() * 6.3, rnd() * 6.3], out = []; let s = 0;
    for (let i = 0; i < q.length; i++) { if (i) s += Math.hypot(q[i][0] - q[i - 1][0], q[i][1] - q[i - 1][1]); const a = s / lam * 6.283; out.push([q[i][0] + amp * (Math.sin(a + f[0]) * .6 + Math.sin(a * 2.3 + f[1]) * .4), q[i][1] + amp * (Math.sin(a * 1.1 + f[2]) * .6 + Math.sin(a * 2.7 + f[3]) * .4)]); }
    return out;
  };
  const poli = A.poli = (g, q, cerrado = true) => { g.beginPath(); for (let i = 0; i < q.length; i++) i ? g.lineTo(q[i][0], q[i][1]) : g.moveTo(q[i][0], q[i][1]); if (cerrado) g.closePath(); };

  /* plumilla: un listón de tinta que cambia de grosor y a ratos casi se pierde */
  const pluma = A.pluma = (g, d, w = .9, o = {}) => {
    const q = pulso(pts(d, 1.5), o.amp == null ? .3 : o.amp, 46), n = q.length; if (n < 2) return;
    const S = [0]; for (let i = 1; i < n; i++) S.push(S[i - 1] + Math.hypot(q[i][0] - q[i - 1][0], q[i][1] - q[i - 1][1]));
    const T = S[n - 1] || 1, lam = o.lam || Math.max(30, Math.min(210, T / 5)), f1 = rnd() * 6.3, f2 = rnd() * 6.3, f3 = rnd() * 6.3, punta = o.punta == null ? .18 : o.punta, corte = o.corte == null ? .1 : o.corte, a = [], b = [];
    for (let i = 0; i < n; i++) {
      const p = q[Math.max(0, i - 1)], r = q[Math.min(n - 1, i + 1)], dx = r[0] - p[0], dy = r[1] - p[1], l = Math.hypot(dx, dy) || 1, u = S[i] / T;
      let gr = w * (.7 + .2 * Math.sin(S[i] / lam * 6.283 + f1) + .12 * Math.sin(S[i] / lam * 14.7 + f3)); const h = Math.sin(S[i] / lam * 3.9 + f2) * .7 + Math.sin(S[i] / lam * 9.1 + f1) * .3, z = -1 + corte * 1.7; if (h < z + .16) gr *= Math.max(.12, Math.min(1, (h - z) / .16)); if (punta) gr *= .2 + .8 * Math.min(1, u / punta, (1 - u) / punta);
      a.push([q[i][0] - dy / l * gr / 2, q[i][1] + dx / l * gr / 2]); b.push([q[i][0] + dy / l * gr / 2, q[i][1] - dx / l * gr / 2]);
    }
    g.save(); g.fillStyle = o.col || K.ink; g.globalAlpha = o.a == null ? .85 : o.a; poli(g, a.concat(b.reverse())); g.fill(); g.restore();
  };

  // charco de pigmento: orilla irregular, no un óvalo
  const charco = A.charco = (g, x, y, rx, ry, col, a = .2) => {
    const f = [rnd() * 6.3, rnd() * 6.3, rnd() * 6.3], q = []; for (let i = 0; i < 46; i++) { const t = i / 46 * 6.283, r = 1 + .16 * Math.sin(t * 2 + f[0]) + .1 * Math.sin(t * 3 + f[1]) + .05 * Math.sin(t * 7 + f[2]); q.push([x + Math.cos(t) * rx * r, y + Math.sin(t) * ry * r]); }
    g.save(); g.fillStyle = col; g.globalAlpha = a * .55; poli(g, q); g.fill(); g.globalAlpha = a * .4; poli(g, q.map(([u, v]) => [x + (u - x) * .82 + rx * .03, y + (v - y) * .84])); g.fill(); g.restore();
  };

  /* acuarela con curvas */
  A.agua = (g, d, col, o = {}) => {
    const q = pts(d), [x0, y0, x1, y1] = bbox(q), w = x1 - x0 || 1, h = y1 - y0 || 1, L = o.l || [.28, .16], M = Math.max(w, h), amp = o.amp == null ? .8 : o.amp, al = o.a == null ? 1 : o.a;
    const lx = x0 + w * L[0], ly = y0 + h * L[1], sx = x0 + w * (1 - L[0]), sy = y0 + h * (1 - L[1]), sh = o.sh == null ? .5 : o.sh, hi = o.hi == null ? .4 : o.hi, lc = o.light || '255,238,205';
    g.save(); g.fillStyle = col;
    for (let k = 0; k < 3; k++) { g.globalAlpha = .34 * al; poli(g, pulso(q, amp)); g.fill(); }
    g.globalAlpha = 1; poli(g, q); g.clip();
    if (o.solido !== false) { g.globalAlpha = .88 * al; g.fillRect(x0 - 2, y0 - 2, w + 4, h + 4); g.globalAlpha = 1; }
    if (hi) { const gr = g.createRadialGradient(lx, ly, 0, lx, ly, M * (o.r || .75)); gr.addColorStop(0, `rgba(${lc},${hi})`); gr.addColorStop(1, `rgba(${lc},0)`); g.fillStyle = gr; g.fillRect(x0 - 2, y0 - 2, w + 4, h + 4); }
    if (sh) {
      const gr = g.createLinearGradient(lx, ly, sx + (sx - lx) * .15, sy + (sy - ly) * .15); gr.addColorStop(.3, 'rgba(26,38,92,0)'); gr.addColorStop(1, `rgba(26,38,92,${sh * .8})`); g.fillStyle = gr; g.fillRect(x0 - 2, y0 - 2, w + 4, h + 4);
      for (let k = 0; k < (o.velos == null ? 4 : o.velos); k++) charco(g, sx + (rnd() - .5) * w * .5, sy + (rnd() - .5) * h * .5, w * (.24 + rnd() * .24), h * (.24 + rnd() * .24), shade(col, .55), sh * .17);
    }
    for (let k = 0; k < (o.flor || 0); k++) { const bx = x0 + w * (.15 + rnd() * .7), by = y0 + h * (.15 + rnd() * .7), br = Math.min(w, h) * (.1 + rnd() * .14); dab(g, bx, by, br, br * (.7 + rnd() * .4), A.mix(o.hexa || col, '#ffffff', .4), .2, rnd() * 3); }
    if (o.gran !== false) { const n = Math.min(o.nGran || 700, w * h / 22); for (let i = 0; i < n; i++) dab(g, x0 + rnd() * w, y0 + rnd() * h, .3 + rnd() * .7, .3 + rnd() * .7, shade(col, .55), .1); }
    g.restore();
    if (o.edge !== false) { g.save(); g.strokeStyle = shade(col, .58); g.lineWidth = o.ew || .9; for (let k = 0; k < 2; k++) { g.globalAlpha = .3 * al; poli(g, pulso(q, .5)); g.stroke(); } g.restore(); }
    if (o.ink) { const c = q.concat([q[0]]); pluma(g, c, o.iw || .95, { a: o.ink, punta: 0, corte: o.corte == null ? .12 : o.corte }); if (o.doble !== false) pluma(g, c.map(([x, y]) => [x + .5, y - .4]), (o.iw || .95) * .5, { a: o.ink * .5, punta: 0, corte: .3, amp: .8 }); }
  };
  // pinta solo adentro de una forma
  A.dentro = (g, d, fn) => { g.save(); poli(g, pts(d)); g.clip(); fn(g); g.restore(); };
  // veladura: una capa transparente con su orilla
  A.velo = (g, d, col, a = .3, o = {}) => { const q = pts(d); g.save(); g.fillStyle = col; for (let k = 0; k < 2; k++) { g.globalAlpha = a * .58; poli(g, pulso(q, o.amp == null ? 1 : o.amp)); g.fill(); } if (o.borde) { g.strokeStyle = col; g.globalAlpha = a * .5; g.lineWidth = .6; poli(g, q); g.stroke(); } g.restore(); };
  // mancha difusa (rgb como '20,30,80')
  A.mancha = (g, x, y, rx, ry, rgb, a = .4, rot = 0) => { g.save(); g.translate(x, y); g.rotate(rot); g.scale(rx, ry); const gr = g.createRadialGradient(0, 0, 0, 0, 0, 1); gr.addColorStop(0, `rgba(${rgb},${a})`); gr.addColorStop(.5, `rgba(${rgb},${a * .5})`); gr.addColorStop(1, `rgba(${rgb},0)`); g.fillStyle = gr; g.fillRect(-1, -1, 2, 2); g.restore(); };

  /* moño de listón: dos lazos con su doblez, nudo y dos puntas */
  A.mono = (g, x, y, s, col, o = {}) => {
    const lazo = 'M0 0 C-7 -13 -24 -23 -35 -17 C-43 -11 -42 5 -34 11 C-24 16 -9 9 0 0 Z', hueco = 'M-9 -1 C-16 -8 -26 -13 -32 -9 C-36 -4 -34 3 -29 5 C-22 7 -14 4 -9 -1 Z';
    const cola = 'M-3 3 C-8 14 -10 26 -20 41 L-11 39 L-7 46 C-2 31 3 17 3 3 Z', ink = o.ink == null ? .6 : o.ink, op = { sh: .45, hi: .4, gran: false, ink, iw: .8 / Math.max(.7, s), amp: .4 };
    if (o.cola !== false) for (const k of [-1, 1]) { const p = A.tr(cola, x, y, s * (k > 0 ? -1 : 1), s * (k > 0 ? 1 : .92)); A.agua(g, p, k > 0 ? shade2(col, .88) : col, op); }
    for (const k of [-1, 1]) { const p = A.tr(lazo, x, y, k > 0 ? -s : s, s); A.agua(g, p, col, Object.assign({}, op, { l: k > 0 ? [.4, .1] : [.25, .1] })); A.velo(g, A.tr(hueco, x, y, k > 0 ? -s : s, s), shade(col, .45), .75, { amp: .3 }); A.brush(g, x + k * 6 * s, y - 5 * s, x + k * 27 * s, y - 17 * s, 1.7 * s, 'rgba(255,240,220,.55)', .8); }
    A.agua(g, A.tr('M-6 -7 C-2 -9 3 -9 6 -6 C8 -1 7 5 5 7 C1 9 -4 9 -6 6 C-8 1 -8 -4 -6 -7 Z', x, y, s), shade2(col, .92), op); dab(g, x - 2 * s, y - 3 * s, 1.8 * s, 1.2 * s, 'rgba(255,240,220,.7)', .8);
  };
  // shade() devuelve rgb(); mix y agua esperan hex
  const shade2 = A.shadeHex = (h, k) => '#' + A.hex(h).map(v => Math.max(0, Math.min(255, Math.round(v * k))).toString(16).padStart(2, '0')).join('');
  A.mixHex = (a, b, t) => { const x = A.hex(a), y = A.hex(b); return '#' + x.map((v, i) => Math.round(v + (y[i] - v) * t).toString(16).padStart(2, '0')).join(''); };

  /* Acabado de acuarela: pigmento disparejo, orillas de charco y colores un poco apagados.
     Se da al final, encima de la pieza ya pintada y sin salirse de su silueta. */
  let tejido = null;
  const charcos = () => {
    if (tejido) return tejido; const n = 512, c = document.createElement('canvas'); c.width = c.height = n; const g = c.getContext('2d'), im = g.createImageData(n, n), d = im.data, R = A.rnd;
    A.seed(77); const oct = [[4, .5], [8, .27], [17, .15], [37, .08]].map(([f, p]) => { const v = new Float32Array(f * f); for (let i = 0; i < v.length; i++) v[i] = R(); return [f, p, v]; });
    const val = (f, v, x, y) => { const X = x / n * f, Y = y / n * f, a = Math.floor(X), b = Math.floor(Y), u = X - a, w = Y - b, s = u * u * (3 - 2 * u), t = w * w * (3 - 2 * w), q = (i, j) => v[(j % f) * f + i % f]; return (q(a, b) * (1 - s) + q(a + 1, b) * s) * (1 - t) + (q(a, b + 1) * (1 - s) + q(a + 1, b + 1) * s) * t; };
    for (let y = 0, i = 0; y < n; y++) for (let x = 0; x < n; x++, i += 4) {
      let s = 0; for (const [f, p, v] of oct) s += p * val(f, v, x, y); const k = (s - .5) * 3 + (R() - .5) * .34, u = (s - .56) / .05, w = (s - .4) / .05, m = (u > 0 && u < 1 ? 1 - u : u > -.16 && u <= 0 ? 1 + u / .16 : 0) + .6 * (w > 0 && w < 1 ? 1 - w : w > -.16 && w <= 0 ? 1 + w / .16 : 0);
      const a = k < 0 ? -k * .3 : k * .2, b = m * .075; if (k < 0 || b > a) { d[i] = 22; d[i + 1] = 26; d[i + 2] = 66; d[i + 3] = 255 * Math.min(.42, (k < 0 ? a : 0) + b); } else { d[i] = 255; d[i + 1] = 244; d[i + 2] = 226; d[i + 3] = 255 * Math.min(.3, a); }
    }
    g.putImageData(im, 0, 0); return tejido = c;
  };
  A.aguada = (c, k = 1, o = {}) => {
    const t = charcos(), g = c.getContext('2d'), S = c.width / c.lw; g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-atop';
    for (const [e, a, dx, dy] of [[(o.e || .9), .62, 40, 90], [(o.e || .9) * .37, .3, 210, 20]]) { const p = g.createPattern(t, 'repeat'); p.setTransform(new DOMMatrix([e * S, 0, 0, e * S, dx * S, dy * S])); g.globalAlpha = a * k; g.fillStyle = p; g.fillRect(0, 0, c.width, c.height); }
    g.globalAlpha = (o.velo == null ? .1 : o.velo) * k; g.fillStyle = o.tono || '#7d7f92'; g.fillRect(0, 0, c.width, c.height); g.restore(); return c;
  };
})();
