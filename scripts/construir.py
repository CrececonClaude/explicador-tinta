"""Monta la composición HyperFrames de un explicador de tinta.

uso: python construir.py <carpeta>
Lee en <carpeta>: palabras.json, plan.json, escena.js y mezcla.wav (o vo.wav).
Escribe <carpeta>/comp/: index.html (lienzo 3D + etiquetas + signos + subtítulo de una palabra) y lib/.

plan.json:
  marcas    {nombre: "palabra" | "palabra#2" | índice}           → K.m("nombre") en escena.js
  etiquetas [{t, en, hasta, x, y, color, tam, tecleo, id, giro}]   palabra enorme con borde oscuro (pop o letra a letra)
  signos    [{tipo: x|check|flecha, en, hasta, x, y, tam, id}]     X roja, ✓ verde, flecha amarilla que bota
  rojas     ["palabra", "palabra#2", ...]                          subtítulos en rojo (las palabras que pesan)
  marca     "Crece con Claude"                                     firma pequeña abajo
Los tiempos (en, hasta) son segundos, «marca» o «marca+0.3». x, y en píxeles del cuadro 1080×1920 (centro del texto).
Con "id" la etiqueta se puede anclar a un objeto 3D desde escena.js con K.anclar(id, obj, dx, dy, dz).
"""
import html, json, shutil, sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parent))
from comun import cargar, duracion, marcas, cuando, indice, norm

W, H = 1080, 1920
SK = Path(__file__).resolve().parent
d = Path(sys.argv[1])
words, plan = cargar(d)
dur = duracion(d, words)
M = marcas(words, plan, dur)
esc = lambda s: html.escape(str(s))

comp = d / "comp"; (comp / "lib").mkdir(parents=True, exist_ok=True); (comp / "assets").mkdir(exist_ok=True)
for f in ("three.module.js", "three.core.js"):
    shutil.copy(SK / "three" / f, comp / "lib" / f)
shutil.copy(SK / "motor.js", comp / "lib" / "motor.js")
shutil.copy(d / "escena.js", comp / "escena.js")
audio = d / "mezcla.wav" if (d / "mezcla.wav").exists() else d / "vo.wav"
shutil.copy(audio, comp / "assets" / "mezcla.wav")

TINTA = plan.get("tinta", "#1d1a15")
els, tl = [], []

# ---- subtítulo de una palabra (dos si la primera es muy corta y la siguiente llega ya) ----
rojas = {indice(words, r) for r in plan.get("rojas", [])}
grupos, i = [], 0
while i < len(words):
    g = [i]
    if len(norm(words[i]["w"])) <= 2 and i + 1 < len(words) and words[i + 1]["s"] - words[i]["e"] < 0.12 \
            and not words[i]["w"].rstrip().endswith((".", ",", ":", "?", "!")):
        g.append(i + 1)
    grupos.append(g); i = g[-1] + 1
for gi, g in enumerate(grupos):
    s = words[g[0]]["s"]
    nxt = words[grupos[gi + 1][0]]["s"] if gi + 1 < len(grupos) else dur
    e = min(nxt, words[g[-1]]["e"] + 0.35)
    txt = " ".join(words[j]["w"].strip(" .,;:!?¿¡«»\"") for j in g)
    cls = "sub roja" if any(j in rojas for j in g) else "sub"
    els.append(f'<div class="{cls}" id="s{gi}">{esc(txt)}</div>')
    tl.append(f"tl.fromTo('#s{gi}',{{autoAlpha:1,scale:.86}},{{autoAlpha:1,scale:1,duration:.07,ease:'power2.out',immediateRender:false}},{s:.3f});"
              f"tl.set('#s{gi}',{{autoAlpha:0}},{e:.3f});")

# ---- etiquetas ----
for k, et in enumerate(plan.get("etiquetas", [])):
    eid = et.get("id", f"e{k}"); a = cuando(M, et["en"]); b = cuando(M, et.get("hasta"))
    col = et.get("color", "#f6c445"); tam = et.get("tam", 110)
    txt = et["t"]
    if et.get("tecleo"):
        inner = "".join(f'<span class="le" id="{eid}-l{j}">{esc(c)}</span>' for j, c in enumerate(txt))
    else:
        inner = esc(txt)
    sub = f'<small>{esc(et["sub"])}</small>' if et.get("sub") else ""
    els.append(f'<div class="et" id="{eid}" style="left:{et.get("x", 540)}px;top:{et.get("y", 330)}px;font-size:{tam}px;color:{col}">{inner}{sub}</div>')
    if et.get("tecleo"):
        tl.append(f"tl.set('#{eid}',{{autoAlpha:1,scale:1}},{a:.3f});")
        paso = et.get("paso", 0.05)
        for j in range(len(txt)):
            tl.append(f"tl.fromTo('#{eid}-l{j}',{{autoAlpha:0,y:24}},{{autoAlpha:1,y:0,duration:.08,ease:'back.out(3)',immediateRender:false}},{a + j * paso:.3f});")
    else:
        g = et.get("giro", -5)
        tl.append(f"tl.fromTo('#{eid}',{{autoAlpha:1,scale:0,rotation:{g}}},{{scale:1,rotation:0,duration:.34,ease:'back.out(2.4)',immediateRender:false}},{a:.3f});")
    if b is not None:
        tl.append(f"tl.to('#{eid}',{{scale:0,autoAlpha:0,duration:.16,ease:'power2.in'}},{b:.3f});")

# ---- signos ----
SVG = {
    "x": lambda c: f'<svg viewBox="0 0 100 100"><g stroke="{TINTA}" stroke-width="30" stroke-linecap="round"><line class="b1" x1="18" y1="18" x2="82" y2="82"/><line class="b2" x1="82" y1="18" x2="18" y2="82"/></g>'
                   f'<g stroke="{c or "#e5392c"}" stroke-width="17" stroke-linecap="round"><line class="b1" x1="18" y1="18" x2="82" y2="82"/><line class="b2" x1="82" y1="18" x2="18" y2="82"/></g></svg>',
    "check": lambda c: f'<svg viewBox="0 0 100 100"><polyline class="b1" points="14,54 40,78 86,24" fill="none" stroke="{TINTA}" stroke-width="30" stroke-linecap="round" stroke-linejoin="round"/>'
                       f'<polyline class="b1" points="14,54 40,78 86,24" fill="none" stroke="{c or "#7ccf4a"}" stroke-width="17" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    "flecha": lambda c: f'<svg viewBox="0 0 100 120"><path d="M35 6h30v52h24L50 112 11 58h24z" fill="{c or "#f6c445"}" stroke="{TINTA}" stroke-width="8" stroke-linejoin="round"/></svg>',
}
for k, sg in enumerate(plan.get("signos", [])):
    sid = sg.get("id", f"g{k}"); a = cuando(M, sg["en"]); b = cuando(M, sg.get("hasta")); tam = sg.get("tam", 220)
    tipo = sg.get("tipo", "x")
    els.append(f'<div class="sg {tipo}" id="{sid}" style="left:{sg.get("x", 540)}px;top:{sg.get("y", 700)}px;width:{tam}px;height:{tam * (1.2 if tipo == "flecha" else 1)}px">{SVG[tipo](sg.get("color"))}</div>')
    if tipo == "x":
        tl.append(f"tl.set('#{sid}',{{autoAlpha:1}},{a:.3f});"
                  f"tl.fromTo('#{sid} .b1',{{strokeDasharray:'91',strokeDashoffset:91}},{{strokeDashoffset:0,duration:.12,ease:'power2.out',immediateRender:false}},{a:.3f});"
                  f"tl.fromTo('#{sid} .b2',{{strokeDasharray:'91',strokeDashoffset:91}},{{strokeDashoffset:0,duration:.12,ease:'power2.out',immediateRender:false}},{a + 0.12:.3f});"
                  f"tl.fromTo('#{sid}',{{scale:1.25}},{{scale:1,duration:.25,ease:'back.out(3)',immediateRender:false}},{a:.3f});")
    elif tipo == "check":
        tl.append(f"tl.set('#{sid}',{{autoAlpha:1}},{a:.3f});"
                  f"tl.fromTo('#{sid} .b1',{{strokeDasharray:'120',strokeDashoffset:120}},{{strokeDashoffset:0,duration:.2,ease:'power2.out',immediateRender:false}},{a:.3f});"
                  f"tl.fromTo('#{sid}',{{scale:.6}},{{scale:1,duration:.3,ease:'back.out(3)',immediateRender:false}},{a:.3f});")
    else:
        fin = b if b is not None else dur
        botes = max(1, int((fin - a) / 0.5))
        tl.append(f"tl.fromTo('#{sid}',{{autoAlpha:1,scale:0}},{{scale:1,duration:.25,ease:'back.out(2.5)',immediateRender:false}},{a:.3f});"
                  f"tl.fromTo('#{sid}',{{y:0}},{{y:-26,duration:.25,ease:'sine.inOut',yoyo:true,repeat:{botes * 2 - 1},immediateRender:false}},{a + 0.25:.3f});")
    if b is not None:
        tl.append(f"tl.to('#{sid}',{{autoAlpha:0,scale:0,duration:.14,ease:'power2.in'}},{b:.3f});")

firma = plan.get("marca", "")
FUENTE = plan.get("fuente", "Poppins")
css = f"""
html,body{{margin:0;background:#000}}
#root{{position:relative;width:{W}px;height:{H}px;overflow:hidden;background:{plan.get("fondo", "#d9ceb4")}}}
#gl{{position:absolute;left:0;top:0;width:{W}px;height:{H}px}}
.et,.sub,.sg{{position:absolute;visibility:hidden;transform:translate(-50%,-50%);will-change:transform}}
.et{{font-family:'{FUENTE}',sans-serif;font-weight:900;line-height:.95;letter-spacing:-.01em;white-space:nowrap;text-align:center;
  -webkit-text-stroke:{plan.get("borde", 13)}px {TINTA};paint-order:stroke fill;text-shadow:0 9px 0 {TINTA}}}
.et small{{display:block;font-size:.42em;margin-top:.1em;color:#fffaf0}}
.et .le{{display:inline-block;visibility:hidden}}
.sub{{left:540px;top:{plan.get("sub_y", 1325)}px;font-family:'{FUENTE}',sans-serif;font-weight:700;font-size:{plan.get("sub_px", 70)}px;color:#fffdf6;
  -webkit-text-stroke:11px {TINTA};paint-order:stroke fill;white-space:nowrap;letter-spacing:-.01em}}
.sub.roja{{color:#ff5a4a}}
.sg svg{{width:100%;height:100%;overflow:visible}}
.firma{{position:absolute;left:0;right:0;bottom:118px;text-align:center;font:700 30px '{FUENTE}',sans-serif;color:{TINTA};opacity:.55;letter-spacing:.04em}}
"""
# GSAP necesita xPercent/yPercent para centrar sin pisar el translate al escalar
tl.insert(0, "gsap.set('.et,.sub,.sg',{xPercent:-50,yPercent:-50,x:0,y:0});")
css = css.replace("transform:translate(-50%,-50%);", "")

index = f"""<!doctype html>
<html><head><meta charset="utf-8">
<script src="https://cdn.jsdelivr.net/npm/gsap@3/dist/gsap.min.js"></script>
<style>{css}</style></head>
<body>
<div id="root" data-composition-id="main" data-start="0" data-duration="{dur:.3f}" data-width="{W}" data-height="{H}" data-layout-allow-overlap data-layout-allow-overflow>
<canvas id="gl" width="{W}" height="{H}"></canvas>
{chr(10).join(els)}
{f'<div class="firma">{esc(firma)}</div>' if firma else ''}
<audio id="mezcla" class="clip" data-start="0" data-duration="{dur:.3f}" data-track-index="4" data-volume="1" src="assets/mezcla.wav"></audio>
</div>
<script>window.__hf=window.__hf||{{}};window.__hf.buildReady=window.__hf.buildReady||{{}};
window.__hf.buildReady["gl"]=new Promise(r=>{{window.__rdy_gl=r;}});</script>
<script type="module">
import * as THREE from './lib/three.module.js';
import {{ Motor }} from './lib/motor.js';
import * as escena from './escena.js';
await document.fonts.load("900 80px '{FUENTE}'").catch(()=>{{}});
const K = new Motor(document.getElementById('gl'), {{W:{W}, H:{H}, M:{json.dumps(M)}, fondo:'{plan.get("fondo", "#d9ceb4")}', tinta:'{TINTA}', grosor:{plan.get("grosor", 3.2)}}});
K.dur = {dur};
await escena.montar(K, THREE);
function go(t){{ escena.animar(t, K, THREE); K.dibujar(t); }}
window.addEventListener('hf-seek', e => go(e.detail.time));
go(0); window.__rdy_gl();
</script>
<script>
window.__timelines = window.__timelines || {{}};
const tl = gsap.timeline({{paused:true}});
{chr(10).join(tl)}
tl.set({{}},{{}},{dur:.3f});
window.__timelines["main"] = tl;
</script>
</body></html>"""
(comp / "index.html").write_text(index, encoding="utf-8")
print(f"{len(grupos)} subtítulos · {len(plan.get('etiquetas', []))} etiquetas · {len(plan.get('signos', []))} signos · {dur} s → {comp}")
