// motor.js: el mundo de dibujo en 3D (contorno de tinta, sombreado plano de 3 tonos, papel) para explicador-tinta.
// Todo sale del tiempo del vídeo: nada depende del reloj, así que cada fotograma se puede renderizar suelto.
// Uso (lo hace la página que escribe construir.py):
//   const K = new Motor(canvas, {W, H, M});   await escena.montar(K, THREE);   en cada hf-seek: escena.animar(t, K, THREE); K.dibujar(t);
import * as THREE from './three.module.js';

export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const suave = x => { x = clamp(x); return x * x * (3 - 2 * x); };
export const sale = x => 1 - Math.pow(1 - clamp(x), 3);                     // ease-out
export const rebote = x => { x = clamp(x); const c = 1.70158 * 1.5; return 1 + (c + 1) * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2); };
export const mezcla = (a, b, k) => a + (b - a) * k;

const VERT = `varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }`;
const FRAG = `
precision highp float;
uniform sampler2D tColor, tNormal, tDepth; uniform vec2 res; uniform float grosor, near, far, tinta, grano;
uniform vec3 colTinta; varying vec2 vUv;
float lin(float d){ float z = d * 2.0 - 1.0; return (2.0 * near * far) / (far + near - z * (far - near)); }
float h(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
void main(){
  vec2 px = grosor / res;
  float dc = lin(texture2D(tDepth, vUv).r);
  vec3 nc = texture2D(tNormal, vUv).rgb;
  float eD = 0.0, eN = 0.0;
  for (int i = 0; i < 8; i++) {
    float a = float(i) * 0.785398;
    vec2 o = vec2(cos(a), sin(a)) * px;
    float d = lin(texture2D(tDepth, vUv + o).r);
    vec3 n = texture2D(tNormal, vUv + o).rgb;
    eD = max(eD, abs(d - dc) / max(dc, 1.0));
    eN = max(eN, length(n - nc));
  }
  float borde = max(smoothstep(0.012, 0.03, eD), smoothstep(0.35, 0.6, eN)) * tinta;
  vec3 c = texture2D(tColor, vUv).rgb;
  float g = (h(floor(gl_FragCoord.xy / 2.0)) - 0.5) * grano;
  c += g;
  vec2 q = vUv - 0.5; c *= 1.0 - dot(q, q) * 0.18;
  gl_FragColor = vec4(mix(c, colTinta, borde), 1.0);
}`;

export class Motor {
  constructor(canvas, o) {
    this.W = o.W; this.H = o.H; this.M = o.M || {}; this.t = 0;
    const R = this.R = new THREE.WebGLRenderer({ canvas, antialias: false, preserveDrawingBuffer: true });
    R.setPixelRatio(1); R.setSize(this.W, this.H, false); R.outputColorSpace = THREE.SRGBColorSpace;
    R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFShadowMap;
    this.scene = new THREE.Scene(); this.scene.background = new THREE.Color(o.fondo || '#d9ceb4');
    this.cam = new THREE.PerspectiveCamera(34, this.W / this.H, 5, 8000);
    this.cam.layers.enable(1);
    this.claves = [];
    // luz: cielo suave + sol con sombra que sigue a la cámara
    this.scene.add(new THREE.HemisphereLight(0xfff8ec, 0xb5a98f, 2.1));
    const sol = this.sol = new THREE.DirectionalLight(0xffffff, 2.4);
    sol.castShadow = true; sol.shadow.mapSize.set(2048, 2048); sol.shadow.bias = -0.0008; sol.shadow.radius = 6;
    Object.assign(sol.shadow.camera, { left: -900, right: 900, top: 900, bottom: -900, near: 10, far: 4000 });
    this.scene.add(sol, sol.target);
    // tres tonos: la luz cae en escalones, como un dibujo animado
    const g = new Uint8Array([165, 220, 255]);
    this.rampa = new THREE.DataTexture(g, 3, 1, THREE.RedFormat); this.rampa.minFilter = this.rampa.magFilter = THREE.NearestFilter; this.rampa.needsUpdate = true;
    // pases de tinta
    const mk = (d) => new THREE.WebGLRenderTarget(this.W, this.H, { samples: d ? 0 : 4, type: THREE.HalfFloatType });
    this.rtC = mk(false); this.rtN = mk(true);
    this.rtN.depthTexture = new THREE.DepthTexture(this.W, this.H); this.rtN.depthTexture.type = THREE.UnsignedIntType;
    this.matN = new THREE.MeshNormalMaterial();
    this.post = new THREE.ShaderMaterial({
      vertexShader: VERT, fragmentShader: FRAG,
      uniforms: { tColor: { value: this.rtC.texture }, tNormal: { value: this.rtN.texture }, tDepth: { value: this.rtN.depthTexture },
        res: { value: new THREE.Vector2(this.W, this.H) }, grosor: { value: o.grosor || 3.2 }, near: { value: 5 }, far: { value: 8000 },
        tinta: { value: 1 }, grano: { value: 0.035 }, colTinta: { value: new THREE.Color(o.tinta || '#1d1a15') } } });
    this.quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), this.post); this.quad.frustumCulled = false;
    this.sq = new THREE.Scene(); this.sq.add(this.quad); this.oc = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  }

  // ---- materiales y piezas ----
  toon(color, extra = {}) { return new THREE.MeshToonMaterial({ color: new THREE.Color(color), gradientMap: this.rampa, ...extra }); }
  brillo(color, op = 0.55) { return new THREE.MeshBasicMaterial({ color: new THREE.Color(color), transparent: true, opacity: op, depthWrite: false }); }
  pieza(geo, color, { sombra = true, recibe = true } = {}) {
    const m = new THREE.Mesh(geo, typeof color === 'string' || typeof color === 'number' ? this.toon(color) : color);
    m.castShadow = sombra; m.receiveShadow = recibe; return m;
  }
  // caja con cantos redondeados (rectángulo redondeado extruido, de pie sobre su base)
  caja(w, h, d, color, r = 12) {
    const s = new THREE.Shape(), x = -w / 2, y = -h / 2; r = Math.min(r, w / 2 - 0.5, h / 2 - 0.5);
    s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.quadraticCurveTo(x + w, y, x + w, y + r); s.lineTo(x + w, y + h - r);
    s.quadraticCurveTo(x + w, y + h, x + w - r, y + h); s.lineTo(x + r, y + h); s.quadraticCurveTo(x, y + h, x, y + h - r);
    s.lineTo(x, y + r); s.quadraticCurveTo(x, y, x + r, y);
    const bv = Math.min(r * 0.5, d * 0.3);
    const geo = new THREE.ExtrudeGeometry(s, { depth: Math.max(0.5, d - bv * 2), bevelEnabled: true, bevelThickness: bv, bevelSize: bv * 0.8, bevelSegments: 3, curveSegments: 6 });
    geo.translate(0, 0, -(d - bv * 2) / 2); geo.computeVertexNormals();
    return this.pieza(geo, color);
  }
  bloque(w, h, d, color) { return this.pieza(new THREE.BoxGeometry(w, h, d), color); }
  cilindro(r, h, color, seg = 32, r2) { return this.pieza(new THREE.CylinderGeometry(r2 ?? r, r, h, seg), color); }
  esfera(r, color) { return this.pieza(new THREE.SphereGeometry(r, 32, 20), color); }
  // plano con dibujo de canvas 2D (pantallas, papeles, etiquetas pegadas): f(ctx, w, h)
  lienzo(w, h, pxw, pxh, f) {
    const c = document.createElement('canvas'); c.width = pxw; c.height = pxh; const g = c.getContext('2d'); f(g, pxw, pxh);
    const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = 8;
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: tx, toneMapped: false, transparent: true, alphaTest: 0.02 }));
    m.userData.redibujar = (f2) => { g.clearRect(0, 0, pxw, pxh); f2(g, pxw, pxh); tx.needsUpdate = true; };
    return m;
  }
  sinTinta(obj) { obj.traverse(o => o.layers.set(1)); return obj; }
  conTinta(obj) { obj.traverse(o => o.layers.set(0)); return obj; }

  // suelo de baldosas y pared con puntos (como un estudio de dibujo)
  estudio({ suelo = '#d6c9a8', junta = '#b9aa86', pared = '#cdbf9f', punto = '#b3a582', baldosa = 160, paredZ = -700 } = {}) {
    const T = (f) => { const c = document.createElement('canvas'); c.width = c.height = 256; f(c.getContext('2d')); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; return t; };
    const ts = T(g => { g.fillStyle = suelo; g.fillRect(0, 0, 256, 256); g.strokeStyle = junta; g.lineWidth = 5; g.strokeRect(0, 0, 256, 256);
      for (let i = 0; i < 400; i++) { g.fillStyle = `rgba(90,70,40,${Math.random() * .05})`; g.fillRect(Math.random() * 256, Math.random() * 256, 3, 3); } });
    const L = 12000; ts.repeat.set(L / baldosa, L / baldosa);
    const suelo3 = new THREE.Mesh(new THREE.PlaneGeometry(L, L), new THREE.MeshToonMaterial({ map: ts, gradientMap: this.rampa }));
    suelo3.rotation.x = -Math.PI / 2; suelo3.receiveShadow = true; this.scene.add(suelo3);
    const tp = T(g => { g.fillStyle = pared; g.fillRect(0, 0, 256, 256); g.fillStyle = punto; g.beginPath(); g.arc(128, 128, 9, 0, 7); g.fill(); });
    tp.repeat.set(L / 240, 2400 / 240);
    const pared3 = new THREE.Mesh(new THREE.PlaneGeometry(L, 2400), new THREE.MeshToonMaterial({ map: tp, gradientMap: this.rampa }));
    pared3.position.set(0, 1200, paredZ); pared3.receiveShadow = true; this.scene.add(pared3);
    const zocalo = this.bloque(L, 60, 30, pared); zocalo.position.set(0, 30, paredZ + 15); this.scene.add(zocalo);
    this.suelo = suelo3; this.pared = pared3;
    return this;
  }

  // ---- tiempo ----
  m(nombre, d = 0) { const v = this.M[nombre]; if (v === undefined) { console.warn('marca sin definir: ' + nombre); return 1e9; } return v + d; }
  k(t, a, dur = 0.35) { return clamp((t - a) / dur); }                       // 0→1 desde el instante a
  // aparece con rebote en a y (si se da) desaparece en b
  pop(obj, t, a, b, dur = 0.32, base = 1) {
    let s = rebote(this.k(t, a, dur));
    if (b !== undefined) s *= 1 - sale(this.k(t, b, 0.2));
    obj.visible = s > 0.001; obj.scale.setScalar(Math.max(1e-3, s) * base); return s;
  }

  // ---- cámara: claves {t, pos:[x,y,z], mira:[x,y,z], fov} con paso suave entre claves + deriva continua ----
  camara(claves) { this.claves = claves.slice().sort((a, b) => a.t - b.t); }
  _cam(t) {
    const C = this.claves; if (!C.length) return;
    let i = 0; while (i < C.length - 1 && t >= C[i + 1].t) i++;
    const a = C[i], b = C[Math.min(i + 1, C.length - 1)];
    const dur = b.t - a.t, ini = b.t - (b.ir ?? Math.min(0.9, dur));         // viaja durante «ir» s antes de la clave b
    const k = a === b ? 0 : suave((t - ini) / Math.max(0.05, b.t - ini));
    const P = a.pos.map((v, j) => mezcla(v, b.pos[j], k)), L = a.mira.map((v, j) => mezcla(v, b.mira[j], k));
    const der = 1;                                                            // deriva: la cámara nunca está quieta
    P[0] += Math.sin(t * 0.45) * 26 * der; P[1] += Math.sin(t * 0.31 + 1) * 14 * der; P[2] += Math.cos(t * 0.38) * 18 * der;
    this.cam.position.set(...P); this.cam.lookAt(...L);
    this.cam.fov = mezcla(a.fov ?? 34, b.fov ?? 34, k); this.cam.updateProjectionMatrix();
    this.mira = new THREE.Vector3(...L);
  }
  // punto 3D (o el centro de un objeto + desplazamiento) → píxeles de pantalla
  pantalla(obj, dx = 0, dy = 0, dz = 0) {
    const v = new THREE.Vector3(dx, dy, dz); if (obj && obj.isObject3D) obj.localToWorld(v); else if (obj) v.add(obj);
    v.project(this.cam); return [(v.x + 1) / 2 * this.W, (1 - v.y) / 2 * this.H];
  }
  // pega una etiqueta HTML (id) a un punto del objeto
  // se apunta aquí y se coloca en dibujar(), con la cámara y las matrices de ESTE fotograma
  anclar(id, obj, dx = 0, dy = 0, dz = 0, ox = 0, oy = 0) { (this._anclas ||= []).push([id, obj, dx, dy, dz, ox, oy]); }
  _colocar() {
    this.scene.updateMatrixWorld(true); this.cam.updateMatrixWorld(true);
    for (const [id, obj, dx, dy, dz, ox, oy] of this._anclas || []) {
      const el = document.getElementById(id); if (!el) continue; const [x, y] = this.pantalla(obj, dx, dy, dz);
      el.style.left = (x + ox) + 'px'; el.style.top = (y + oy) + 'px';
    }
    this._anclas = [];
  }

  dibujar(t) {
    this.t = t; this._cam(t); this._colocar();
    const m = this.mira || new THREE.Vector3();
    this.sol.position.set(m.x - 700, m.y + 1500, m.z + 900); this.sol.target.position.copy(m); this.sol.target.updateMatrixWorld();
    const R = this.R;
    R.shadowMap.autoUpdate = false; R.shadowMap.needsUpdate = true;
    R.setRenderTarget(this.rtC); R.render(this.scene, this.cam);
    this.cam.layers.set(0); const bg = this.scene.background; this.scene.background = null; this.scene.overrideMaterial = this.matN;
    R.setClearColor(0x8080ff, 1); R.setRenderTarget(this.rtN); R.clear(); R.render(this.scene, this.cam);
    this.scene.overrideMaterial = null; this.scene.background = bg; this.cam.layers.enable(1);
    R.setRenderTarget(null); R.render(this.sq, this.oc);
  }
}
