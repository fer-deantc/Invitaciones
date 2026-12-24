/* =========================================================
   sonido.js — lo que se oye: el viento que trae el sobre, el papel,
   la lumbre y la canción. Viento, papel y lumbre se hacen aquí mismo.
   La canción se descifra aquí y sale por el mismo camino que ellos, no
   por un reproductor de audio: hay vistas previas que no los permiten.

   Los navegadores no dejan sonar nada hasta que alguien toca la página
   (en el iPhone, siempre); por eso unlock() se llama en el toque a la
   puerta o al sobre, y start(), en el toque que abre el sobre.
   ========================================================= */
(function () {
  'use strict';
  const P = window.TARJETA = window.TARJETA || {}, C = window.NAVIDAD.sonido;
  let ac = null, master, sfx, music, eco, pista = null, voz = null, desde = 0, inicio = 0;   // pista = la canción ya lista; voz = la que está sonando
  let on = false, callada = false, corria = false, corte = 0, rosa = null, chispa = null, V = null, L = null;

  const nivelDe = (v, de) => Math.max(0, Math.min(1, v == null ? de : v));
  function init() {
    if (ac) return ac;
    try { ac = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { return null; }
    // que se oiga aunque el iPhone esté en silencio, como cualquier video; para callarla está el botón
    try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch (e) { /* no todos lo tienen */ }
    master = ac.createGain(); { const tope = ac.createDynamicsCompressor(); tope.threshold.value = -4; tope.knee.value = 3; tope.ratio.value = 20; tope.attack.value = .002; tope.release.value = .16; master.connect(tope).connect(ac.destination); }   // que nada truene si se juntan canción, viento y lumbre
    sfx = ac.createGain(); sfx.gain.value = nivelDe(C.ambiente, .25); sfx.connect(master);   // viento, papel y lumbre: bajitos, de fondo
    music = ac.createGain(); music.gain.value = 0; music.connect(master);
    const len = Math.round(ac.sampleRate * 1.6), buf = ac.createBuffer(2, len, ac.sampleRate);
    for (let c = 0; c < 2; c++) { const d = buf.getChannelData(c); for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3.4); }
    eco = ac.createConvolver(); eco.buffer = buf; const wet = ac.createGain(); wet.gain.value = .3; eco.connect(wet).connect(sfx);
    return ac;
  }
  const alea = Math.random, sen = Math.sin;

  /* ---------- Materia prima: soplido parejo y chasquidos de leña ---------- */
  function prepara() {
    if (!ac || rosa) return; const R = ac.sampleRate;
    // ruido rosa en estéreo; el final se funde con el principio para que la vuelta no se note
    { const n = R * 7 | 0, f = R * .5 | 0; rosa = ac.createBuffer(2, n, R); for (let c = 0; c < 2; c++) { const d = rosa.getChannelData(c), x = new Float32Array(n + f); let a = 0, b = 0, e = 0, g = 0; for (let i = 0; i < n + f; i++) { const w = alea() * 2 - 1; a = .99765 * a + w * .099046; b = .963 * b + w * .2965164; e = .57 * e + w * 1.0526913; g = a + b + e + w * .1848; x[i] = g * .16; } for (let i = 0; i < n; i++) d[i] = i < f ? x[i] * Math.sqrt(i / f) + x[n + i] * Math.sqrt(1 - i / f) : x[i]; } }
    // la leña truena en racimos, no parejo: muchos chasquidos chiquitos, unos medianos y de vez en cuando uno fuerte
    { const seg = 17, n = R * seg | 0; chispa = ac.createBuffer(1, n, R); const d = chispa.getChannelData(0), y = new Float32Array(R * .12 | 0);
      // un tronido: a = qué tan fuerte (su punto más alto), dur = qué tan seco, fc = qué tan agudo
      const truena = (t, a, dur, fc, r) => { const i0 = t * R | 0, m = Math.min(y.length, dur * 7 * R | 0), w = 2 * Math.PI * fc / R, k = 2 * r * Math.cos(w), q = r * r; let y1 = 0, y2 = 0, alto = 1e-6; for (let i = 0; i < m; i++) { const v = (alea() * 2 - 1) * Math.exp(-i / (dur * R)) * (i < 8 ? i / 8 : 1) + k * y1 - q * y2; y2 = y1; y1 = v; y[i] = v; alto = Math.max(alto, Math.abs(v)); } for (let i = 0; i < m; i++) d[(i0 + i) % n] += y[i] * a / alto * (i > m * .8 ? (m - i) / (m * .2) : 1); };
      for (let t = 0; t < seg; t += -Math.log(1 - alea()) / 9) truena(t, .03 + .09 * alea() * alea(), .0012 + .002 * alea(), 1800 + 4200 * alea(), .8);
      for (let t = .2; t < seg; t += -Math.log(1 - alea()) / 1.5) { let u = t; const m = 2 + alea() * 7 | 0, fz = .12 + .3 * alea() * alea(); for (let i = 0; i < m; i++) { truena(u, fz * (.4 + .6 * alea()), .0016 + .0034 * alea(), 1100 + 3000 * alea(), .82); u += .008 + .05 * alea(); } }
      for (let t = .8; t < seg; t += 1.9 - Math.log(1 - alea()) * 2.1) { const a = .38 + .24 * alea(); truena(t, a, .0042, 1400 + 900 * alea(), .8); truena(t + .001, a * .5, .012, 260 + 160 * alea(), .95); truena(t + .03 + .04 * alea(), a * .4, .002, 3000, .8); } }
  }
  const rama = (de, a, tipo, f, q, g) => { const b = ac.createBiquadFilter(), v = ac.createGain(); b.type = tipo; b.frequency.value = f; b.Q.value = q; v.gain.value = g; de.connect(b).connect(v).connect(a); return { f: b.frequency, g: v.gain }; };
  const vuelta = (buf, vel = 1) => { const s = ac.createBufferSource(); s.buffer = buf; s.loop = true; s.playbackRate.value = vel; s.start(0, alea() * buf.duration); return s; };
  const va = (p, v, seg = .1) => p.setTargetAtTime(v, ac.currentTime, seg);

  /* ---------- La canción ---------- */
  // en qué segundo va; si está callada, en cuál se quedó
  const segundo = () => voz ? (desde + ac.currentTime - inicio) % pista.duration : desde;
  function toca() { if (voz || !pista) return; voz = ac.createBufferSource(); voz.buffer = pista; voz.loop = true; voz.connect(music); inicio = ac.currentTime; voz.start(0, desde); }
  function calla() { if (!voz) return; desde = segundo(); voz.stop(); voz.disconnect(); voz = null; }
  const nivel = () => nivelDe(C.volumen, .4);
  // sube poco a poco. La grabación empieza muy bajita y crece: al principio se le ayuda y luego se queda en su nivel
  function entra(seg) {
    const v = nivel(), t = ac.currentTime, s = segundo(), g = music.gain, alto = v * 2, a = g.value; g.cancelScheduledValues(t); g.setValueAtTime(a, t); if (s > 30) return g.linearRampToValueAtTime(v, t + seg);
    g.linearRampToValueAtTime(alto * .6, t + seg * .3); g.linearRampToValueAtTime(alto, t + seg); g.setValueAtTime(alto, t + Math.max(seg, 22 - s)); g.linearRampToValueAtTime(v, t + Math.max(seg + 1, 46 - s));
  }
  // llegan los bytes del archivo: se descifran una sola vez, a 32 mil muestras por segundo (la mitad de memoria y se oye igual).
  // si el sobre ya se abrió, la canción entra en cuanto está lista; si el archivo falla no se pone otra en su lugar
  let taller = null;
  function recibe(datos) {
    const lista = p => { taller = null; pista = p; if (on) { toca(); entra(C.entrada || 2.5); } }, copia = datos.slice(0), otra = () => { if (init()) ac.decodeAudioData(copia, lista, () => {}); };
    try { taller = new (window.OfflineAudioContext || window.webkitOfflineAudioContext)(2, 1, 32000); taller.decodeAudioData(datos, lista, otra); } catch (e) { otra(); }
  }

  const volumen = v => { const t = ac.currentTime; master.gain.cancelScheduledValues(t); master.gain.setValueAtTime(master.gain.value, t); master.gain.linearRampToValueAtTime(v, t + .35); };
  function apaga() { on = false; volumen(0); emit(); }

  // si el teléfono interrumpió el sonido (una llamada, otra app), vuelve con el siguiente toque
  addEventListener('click', () => { if (ac && rosa && !document.hidden && ac.state !== 'running') ac.resume(); }, true);

  const changeListeners = [];
  const emit = () => changeListeners.forEach(fn => fn(on));

  P.audio = {
    onChange(fn) { changeListeners.push(fn); },
    get playing() { return on; },
    get vivo() { return !!ac && ac.state === 'running'; },
    get salida() { return { ac, master, music, sfx, pista, segundo: ac ? segundo() : 0 }; },
    prepara, recibe,

    // ¿este navegador deja sonar sin que nadie haya tocado nada? (casi ninguno)
    puede() {
      if (!init()) return Promise.resolve(true); if (ac.state === 'running') return Promise.resolve(true);
      const ya = () => ac.state === 'running'; return Promise.race([ac.resume().then(ya, () => false), new Promise(r => setTimeout(() => r(ya()), 220))]);
    },

    // Llamar dentro de un toque del usuario.
    unlock() {
      if (!init()) return;
      if (ac.state !== 'running') ac.resume();
      const b = ac.createBuffer(1, 1, 22050), s = ac.createBufferSource(); s.buffer = b; s.connect(ac.destination); s.start(0); prepara();
    },

    // la canción arranca en el mismo toque que abre el sobre y sube poco a poco
    start() {
      if (!ac) return;
      if (on || callada) return;
      on = true; if (pista) { toca(); entra(C.entrada || 2.5); } emit();
    },

    // papel: una o varias pasadas de ruido agudo y seco
    papel(k = 1, sec = .35) {
      if (!ac || !rosa) return;
      const t = ac.currentTime, n = vuelta(rosa), hp = ac.createBiquadFilter(), bp = ac.createBiquadFilter(), g = ac.createGain();
      hp.type = 'highpass'; hp.frequency.value = 1400; bp.type = 'bandpass'; bp.Q.value = .6; bp.frequency.setValueAtTime(2600, t); bp.frequency.linearRampToValueAtTime(5200, t + sec);
      g.gain.setValueAtTime(.0001, t); for (let i = 1; i <= 7; i++) g.gain.linearRampToValueAtTime(.24 * k * (.35 + alea() * .9) * sen(i / 8 * Math.PI), t + sec * i / 8); g.gain.linearRampToValueAtTime(.0001, t + sec);
      n.connect(hp).connect(bp).connect(g).connect(sfx); n.stop(t + sec + .1);
    },

    // viento que se cuela por el buzón; k = qué tan fuerte (0 a 1), cuadro por cuadro, amarrado a la caída del sobre
    viento(k) {
      if (!P.audio.vivo || !rosa || (k <= 0 && !V)) return;
      if (!V) {
        const s = vuelta(rosa), sal = ac.createGain(), pan = ac.createStereoPanner ? ac.createStereoPanner() : ac.createGain(); sal.gain.value = 0; sal.connect(pan).connect(sfx); { const e = ac.createGain(); e.gain.value = .5; sal.connect(e).connect(eco); }
        V = { s, sal, pan, fin: 0, bajo: rama(s, sal, 'lowpass', 220, .5, .8), cuerpo: rama(s, sal, 'bandpass', 420, .7, 1), silba: rama(s, sal, 'bandpass', 520, 11, 2.6), fino: rama(s, sal, 'bandpass', 940, 17, 1.7), aire: rama(s, sal, 'highpass', 2600, .4, .1) };
      }
      const t = ac.currentTime, r = .5 + .28 * sen(t * 2.3 + 1) + .22 * sen(t * 5.9);   // rachas
      va(V.sal.gain, Math.pow(k, 1.35) * (.72 + .5 * r), .07); va(V.cuerpo.f, 300 + 520 * k + 120 * r); va(V.silba.f, 360 + 380 * k + 70 * sen(t * 1.7) + 34 * sen(t * 4.7)); va(V.fino.f, 700 + 640 * k + 110 * sen(t * 2.1 + 2) + 50 * sen(t * 6.1)); va(V.silba.g, 1.2 + 2.2 * k * r); va(V.fino.g, .5 + 2 * k * r); va(V.aire.g, .05 + .16 * k); if (V.pan.pan) va(V.pan.pan, .35 * sen(t * 1.1), .2);
      // cuando se calma se apaga del todo
      if (k > 0) V.fin = 0; else if (!V.fin) V.fin = t; else if (t - V.fin > 1.5) { V.s.stop(); V.sal.disconnect(); V.pan.disconnect(); V = null; }
    },

    // la lumbre: k = volumen; cerca = 0 vista desde la postal, 1 ya adentro del cuarto
    lumbre(k, cerca) {
      if (!P.audio.vivo || !rosa || (k <= 0 && !L)) return;
      if (!L) {
        const sal = ac.createGain(), lp = ac.createBiquadFilter(), so = vuelta(rosa, .8), lados = v => { if (!ac.createStereoPanner) return lp; const p = ac.createStereoPanner(); p.pan.value = v; p.connect(lp); return p; }; sal.gain.value = 0; lp.type = 'lowpass'; lp.frequency.value = 2400; lp.Q.value = .3; lp.connect(sal).connect(sfx);
        for (const [vel, v, g] of [[1, -.35, .8], [.83, .4, .6]]) { const s = vuelta(chispa, vel), a = ac.createGain(); a.gain.value = g; s.connect(a).connect(lados(v)); }
        L = { sal, lp, ruge: rama(so, lp, 'lowpass', 130, .6, .5), arde: rama(so, lp, 'bandpass', 620, .5, .09), sisea: rama(so, lp, 'highpass', 3600, .3, .05) };
      }
      const t = ac.currentTime; va(L.sal.gain, k, .35); va(L.lp.frequency, 2400 + 9000 * cerca, .4); va(L.ruge.g, .17 + .06 * sen(t * 3.1) + .05 * sen(t * 7.3 + 1), .08); va(L.arde.g, .11 + .04 * sen(t * 1.3 + 2) + .03 * sen(t * 5.1), .1); va(L.sisea.g, .075 + .03 * sen(t * .7) + .015 * sen(t * 3.7), .15);
    },

    toggle() {
      if (!ac) return; clearTimeout(corte); callada = on;
      if (on) { apaga(); corte = setTimeout(calla, 380); return; }
      on = true; ac.resume(); volumen(1); if (pista) { toca(); entra(1); } emit();
    },

    pauseHidden(hidden) {
      if (!ac) return;
      if (hidden) { corria = ac.state === 'running'; ac.suspend(); } else if (corria) ac.resume();
    }
  };

  // al trabajar con los archivos sueltos la canción se baja aparte; en la tarjeta ya empacada viene adentro (empacar.py)
  if (C.musica) fetch(C.musica).then(r => r.ok ? r.arrayBuffer() : Promise.reject()).then(recibe).catch(() => {});
})();
