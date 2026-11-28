/* =========================================================
   Flores de la invitación.

   Dibuja ramos de rosas, flores pequeñas, botones, eucalipto
   y hojas, a línea fina dorada con un lavado de acuarela muy
   pálido, para que acompañen el diseño sin cambiarlo.

   Cada <svg data-flor="…"> de index.html se llena aquí:
     data-flor   esquina | ramillete | guirnalda
     data-seed   número: cambia la composición
     data-k      tamaño relativo (1 = normal)
   En las esquinas, la clase fl-tl / fl-tr / fl-bl / fl-br dice
   en qué esquina va.
   ========================================================= */
(() => {
  const rad = d => d * Math.PI / 180;
  const f = n => +n.toFixed(1);

  const rng = seed => {
    let s = (seed * 2654435761) >>> 0 || 1;
    return () => { s ^= s << 13; s ^= s >>> 17; s ^= s << 5; return ((s >>> 0) % 100000) / 100000; };
  };

  // Curva del tallo: punto y ángulo en t (0…1).
  const curva = (x0, y0, ang, L, bend) => {
    const x1 = x0 + Math.cos(rad(ang)) * L, y1 = y0 + Math.sin(rad(ang)) * L;
    const mx = (x0 + x1) / 2 - Math.sin(rad(ang)) * bend, my = (y0 + y1) / 2 + Math.cos(rad(ang)) * bend;
    const at = t => {
      const u = 1 - t;
      return {
        x: u * u * x0 + 2 * u * t * mx + t * t * x1,
        y: u * u * y0 + 2 * u * t * my + t * t * y1,
        a: Math.atan2(2 * u * (my - y0) + 2 * t * (y1 - my), 2 * u * (mx - x0) + 2 * t * (x1 - mx)) * 180 / Math.PI
      };
    };
    return { d: `M${f(x0)} ${f(y0)} Q${f(mx)} ${f(my)} ${f(x1)} ${f(y1)}`, at };
  };

  const hoja = (x, y, a, len, w) =>
    `<g transform="translate(${f(x)} ${f(y)}) rotate(${f(a)})"><path class="fl-hoja" d="M0 0 C${f(len * .3)} ${f(-w)} ${f(len * .72)} ${f(-w * .9)} ${f(len)} 0 C${f(len * .72)} ${f(w * .9)} ${f(len * .3)} ${f(w)} 0 0Z"/><path class="fl-vena" d="M${f(len * .08)} 0 Q${f(len * .5)} ${f(-w * .12)} ${f(len * .9)} 0"/></g>`;

  const eucalipto = (x, y, r) => `<circle class="fl-euca" cx="${f(x)}" cy="${f(y)}" r="${f(r)}"/>`;

  const petalo = (r, w, a) =>
    `<path transform="rotate(${f(a)})" d="M0 0 C${f(-w * .7)} ${f(-r * .35)} ${f(-w)} ${f(-r * .92)} 0 ${f(-r)} C${f(w)} ${f(-r * .92)} ${f(w * .7)} ${f(-r * .35)} 0 0Z"/>`;

  const TONOS = ['rosa', 'champan', 'marfil'];
  const rosa = (x, y, r, rot, tono) => {
    let s = `<g class="fl-rosa tono-${tono}" transform="translate(${f(x)} ${f(y)}) rotate(${f(rot)})">`;
    [[7, 1, .66, 0], [6, .76, .62, 17], [5, .52, .6, 9], [4, .32, .58, 31]].forEach(([n, k, wk, off]) => {
      s += '<g class="fl-capa">';
      for (let i = 0; i < n; i++) s += petalo(r * k, r * k * wk, off + i * 360 / n);
      s += '</g>';
    });
    const c = r / 16;
    s += `<path class="fl-centro" d="M0 0 m${f(-1.6 * c)} 0 a${f(1.6 * c)} ${f(1.6 * c)} 0 1 1 ${f(3.2 * c)} 0 a${f(2.6 * c)} ${f(2.6 * c)} 0 1 1 ${f(-5.2 * c)} 0 a${f(3.8 * c)} ${f(3.8 * c)} 0 1 1 ${f(7.6 * c)} 0"/>`;
    return s + '</g>';
  };

  const florecita = (x, y, r, rot) => {
    let s = `<g class="fl-flor" transform="translate(${f(x)} ${f(y)}) rotate(${f(rot)})">`;
    for (let i = 0; i < 5; i++) s += `<ellipse transform="rotate(${i * 72}) translate(0 ${f(-r * .55)})" rx="${f(r * .36)}" ry="${f(r * .52)}"/>`;
    return s + `<circle class="fl-punto" r="${f(r * .2)}"/></g>`;
  };

  const boton = (x, y, a, r, tono) =>
    `<g transform="translate(${f(x)} ${f(y)}) rotate(${f(a + 90)})"><path class="fl-boton tono-${tono}" d="M0 0 C${f(-r * .9)} ${f(-r * .4)} ${f(-r * .6)} ${f(-r * 1.6)} 0 ${f(-r * 2)} C${f(r * .6)} ${f(-r * 1.6)} ${f(r * .9)} ${f(-r * .4)} 0 0Z"/><path class="fl-hoja" d="M0 0 C${f(-r * .7)} ${f(-r * .2)} ${f(-r * .8)} ${f(-r * .8)} ${f(-r * .5)} ${f(-r * 1.1)} C${f(-r * .3)} ${f(-r * .5)} ${f(-r * .1)} ${f(-r * .2)} 0 0Z"/><path class="fl-hoja" d="M0 0 C${f(r * .7)} ${f(-r * .2)} ${f(r * .8)} ${f(-r * .8)} ${f(r * .5)} ${f(-r * 1.1)} C${f(r * .3)} ${f(-r * .5)} ${f(r * .1)} ${f(-r * .2)} 0 0Z"/></g>`;

  // Nube de flores diminutas (como nube o gypsophila).
  const nube = (x, y, a, R) => {
    let s = '';
    for (let i = 0; i < 6; i++) {
      const b = a + (i - 2.5) * 16, L = R * (.55 + (i % 3) * .2);
      const ex = x + Math.cos(rad(b)) * L, ey = y + Math.sin(rad(b)) * L;
      s += `<path class="fl-tallo fino" d="M${f(x)} ${f(y)} L${f(ex)} ${f(ey)}"/><circle class="fl-mini" cx="${f(ex)}" cy="${f(ey)}" r="${f(R * .07)}"/>`;
    }
    return s;
  };

  /* Un ramo que sale de (ox, oy) y se abre entre a0 y a1 grados. */
  const ramo = ({ seed, ox, oy, a0, a1, k = 1, foco = true }) => {
    const R = rng(seed);
    const atras = [], frente = [];
    const n = foco ? 5 : 4;
    const tipos = ['hojas', 'botones', 'euca', 'hojas', 'nube'];
    for (let i = 0; i < n; i++) {
      const a = a0 + (a1 - a0) * (i + .5) / n + (R() - .5) * 8;
      const L = (85 + R() * 55) * k;
      const c = curva(ox, oy, a, L, (R() - .5) * 46 * k);
      const tipo = tipos[(i + seed) % tipos.length];
      atras.push(`<path class="fl-tallo" d="${c.d}"/>`);
      if (tipo === 'euca') {
        for (let t = .4, j = 0; t < 1.01; t += .2, j++) {
          const p = c.at(t), r = (6 - t * 3) * k, s = j % 2 ? 1 : -1;
          atras.push(eucalipto(p.x + Math.cos(rad(p.a + 90 * s)) * r, p.y + Math.sin(rad(p.a + 90 * s)) * r, r));
        }
      } else {
        for (let t = .35, j = 0; t < .93; t += .2, j++) {
          const p = c.at(t), s = j % 2 ? 1 : -1;
          atras.push(hoja(p.x, p.y, p.a + 40 * s, (18 - t * 7) * k, (5 - t * 1.6) * k));
        }
      }
      const e = c.at(1);
      if (tipo === 'flor') frente.push(rosa(e.x, e.y, (15 + R() * 6) * k, R() * 360, TONOS[(i + seed) % 3]));
      else if (tipo === 'botones') { frente.push(boton(e.x, e.y, e.a, 6 * k, 'rosa')); frente.push(florecita(c.at(.7).x, c.at(.7).y, 8 * k, R() * 72)); }
      else if (tipo === 'nube') frente.push(nube(e.x, e.y, e.a, 30 * k));
      else if (tipo === 'hojas') atras.push(hoja(e.x, e.y, e.a, 22 * k, 6 * k));
    }
    if (foco) {
      // El centro del ramo: rosas grandes junto al origen, con hojas detrás.
      const m = (a0 + a1) / 2, w = (a1 - a0) / 2;
      const p = (a, d) => [ox + Math.cos(rad(a)) * d * k, oy + Math.sin(rad(a)) * d * k];
      for (let j = 0; j < 4; j++) {
        const a = m + (j / 3 - .5) * w * 1.6, [x, y] = p(a, 14 + R() * 8);
        atras.push(hoja(x, y, a + (R() - .5) * 30, (24 + R() * 8) * k, (7 + R() * 2) * k));
      }
      const [x1, y1] = p(m, 14), [x2, y2] = p(m - w * .6, 40), [x3, y3] = p(m + w * .55, 46);
      frente.push(rosa(x2, y2, 15 * k, R() * 360, 'champan'));
      frente.push(rosa(x1, y1, 22 * k, R() * 360, 'rosa'));
      frente.push(florecita(x3, y3, 7 * k, R() * 72));
    }
    return `<g filter="url(#fl-acuarela)">${atras.join('')}${frente.join('')}</g>`;
  };

  /* Esquina: el arreglo abraza el marco. Dos ramas largas corren pegadas
     a los dos bordes, dos cortas se abren hacia dentro, y en el vértice
     hay una rosa con hojas debajo. Se dibuja para la esquina superior
     izquierda y se refleja para las otras tres. */
  const esquina = (seed, k) => {
    const R = rng(seed);
    const atras = [], frente = [];
    const O = 30;
    const ramas = [
      { a: 1 + R() * 2, L: 215, bend: 7, larga: true },
      { a: 89 - R() * 2, L: 215, bend: -7, larga: true },
      { a: 20 + R() * 6, L: 92, bend: 9 },
      { a: 64 + R() * 6, L: 92, bend: -9 }
    ];
    ramas.forEach((r, i) => {
      const c = curva(O, O, r.a, r.L * k, r.bend * k);
      atras.push(`<path class="fl-tallo" d="${c.d}"/>`);
      const paso = r.larga ? .1 : .2;
      for (let t = r.larga ? .3 : .35, j = 0; t < .96; t += paso, j++) {
        const p = c.at(t), s = j % 2 ? 1 : -1;
        atras.push(hoja(p.x, p.y, p.a + 36 * s, (r.larga ? 17 - t * 8 : 13) * k, (r.larga ? 5 - t * 2 : 4) * k));
      }
      const e = c.at(1);
      if (r.larga) {
        frente.push(boton(e.x, e.y, e.a, 4.5 * k, 'rosa'));
        const m = c.at(.62);
        frente.push(florecita(m.x, m.y, 5.5 * k, R() * 72));
      } else if (i === 2) {
        frente.push(florecita(e.x, e.y, 6 * k, R() * 72));
      } else {
        frente.push(nube(e.x, e.y, e.a, 20 * k));
      }
    });
    [18, 45, 72].forEach(a => atras.push(hoja(O + 6 * k, O + 6 * k, a + (R() - .5) * 10, 30 * k, 8.5 * k)));
    frente.push(rosa(O + 44 * k, O + 5 * k, 12 * k, R() * 360, 'champan'));
    frente.push(rosa(O + 7 * k, O + 7 * k, 20 * k, R() * 360, 'rosa'));
    frente.push(florecita(O + 6 * k, O + 40 * k, 6 * k, R() * 72));
    return `<g filter="url(#fl-acuarela)">${atras.join('')}${frente.join('')}</g>`;
  };
  const REFLEJO = {
    'fl-tl': '', 'fl-tr': 'translate(300 0) scale(-1 1)',
    'fl-bl': 'translate(0 300) scale(1 -1)', 'fl-br': 'translate(300 300) scale(-1 -1)'
  };

  const num = (el, k, d) => (el.dataset[k] !== undefined ? +el.dataset[k] : d);

  document.querySelectorAll('svg[data-flor]').forEach(svg => {
    const tipo = svg.dataset.flor, seed = num(svg, 'seed', 1);
    svg.setAttribute('aria-hidden', 'true');
    if (tipo === 'guirnalda') {
      // Dos ramas que salen del centro hacia los lados.
      svg.setAttribute('viewBox', '0 0 360 120');
      svg.innerHTML =
        ramo({ seed, ox: 180, oy: 64, a0: 168, a1: 196, k: .7, foco: false }) +
        ramo({ seed: seed + 3, ox: 180, oy: 64, a0: -16, a1: 12, k: .7, foco: false }) +
        `<g filter="url(#fl-acuarela)">${rosa(180, 63, 13, seed * 40, 'rosa')}${florecita(162, 70, 6, 20)}${florecita(198, 70, 5, 50)}</g>`;
      return;
    }
    svg.setAttribute('viewBox', '0 0 300 300');
    if (tipo === 'ramillete') {
      // Ramita que asoma por los dos lados del sello.
      const R = rng(seed);
      svg.innerHTML =
        ramo({ seed, ox: 150, oy: 150, a0: 172, a1: 206, k: .62, foco: false }) +
        ramo({ seed: seed + 2, ox: 150, oy: 150, a0: -26, a1: 8, k: .62, foco: false }) +
        `<g filter="url(#fl-acuarela)">${rosa(90, 146, 11, R() * 360, 'rosa')}${florecita(212, 142, 6, 30)}</g>`;
      return;
    }
    const lado = Object.keys(REFLEJO).find(c => svg.classList.contains(c)) || 'fl-tl';
    svg.innerHTML = `<g transform="${REFLEJO[lado]}">${esquina(seed, num(svg, 'k', 1))}</g>`;
  });
})();
