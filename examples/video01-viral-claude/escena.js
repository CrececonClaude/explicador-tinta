// Escena de «Intenté hacer un vídeo viral SOLO con Claude» (explicador-tinta).
// Un solo mundo continuo: el móvil protagonista en el centro (x=0) y estaciones a los lados; la cámara viaja entre ellas.
import { clamp, suave, sale, rebote, mezcla } from './lib/motor.js';

let T, P = {};
const F = "Poppins, sans-serif", TINTA = '#1d1a15';

function rotulo(g, txt, x, y, px, col = '#fffdf6', borde = 0.16, peso = 800) {
  g.font = `${peso} ${px}px ${F}`; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.lineJoin = 'round'; g.lineWidth = px * borde; g.strokeStyle = TINTA; if (borde) g.strokeText(txt, x, y);
  g.fillStyle = col; g.fillText(txt, x, y);
}
function redondo(g, x, y, w, h, r, fill, stroke, lw = 6) {
  g.beginPath(); g.roundRect(x, y, w, h, r); if (fill) { g.fillStyle = fill; g.fill(); } if (stroke) { g.lineWidth = lw; g.strokeStyle = stroke; g.stroke(); }
}
// mini reel dibujado (fondo, caja de dibujo y subtítulo)
function reel(g, w, h, palabra, fondo = '#eadfc4', obj = '#e8924a') {
  g.fillStyle = fondo; g.fillRect(0, 0, w, h);
  g.fillStyle = 'rgba(0,0,0,.08)'; g.fillRect(0, h * .55, w, h * .45);
  g.lineWidth = 7; g.strokeStyle = TINTA;
  g.beginPath(); g.moveTo(w * .3, h * .5); g.lineTo(w * .55, h * .42); g.lineTo(w * .75, h * .48); g.lineTo(w * .5, h * .56); g.closePath(); g.fillStyle = '#f6c06b'; g.fill(); g.stroke();
  g.beginPath(); g.moveTo(w * .3, h * .5); g.lineTo(w * .5, h * .56); g.lineTo(w * .5, h * .66); g.lineTo(w * .3, h * .6); g.closePath(); g.fillStyle = obj; g.fill(); g.stroke();
  g.beginPath(); g.moveTo(w * .5, h * .56); g.lineTo(w * .75, h * .48); g.lineTo(w * .75, h * .58); g.lineTo(w * .5, h * .66); g.closePath(); g.fillStyle = '#c86f34'; g.fill(); g.stroke();
  if (palabra) rotulo(g, palabra, w / 2, h * .74, w * .14);
}

function telefono(K, THREE, dibujo, color = '#363b47') {
  const g = new THREE.Group();
  const cuerpo = K.caja(300, 620, 40, color, 46); cuerpo.position.y = 320; g.add(cuerpo);
  const pant = K.lienzo(272, 590, 544, 1180, dibujo); pant.position.set(0, 320, 21); g.add(pant);
  const isla = K.caja(70, 18, 6, '#15171c', 9); isla.position.set(0, 590, 22); g.add(isla);
  g.userData.pant = pant; g.userData.cuerpo = cuerpo; return g;
}
function corazon(K, THREE, s = 1) {
  const h = new THREE.Shape(); h.moveTo(0, -40); h.bezierCurveTo(-60, -5, -60, 45, -28, 50); h.bezierCurveTo(-10, 52, 0, 38, 0, 30);
  h.bezierCurveTo(0, 38, 10, 52, 28, 50); h.bezierCurveTo(60, 45, 60, -5, 0, -40);
  const geo = new THREE.ExtrudeGeometry(h, { depth: 18, bevelEnabled: true, bevelThickness: 6, bevelSize: 5, bevelSegments: 3 });
  geo.center(); const m = K.pieza(geo, '#e5483b'); m.scale.setScalar(s); return m;
}
function burbuja(K, THREE, w, h, color, dibujo, cola = 1) {
  const g = new THREE.Group();
  const b = K.caja(w, h, 34, color, 40); g.add(b);
  const c = K.pieza(new THREE.ConeGeometry(30, 60, 3), color); c.rotation.z = cola * 2.6; c.position.set(cola * (w / 2 - 50), -h / 2 - 12, 0); g.add(c);
  const l = K.lienzo(w - 40, h - 30, (w - 40) * 2, (h - 30) * 2, dibujo); l.position.z = 18; g.add(l);
  return g;
}

export async function montar(K, THREE_) {
  T = THREE_;
  await document.fonts.load(`800 60px Poppins`).catch(() => {}); await document.fonts.load(`700 60px Poppins`).catch(() => {});
  K.estudio();
  const S = K.scene;

  // ---------- móvil protagonista (x=0): carcasa + pantalla + 5 capas ----------
  const heroe = new T.Group(); S.add(heroe); P.heroe = heroe;
  const carcasa = K.caja(300, 620, 40, '#363b47', 46); carcasa.position.y = 320; heroe.add(carcasa);
  const pant = K.lienzo(272, 590, 544, 1180, (g, w, h) => reel(g, w, h, '')); pant.position.set(0, 320, 21); heroe.add(pant); P.pant = pant;
  const capas = [
    ['#fbf6ea', (g, w, h) => { g.fillStyle = '#fbf6ea'; g.fillRect(0, 0, w, h); rotulo(g, 'GUION', w / 2, 90, 64, '#1d1a15', 0);
      for (let i = 0; i < 14; i++) { const y = 190 + i * 62, l = w * (.55 + ((i * 37) % 30) / 100); g.fillStyle = i % 4 === 1 ? '#f6c445' : '#b9ae98'; g.fillRect(60, y, l - 60, 16); } }],
    ['#2f4f5f', (g, w, h) => { g.fillStyle = '#2b4756'; g.fillRect(0, 0, w, h); rotulo(g, 'VOZ', w / 2, 90, 64, '#8fe3f0', 0);
      for (let i = 0; i < 40; i++) { const a = 30 + 260 * Math.abs(Math.sin(i * 1.7) * Math.cos(i * .43)); g.fillStyle = '#5fd0e0'; g.fillRect(40 + i * 11.6, h / 2 - a / 2, 7, a); } }],
    ['#f2e3c8', (g, w, h) => { g.fillStyle = '#f2e3c8'; g.fillRect(0, 0, w, h); rotulo(g, 'ESCENAS', w / 2, 90, 60, '#1d1a15', 0); reel(g, w, h * 1.05, '', 'rgba(0,0,0,0)', '#5fb0e8'); }],
    ['#e9e0fb', (g, w, h) => { g.fillStyle = '#e9e0fb'; g.fillRect(0, 0, w, h); rotulo(g, 'MÚSICA', w / 2, 90, 60, '#5b3fa8', 0);
      g.strokeStyle = '#5b3fa8'; g.lineWidth = 5; for (let i = 0; i < 5; i++) { g.beginPath(); g.moveTo(40, 420 + i * 40); g.lineTo(w - 40, 420 + i * 40); g.stroke(); }
      g.fillStyle = '#5b3fa8'; [[110, 560], [200, 500], [290, 460], [380, 520], [460, 440]].forEach(([x, y]) => { g.beginPath(); g.ellipse(x, y, 24, 18, -.4, 0, 7); g.fill(); g.fillRect(x + 18, y - 130, 7, 130); }); }],
    ['#1f2430', (g, w, h) => { g.fillStyle = '#1f2430'; g.fillRect(0, 0, w, h); rotulo(g, 'SUBTÍTULOS', w / 2, 90, 52, '#f6c445', 0); rotulo(g, 'viral', w / 2, h * .62, 120); }],
  ];
  P.capas = capas.map(([col, dib], i) => {
    const g = new T.Group(); const slab = K.caja(272, 580, 10, col, 30); g.add(slab);
    const l = K.lienzo(256, 562, 512, 1124, dib); l.position.z = 6; g.add(l);
    const halo = K.sinTinta(new T.Mesh(new T.PlaneGeometry(330, 640), K.brillo('#a6f04a', .0))); halo.position.z = -8; g.add(halo);
    g.userData.halo = halo; g.position.set(0, 320, -8 + i * 2); heroe.add(g); return g;
  });
  // objetos de cada capa
  const lapiz = new T.Group(); const cuerpoL = K.cilindro(20, 300, '#f2c84b', 6); lapiz.add(cuerpoL);
  const punta = K.pieza(new T.ConeGeometry(20, 60, 6), '#f0d2a8'); punta.position.y = -180; punta.rotation.x = Math.PI; lapiz.add(punta);
  const goma = K.cilindro(20, 40, '#ef8b8b', 6); goma.position.y = 170; lapiz.add(goma); lapiz.rotation.z = -.7; S.add(lapiz); P.lapiz = lapiz;
  const mic = new T.Group(); const cab = K.esfera(70, '#7d8592'); cab.position.y = 150; mic.add(cab);
  const mango = K.cilindro(34, 170, '#2d3038'); mango.position.y = 30; mic.add(mango); S.add(mic); P.mic = mic;
  const portatil = new T.Group(); const base = K.caja(400, 260, 18, '#9aa3ae', 14); base.rotation.x = -Math.PI / 2; portatil.add(base);
  const tapa = K.caja(400, 260, 14, '#9aa3ae', 14); tapa.position.set(0, 125, -135); tapa.rotation.x = -.25; portatil.add(tapa);
  const term = K.lienzo(370, 225, 740, 450, (g, w, h) => { g.fillStyle = '#16191f'; g.fillRect(0, 0, w, h); g.font = `600 34px ${F}`; g.fillStyle = '#7ce38b'; g.textAlign = 'left';
    ['$ voz.py guion', 'modelo local: 0 €', 'generando frase 7/12…', '✓ listo'].forEach((s, i) => g.fillText(s, 30, 70 + i * 90)); });
  term.position.set(0, 0, 8); tapa.add(term); S.add(portatil); P.portatil = portatil;
  P.cubo = K.caja(150, 150, 150, '#5fb0e8', 14); S.add(K.sinTinta(P.cubo));
  P.cil = K.cilindro(70, 170, '#e8924a'); S.add(K.sinTinta(P.cil));
  P.notas = [0, 1, 2].map(i => { const n = new T.Group(); const c = K.esfera(34, '#5b3fa8'); c.scale.set(1.25, .9, .9); n.add(c);
    const p = K.cilindro(7, 150, '#5b3fa8', 8); p.position.set(36, 75, 0); n.add(p); S.add(n); return n; });

  // ---------- S1 (x=-1600): editor tachado + chat ----------
  const X1 = -1600; P.X1 = X1;
  const mon = new T.Group(); const pantM = K.caja(560, 340, 30, '#2a2e36', 22); pantM.position.y = 420; mon.add(pantM);
  const pie = K.cilindro(20, 230, '#2a2e36', 12); pie.position.y = 130; mon.add(pie); const pata = K.cilindro(130, 16, '#2a2e36', 32); pata.position.y = 8; mon.add(pata);
  const tl = K.lienzo(530, 310, 1060, 620, (g, w, h) => { g.fillStyle = '#1b1e24'; g.fillRect(0, 0, w, h); g.fillStyle = '#2b3039'; g.fillRect(0, 0, w, 250);
    rotulo(g, '▶', w / 2, 125, 90, '#6f7685', 0); const c = ['#e8924a', '#5fb0e8', '#a6f04a', '#b48af0'];
    for (let r = 0; r < 4; r++) for (let k = 0; k < 7; k++) { redondo(g, 30 + k * 145 + (r * 37 % 60), 280 + r * 82, 110 + (k * r * 13 % 40), 60, 10, c[r]); }
    g.fillStyle = '#ff4d4d'; g.fillRect(w * .42, 260, 6, h - 260); });
  tl.position.set(0, 420, 16); mon.add(tl); mon.position.set(X1, 0, -60); S.add(mon); P.mon = mon;
  P.b1 = burbuja(K, T, 470, 170, '#fffdf6', (g, w, h) => { rotulo(g, 'hazme un vídeo viral', w / 2, h / 2, 58, '#1d1a15', 0, 700); }, 1);
  P.b2 = burbuja(K, T, 420, 150, '#f4c7ad', (g, w, h) => { rotulo(g, 'vale, primero mido', w / 2, h / 2, 54, '#1d1a15', 0, 700); }, -1);
  S.add(P.b1, P.b2);

  // ---------- S2 (x=-3200): tres reels virales + fotogramas ----------
  const X2 = -3200; P.X2 = X2;
  const fondos = ['#cfe6f2', '#f2d7cf', '#d9efcf'], objs = ['#5fb0e8', '#e5483b', '#7ccf4a'];
  P.reels = [-1, 0, 1].map((k, i) => { const r = telefono(K, T, (g, w, h) => reel(g, w, h, '', fondos[i], objs[i])); r.scale.setScalar(.78); r.position.set(X2 + k * 330, 0, k === 0 ? 60 : 0); r.rotation.y = -k * .25; S.add(r); return r; });
  P.corazones = P.reels.map(() => { const c = corazon(K, T, 1.3); S.add(c); return c; });
  P.fotos = Array.from({ length: 7 }, (_, i) => { const f = new T.Group(); f.add(K.caja(150, 110, 10, '#2b2f38', 10));
    const l = K.lienzo(132, 92, 264, 184, (g, w, h) => reel(g, w, h * 1.5, '', fondos[i % 3], objs[i % 3])); l.position.z = 6; f.add(l); S.add(f); return f; });

  // ---------- S3 (x=-4800): cronómetro, subtítulo de una palabra y regla ----------
  const X3 = -4800; P.X3 = X3;
  const crono = new T.Group(); const caja = K.cilindro(170, 60, '#e9e4d8', 48); caja.rotation.x = Math.PI / 2; crono.add(caja);
  const aro = K.cilindro(182, 40, '#3c414c', 48); aro.rotation.x = Math.PI / 2; aro.position.z = -14; crono.add(aro);
  const boton = K.cilindro(26, 50, '#e5483b', 16); boton.position.y = 205; crono.add(boton);
  const cara = K.lienzo(300, 300, 600, 600, (g, w, h) => { g.fillStyle = '#fffaf0'; g.beginPath(); g.arc(300, 300, 298, 0, 7); g.fill();
    g.strokeStyle = TINTA; for (let i = 0; i < 60; i++) { const a = i / 60 * Math.PI * 2, r1 = i % 5 ? 262 : 236; g.lineWidth = i % 5 ? 4 : 9; g.beginPath(); g.moveTo(300 + Math.sin(a) * r1, 300 - Math.cos(a) * r1); g.lineTo(300 + Math.sin(a) * 285, 300 - Math.cos(a) * 285); g.stroke(); } });
  cara.position.z = 31; crono.add(cara);
  const aguja = K.bloque(10, 130, 6, '#e5483b'); aguja.geometry.translate(0, 55, 0); aguja.position.z = 36; crono.add(aguja); P.aguja = aguja;
  crono.position.set(X3 - 260, 330, 0); S.add(crono); P.crono = crono;
  P.cartel = new T.Group(); P.cartel.add(K.caja(380, 170, 30, '#2b2f38', 30));
  const cl = K.lienzo(350, 140, 700, 280, (g, w, h) => rotulo(g, 'viral', w / 2, h / 2 + 6, 150)); cl.position.z = 16; P.cartel.add(cl);
  P.cartel.position.set(X3 + 250, 400, 0); S.add(P.cartel);
  P.regla = new T.Group(); P.regla.add(K.bloque(560, 46, 60, '#f2c84b'));
  const rl = K.lienzo(556, 44, 1112, 88, (g, w, h) => { g.fillStyle = '#f2c84b'; g.fillRect(0, 0, w, h); g.fillStyle = TINTA; for (let i = 0; i <= 55; i++) g.fillRect(8 + i * 20, 0, 4, i % 5 ? 30 : 55); });
  rl.position.z = 31; P.regla.add(rl); S.add(P.regla);

  // ---------- S5 (x=1800): mi vídeo y el original ----------
  const X5 = 1800; P.X5 = X5;
  P.mio = telefono(K, T, (g, w, h) => reel(g, w, h, '')); P.mio.position.set(X5 - 210, 0, 0); P.mio.rotation.y = .18; S.add(P.mio);
  P.orig = telefono(K, T, (g, w, h) => reel(g, w, h, '', '#cfe6f2', '#5fb0e8'), '#4a4f5b'); P.orig.position.set(X5 + 210, 0, 0); P.orig.rotation.y = -.18; S.add(P.orig);

  // ---------- S6 (x=3400): una conversación + «comenta CLAUDE» ----------
  const X6 = 3400; P.X6 = X6;
  P.movil6 = telefono(K, T, (g, w, h) => reel(g, w, h, '')); P.movil6.position.set(X6, 0, 0); S.add(P.movil6);
  P.charla = [
    burbuja(K, T, 360, 130, '#fffdf6', (g, w, h) => rotulo(g, 'mide estos 3', w / 2, h / 2, 52, '#1d1a15', 0, 700), 1),
    burbuja(K, T, 360, 130, '#f4c7ad', (g, w, h) => rotulo(g, 'hecho ✓', w / 2, h / 2, 52, '#1d1a15', 0, 700), -1),
    burbuja(K, T, 360, 130, '#fffdf6', (g, w, h) => rotulo(g, 'ahora el mío', w / 2, h / 2, 52, '#1d1a15', 0, 700), 1),
  ];
  P.charla.forEach(b => S.add(b));
  P.coment = burbuja(K, T, 520, 200, '#e8924a', (g, w, h) => rotulo(g, 'CLAUDE', w / 2, h / 2 + 6, 150, '#fffdf6', .12, 900), 1); S.add(P.coment);

  // ---------- cámara ----------
  const m = (n, d = 0) => K.m(n, d);
  const capaZ = i => 40 + i * 170;
  const frente = (x, y = 330, z = 0, dist = 1500, alto = 430) => ({ pos: [x, alto, z + dist], mira: [x, y, z] });
  const vista = { pos: [1150, 820, 1550], mira: [0, 360, 380] };
  const capaVista = i => ({ pos: [950, 1060, capaZ(i) + 1750], mira: [-140, 690, capaZ(i)] });
  K.camara([
    { t: 0, ...frente(0, 330, 0, 1250, 380) },
    { t: m('video', 0.2), ir: 0.5, ...frente(0, 330, 0, 1450, 430) },
    { t: m('capas', 0.55), ir: 0.6, ...vista },
    { t: m('editor', -.2), ir: 0.35, pos: [X1 + 260, 520, 1500], mira: [X1, 380, 0] },
    { t: m('hablando', 0.2), ir: 0.6, pos: [X1 + 150, 560, 1350], mira: [X1 + 60, 470, 200] },
    { t: m('descargo'), ir: 0.35, pos: [X2, 600, 2250], mira: [X2, 400, 0] },
    { t: m('fotograma', -0.2), ir: 0.6, pos: [X2 + 300, 420, 1600], mira: [X2 + 150, 250, 260] },
    { t: m('doscientas'), ir: 0.35, pos: [X3 - 330, 450, 1250], mira: [X3 - 260, 340, 0] },
    { t: m('subtitulos'), ir: 0.5, pos: [X3 + 330, 460, 1250], mira: [X3 + 250, 360, 0] },
    { t: m('tercio', -0.3), ir: 0.4, pos: [X3 + 330, 360, 1400], mira: [X3 + 250, 310, 40] },
    { t: m('numeros'), ir: 0.35, ...frente(0, 330, 0, 1450, 430) },
    { t: m('numeros', 0.8), ir: 0.6, ...vista },
    { t: m('guion'), ir: 0.55, ...capaVista(0) },
    { t: m('dos'), ir: 0.55, ...capaVista(1) },
    { t: m('escenas'), ir: 0.55, ...capaVista(2) },
    { t: m('cuatro'), ir: 0.55, ...capaVista(3) },
    { t: m('cinco'), ir: 0.55, ...capaVista(4) },
    { t: m('final', 0.3), ir: 0.6, ...vista },
    { t: m('propio', 0.1), ir: 0.35, pos: [X5, 600, 2200], mira: [X5, 420, 0] },
    { t: m('comparo', 0.3), ir: 0.6, pos: [X5 + 120, 560, 2000], mira: [X5, 430, 0] },
    { t: m('proxima'), ir: 0.35, pos: [X6, 480, 1450], mira: [X6, 380, 0] },
    { t: m('conversacion'), ir: 0.7, pos: [X6 - 150, 600, 2100], mira: [X6, 460, 0] },
    { t: m('comenta'), ir: 0.5, pos: [X6 + 120, 700, 2100], mira: [X6 + 40, 500, 120] },
  ]);
}

const ventana = (K, t, a, b, ent = .5, sal = .45) => sale(K.k(t, a, ent)) * (1 - suave(K.k(t, b, sal)));

export function animar(t, K) {
  const m = (n, d = 0) => K.m(n, d);
  // ---- móvil protagonista: se abre en 5 capas dos veces ----
  const ex = Math.max(ventana(K, t, m('capas'), m('intente')), ventana(K, t, m('numeros', 0.3), m('final')));
  P.pant.visible = ex < 0.04;
  P.heroe.rotation.y = Math.sin(t * .5) * .06;
  const act = ['guion', 'dos', 'escenas', 'cuatro', 'cinco', 'final'].map(n => m(n));
  P.capas.forEach((c, i) => {
    const sube = rebote(K.k(t, act[i], .45)) * (1 - suave(K.k(t, act[i + 1], .35)));
    c.position.set(0, 320 + sube * 380 + Math.sin(t * 2 + i) * 6 * ex, mezcla(-8 + i * 2, 40 + i * 170, ex));
    c.rotation.y = ex * .12 + sube * .45; c.rotation.x = -sube * .08;
    c.userData.halo.material.opacity = sube * (.45 + .2 * Math.sin(t * 9));
    c.userData.z = 40 + i * 170;
  });
  const lado = (obj, i, a, b, dx = -360, dy = 720) => {
    const s = K.pop(obj, t, a, b); obj.position.set(dx, dy + Math.sin(t * 2.4) * 12, P.capas[i].userData.z + 160); return s;
  };
  lado(P.lapiz, 0, m('guion', .15), m('dos'), -330, 760); P.lapiz.rotation.y = t * .8;
  lado(P.mic, 1, m('grabacion', -.25), m('gratis', -.1), -360, 600);
  lado(P.portatil, 1, m('gratis'), m('escenas'), -380, 560); P.portatil.rotation.y = .6;
  lado(P.cubo, 2, m('cajas'), m('cuatro'), -400, 780); P.cubo.rotation.set(.5, t * .9, .2);
  lado(P.cil, 2, m('cilindros'), m('cuatro'), -260, 560); P.cil.rotation.set(.3, 0, .4);
  if (t >= m('negra')) { K.conTinta(P.cubo); K.conTinta(P.cil); } else { K.sinTinta(P.cubo); K.sinTinta(P.cil); }
  P.notas.forEach((n, i) => { lado(n, 3, m('nota', i * .12), m('cinco'), -460 + i * 130, 640); n.position.y += Math.abs(Math.sin(t * 6 + i)) * 60; });

  // ---- S1: editor tachado, luego el chat ----
  K.pop(P.mon, t, m('intente', .2), m('descargo', -.4));
  K.pop(P.b1, t, m('hablando', -.15), m('descargo', -.4)); P.b1.position.set(P.X1 - 60, 640 + Math.sin(t * 2) * 8, 240); P.b1.rotation.y = .15;
  K.pop(P.b2, t, m('claude2', 0.1), m('descargo', -.4)); P.b2.position.set(P.X1 + 130, 440 + Math.sin(t * 2 + 1) * 8, 300); P.b2.rotation.y = -.1;
  K.anclar('xed', P.mon, 0, 420, 30); K.anclar('xmic', P.mic, 0, 150, 0);

  // ---- S2: caen tres reels, corazones, fotogramas ----
  P.reels.forEach((r, i) => { const k = sale(K.k(t, m('tres', i * .12), .5)); r.position.y = (1 - k) * 900 + (k < 1 ? 0 : Math.abs(Math.sin((t - m('tres')) * 7)) * 18 * Math.exp(-(t - m('tres')) * 3));
    r.visible = t > m('tres', i * .12) - .05 && t < m('doscientas'); });
  P.corazones.forEach((c, i) => { K.pop(c, t, m('likes', i * .1), m('doscientas', -.5), .32, 1.3);
    c.position.set(P.reels[i].position.x, 640 + Math.sin(t * 3 + i) * 15, P.reels[i].position.z + 40); c.rotation.y = Math.sin(t * 2 + i) * .4; });
  P.fotos.forEach((f, i) => { const k = sale(K.k(t, m('fotograma', i * .09), .4)); f.visible = k > 0 && t < m('doscientas');
    const a = mezcla(0, 1, k) * (i - 3) * .2; f.position.set(P.X2 + k * (i - 3) * 175, 150 + k * 40 - Math.abs(i - 3) * 12 * k, 200 + k * 160 - Math.abs(i - 3) * 30 * k); f.rotation.y = -a; f.scale.setScalar(Math.max(.01, k)); });

  // ---- S3: cronómetro, cartel, regla ----
  K.pop(P.crono, t, m('doscientas', -.3), m('numeros', -.5));
  P.aguja.rotation.z = -Math.max(0, t - m('doscientas')) * 9;
  K.pop(P.cartel, t, m('subtitulos', -.1), m('numeros', -.5));
  const rk = sale(K.k(t, m('tercio', -.2), .45)); P.regla.visible = rk > 0 && t < m('numeros', -.5);
  P.regla.position.set(P.X3 + 250 + (1 - rk) * 700, 260, 40);

  // ---- S5 y S6 ----
  [P.mio, P.orig].forEach((p, i) => K.pop(p, t, m('propio', i * .15), m('proxima', -.3)));
  K.anclar('ck1', P.mio, 0, 700, 0); K.anclar('ck2', P.orig, 0, 700, 0);
  K.pop(P.movil6, t, m('proxima', -.4));
  P.charla.forEach((b, i) => { K.pop(b, t, m('conversacion', -.5 + i * .22), m('comenta', -.1));
    b.position.set(P.X6 + (i % 2 ? 230 : -230), 760 - i * 170 + Math.sin(t * 2 + i) * 8, 160); b.rotation.y = i % 2 ? -.15 : .15; });
  K.pop(P.coment, t, m('comenta', .05)); P.coment.position.set(P.X6 + 60, 600 + Math.sin(t * 2.2) * 10, 240);
  K.anclar('fl', P.coment, 0, 190, 0);
}
