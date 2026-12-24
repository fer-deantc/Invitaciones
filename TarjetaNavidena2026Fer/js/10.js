/* =========================================================
   trazos.js — curvas, extremidades y plumilla que comparten las
   pinturas de la sala.
   ========================================================= */
(function () {
  'use strict';
  const P = window.TARJETA, A = P.paint, { cv, brush, agua, pluma, mancha, dentro, tr } = A, hyp = Math.hypot, PIEL = '#e9b48d';

  /* curva que pasa por los puntos; [x, y, 1] es una esquina */
  const hilo = A.hilo = (p, cerrado = true, paso = 2.6) => {
    const n = p.length, at = i => p[(i + n) % n], out = [], uni = (a, b) => { const l = hyp(b[0] - a[0], b[1] - a[1]) || 1; return [(b[0] - a[0]) / l, (b[1] - a[1]) / l]; };
    const tan = (i, sale) => { const b = at(i), pun = !cerrado && (i === 0 || i === n - 1); if (b[2] || pun) return sale ? uni(b, at(i + 1)) : uni(at(i - 1), b); const u = uni(at(i - 1), b), v = uni(b, at(i + 1)), x = u[0] + v[0], y = u[1] + v[1], l = hyp(x, y) || 1; return [x / l, y / l]; };
    for (let i = 0; i < (cerrado ? n : n - 1); i++) {
      const a = at(i), b = at(i + 1), L = hyp(b[0] - a[0], b[1] - a[1]), t0 = tan(i, true), t1 = tan((i + 1) % n || (cerrado ? 0 : i + 1), false), h = L * .36, m = Math.max(3, Math.ceil(L / paso));
      const c1 = [a[0] + t0[0] * h, a[1] + t0[1] * h], c2 = [b[0] - t1[0] * h, b[1] - t1[1] * h];
      for (let s = i || cerrado ? 1 : 0; s <= m; s++) { const u = s / m, v = 1 - u; out.push([v * v * v * a[0] + 3 * v * v * u * c1[0] + 3 * v * u * u * c2[0] + u * u * u * b[0], v * v * v * a[1] + 3 * v * v * u * c1[1] + 3 * v * u * u * c2[1] + u * u * u * b[1]]); }
    }
    return out;
  };
  /* brazo, pierna: línea central con radios -> contorno */
  const miembro = A.miembro = (q, o = {}) => {
    const n = q.length, L = [], D = [], dir = i => { const a = q[Math.max(0, i - 1)], b = q[Math.min(n - 1, i + 1)], l = hyp(b[0] - a[0], b[1] - a[1]) || 1; return [(b[0] - a[0]) / l, (b[1] - a[1]) / l]; };
    for (let i = 0; i < n; i++) { const [dx, dy] = dir(i), [x, y, r] = q[i]; L.push([x - dy * r, y + dx * r]); D.push([x + dy * r, y - dx * r]); }
    const [ex, ey] = dir(n - 1), [sx, sy] = dir(0), e = q[n - 1], s = q[0], c = [...L];
    if (o.fin !== 0) c.push([e[0] + ex * e[2] * (o.fin || 1), e[1] + ey * e[2] * (o.fin || 1)]); else { c[c.length - 1][2] = 1; D[D.length - 1][2] = 1; }
    c.push(...D.reverse()); if (o.ini !== 0) c.push([s[0] - sx * s[2] * (o.ini || 1), s[1] - sy * s[2] * (o.ini || 1)]); else { c[0][2] = 1; c[c.length - 1][2] = 1; }
    return hilo(c);
  };
  // rayita de plumilla que pasa por los puntos
  const raya = A.raya = (g, p, w = .8, o = {}) => pluma(g, hilo(p, false, 1.6), w, Object.assign({ amp: .15 }, o));
  // recorta un lienzo grande a la parte que sirve; guarda de dónde salió
  A.recorta = (c, S, x, y, w, h) => { const [n, g] = cv(w, h, S), s = c.width / c.lw; g.drawImage(c, x * s, y * s, w * s, h * s, 0, 0, w, h); n.org = [x, y]; return n; };
})();
