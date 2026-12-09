---
name: explicador-tinta
description: "Make vertical 3D explainer Reels/Shorts in the 'esto no es lo que crees' ink-drawing style (measured from three viral explainers of 55-64k likes): one continuous 3D world drawn in code with black ink outlines, flat 3-tone shading and paper grain, a camera that never stops moving, the object opening into its parts, huge rounded labels with a dark border that pop next to each part, red X over the wrong idea, a one-word caption at 69 % height, a fast voice (~215 ppm) and a playful code-made music bed with pops. Spanish by default, free local voice (Voicebox 17c), three.js inside HyperFrames. Use when the user asks for 'un vídeo como los de codebruh', 'explicador 3D con contorno', 'esto no es X, es Y', 'cómo funciona X por dentro', a 3D explainer Short for Crece con Claude, or to reuse this style for a new topic."
---

# Explicador de tinta

Un objeto, un mundo de dibujo en 3D y una voz rápida que desmonta una creencia: «esto no es X, son Y». Todo sale
del tiempo del vídeo (cada fotograma se puede renderizar suelto), con herramientas gratis y locales.

`SK` = la carpeta de esta skill (`E:\claude-skills\explicador-tinta`). `PY` = `E:/claude-skills/anima-codigo/.venv/Scripts/python.exe -I -X utf8`
(numpy, soundfile). Para Whisper: `E:/claude-skills/reverse-video/.venv/Scripts/python.exe -I -X utf8`. En Git Bash
exporta siempre `TEMP=E:/tmp TMP=E:/tmp npm_config_cache=E:/cache/npm NODE_OPTIONS=--use-system-ca` (C: va lleno; HTTPS interceptado).

## Lo que define el estilo (medido, `references/estilo-medido.md`)

1. **Un solo mundo continuo**: suelo de baldosas, pared con puntos, contorno negro de tinta en todo, sombreado plano de 3 tonos, grano de papel. Casi sin cortes: la cámara viaja de un objeto a otro y **nunca está quieta** (deriva lenta + órbitas + acercamientos). Los saltos entre estaciones lejanas son barridos rápidos de 0,35 s.
2. **Desmontar**: el objeto se abre en piezas o capas; la pieza de la que se habla sube y se ilumina en verde.
3. **Etiquetas**: palabra enorme (Poppins 900) en amarillo/verde/cian/morado/naranja con borde oscuro grueso y sombra dura, entra con rebote (0,34 s) o letra a letra. Arriba (y ≈ 390). Con `sub` lleva una línea pequeña debajo.
4. **Signos**: X roja trazada en 2 golpes sobre lo falso, ✓ verde, flecha amarilla que bota; se pueden pegar a un objeto 3D.
5. **Subtítulo de una palabra** (dos si la primera es de 1-2 letras), blanco con borde oscuro, al 69 % de la altura, ~0,27 s cada uno; las palabras que pesan, en rojo.
6. **Voz** ~210-225 ppm, frases cortas encadenadas, hablando el 89 % del tiempo. **Música** alegre (house mínimo, ~104 BPM) a −21 dB bajo la voz, un pop en cada etiqueta, ding en cada ✓, tachón en cada X. −14 LUFS.

## Pasos

1. **Guion** en español con la fórmula: «Esto no es [lo que crees]. Es/son [lo que es].» → una frase por pieza
   («[Pieza] es [qué hace], [dato]») → giro («lo que nadie sabe…») → «Así que la próxima vez que veas [objeto],
   [mirada nueva].» → CTA («Comenta PALABRA…»). 150-200 palabras para 45-60 s. Datos reales o marcados como
   ilustrativos. Enséñalo antes de la voz si el usuario está para revisarlo.
2. **Carpeta** `E:\VIDEOS INSTA\explicador-tinta\videoNN-<tema>\` con `lineas.json` (una frase por elemento).
3. **Voz** (Voicebox, GPU; mira antes que ComfyUI no tenga cola: `curl -s 127.0.0.1:8188/queue`). Arranca
   `bash E:/Apps/voicebox/arrancar-servidor.sh` en segundo plano (si ya corre, sale con código 3: está bien) y:
   `PY $SK/scripts/voz.py <carpeta> --perfil "17c VOZ DEL VIDEO" --instruct "Fast, curious and playful science explainer. Quick energetic pace, crisp delivery, tiny pauses only, never slow." --pausa 0.08`
   Si se corta la conexión, vuelve a lanzarlo: salta las frases hechas. Al acabar, para el servidor
   (`taskkill //F //IM voicebox-server-cuda.exe`).
4. **Tiempos por palabra** con faster-whisper medium (`language="es"`, `word_timestamps=True`) usando el Python de
   reverse-video → `palabras.json`; luego `PY $SK/scripts/alinear.py <carpeta>` y
   `PY $SK/scripts/acelerar.py <carpeta> <factor>` hasta ~215 ppm (la 17c sale a ~180: factor 1,18).
5. **Plan** `plan.json` (ver `examples/video01-viral-claude/plan.json` y la cabecera de `scripts/construir.py`):
   `marcas` (nombre → palabra, `"palabra#2"` para la 2.ª vez), `etiquetas`, `signos`, `rojas`, `marca`.
   Los tiempos son `"marca"`, `"marca+0.3"` o segundos.
6. **Escena** `escena.js`: exporta `montar(K, THREE)` (crea el mundo y llama a `K.camara([...])`) y
   `animar(t, K)` (mueve todo según `t`). El motor (`scripts/motor.js`) da: `K.estudio()`, `K.caja(w,h,d,color,r)`
   (canto redondeado), `K.bloque`, `K.cilindro`, `K.esfera`, `K.pieza(geo,color)`, `K.lienzo(w,h,pxw,pxh,dibujo)`
   (pantallas y papeles en canvas 2D), `K.brillo(color,op)` (halo verde), `K.sinTinta/conTinta(obj)`,
   `K.m("marca", +d)`, `K.k(t,a,dur)` (0→1), `K.pop(obj,t,a,b)`, `K.anclar(id,obj,dx,dy,dz)` (pega una etiqueta o
   signo HTML a un punto 3D) y las curvas `sale`, `suave`, `rebote`, `mezcla`. Cámara: claves
   `{t, ir, pos, mira, fov}`; viaja durante `ir` s y llega en `t`. Copia la estructura del ejemplo: estaciones a lo
   largo del eje x, el objeto protagonista en x=0, objetos que aparecen junto a la pieza activa.
   Unidades ≈ px: un móvil mide 300×620; cámara a 1500-2200 de distancia.
7. **Música + mezcla**: `PY $SK/scripts/musica.py <carpeta>` → `mezcla.wav` (−14 LUFS).
8. **Construir**: `PY $SK/scripts/construir.py <carpeta>` → `<carpeta>/comp/`.
9. **Comprobar** en `comp/`: `npx --yes hyperframes@latest check --json` (sin errores; los avisos de zona segura
   del subtítulo al 69 % son el estilo medido) y `snapshot --at t1,t2,... --no-end --out snaps`: mira el
   `contact-sheet` antes de renderizar. Fallos típicos: cámara demasiado cerca (objetos cortados), objetos de una
   capa fuera de cuadro, texto de una pantalla 3D bajo el subtítulo (deja las pantallas sin palabras).
10. **Renderizar**: `npx --yes hyperframes@latest render -f 30 -o <carpeta>/<nombre>.mp4` (unos 10 min el minuto).
11. **Medir** con reverse-video (`measure.py <dir> --stems off --ocr off --model small --lang es`) y comparar con
    `references/comparacion-3-reels.md`: ppm, palabras por subtítulo, subtítulo y, cortes.

## Reglas

- Estilo sí, vídeo no: nada de sus objetos, guiones, música, logos ni personajes. Objetos y frases nuevos.
- Marca del usuario: «Crece con Claude» como firma pequeña (`plan.marca`). Sin logos de terceros.
- Cifras reales (de mediciones, fuentes o del propio proceso) o marcadas como ilustrativas.
- Voz y música gratis y locales. Nada de servicios de pago sin preguntar.

## Ejemplo

`examples/video01-viral-claude/` — «Intenté hacer un vídeo viral SOLO con Claude» (51 s, 214 ppm): el móvil se abre
en 5 capas (guion, voz, escenas, música, subtítulos), cada una sube y se ilumina con su objeto al lado.
