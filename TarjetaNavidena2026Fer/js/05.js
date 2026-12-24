/* =========================================================
   acuarela.js — el motor de acuarela de la invitación de la posada
   (261107 Posada Su y Hermanos/js/acuarela.js), tal cual: lavados con
   borde de pigmento, volumen con luz cálida y sombra azul, tinta suelta
   y grano de papel. Solo se quitaron las piezas de la villa que aquí no
   se usan y se dejaron a la vista las herramientas para pinturas.js.
   ========================================================= */
(function () {
  'use strict';
  const P = window.TARJETA = window.TARJETA || {};
  const A = P.paint = {};

  /* ---------- Paleta ---------- */
  const K = A.K = {
    ink: '#1a1d30', navy: '#0f1d42', navy2: '#16295a', cobalt: '#2350a8', electric: '#3d7ce0', mist: '#8aa2cf',
    snow: '#f5efe2', snowLit: '#fbf3df', snowB: '#c3d3ee', snowS: '#7f9cd6', snowD: '#4e6db3',
    gold: '#f6c453', goldW: '#ffe39a', amber: '#eb9634', goldD: '#c79a3c',
    pine: '#2c5a40', pineD: '#1b3d2c', racing: '#1f4d35', racingL: '#2f7049', sage: '#9fb79a', sageD: '#7b9878',
    burg: '#7d1e2e', burgL: '#a3303f', cream: '#f2e8d2', camel: '#c79a64', wood: '#7a5638', woodD: '#4a3222',
    stone: '#d9d1c1', stoneS: '#9ea8c2', brick: '#9a4b3b', slate: '#5d6b88', iron: '#22252f',
    skin: ['#f1d0b2', '#e3b48f', '#c99068', '#9e6e4c'], hair: ['#3b2a20', '#6b4a2a', '#c99a5b', '#1e1a1a', '#8a3b22']
  };
  const COATS = A.COATS = ['#7d1e2e', '#1f4d35', '#16295a', '#c79a64', '#2350a8', '#5a6b4b', '#8a4a2e', '#3c3f55', '#a3303f', '#d7c7a6', '#2f7049', '#6e2a4a'];
  const HATS = A.HATS = ['#7d1e2e', '#f2e8d2', '#1f4d35', '#16295a', '#c79a3c', '#a3303f', '#2350a8'];

  /* ---------- Utilidades ---------- */
  let seed = 1;
  const rnd = A.rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
  A.seed = s => { seed = (Math.abs(s | 0) % 2147483646) + 1; };
  A.S = 2;   // pixeles por unidad de pintura
  // en pantallas chicas los lienzos se pintan más ligeros (A.q); fijo = la escala ya viene calculada
  A.q = Math.min(innerWidth, innerHeight, screen.width || 9999, screen.height || 9999) < 560 ? .72 : 1;
  const cv = A.cv = (w, h, S = A.S, fijo) => { if (!fijo) S *= A.q; const c = document.createElement('canvas'); c.width = Math.ceil(w * S); c.height = Math.ceil(h * S); const g = c.getContext('2d'); g.scale(S, S); g.lineCap = 'round'; g.lineJoin = 'round'; c.lw = w; c.lh = h; return [c, g]; };
  const hex = h => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
  const shade = A.shade = (h, k) => { const [r, g, b] = hex(h); return `rgb(${Math.min(255, r * k) | 0},${Math.min(255, g * k) | 0},${Math.min(255, b * k) | 0})`; };
  const mix = A.mix = (a, b, t) => { const x = hex(a), y = hex(b); return `rgb(${x[0] + (y[0] - x[0]) * t | 0},${x[1] + (y[1] - x[1]) * t | 0},${x[2] + (y[2] - x[2]) * t | 0})`; };
  let noiseCanvas = null;
  function grain(g, w, h, a = .55) {
    if (!noiseCanvas) {
      noiseCanvas = document.createElement('canvas'); noiseCanvas.width = noiseCanvas.height = 128;
      const ng = noiseCanvas.getContext('2d'), id = ng.createImageData(128, 128);
      for (let i = 0; i < id.data.length; i += 4) { const v = Math.random() < .5 ? 30 : 230; id.data[i] = id.data[i + 1] = id.data[i + 2] = v; id.data[i + 3] = Math.random() < .55 ? 34 : 0; }
      ng.putImageData(id, 0, 0);
    }
    g.save(); g.globalCompositeOperation = 'source-atop'; g.globalAlpha = a; g.fillStyle = g.createPattern(noiseCanvas, 'repeat'); g.fillRect(0, 0, w, h); g.restore();
  }
  A.grain = grain;
  function path(g, pts, j = 1.6, closed = true) {
    g.beginPath();
    for (let i = 0; i < pts.length; i++) { const x = pts[i][0] + (rnd() - .5) * j, y = pts[i][1] + (rnd() - .5) * j; i ? g.lineTo(x, y) : g.moveTo(x, y); }
    if (closed) g.closePath();
  }
  // lavado de acuarela: tres capas transparentes + borde con más pigmento
  const wash = A.wash = (g, pts, col, a = .9, o = {}) => {
    g.save(); g.fillStyle = col;
    for (let k = 0; k < 3; k++) { g.globalAlpha = a * .42; path(g, pts, o.j == null ? 2 : o.j); g.fill(); }
    if (o.edge !== false) { g.globalAlpha = a * .5; g.strokeStyle = shade(col, .7); g.lineWidth = o.ew || 1.1; path(g, pts, .9); g.stroke(); }
    g.restore();
  };
  // tinta: trazo suelto, con pequeños temblores
  const ink = A.ink = (g, pts, w = .8, closed = false, a = .88, col = K.ink) => {
    g.save(); g.strokeStyle = col; g.globalAlpha = a; g.lineWidth = w; g.beginPath();
    for (let i = 0; i < pts.length; i++) {
      const x = pts[i][0] + (rnd() - .5) * .7, y = pts[i][1] + (rnd() - .5) * .7;
      if (!i) g.moveTo(x, y); else { const p = pts[i - 1]; g.quadraticCurveTo((p[0] + x) / 2 + (rnd() - .5) * 1.1, (p[1] + y) / 2 + (rnd() - .5) * 1.1, x, y); }
    }
    if (closed) g.closePath(); g.stroke(); g.restore();
  };
  const line = A.line = (g, x1, y1, x2, y2, w = .8, a = .85, col = K.ink) => ink(g, [[x1, y1], [x2, y2]], w, false, a, col);
  const dab = A.dab = (g, x, y, rx, ry, col, a = .8, rot = 0) => { g.save(); g.globalAlpha = a; g.fillStyle = col; g.translate(x, y); g.rotate(rot); g.beginPath(); g.ellipse(0, 0, Math.max(.3, rx), Math.max(.3, ry), 0, 0, 6.2832); g.fill(); g.restore(); };
  const brush = A.brush = (g, x1, y1, x2, y2, w, col, a = .8) => {
    g.save(); g.strokeStyle = col; g.globalAlpha = a; g.lineWidth = w; g.beginPath(); g.moveTo(x1, y1);
    g.quadraticCurveTo((x1 + x2) / 2 + (rnd() - .5) * w * 1.6, (y1 + y2) / 2 + (rnd() - .5) * w * 1.6, x2, y2); g.stroke();
    g.globalAlpha = a * .45; g.lineWidth = w * .5; g.beginPath(); g.moveTo(x1 + w * .3, y1 - w * .2); g.lineTo(x2 + w * .2, y2 - w * .2); g.stroke(); g.restore();
  };
  const glow = A.glow = (g, x, y, r, rgb = '255,196,96', a = .6) => {
    const gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, `rgba(${rgb},${a})`); gr.addColorStop(.4, `rgba(${rgb},${a * .35})`); gr.addColorStop(1, `rgba(${rgb},0)`);
    g.save(); g.globalCompositeOperation = 'lighter'; g.fillStyle = gr; g.fillRect(x - r, y - r, r * 2, r * 2); g.restore();
  };
  const shadeSide = (g, w, h, x0, x1, a = .45) => { g.save(); g.globalCompositeOperation = 'source-atop'; const gr = g.createLinearGradient(x0, 0, x1, 0); gr.addColorStop(0, 'rgba(18,34,86,0)'); gr.addColorStop(1, `rgba(18,34,86,${a})`); g.fillStyle = gr; g.fillRect(0, 0, w, h); g.restore(); };

  /* ---------- Ventana encendida ---------- */
  function windowLit(g, x, y, w, h, o = {}) {
    const gr = g.createRadialGradient(x + w / 2, y + h * .6, 1, x + w / 2, y + h / 2, Math.max(w, h));
    gr.addColorStop(0, K.goldW); gr.addColorStop(.5, K.gold); gr.addColorStop(1, K.amber);
    g.save(); g.fillStyle = gr; path(g, [[x, y], [x + w, y], [x + w, y + h], [x, y + h]], .5); g.fill(); g.restore();
    if (o.silh) { dab(g, x + w * .5, y + h * .62, w * .28, h * .3, 'rgba(40,30,40,.7)'); dab(g, x + w * .5, y + h * .32, w * .17, w * .17, 'rgba(40,30,40,.72)'); }
    ink(g, [[x, y], [x + w, y], [x + w, y + h], [x, y + h]], .75, true);
    line(g, x + w / 2, y, x + w / 2, y + h, .55, .7); line(g, x, y + h * .45, x + w, y + h * .45, .55, .7);
    brush(g, x - 1.5, y + h + 1, x + w + 1.5, y + h + 1, 2.2, K.snowLit, .95);
    if (o.wreath) wreath(g, x + w / 2, y - 3.5, w * .32);
    glow(g, x + w / 2, y + h / 2, Math.max(w, h) * 1.25, '255,190,90', .42);
  }
  function wreath(g, x, y, r) {
    for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283; dab(g, x + Math.cos(a) * r, y + Math.sin(a) * r, r * .42, r * .3, i % 2 ? K.pine : K.racingL, .9, a); }
    for (let i = 0; i < 6; i++) { const a = i / 6 * 6.283 + .3; dab(g, x + Math.cos(a) * r, y + Math.sin(a) * r, r * .17, r * .17, K.gold, 1); }
    dab(g, x - r * .25, y + r * .9, r * .3, r * .18, K.burg, 1, .5); dab(g, x + r * .25, y + r * .9, r * .3, r * .18, K.burg, 1, -.5);
  }
  function garland(g, pts, w = 3) {
    for (let i = 0; i < pts.length - 1; i++) {
      const [x1, y1] = pts[i], [x2, y2] = pts[i + 1], n = Math.max(2, Math.round(Math.hypot(x2 - x1, y2 - y1) / 2.6));
      for (let k = 0; k < n; k++) { const t = k / n, x = x1 + (x2 - x1) * t, y = y1 + (y2 - y1) * t; dab(g, x, y, w * .7, w * .45, k % 2 ? K.pine : K.racingL, .9, rnd() * 3); if (k % 3 === 0) dab(g, x, y + w * .3, w * .32, w * .32, K.gold, 1); }
    }
  }
  A.wreath = wreath;

  /* ---------- Pino nevado (toile / acuarela) ---------- */
  A.pine = (o = {}) => {
    A.seed(o.seed || 7);
    const W = 90, H = 150, [c, g] = cv(W, H), cx = 45, base = 146, top = 8, snow = o.snow == null ? 1 : o.snow, col = o.color || K.pine;
    brush(g, cx, base, cx, base - 20, 3.4, K.woodD, .9);
    const sil = [[cx, top - 2]]; for (let i = 0; i <= 10; i++) { const t = i / 10, y = top + (base - 26 - top) * t + 8; sil.push([cx + (4 + t * 37) * (i % 2 ? .78 : 1), y]); }
    for (let i = 10; i >= 0; i--) { const t = i / 10, y = top + (base - 26 - top) * t + 8; sil.push([cx - (4 + t * 37) * (i % 2 ? .78 : 1), y]); }
    wash(g, sil, shade(col, .82), .85, { ew: .8 });
    const n = 10;
    for (let i = 0; i < n; i++) {
      const t = i / (n - 1), y = top + (base - 26 - top) * t + 4, w = 4 + t * 37;
      dab(g, cx, y + 5, w * .82, 2.6, shade(col, .5), .45);
      for (let k = 0; k < 9; k++) { const s = k % 2 ? 1 : -1, dx = s * rnd() * w, dr = Math.abs(dx) / Math.max(1, w) * 6; dab(g, cx + dx, y + dr, 3 + rnd() * w * .26, 2.2 + rnd() * 2.4, shade(col, .78 + rnd() * .4), .55, s * (.25 + rnd() * .35)); }
      if (snow) for (let k = 0; k < 5; k++) { const s = k % 2 ? 1 : -1, dx = s * rnd() * w * .85; dab(g, cx + dx, y - 1.4 + Math.abs(dx) / Math.max(1, w) * 5, 2.6 + rnd() * w * .2, 1.4 + rnd() * 1.1, s > 0 ? K.snowB : K.snowLit, .92 * snow, s * .3); }
      ink(g, [[cx - w, y + 6], [cx - w * .5, y + 2], [cx, y - 1.5], [cx + w * .5, y + 2], [cx + w, y + 6]], .5, false, .5);
    }
    shadeSide(g, W, H, cx - 25, cx + 42, .5);
    for (let k = 0; k < 18; k++) { const y = 28 + rnd() * 104, x = cx + 4 + rnd() * (y / 4); line(g, x, y, x + 5, y + 4, .35, .38); }
    grain(g, W, H);
    return c;
  };

  /* ---------- Árbol de Navidad enorme (puntos de colores sueltos) ---------- */
  A.bigTree = () => {
    A.seed(99);
    const W = 260, H = 430, [c, g] = cv(W, H), cx = 130, base = 424, top = 26;
    brush(g, cx, base, cx, base - 36, 9, K.woodD, .95);
    { const sil = [[cx, top]]; for (let i = 0; i <= 18; i++) { const y = top + (base - 46 - top) * i / 18 + 14; sil.push([cx + (6 + (y - top) / (base - 40 - top) * 112) * (i % 2 ? .82 : 1), y]); } for (let i = 18; i >= 0; i--) { const y = top + (base - 46 - top) * i / 18 + 14; sil.push([cx - (6 + (y - top) / (base - 40 - top) * 112) * (i % 2 ? .82 : 1), y]); } wash(g, sil, shade(K.pine, .85), .9, { ew: 1 }); }
    const tw = y => 6 + (y - top) / (base - 40 - top) * 112;
    for (let i = 0; i < 18; i++) {
      const t = i / 17, y = top + (base - 46 - top) * t + 6, w = tw(y);
      dab(g, cx, y + 9, w * .86, 4, K.pineD, .5);
      for (let k = 0; k < 16; k++) { const s = k % 2 ? 1 : -1, dx = s * rnd() * w, dr = Math.abs(dx) / w * 11; dab(g, cx + dx, y + dr, 5 + rnd() * w * .22, 3 + rnd() * 4, shade(K.pine, .75 + rnd() * .45), .55, s * (.3 + rnd() * .3)); }
      for (let k = 0; k < 3; k++) { const s = k % 2 ? 1 : -1, dx = s * rnd() * w * .7; dab(g, cx + dx, y + Math.abs(dx) / w * 9, 4 + rnd() * 6, 1.6, K.snowLit, .55, s * .35); }
      ink(g, [[cx - w, y + 11], [cx - w * .5, y + 4], [cx, y], [cx + w * .5, y + 4], [cx + w, y + 11]], .6, false, .45);
    }
    shadeSide(g, W, H, cx - 40, cx + 120, .38);
    const lights = [];
    // cadenas de luces doradas en espiral
    for (let s = 0; s < 5; s++) {
      const y0 = 70 + s * 66, pts = [];
      for (let k = 0; k <= 16; k++) { const t = k / 16, y = y0 + t * 40, w = tw(y) * .92; pts.push([cx - w + 2 * w * t, y + Math.sin(t * Math.PI) * 8]); }
      for (let k = 0; k < pts.length; k++) { const [x, y] = pts[k]; dab(g, x, y, 1.7, 1.7, K.goldW, 1); if (k % 2) lights.push([x / W, y / H, 0xffd27a]); }
    }
    // puntos de colores (como la ilustración de Nueva York)
    const dots = [K.burgL, K.gold, '#f3f0e6', K.racingL, '#3d6fd0', K.amber, '#e05a4a'];
    for (let i = 0; i < 240; i++) { const y = top + 24 + rnd() * (base - 70 - top), w = tw(y) * .95, x = cx + (rnd() * 2 - 1) * w; dab(g, x, y, 1.6 + rnd() * 1.6, 1.4 + rnd() * 1.4, dots[i % dots.length], .9, rnd() * 3); }
    // esferas rojas, doradas y blancas
    const balls = [K.burg, K.gold, '#f5f0e4'];
    for (let i = 0; i < 46; i++) {
      const y = top + 40 + rnd() * (base - 90 - top), w = tw(y) * .88, x = cx + (rnd() * 2 - 1) * w, r = 3 + rnd() * 2.6, col = balls[i % 3];
      line(g, x, y - r - 2, x, y - r, .5, .6);
      dab(g, x, y, r, r, col, 1); dab(g, x - r * .35, y - r * .35, r * .3, r * .3, '#fff', .7); ink(g, [[x - r, y], [x, y - r], [x + r, y], [x, y + r], [x - r, y]], .45, true, .6);
      if (i % 4 === 0) lights.push([x / W, y / H, col === K.burg ? 0xff8a6a : 0xffe0a0]);
    }
    // estrella dorada
    const st = []; for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 6 : 15; st.push([cx + Math.cos(a) * r, top - 4 + Math.sin(a) * r]); }
    glow(g, cx, top - 4, 40, '255,210,120', .7);
    wash(g, st, K.gold, 1); ink(g, st, .8, true);
    lights.push([cx / W, (top - 4) / H, 0xffe7a0]);
    grain(g, W, H, .45);
    c.lights = lights;
    return c;
  };

  A.gifts = () => {
    A.seed(19); const W = 130, H = 80, [c, g] = cv(W, H);
    const box = (x, y, w, h) => { wash(g, [[x, y], [x + w, y], [x + w, y - h], [x, y - h]], rnd() < .6 ? K.sage : K.sageD, 1); line(g, x + w / 2, y, x + w / 2, y - h, 1.6, 1, K.burg); line(g, x, y - h / 2, x + w, y - h / 2, 1.4, 1, K.burg); dab(g, x + w / 2 - 3, y - h - 2, 3.4, 2, K.burg, 1, .4); dab(g, x + w / 2 + 3, y - h - 2, 3.4, 2, K.burg, 1, -.4); ink(g, [[x, y], [x, y - h], [x + w, y - h], [x + w, y]], .55, false, .7); };
    box(8, 76, 34, 24); box(44, 76, 40, 30); box(88, 76, 30, 20); box(24, 52, 26, 18); box(58, 46, 22, 16); box(92, 56, 20, 14);
    grain(g, W, H, .4); return c;
  };
  /* ---------- Rama nevada para las esquinas ---------- */
  A.branch = (flip) => {
    A.seed(flip ? 71 : 73); const W = 260, H = 200, [c, g] = cv(W, H);
    if (flip) { g.translate(W, H); g.scale(-1, -1); }
    brush(g, -10, 20, 200, 120, 6, K.woodD, 1);
    for (let i = 0; i < 26; i++) {
      const t = i / 26, x = -10 + 210 * t, y = 20 + 100 * t;
      for (let k = 0; k < 9; k++) { const a = (k / 9 - .5) * 2.4 + (i % 2 ? .4 : -.4); brush(g, x, y, x + Math.cos(a + .6) * (18 - t * 6), y + Math.sin(a + .6) * (18 - t * 6), 1.6, shade(K.pine, .7 + rnd() * .5), .9); }
      dab(g, x + 4, y - 5, 10 - t * 4, 4, K.snowLit, .95, .4); dab(g, x + 6, y - 2, 8 - t * 3, 2.4, K.snowB, .8, .4);
    }
    dab(g, 120, 72, 5, 5, K.burg, 1); dab(g, 128, 76, 4.4, 4.4, K.gold, 1);
    grain(g, W, H, .4); return c;
  };

  /* ---------- Texturas pequeñas: halo, charco, sombra, humo, chispa, copos, reflejo ---------- */
  A.halo = () => { const [c, g] = cv(64, 64); glow(g, 32, 32, 32, '255,200,110', 1); return c; };
  A.blob = () => { const [c, g] = cv(64, 64); const gr = g.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, 'rgba(40,70,150,.75)'); gr.addColorStop(1, 'rgba(40,70,150,0)'); g.fillStyle = gr; g.fillRect(0, 0, 64, 64); return c; };
  A.smoke = () => { A.seed(95); const [c, g] = cv(64, 64); for (let i = 0; i < 9; i++) dab(g, 22 + rnd() * 20, 22 + rnd() * 20, 8 + rnd() * 10, 7 + rnd() * 8, rnd() < .5 ? '#c6d2ea' : '#9fb0d4', .22, rnd() * 3); return c; };
  A.spark = () => { const [c, g] = cv(16, 16); glow(g, 8, 8, 8, '255,190,90', 1); return c; };
  A.flake = (soft) => { const [c, g] = cv(32, 32); const gr = g.createRadialGradient(16, 16, 0, 16, 16, 16); gr.addColorStop(0, 'rgba(250,248,240,1)'); gr.addColorStop(soft ? .2 : .45, 'rgba(250,248,240,.9)'); gr.addColorStop(1, 'rgba(250,248,240,0)'); g.fillStyle = gr; g.fillRect(0, 0, 32, 32); return c; };
  A.streak = () => {
    A.seed(97); const [c, g] = cv(32, 128);
    for (let i = 0; i < 5; i++) { const x = 16 + (rnd() - .5) * 12, gr = g.createLinearGradient(0, 0, 0, 128); gr.addColorStop(0, 'rgba(255,214,140,0)'); gr.addColorStop(.25, 'rgba(255,214,140,.35)'); gr.addColorStop(1, 'rgba(255,214,140,0)'); g.save(); g.strokeStyle = gr; g.lineWidth = 3 + rnd() * 4; g.lineCap = 'round'; g.beginPath(); g.moveTo(x, 4); for (let y = 4; y <= 124; y += 10) g.lineTo(x + Math.sin(y * .09 + i) * 1.6, y); g.stroke(); g.restore(); }
    return c;
  };
  /* =========================================================
     PANTALLA DE APERTURA — la misma luz de la villa, en acuarela:
     hora azul afuera (plaza nevada con ventanas encendidas),
     luz de lámpara adentro, sombras azuladas y profundidad.
     (la plaza nevada en acuarela + la fachada estilo Ralph Lauren)
     ========================================================= */
  const PAPER = '#f6f1e5';
  // tinta suelta: la misma línea dos o tres veces, un poco movida, como boceto a pluma
  const sketch = A.sketch = (g, pts, w = .7, n = 2, a = .75, closed = false) => { for (let k = 0; k < n; k++) ink(g, pts.map(([x, y]) => [x + (rnd() - .5) * 1.6, y + (rnd() - .5) * 1.6]), w * (k ? .7 : 1), closed, a * (k ? .6 : 1)); };
  const loose = (g, pts, col, a = .75) => { g.save(); g.fillStyle = col; for (let k = 0; k < 2; k++) { g.globalAlpha = a * .5; path(g, pts.map(([x, y]) => [x + (rnd() - .5) * 3, y + (rnd() - .5) * 3]), 2.5); g.fill(); } g.restore(); };
  const splat = (g, x0, y0, x1, y1, n, col, a = .5) => { for (let i = 0; i < n; i++) dab(g, x0 + rnd() * (x1 - x0), y0 + rnd() * (y1 - y0), .6 + rnd() * 1.6, .6 + rnd() * 1.6, col, a * (.4 + rnd() * .6)); };
  const bbox = pts => { let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; for (const [x, y] of pts) { if (x < x0) x0 = x; if (y < y0) y0 = y; if (x > x1) x1 = x; if (y > y1) y1 = y; } return [x0, y0, x1, y1]; };
  // contorno suave (curvas por los puntos medios)
  function curve(g, pts, j = .6, closed = true) {
    const q = pts.map(([x, y]) => [x + (rnd() - .5) * j, y + (rnd() - .5) * j]), n = q.length, m = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
    g.beginPath();
    if (closed) { const s = m(q[n - 1], q[0]); g.moveTo(s[0], s[1]); for (let i = 0; i < n; i++) { const e = m(q[i], q[(i + 1) % n]); g.quadraticCurveTo(q[i][0], q[i][1], e[0], e[1]); } g.closePath(); }
    else { g.moveTo(q[0][0], q[0][1]); for (let i = 1; i < n - 1; i++) { const e = m(q[i], q[i + 1]); g.quadraticCurveTo(q[i][0], q[i][1], e[0], e[1]); } g.lineTo(q[n - 1][0], q[n - 1][1]); }
  }
  // volumen pintado: lavado en capas + luz cálida de un lado + sombra azul del otro,
  // granulado del pigmento y borde más oscuro donde se seca el agua
  const vol = A.vol = (g, pts, col, o = {}) => {
    const [x0, y0, x1, y1] = bbox(pts), w = x1 - x0 || 1, h = y1 - y0 || 1, L = o.l || [.3, .2], sm = o.poly ? (q, j) => path(g, q, j) : (q, j) => curve(g, q, j);
    g.save(); g.fillStyle = col;
    for (let k = 0; k < 3; k++) { g.globalAlpha = (o.a || 1) * .45; sm(pts, o.j == null ? .8 : o.j); g.fill(); }
    g.globalAlpha = o.a || 1; sm(pts, 0); g.clip();
    const lx = x0 + w * L[0], ly = y0 + h * L[1], R = Math.max(w, h), lc = o.light || '255,238,205';
    let gr = g.createRadialGradient(lx, ly, 0, lx, ly, R * (o.r || .8)); gr.addColorStop(0, `rgba(${lc},${o.hi == null ? .42 : o.hi})`); gr.addColorStop(1, `rgba(${lc},0)`);
    g.fillStyle = gr; g.fillRect(x0 - 2, y0 - 2, w + 4, h + 4);
    const sx = x0 + w * (1 - L[0]), sy = y0 + h * (1 - L[1]);
    gr = g.createLinearGradient(lx, ly, sx + (sx - lx) * .15, sy + (sy - ly) * .15); gr.addColorStop(.32, 'rgba(26,38,92,0)'); gr.addColorStop(1, `rgba(26,38,92,${o.sh == null ? .5 : o.sh})`);
    g.fillStyle = gr; g.fillRect(x0 - 2, y0 - 2, w + 4, h + 4);
    if (o.gran !== false) { const n = Math.min(900, w * h / 26); for (let i = 0; i < n; i++) dab(g, x0 + rnd() * w, y0 + rnd() * h, .3 + rnd() * .8, .3 + rnd() * .8, shade(col, .55), .1); }
    g.restore();
    if (o.edge !== false) { g.save(); g.strokeStyle = shade(col, .6); g.globalAlpha = .5; g.lineWidth = o.ew || .9; sm(pts, .5); g.stroke(); g.restore(); }
    if (o.ink) { g.save(); g.strokeStyle = K.ink; g.globalAlpha = o.ink; g.lineWidth = o.iw || .6; sm(pts, .7); g.stroke(); g.restore(); }
  };
  // esfera de adorno con brillo y sombra
  const bauble = (g, x, y, r, col) => { dab(g, x + r * .25, y + r * .3, r, r, shade(col, .55), .7); dab(g, x, y, r, r, col, 1); dab(g, x - r * .35, y - r * .35, r * .38, r * .32, '#fff6dc', .85); };
  // foquito encendido
  const bulb = (g, x, y, r = 1.4, rgb = '255,206,120') => { glow(g, x, y, r * 6, rgb, .55); dab(g, x, y, r, r, '#fff1c8', 1); };
  const goldWreath = (g, x, y, r) => {
    dab(g, x + r * .1, y + r * .16, r * 1.2, r * 1.2, 'rgba(30,40,60,.18)', 1);
    for (let i = 0; i < 34; i++) { const a = i / 34 * 6.283, lit = Math.sin(a + 2.4) > 0; dab(g, x + Math.cos(a) * r, y + Math.sin(a) * r, r * .28, r * .17, lit ? (rnd() < .5 ? '#6d9a45' : '#5a8a3c') : (rnd() < .5 ? '#2f5a2c' : '#24482a'), .9, a + 1.2); }
    for (let i = 0; i < 14; i++) { const a = i / 14 * 6.283, rr = r * (.86 + rnd() * .28); dab(g, x + Math.cos(a) * rr + .4, y + Math.sin(a) * rr + .4, r * .1, r * .08, '#2a3a18', .5); dab(g, x + Math.cos(a) * rr - r * .05, y + Math.sin(a) * rr - r * .05, r * .08, r * .08, '#b08a3a', .8, a); }
    for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283 + rnd() * .3, rr = r * (.85 + rnd() * .3); bauble(g, x + Math.cos(a) * rr, y + Math.sin(a) * rr, r * .12, '#d9a93e'); }
    vol(g, [[x - r * .05, y + r * 1.02], [x - r * .55, y + r * .8], [x - r * .6, y + r * 1.2]], K.burg, { sh: .4, gran: false, ew: .6 });
    vol(g, [[x + r * .05, y + r * 1.02], [x + r * .55, y + r * .8], [x + r * .6, y + r * 1.2]], K.burg, { sh: .4, gran: false, ew: .6 });
    brush(g, x - r * .05, y + r * 1.05, x - r * .3, y + r * 1.6, r * .1, K.burgL, .9); brush(g, x + r * .05, y + r * 1.05, x + r * .34, y + r * 1.55, r * .1, K.burg, .9);
    dab(g, x, y + r * 1.02, r * .12, r * .1, '#5a1420', 1);
  };
  // fachada de la plaza (como en la acuarela): muro crema con la luz cálida de la plaza
  // abajo y el azul del cielo arriba, costado en sombra, mansarda nevada, ventanas encendidas
  const facade = (g, x, y, w, h, o = {}) => {
    const roof = o.roof || 30, side = o.side || 0, haze = o.haze || 0, chims = [];
    // costado en sombra (da la perspectiva)
    if (side) { const sx = side > 0 ? x + w : x; loose(g, [[sx, y], [sx + side, y - 6], [sx + side, y - h - 4], [sx, y - h]], mix('#7d8db3', '#a7b4cf', haze), .95); }
    // muro
    g.save(); path(g, [[x, y], [x + w, y], [x + w, y - h], [x, y - h]], 1.2); g.clip();
    const gr = g.createLinearGradient(0, y - h, 0, y); gr.addColorStop(0, mix('#b9c3da', '#c8d1e4', haze)); gr.addColorStop(.55, mix('#e2d9c8', '#cdd3e2', haze)); gr.addColorStop(1, mix('#f1dcb8', '#d6d6dc', haze));
    g.fillStyle = gr; g.fillRect(x - 2, y - h - 2, w + 4, h + 4);
    for (let i = 0; i < w * h / 700; i++) dab(g, x + rnd() * w, y - rnd() * h, 6 + rnd() * 16, 4 + rnd() * 10, rnd() < .5 ? 'rgba(140,155,195,.12)' : 'rgba(250,236,210,.14)', 1, rnd());
    g.restore();
    // mansarda de pizarra con nieve
    const rp = [[x - 3, y - h], [x + w + 3, y - h], [x + w - 7, y - h - roof], [x + 7, y - h - roof]];
    vol(g, rp, mix('#5f6f96', '#8d9cc0', haze), { poly: true, l: [.2, 0], sh: .35, hi: .15, gran: false });
    loose(g, [[x + 5, y - h - roof + 1], [x + w - 5, y - h - roof + 1], [x + w - 9, y - h - roof - 4], [x + 9, y - h - roof - 4]], '#f6f4ef', .95);
    for (let k = 0; k < 3; k++) loose(g, [[x - 3 + k * w / 3, y - h - 1], [x + k * w / 3 + w / 3, y - h - 1], [x + k * w / 3 + w / 3 - 6, y - h - roof * .45], [x + k * w / 3 + 2, y - h - roof * .4]], k % 2 ? '#e9edf5' : '#f8f6f1', .8);
    // buhardillas encendidas
    for (let d = 0; d < (o.dorm || 2); d++) { const dx = x + w * (d + .5) / (o.dorm || 2) - 6, dy = y - h - roof * .78; loose(g, [[dx - 3, dy + 16], [dx + 15, dy + 16], [dx + 15, dy + 2], [dx + 6, dy - 5], [dx - 3, dy + 2]], '#ece6da', .95); loose(g, [[dx + 1, dy + 15], [dx + 11, dy + 15], [dx + 11, dy + 4], [dx + 1, dy + 4]], '#f3c35e', .95); glow(g, dx + 6, dy + 9, 13, '255,196,100', .4); sketch(g, [[dx - 3, dy + 2], [dx + 6, dy - 5], [dx + 15, dy + 2]], .45, 2, .6); }
    // chimeneas con antenas
    for (let c = 0; c < (o.chim || 2); c++) {
      const cx = x + w * (.18 + c * .58) + (rnd() - .5) * 6, top = y - h - roof - 14 - rnd() * 6;
      vol(g, [[cx, y - h - roof * .5], [cx + 9, y - h - roof * .5], [cx + 9, top], [cx, top]], mix('#d9cdb8', '#c3c9da', haze), { poly: true, l: [0, .2], sh: .5, gran: false });
      loose(g, [[cx - 1, top + 1], [cx + 10, top + 1], [cx + 10, top - 2], [cx - 1, top - 2]], '#f7f5f0', .95);
      sketch(g, [[cx, y - h - roof * .5], [cx, top], [cx + 9, top], [cx + 9, y - h - roof * .5]], .45, 2, .6);
      if (rnd() < .7) { line(g, cx + 4, top, cx + 3, top - 16, .4, .55); line(g, cx - 2, top - 11, cx + 9, top - 12, .35, .5); line(g, cx, top - 15, cx + 7, top - 15.5, .3, .45); }
      chims.push([cx + 4.5, top - 2]);
    }
    // ventanas: encendidas (ámbar, con silueta a veces) o con el reflejo azul del cielo
    const rows = o.rows || 3, cols = o.cols || 3, ww = o.ww || 12, wh = o.wh || 17;
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
      const wx = x + (c + .5) * w / cols - ww / 2, wy = y - h + 12 + r * (h - 26 - (o.shop ? 30 : 0)) / rows, lit = rnd() < (o.lit || .6);
      if (lit) {
        const wg = g.createLinearGradient(0, wy, 0, wy + wh); wg.addColorStop(0, '#ffe7a6'); wg.addColorStop(1, '#e89a3a');
        g.save(); g.fillStyle = wg; path(g, [[wx, wy], [wx + ww, wy], [wx + ww, wy + wh], [wx, wy + wh]], .8); g.fill(); g.restore();
        if (rnd() < .3) { dab(g, wx + ww * .5, wy + wh * .72, ww * .26, wh * .26, 'rgba(110,60,30,.6)', 1); dab(g, wx + ww * .5, wy + wh * .4, ww * .15, ww * .15, 'rgba(110,60,30,.6)', 1); }
        glow(g, wx + ww / 2, wy + wh / 2, ww * 1.6, '255,190,90', .38 * (1 - haze * .5));
      } else loose(g, [[wx, wy], [wx + ww, wy], [wx + ww, wy + wh], [wx, wy + wh]], mix('#566a96', '#8a9bc2', haze), .85);
      sketch(g, [[wx, wy], [wx + ww, wy], [wx + ww, wy + wh], [wx, wy + wh], [wx, wy]], .42, 2, .55 * (1 - haze * .5));
      line(g, wx + ww / 2, wy, wx + ww / 2, wy + wh, .35, .45);
      brush(g, wx - 2, wy + wh + 1.2, wx + ww + 2, wy + wh + 1.2, 1.8, '#fbfaf6', .9);
    }
    // cornisa
    sketch(g, [[x - 2, y - h + 4], [x + w + 2, y - h + 4]], .5, 2, .5);
    // planta baja: aparador cálido con toldo
    if (o.shop) {
      const sy = y - 26;
      loose(g, [[x + 6, y], [x + w - 6, y], [x + w - 6, sy], [x + 6, sy]], '#f0b85a', .95); glow(g, x + w / 2, sy + 14, w * .55, '255,186,90', .5);
      for (let k = 0; k < 4; k++) line(g, x + 6 + k * (w - 12) / 3, sy, x + 6 + k * (w - 12) / 3, y, .5, .6);
      loose(g, [[x + 2, sy], [x + w - 2, sy], [x + w + 2, sy - 8], [x - 2, sy - 8]], o.awning || K.burg, .95);
      for (let k = 0; k < 7; k++) line(g, x + k * w / 6, sy, x + k * w / 6 + 2, sy - 8, .7, .5, '#f2e8d2');
    }
    sketch(g, [[x, y], [x, y - h], [x + w, y - h], [x + w, y]], .55, 2, .6 * (1 - haze * .6));
    return chims;
  };
  // árbol enorme de la plaza con foquitos y esferas (como en la acuarela)
  const plazaTree = (g, tx, top, base, half) => {
    const H = base - top;
    for (let i = 0; i < 22; i++) {
      const t = i / 21, y = top + 10 + t * (H - 10), w = 4 + t * half;
      for (let k = 0; k < 12; k++) { const s2 = k % 2 ? 1 : -1, dx = s2 * rnd() * w, lit = s2 < 0 || rnd() < .3; dab(g, tx + dx, y + Math.abs(dx) / w * 9, 4 + rnd() * w * .2, 2.2 + rnd() * 3, lit ? (rnd() < .5 ? '#3f7a66' : '#4c8a70') : (rnd() < .5 ? '#24524a' : '#1d4440'), .78, s2 * (.3 + rnd() * .4)); }
      for (let k = 0; k < 3; k++) { const dx = (rnd() - .5) * 2 * w; ink(g, [[tx + dx * .2, y], [tx + dx, y + 8]], .45, false, .45); }
    }
    line(g, tx, top - 4, tx, base, .8, .6);
    for (let i = 0; i < 40; i++) { const y = top + 20 + rnd() * (H - 30), w = 4 + (y - top) / H * half * .9, x = tx + (rnd() * 2 - 1) * w; if (rnd() < .55) bulb(g, x, y, 1.3); else bauble(g, x, y, 2.6, rnd() < .5 ? '#b8323a' : '#d9a93e'); }
    const st = []; for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 4 : 10; st.push([tx + Math.cos(a) * r, top - 8 + Math.sin(a) * r]); }
    glow(g, tx, top - 8, 30, '255,214,120', .7); loose(g, st, '#f1c453', 1); sketch(g, st, .5, 1, .7, true);
  };
  // copia suave (desenfoque barato): la vista lejana se ve fuera de foco, como en una foto
  const soft = (src, k = .42) => { const [b, bg] = cv(src.lw * k, src.lh * k); bg.drawImage(src, 0, 0, src.lw * k, src.lh * k); return b; };

  /* =========================================================
     SANTA Y SUS RENOS — clásicos, pintados con volumen (luz cálida
     arriba, sombra azulada abajo), en piezas separadas para que se muevan
     ========================================================= */
  // acuarela mojada: el pigmento se corre más allá del contorno, se queda papel blanco
  // del lado de la luz, una segunda veladura más oscura en la sombra, coliflores
  // donde el agua regresó, granulado y tinta suelta, cortada y un poco desfasada
  const wv = (g, pts, col, o = {}) => {
    const [x0, y0, x1, y1] = bbox(pts), w = x1 - x0 || 1, h = y1 - y0 || 1, sm = o.poly ? (q, j) => path(g, q, j) : (q, j) => curve(g, q, j);
    const L = o.l || [.3, .2], lx = x0 + w * L[0], ly = y0 + h * L[1], sx = x0 + w * (1 - L[0]), sy = y0 + h * (1 - L[1]), sh = o.sh == null ? .5 : o.sh;
    g.save(); g.fillStyle = col;
    for (let k = 0; k < 5; k++) { g.globalAlpha = .21; sm(pts.map(([x, y]) => [x + (rnd() - .5) * 1.6, y + (rnd() - .5) * 1.6]), 1); g.fill(); }
    g.globalAlpha = 1; sm(pts, 0); g.clip();
    const gr = g.createRadialGradient(lx, ly, 0, lx, ly, Math.max(w, h) * .65); gr.addColorStop(0, `rgba(255,250,238,${o.hi == null ? .5 : o.hi})`); gr.addColorStop(1, 'rgba(255,250,238,0)');
    g.fillStyle = gr; g.fillRect(x0 - 2, y0 - 2, w + 4, h + 4);
    for (let k = 0; k < 5; k++) dab(g, sx + (rnd() - .5) * w * .5, sy + (rnd() - .5) * h * .5, w * (.25 + rnd() * .25), h * (.25 + rnd() * .25), shade(col, .58), sh * .28, rnd() * 3);
    dab(g, sx, sy, w * .45, h * .45, 'rgb(40,52,112)', sh * .14);
    for (let k = 0; k < (o.blooms == null ? 2 : o.blooms); k++) { const bx = x0 + w * (.2 + rnd() * .6), by = y0 + h * (.2 + rnd() * .6), br = Math.min(w, h) * (.12 + rnd() * .14); dab(g, bx, by, br, br, mix(col, '#ffffff', .45), .28); g.save(); g.strokeStyle = shade(col, .6); g.globalAlpha = .22; g.lineWidth = .35; g.beginPath(); for (let a = 0; a <= 6.3; a += .5) { const rr = br * (1 + (rnd() - .5) * .35); a ? g.lineTo(bx + Math.cos(a) * rr, by + Math.sin(a) * rr) : g.moveTo(bx + rr, by); } g.closePath(); g.stroke(); g.restore(); }
    const n = Math.min(500, w * h / 6); for (let i = 0; i < n; i++) dab(g, x0 + rnd() * w, y0 + rnd() * h, .2 + rnd() * .5, .2 + rnd() * .5, shade(col, .5), .14);
    g.restore();
    g.save(); g.strokeStyle = shade(col, .66); g.lineWidth = .6;
    for (let k = 0; k < 2; k++) { g.globalAlpha = .28; sm(pts, 1); g.stroke(); }
    g.restore();
    if (o.ink) { g.save(); g.translate(.5, -.4); g.strokeStyle = K.ink; g.globalAlpha = o.ink * .6; g.lineWidth = (o.iw || .6) * .8; g.setLineDash([5 + rnd() * 4, 1.6 + rnd() * 2]); sm(pts, 1.1); g.stroke(); g.restore(); }
  };
  // lienzo con más resolución, para piezas chicas con detalle
  const cvHi = (w, h) => { const c = document.createElement('canvas'); c.width = Math.ceil(w * 4); c.height = Math.ceil(h * 4); const g = c.getContext('2d'); g.scale(4, 4); g.lineCap = 'round'; g.lineJoin = 'round'; c.lw = w; c.lh = h; return [c, g]; };
  // un reno en pleno galope volador (mira a la izquierda), dos cuadros: estirado y recogido
  A.reindeer = (frame) => {
    A.seed(411); const W = 80, H = 66, [c, g] = cvHi(W, H);
    const fur = '#8b5a34', furD = '#5c3a22', leg = (pts, w0) => { for (let i = 0; i < pts.length - 1; i++) brush(g, pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], w0 * (1 - i * .3), i ? furD : fur, 1); const e = pts[pts.length - 1]; dab(g, e[0], e[1], 1.6, 1.1, '#20140d', 1); };
    const far = frame ? [[[31, 44], [26, 52], [30, 59]], [[57, 43], [52, 51], [47, 56]]] : [[[31, 44], [21, 50], [14, 53]], [[57, 43], [66, 49], [75, 51]]];
    const near = frame ? [[[28, 44], [24, 53], [27, 60]], [[61, 43], [57, 52], [52, 58]]] : [[[28, 44], [18, 51], [10, 55]], [[61, 43], [70, 50], [78, 54]]];
    // patas del fondo, más oscuras
    g.save(); g.globalAlpha = .8; far.forEach(p => leg(p, 2.8)); g.restore();
    // cuerpo
    wv(g, [[24, 34], [30, 28], [44, 27], [58, 28], [67, 31], [69, 37], [65, 44], [52, 46], [38, 46], [27, 44]], fur, { l: [.35, 0], sh: .6, hi: .45, ink: .5 });
    dab(g, 46, 44, 13, 2.4, '#e9dcc6', .55);
    dab(g, 68, 34, 3, 4, '#f3ece0', .95); brush(g, 69, 32, 73, 29, 1.6, '#f3ece0', .9);
    for (let i = 0; i < 16; i++) { const x = 30 + rnd() * 34, y = 30 + rnd() * 12; line(g, x, y, x + 2.4, y + .6, .35, .35, furD); }
    // pecho y cuello con la melena clara
    wv(g, [[22, 36], [16, 26], [13, 18], [19, 14], [25, 20], [31, 30]], '#7d4f2e', { l: [.4, 0], sh: .5, gran: false, ink: .45 });
    for (let k = 0; k < 7; k++) brush(g, 16 + k * .8, 22 + k * 1.6, 13 + k * .9, 27 + k * 1.8, 1.4, '#efe4d0', .85);
    // cabeza
    wv(g, [[16, 17], [10, 14], [4, 15.5], [2, 19], [6, 21], [12, 21], [18, 19]], fur, { l: [.4, .1], sh: .5, gran: false, ink: .55 });
    dab(g, 4, 19, 2.6, 2, '#4a2e1c', 1); dab(g, 2.6, 18.4, 1.1, .9, '#1a100a', 1);
    dab(g, 10.5, 16.4, 1, 1, '#15100c', 1); dab(g, 10.2, 16, .35, .35, '#ffffff', 1);
    wv(g, [[16, 14], [20, 10.5], [21, 13], [18, 16]], fur, { gran: false, edge: false, ink: .4 });
    // astas ramificadas
    const ant = '#6b5236';
    for (const [ox, k] of [[0, 1], [3, .85]]) { g.save(); g.globalAlpha = k; ink(g, [[14 + ox, 13], [15 + ox, 7], [20 + ox, 3], [26 + ox, 1.5]], 1.3, false, .95, ant); ink(g, [[15 + ox, 8], [12 + ox, 3]], .9, false, .95, ant); ink(g, [[18 + ox, 4.6], [18 + ox, .5]], .8, false, .95, ant); ink(g, [[22 + ox, 2.6], [23 + ox, -.5]], .7, false, .95, ant); g.restore(); }
    // arnés borgoña con cascabeles dorados
    brush(g, 20, 25, 27, 34, 2.8, K.burg, 1); brush(g, 20.4, 24.6, 26.6, 33, .7, K.burgL, .9);
    for (const [bx, by] of [[21.5, 28], [23.5, 31], [25.8, 34]]) bauble(g, bx, by + 1.6, 1.5, '#d9a93e');
    brush(g, 36, 28, 37, 46, 2.4, K.burg, 1); brush(g, 30, 30, 70, 31, 1.4, K.burg, .9);
    for (let k = 0; k < 4; k++) dab(g, 40 + k * 7, 30.8, .8, .8, '#e8c56a', 1);
    // patas del frente
    near.forEach(p => leg(p, 3.2));
    grain(g, W, H, .28);
    return c;
  };
  // el trineo clásico: laca roja, volutas y patines dorados, manta escocesa y el costal de juguetes
  A.sleighBody = () => {
    A.seed(413); const W = 150, H = 100, [c, g] = cvHi(W, H);
    // costal de yute con juguetes asomándose
    wv(g, [[94, 46], [92, 30], [98, 18], [110, 14], [122, 20], [126, 34], [124, 46]], '#b48a5a', { l: [.3, 0], sh: .55, ink: .55 });
    for (let k = 0; k < 12; k++) line(g, 96 + rnd() * 26, 20 + rnd() * 24, 99 + rnd() * 26, 21 + rnd() * 24, .3, .35, '#6a4a2a');
    wv(g, [[100, 20], [112, 18], [112, 8], [100, 10]], '#9e1f2b', { poly: true, l: [.2, 0], sh: .5, gran: false, ink: .6 }); brush(g, 106, 19, 106, 9, 1.6, '#d9a93e', 1); brush(g, 100, 14, 112, 13, 1.4, '#d9a93e', 1);
    wv(g, [[113, 20], [122, 21], [121, 12], [113, 12]], K.sage, { poly: true, l: [.2, 0], sh: .45, gran: false, ink: .6 }); brush(g, 117.5, 20, 117.5, 12, 1.2, K.burg, 1);
    dab(g, 109, 8, 4, 3.6, '#a8774a', 1); dab(g, 106, 5, 1.6, 1.6, '#a8774a', 1); dab(g, 112, 5, 1.6, 1.6, '#a8774a', 1); dab(g, 108, 8, .5, .5, '#15100c', 1); dab(g, 110.4, 8, .5, .5, '#15100c', 1); dab(g, 109.2, 9.6, 1.2, .8, '#d9b896', 1);
    // el interior en sombra (da la profundidad)
    loose(g, [[28, 46], [104, 46], [104, 38], [28, 38]], '#3d0c14', .9);
    // la caja del trineo
    const body = [[24, 74], [14, 66], [10, 52], [12, 40], [18, 34], [26, 37], [30, 44], [104, 44], [110, 30], [116, 18], [124, 14], [131, 17], [129, 26], [122, 32], [120, 50], [114, 64], [100, 74]];
    wv(g, body, '#9c1621', { l: [.3, .05], sh: .6, hi: .3, light: '255,170,140', r: .9, ink: .75, iw: .8 });
    // brillo de la laca
    brush(g, 34, 50, 102, 50, 2.2, 'rgba(255,170,150,.35)', 1); brush(g, 118, 22, 122, 44, 1.6, 'rgba(255,190,180,.4)', 1);
    // filete dorado y volutas en el costado
    brush(g, 30, 45, 104, 45, 2.2, '#d9a93e', 1); brush(g, 32, 44.2, 80, 44.2, .7, '#fff0b8', .9);
    for (const [cx, s] of [[52, 1], [84, -1]]) { ink(g, [[cx - s * 12, 62], [cx - s * 6, 55], [cx, 54], [cx + s * 6, 57], [cx + s * 4, 62], [cx - s * 1, 61], [cx, 58]], 1, false, .95, '#d9a93e'); ink(g, [[cx - s * 12, 62], [cx - s * 18, 60], [cx - s * 20, 56]], .8, false, .9, '#d9a93e'); }
    dab(g, 68, 58, 2.6, 2.6, '#d9a93e', 1); dab(g, 67.4, 57.4, .9, .9, '#fff0b8', 1);
    // voluta del frente
    ink(g, [[24, 72], [13, 62], [10, 48], [13, 38], [19, 34], [24, 36], [23, 41], [19, 41]], 2.2, false, .95, '#d9a93e'); ink(g, [[23, 70], [13, 60], [11, 48]], .7, false, .9, '#fff0b8');
    // manta escocesa verde colgando por el costado
    const bl = [[66, 43], [100, 43], [98, 64], [92, 61], [86, 66], [80, 62], [72, 65], [68, 58]];
    wv(g, bl, K.racing, { poly: true, l: [.2, 0], sh: .5, gran: false, ink: .6 });
    for (let k = 0; k < 5; k++) { line(g, 69 + k * 7, 44, 68 + k * 7, 63, .9, .7, '#c9a24a'); line(g, 72 + k * 7, 44, 71 + k * 7, 63, .6, .5, K.burg); }
    for (let k = 0; k < 3; k++) line(g, 67, 48 + k * 6, 99, 48 + k * 6, .8, .6, K.burg);
    // patines dorados con voluta al frente y sus soportes
    for (const [x1, x2] of [[34, 32], [66, 66], [98, 102]]) { brush(g, x1, 72, x2, 85, 2, '#b8862f', 1); brush(g, x1 - .6, 72, x2 - .6, 85, .6, '#fff0b8', .8); }
    g.save(); g.lineCap = 'round';
    g.strokeStyle = '#b8862f'; g.lineWidth = 3; g.beginPath(); g.moveTo(126, 84); g.lineTo(16, 86); g.bezierCurveTo(2, 86, -2, 74, 6, 70); g.bezierCurveTo(12, 67, 14, 74, 9, 75); g.stroke();
    g.strokeStyle = '#fff0b8'; g.lineWidth = .9; g.beginPath(); g.moveTo(120, 83); g.lineTo(18, 84.6); g.stroke();
    g.restore();
    grain(g, W, H, .28);
    return c;
  };
  // Santa clásico, sentado en el trineo (se corta en el borde de la caja), saludando: dos cuadros
  A.santa = (frame) => {
    A.seed(415); const W = 60, H = 70, [c, g] = cvHi(W, H);
    const red = '#b01e2a', fur = '#f7f3ec', furS = '#a9b6d6';
    g.save(); g.beginPath(); g.rect(-5, -5, W + 10, 55.5 + 5); g.clip();
    // brazo de las riendas (adelante, a la izquierda)
    wv(g, [[18, 34], [10, 38], [6, 42], [8, 45], [14, 43], [22, 40]], red, { l: [.3, 0], sh: .55, gran: false, ink: .55 });
    brush(g, 7, 41, 9, 45, 3, fur, 1); dab(g, 5, 43.6, 2.6, 2.4, '#1f1a1a', 1);
    ink(g, [[5, 44], [0, 47]], .8, false, .8, '#3b2a20');
    // abrigo, con volumen
    wv(g, [[12, 58], [12, 44], [16, 34], [24, 30], [36, 30], [44, 35], [47, 46], [47, 58]], red, { l: [.3, .1], sh: .62, hi: .45, r: .9, ink: .6 });
    // ribete de piel con sombra azulada
    brush(g, 27, 31, 26.5, 56, 4.4, fur, 1); brush(g, 28.6, 33, 28.2, 56, 1.4, furS, .6);
    brush(g, 12, 47.6, 47, 47.6, 3.8, '#201a1a', 1); brush(g, 14, 46.4, 40, 46.4, .7, '#5a5050', .7);
    wv(g, [[24, 45], [30, 45], [30, 50.6], [24, 50.6]], '#d9a93e', { poly: true, gran: false, ink: .5, sh: .4 }); dab(g, 27, 47.8, 1.4, 1, '#3a2a10', 1);
    // brazo que saluda (cuadro 0 arriba, cuadro 1 de lado)
    const hand = frame ? [50, 20] : [44, 13];
    wv(g, [[37, 32], [42, 34], [hand[0] + 2.6, hand[1] + 4], [hand[0] - 2.6, hand[1] + 2]], red, { l: [.3, 0], sh: .5, gran: false, ink: .55, poly: true });
    brush(g, hand[0] - 2.6, hand[1] + 3, hand[0] + 2.6, hand[1] + 4.6, 3, fur, 1);
    wv(g, [[hand[0] - 2.4, hand[1] + 2], [hand[0] - 2.8, hand[1] - 2], [hand[0], hand[1] - 3.6], [hand[0] + 2.6, hand[1] - 1.4], [hand[0] + 2.4, hand[1] + 2.6]], '#2a2222', { gran: false, edge: false, sh: .3 });
    // cara: mejillas chapeadas y nariz redonda
    wv(g, [[19, 21], [21, 15], [27, 13], [32, 16], [33, 22], [29, 27], [22, 27]], '#f1c9a8', { l: [.3, .1], sh: .35, gran: false, ink: .45 });
    dab(g, 21.5, 22, 2.4, 1.8, '#e07a6a', .6); dab(g, 30, 22, 2, 1.6, '#e07a6a', .45);
    dab(g, 19.6, 20.4, 2, 1.7, '#e08a78', 1); dab(g, 19, 19.8, .6, .5, '#ffffff', .8);
    ink(g, [[22, 18.2], [23.4, 17.4], [24.6, 18.2]], .55, false, .9);
    // barba blanca abundante, ondeando hacia atrás con el viento
    const bw = frame ? 1.5 : 0;
    wv(g, [[19, 23], [17, 30], [20, 38], [26, 43], [33 + bw, 41], [39 + bw, 35], [41 + bw, 28], [35, 25], [30, 27]], fur, { l: [.3, .1], sh: .42, hi: .2, light: '255,250,240', gran: false, ink: .4 });
    for (let k = 0; k < 9; k++) ink(g, [[21 + k * 2, 26 + rnd() * 3], [22 + k * 2.2, 33 + rnd() * 5]], .35, false, .4, '#8a96b8');
    dab(g, 21, 24, 3.4, 1.6, fur, 1, -.2); dab(g, 26, 24.2, 3.4, 1.6, fur, 1, .2); ink(g, [[18, 24.6], [21, 23.4], [24, 24.6], [27, 23.4], [30, 24.8]], .4, false, .5, '#8a96b8');
    brush(g, 21, 16.4, 25, 16, 1.6, fur, 1);
    // gorro rojo con ribete de piel y pompón que vuela hacia atrás
    const pom = frame ? [53, 15] : [52, 18];
    wv(g, [[18, 16], [20, 9], [28, 6], [38, 8], [46, 11], [pom[0] - 1, pom[1] - 1], [44, 15], [34, 14]], red, { l: [.25, 0], sh: .55, gran: false, ink: .55 });
    brush(g, 17.6, 15.6, 34, 14.6, 4.6, fur, 1); brush(g, 19, 17, 33, 16.4, 1.4, furS, .55);
    dab(g, pom[0], pom[1], 3.6, 3.4, fur, 1); dab(g, pom[0] + 1, pom[1] + 1, 2, 1.8, furS, .5);
    g.restore();
    grain(g, W, H, .26);
    return c;
  };
  // estela de chispas doradas con polvo de nieve
  A.sparkTrail = () => { A.seed(417); const [c, g] = cv(80, 50); for (let i = 0; i < 22; i++) { const t = i / 22; glow(g, 4 + t * 70, 40 - t * 26 + (rnd() - .5) * 10, 6 - t * 4, '255,214,140', .7 - t * .45); if (rnd() < .5) dab(g, 4 + t * 70 + (rnd() - .5) * 6, 40 - t * 26 + (rnd() - .5) * 12, 1, 1, '#ffffff', .8 - t * .5); } return c; };
  // herramientas a la vista para pinturas.js
  Object.assign(A, { path, curve, loose, splat, bbox, bauble, bulb, goldWreath, facade, plazaTree, soft, wv, windowLit, garland, shadeSide, hex, PAPER });
})();
