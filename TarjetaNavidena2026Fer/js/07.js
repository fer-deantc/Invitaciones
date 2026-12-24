/* =========================================================
   pinturas-puerta.js — lo que se pinta para la primera parte:
   la entrada de la casa vista desde adentro (puerta roja con
   buzón de latón, abanico y vidrios laterales hacia la plaza
   nevada), el piso con su tapete, el sobre y la postal.

   Mismo trazo, misma paleta y misma luz que la invitación de la
   posada: luz cálida de lámpara de un lado, sombra azul del otro.
   ========================================================= */
(function () {
  'use strict';
  const P = window.TARJETA, A = P.paint, K = A.K;
  const { cv, rnd, wash, ink, line, dab, brush, glow, vol, sketch, loose, splat, bauble, bulb, goldWreath, facade, plazaTree, soft, grain, shade, mix, path } = A;
  const R = A.rect = (x, y, w, h) => [[x, y], [x + w, y], [x + w, y + h], [x, y + h]];
  const arco = A.arco = (cx, cy, rx, ry, a0, a1, n = 28) => { const p = []; for (let i = 0; i <= n; i++) { const a = a0 + (a1 - a0) * i / n; p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]); } return p; };
  const ROJO = A.ROJO = '#a81f2b', CREMA = '#f1e6d1';

  /* ---------- Tablero hundido (puertas, lambrines, paneles) ---------- */
  // sombra arriba y a la izquierda, luz abajo y a la derecha; el campo del centro va realzado
  const tablero = A.tablero = (g, x, y, w, h, col, o = {}) => {
    const b = o.b || 11, f = (p, k, a) => { g.save(); g.fillStyle = shade(col, k); g.globalAlpha = a; path(g, p, .5); g.fill(); g.restore(); };
    f([[x, y], [x + w, y], [x + w - b, y + b], [x + b, y + b]], .5, .85);
    f([[x, y], [x + b, y + b], [x + b, y + h - b], [x, y + h]], .62, .8);
    f([[x, y + h], [x + w, y + h], [x + w - b, y + h - b], [x + b, y + h - b]], 1.28, .85);
    f([[x + w, y], [x + w, y + h], [x + w - b, y + h - b], [x + w - b, y + b]], 1.12, .8);
    vol(g, R(x + b, y + b, w - 2 * b, h - 2 * b), col, { poly: true, l: o.l || [.25, .12], sh: o.sh == null ? .34 : o.sh, hi: o.hi == null ? .2 : o.hi, r: .9, edge: false, light: o.light || '255,214,180' });
    const c = b * 1.7; if (w > c * 3 && h > c * 3 && o.campo !== false) {
      const i = R(x + b + c * .6, y + b + c * .6, w - 2 * b - c * 1.2, h - 2 * b - c * 1.2);
      sketch(g, [...i, i[0]], .45, 1, .4);
      brush(g, i[0][0], i[0][1] + 1.2, i[1][0], i[1][1] + 1.2, 1.1, 'rgba(255,232,214,.5)', .5);
    }
    const e = R(x, y, w, h), n = R(x + b, y + b, w - 2 * b, h - 2 * b);
    sketch(g, [...e, e[0]], .6, 2, .6); sketch(g, [...n, n[0]], .5, 2, .5);
    for (const [p, q] of [[0, 0], [1, 1], [2, 2], [3, 3]]) line(g, e[p][0], e[p][1], n[q][0], n[q][1], .45, .5);
    brush(g, x + b, y + h - b * .45, x + w - b, y + h - b * .45, 1.1, 'rgba(255,226,206,.6)', .55);
  };

  // latón: lavado dorado con su brillo y su sombra
  const laton = A.laton = (g, pts, o = {}) => vol(g, pts, o.col || '#cf9f3f', Object.assign({ poly: true, l: [.25, .05], sh: .5, hi: .62, r: .75, light: '255,243,196', gran: false, ink: .7, iw: .7 }, o));

  /* ---------- La vista por los vidrios: la plaza nevada a la hora azul ---------- */
  A.vistaEntrada = () => {
    A.seed(503); const W = 860, H = 760, [v, q] = cv(W, H, 1.5);
    const sky = q.createLinearGradient(0, 0, 0, H * .8); sky.addColorStop(0, '#24427f'); sky.addColorStop(.45, '#4569ab'); sky.addColorStop(.8, '#8ea7d2'); sky.addColorStop(1, '#e3c9a4');
    q.fillStyle = sky; q.fillRect(0, 0, W, H);
    for (let i = 0; i < 150; i++) { const y = rnd() * 520, t = y / 520, x = rnd() * W; brush(q, x - 80, y, x + 90, y + (rnd() - .5) * 8, 4 + rnd() * 8, ['#23407c', '#365a9e', '#5f82be', '#9fb3d6', '#d2c0aa'][Math.min(4, Math.floor(t * 4 + rnd()))], .22); }
    glow(q, W / 2, 660, 380, '255,200,130', .4);
    for (let i = 0; i < 16; i++) { const bx = -20 + i * 58 + rnd() * 10, bw = 44 + rnd() * 34, bh = 130 + rnd() * 90; loose(q, [[bx, 700], [bx + bw, 700], [bx + bw, 700 - bh], [bx + bw * .5, 700 - bh - 14], [bx, 700 - bh]], '#7a90c0', .7); for (let k = 0; k < 6; k++) if (rnd() < .5) dab(q, bx + 6 + rnd() * (bw - 12), 690 - rnd() * (bh - 20), 1.8, 2.4, '#f5c66a', .85); }
    facade(q, 20, 740, 170, 440, { roof: 40, rows: 7, cols: 4, side: 14, dorm: 2, lit: .7 });
    facade(q, 670, 740, 170, 420, { roof: 38, rows: 7, cols: 4, side: -14, dorm: 2, lit: .7 });
    facade(q, 208, 740, 130, 250, { roof: 30, rows: 4, cols: 4, haze: .4, dorm: 2, lit: .7 });
    facade(q, 540, 740, 116, 262, { roof: 30, rows: 4, cols: 4, haze: .4, dorm: 2, lit: .7 });
    plazaTree(q, 430, 70, 740, 104);
    splat(q, 0, 0, W, H, 300, '#ffffff', .8);
    const s = soft(v, .5 * 1.5 / 1.5), [c, g] = cv(W, H, 1.2); g.drawImage(s, 0, 0, W, H); g.globalAlpha = .4; g.drawImage(v, 0, 0, W, H); g.globalAlpha = 1;
    grain(g, W, H, .25); return c;
  };

  /* ---------- Puerta, abanico y vidrios laterales ---------- */
  // 320 unidades = 1 metro; el piso queda en y = 984
  A.PUERTA = { W: 680, H: 1000, piso: 984, u: 320, buzon: [340, 668] };
  A.puerta = () => {
    A.seed(507); const { W, H, piso } = A.PUERTA, [c, g] = cv(W, H, 2.3), cx = 340;
    const luces = [];
    // moldura de madera clara con volumen
    const mad = (p, o) => vol(g, p, CREMA, Object.assign({ poly: true, l: [.3, .1], sh: .3, hi: .45, gran: false, ink: .5 }, o));

    /* vidrio: apenas un reflejo, para que se vea la plaza */
    const refl = (x, y, w, h) => { g.save(); path(g, R(x, y, w, h), 0); g.clip(); for (let k = 0; k < 3; k++) brush(g, x + w * (.1 + k * .3), y + h, x + w * (.5 + k * .3), y, 3 + rnd() * 5, '#ffffff', .1); const b = g.createLinearGradient(0, y, 0, y + h); b.addColorStop(0, 'rgba(240,246,255,.16)'); b.addColorStop(1, 'rgba(255,224,170,.14)'); g.fillStyle = b; g.fillRect(x, y, w, h); g.restore(); };

    /* 1. pilastras de los extremos */
    for (const x of [58, 590]) {
      mad(R(x, 286, 32, piso - 286));
      for (let k = 0; k < 3; k++) { brush(g, x + 8 + k * 8, 318, x + 8 + k * 8, 930, 2.4, 'rgba(90,92,130,.3)', .7); brush(g, x + 10 + k * 8, 318, x + 10 + k * 8, 930, 1.1, 'rgba(255,252,240,.9)', .7); }
      mad(R(x - 4, 940, 40, piso - 940), { sh: .4 }); mad(R(x - 4, 284, 40, 16), { sh: .4 });
    }

    /* 2. vidrios laterales con su tablero abajo */
    for (const x of [94, 516]) {
      const w = 70, gx = x + 11, gw = w - 22, gy = 318, gh = 436;
      // bastidor (cuatro tiras, dejando el vidrio abierto)
      mad(R(x, 300, w, 18)); mad(R(x, gy + gh, w, 20)); mad(R(x, 300, 11, piso - 300)); mad(R(x + w - 11, 300, 11, piso - 300));
      mad(R(x + 11, 774, w - 22, piso - 774), { sh: .25 });
      tablero(g, x + 15, 790, w - 30, 150, '#e9dcc4', { b: 7, sh: .22, hi: .3 });
      refl(gx, gy, gw, gh);
      for (let k = 1; k < 5; k++) { const y = gy + gh * k / 5; brush(g, gx, y, gx + gw, y, 3.4, '#23332e', .95); brush(g, gx, y - 1.1, gx + gw, y - 1.1, .9, '#d9bf8e', .6); }
      for (let k = 0; k < 5; k++) { const y = gy + gh * (k + 1) / 5 - 2; loose(g, [[gx, y], [gx + gw, y], [gx + gw, y - 4], [gx + gw * .5, y - 7 - rnd() * 4], [gx, y - 10]], '#f6f4ef', .95); }
      sketch(g, [...R(gx, gy, gw, gh), [gx, gy]], .8, 2, .7);
    }

    /* 3. abanico: arco de madera, parteluces de herrería y nieve acumulada */
    const ax = cx, ay = 278, rx = 236, ry = 152;
    g.save(); g.beginPath(); g.ellipse(ax, ay, rx + 30, ry + 30, 0, Math.PI, 0); g.lineTo(ax + rx, ay); g.ellipse(ax, ay, rx, ry, 0, 0, Math.PI, true); g.closePath(); g.clip();
    const mg = g.createRadialGradient(ax, ay, rx * .6, ax, ay - 20, rx + 40); mg.addColorStop(0, '#d9cdb6'); mg.addColorStop(.55, '#f4ead6'); mg.addColorStop(1, '#cfc4b0'); g.fillStyle = mg; g.fillRect(0, 60, W, 230);
    for (let i = 0; i < 50; i++) dab(g, rnd() * W, 80 + rnd() * 200, 10 + rnd() * 24, 6 + rnd() * 12, rnd() < .5 ? 'rgba(255,248,232,.5)' : 'rgba(140,146,178,.18)', 1, rnd() * 3);
    g.restore();
    for (const [e, w, a] of [[30, .9, .75], [20, .5, .5], [9, .5, .5], [0, .8, .7]]) sketch(g, arco(ax, ay, rx + e, ry + e, Math.PI, 2 * Math.PI), w, 2, a);
    g.save(); g.beginPath(); g.ellipse(ax, ay, rx, ry, 0, Math.PI, 0); g.closePath(); g.clip();
    const vg = g.createLinearGradient(0, ay - ry, 0, ay); vg.addColorStop(0, 'rgba(240,246,255,.12)'); vg.addColorStop(1, 'rgba(255,224,170,.16)'); g.fillStyle = vg; g.fillRect(0, 0, W, H);
    for (let k = 0; k < 5; k++) brush(g, 130 + k * 92, ay, 190 + k * 92, ay - 150, 4 + rnd() * 6, '#ffffff', .08);
    g.restore();
    const hierro = (x1, y1, x2, y2, w = 3.6) => { brush(g, x1, y1, x2, y2, w, '#23332e', .95); brush(g, x1 - 1, y1 - 1, x2 - 1, y2 - 1, .9, '#d9bf8e', .55); };
    for (let k = 1; k < 8; k++) { const a = Math.PI + k / 8 * Math.PI; hierro(ax + Math.cos(a) * 78, ay + Math.sin(a) * 50, ax + Math.cos(a) * rx, ay + Math.sin(a) * ry); }
    const med = arco(ax, ay, 78, 50, Math.PI, 2 * Math.PI, 18); for (let i = 1; i < med.length; i++) hierro(med[i - 1][0], med[i - 1][1], med[i][0], med[i][1]);
    // nieve asentada en el travesaño, del lado de afuera
    { const p = [[ax - rx + 6, ay]]; for (let i = 0; i <= 22; i++) { const t = i / 22; p.push([ax - rx + 6 + t * (2 * rx - 12), ay - 5 - Math.sin(t * Math.PI) * 5 - rnd() * 6]); } p.push([ax + rx - 6, ay]); loose(g, p, '#f6f4ef', .98); sketch(g, p.slice(1, -1), .4, 1, .35); }

    /* 4. travesaño y jambas */
    mad(R(54, 272, 572, 30), { sh: .35 });
    brush(g, 56, 279, 624, 279, 1.5, '#fffaf0', .8); brush(g, 56, 297, 624, 297, 2.4, 'rgba(80,80,115,.4)', .8);
    sketch(g, [[54, 286], [626, 286]], .45, 1, .45);
    for (const x of [164, 490]) mad(R(x, 302, 26, piso - 302), { sh: .32 });

    /* 5. la hoja roja */
    const px = 190, pw = 300, py = 302, ph = piso - py;
    vol(g, R(px, py, pw, ph), ROJO, { poly: true, l: [.28, .22], sh: .55, hi: .3, r: .8, light: '255,176,140', edge: false });
    g.save(); path(g, R(px, py, pw, ph), 0); g.clip(); for (let k = 0; k < 90; k++) { const x = px + rnd() * pw, y = py - 40 + rnd() * ph * .9; brush(g, x, y, x + (rnd() - .5) * 3, y + 40 + rnd() * 150, 1 + rnd() * 4, rnd() < .55 ? '#c9414a' : '#74131f', .1); } g.restore();
    const tab = (x, y, w, h, l) => tablero(g, x, y, w, h, ROJO, { b: 12, sh: .42, hi: .34, l: l || [.25, .1], light: '255,190,160' });
    tab(px + 30, py + 34, 110, 270); tab(px + pw - 140, py + 34, 110, 270);
    tab(px + 30, py + 442, 110, 186, [.25, 0]); tab(px + pw - 140, py + 442, 110, 186, [.25, 0]);
    // peinazos: la línea donde se juntan las piezas de madera
    for (const y of [py + 320, py + 428]) sketch(g, [[px + 4, y], [px + pw - 4, y]], .4, 1, .3);
    // brillo del barniz
    brush(g, px + 15, py + 20, px + 17, py + ph - 60, 6, 'rgba(255,214,196,.2)', 1); brush(g, px + 25, py + 20, px + 26, py + ph - 90, 1.6, 'rgba(255,232,220,.3)', 1);
    // zoclo de latón, con su reflejo del piso
    laton(g, R(px + 8, piso - 40, pw - 16, 34), { sh: .55 }); for (const x of [px + 16, px + pw / 2, px + pw - 16]) for (const y of [piso - 34, piso - 12]) { dab(g, x, y, 1.7, 1.7, '#7a5a1a', .9); dab(g, x - .5, y - .5, .6, .6, '#fff3c4', 1); }
    sketch(g, [...R(px, py, pw, ph), [px, py]], 1, 3, .75);

    /* 6. buzón: placa de latón y la ranura oscura (la tapa va aparte, porque se mueve) */
    const [bx, by] = A.PUERTA.buzon;
    g.save(); g.fillStyle = 'rgba(40,6,14,.5)'; path(g, R(bx - 82, by - 25, 172, 60), 1); g.fill(); g.restore();
    laton(g, [[bx - 86, by - 30], [bx + 86, by - 30], [bx + 90, by - 24], [bx + 90, by + 24], [bx + 86, by + 30], [bx - 86, by + 30], [bx - 90, by + 24], [bx - 90, by - 24]], { sh: .45 });
    sketch(g, [...R(bx - 82, by - 23, 164, 46), [bx - 82, by - 23]], .5, 2, .55);
    g.save(); g.fillStyle = '#17131c'; path(g, R(bx - 70, by - 13, 140, 25), .6); g.fill(); g.restore();
    const luzAzul = g.createLinearGradient(0, by - 13, 0, by + 12); luzAzul.addColorStop(0, 'rgba(120,160,230,.0)'); luzAzul.addColorStop(1, 'rgba(120,160,230,.45)'); g.fillStyle = luzAzul; g.fillRect(bx - 69, by - 12, 138, 23);
    sketch(g, [...R(bx - 70, by - 13, 140, 25), [bx - 70, by - 13]], .8, 2, .8);
    for (const x of [bx - 80, bx + 80]) { dab(g, x, by, 3, 3, '#9a7428', 1); dab(g, x - .8, by - .8, 1.2, 1.2, '#fff3c4', 1); line(g, x - 2, by + 1, x + 2, by - 1, .6, .8); }

    /* 7. perilla, chapa y bisagras */
    laton(g, [[452, by - 46], [476, by - 46], [478, by + 44], [450, by + 44]], { sh: .5 });
    dab(g, 467, by + 6, 15, 15, 'rgba(50,8,16,.45)', 1);
    laton(g, arco(464, by, 15, 15, 0, Math.PI * 2, 20), { poly: false, l: [.3, .25], sh: .65, r: .7 });
    dab(g, 459, by - 5, 4.4, 3.2, '#fff6d2', .95, -.6);
    dab(g, 464, by + 30, 3, 3, '#2b1f16', .9); path(g, [[462.4, by + 31], [465.6, by + 31], [466.8, by + 38], [461.2, by + 38]], .2); g.save(); g.fillStyle = '#2b1f16'; g.fill(); g.restore();
    for (const y of [360, 860]) { laton(g, R(190, y, 9, 40), { sh: .5 }); for (let k = 1; k < 4; k++) line(g, 190, y + k * 10, 199, y + k * 10, .5, .6); }

    /* 8. guirnalda del arco con bolas doradas y foquitos */
    const gp = []; for (let k = 0; k <= 64; k++) { const t = k / 64, a = Math.PI + t * Math.PI; gp.push([ax + Math.cos(a) * (rx + 17), ay + Math.sin(a) * (ry + 17) + Math.sin(t * Math.PI * 8) * 5]); }
    const mata = (x, y, e = 1) => { dab(g, x + 4, y + 7, 11 * e, 5 * e, 'rgba(40,48,80,.13)', 1); for (let k = 0; k < 7; k++) { const luz = rnd() < .45; dab(g, x + (rnd() - .5) * 17 * e, y + (rnd() - .5) * 13 * e, 7.4 * e, 3 * e, luz ? (rnd() < .5 ? '#6d9a45' : '#5a8a3c') : (rnd() < .5 ? '#2f5a2c' : '#24482a'), .9, rnd() * 3); } };
    const lado = []; for (const s of [74, 606]) for (let k = 0; k < 17; k++) lado.push([s + (rnd() - .5) * 7, 292 + k * 19]);
    for (const [x, y] of gp) mata(x, y); for (const [x, y] of lado) mata(x, y, .8);
    for (let k = 1; k < gp.length; k += 4) bauble(g, gp[k][0] + (rnd() - .5) * 5, gp[k][1] + 5, 4.6, k % 8 === 1 ? '#d9a93e' : '#b8323a');
    for (let k = 3; k < gp.length; k += 4) { bulb(g, gp[k][0], gp[k][1] + 1, 1.7); luces.push([gp[k][0], gp[k][1] + 1]); }
    for (let k = 1; k < lado.length; k += 3) bauble(g, lado[k][0], lado[k][1] + 4, 4, k % 2 ? '#d9a93e' : '#b8323a');
    for (let k = 2; k < lado.length; k += 3) { bulb(g, lado[k][0], lado[k][1], 1.6); luces.push(lado[k]); }
    // clave del arco con un moño
    mad([[cx - 17, 74], [cx + 17, 74], [cx + 12, 126], [cx - 12, 126]], { sh: .4 });
    A.mono(g, cx, 102, 1.12, '#a3303f');
    // la corona dorada, colgada de un listón
    brush(g, cx, py + 2, cx, 408, 5, '#d9b85e', .95); brush(g, cx - 1.4, py + 2, cx - 1.4, 408, 1.2, '#fff0b8', .8);
    A.coronaGrande(g, cx, 462, 56);

    // debajo de todo, color sólido (si no, la plaza se ve a través de la madera); los vidrios quedan abiertos
    g.save(); g.globalCompositeOperation = 'destination-over'; const s1 = (x, y, w, h, col) => { g.fillStyle = col; g.fillRect(x, y, w, h); };
    s1(px, py, pw, ph, '#93202c'); for (const x of [58, 580]) s1(x, 284, 42, piso - 284, '#e6dac5'); for (const x of [94, 516]) { s1(x - 4, 300, 16, piso - 300, '#e6dac5'); s1(x + 58, 300, 16, piso - 300, '#e6dac5'); s1(x, 300, 70, 19, '#e6dac5'); s1(x, 753, 70, piso - 753, '#e6dac5'); }
    for (const x of [164, 490]) s1(x, 302, 26, piso - 302, '#e6dac5'); s1(54, 272, 572, 30, '#e6dac5'); s1(54, 936, 40, piso - 936, '#e6dac5'); s1(586, 936, 40, piso - 936, '#e6dac5');
    g.fillStyle = '#e9ddc8'; g.beginPath(); g.ellipse(ax, ay, rx + 30, ry + 30, 0, Math.PI, 0); g.lineTo(ax + rx, ay); g.ellipse(ax, ay, rx, ry, 0, 0, Math.PI, true); g.closePath(); g.fill(); path(g, [[cx - 17, 74], [cx + 17, 74], [cx + 12, 126], [cx - 12, 126]], 0); g.fill(); g.restore();
    grain(g, W, H, .28);
    c.luces = luces.map(([x, y]) => [x, y]);
    return c;
  };

  // la misma corona de la posada, más grande y con el moño dorado (el borgoña se perdía sobre el rojo)
  A.coronaGrande = (g, x, y, r) => {
    dab(g, x + r * .1, y + r * .18, r * 1.22, r * 1.22, 'rgba(50,4,14,.3)', 1);
    for (let i = 0; i < 90; i++) { const a = i / 90 * 6.283 + rnd() * .1, rr = r * (.8 + rnd() * .4), lit = Math.sin(a + 2.4) > 0; dab(g, x + Math.cos(a) * rr, y + Math.sin(a) * rr, r * .2, r * .085, lit ? ['#7fae52', '#6d9a45', '#5a8a3c'][i % 3] : ['#2f5a2c', '#24482a', '#3a6b34'][i % 3], .92, a + 1.1 + (rnd() - .5) * .8); }
    for (let i = 0; i < 26; i++) { const a = rnd() * 6.283, rr = r * (.8 + rnd() * .4); ink(g, [[x + Math.cos(a) * rr, y + Math.sin(a) * rr], [x + Math.cos(a + .2) * (rr + r * .1), y + Math.sin(a + .2) * (rr + r * .1)]], .5, false, .4); }
    for (let i = 0; i < 9; i++) { const a = i / 9 * 6.283 + rnd() * .3, rr = r * (.86 + rnd() * .26); dab(g, x + Math.cos(a) * rr + .8, y + Math.sin(a) * rr + 1, r * .07, r * .055, '#2a1a10', .6); dab(g, x + Math.cos(a) * rr, y + Math.sin(a) * rr, r * .07, r * .055, '#94703a', .95, a); }
    for (let i = 0; i < 11; i++) { const a = i / 11 * 6.283 + rnd() * .3, rr = r * (.84 + rnd() * .3); bauble(g, x + Math.cos(a) * rr, y + Math.sin(a) * rr, r * .1, i % 3 ? '#d9a93e' : '#c8353f'); }
    const by = y + r * 1.02;
    A.mono(g, x, by, r / 44, '#d9a93e');
  };

  // la tapa del buzón, con bisagra arriba
  A.tapaBuzon = () => {
    A.seed(509); const W = 160, H = 44, [c, g] = cv(W, H, 3);
    laton(g, [[8, 4], [152, 4], [154, 8], [154, 34], [150, 40], [10, 40], [6, 34], [6, 8]], { l: [.3, 0], sh: .5, hi: .7 });
    sketch(g, [...R(12, 9, 136, 26), [12, 9]], .45, 2, .5);
    g.save(); g.textAlign = 'center'; g.font = '300 22px "Cormorant", Georgia, serif'; g.letterSpacing = '4px'; g.fillStyle = 'rgba(255,246,206,.75)'; g.fillText('Cartas', 82, 29); g.fillStyle = '#4a3208'; g.fillText('Cartas', 82, 28); g.restore();
    grain(g, W, H, .22); return c;
  };
})();
