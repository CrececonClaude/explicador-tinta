# codebruh_: «esto no es lo que crees», explicadores 3D con contorno de tinta

Fuentes: instagram.com/p/Dgsj4fqgtll (cartucho, 101,6 s, 62.161 likes), /p/DgXa6_ogV9e (escalera mecánica, 153,6 s,
63.592 likes), /p/DgUYwGpA6vk (pato, 152,3 s, 55.631 likes). Analizado el 2026-12-09 con reverse-video.
Etiquetas: (medido) de measures.json/compare.md, (oído) de listen.json, (visto m:ss) de las hojas, (inferido).

## El estilo en un párrafo

Un solo objeto cotidiano en un decorado 3D de dibujo animado (contorno negro de tinta, sombreado plano en 2-3
tonos, textura de papel, colores apagados), y una cámara que no para de moverse alrededor mientras una voz rápida
desmonta una creencia: «esto no es X, es Y». El objeto se abre, se corta por dentro y sus piezas se separan; cada
pieza nombrada aparece con una etiqueta enorme, redondeada y con borde oscuro, y lo falso se tacha con una X roja.
Abajo, en el centro, un subtítulo de una sola palabra.

## Números (STEADY en los tres = estilo)

| Métrica | Valor |
|---|---|
| Formato | 9:16, 30 fps, 100-150 s (medido) |
| Cortes | 0 en los primeros 5 s; 0,6-7 cortes/min: casi todo es un plano continuo con la cámara en movimiento (medido; «handheld push/pull» el 100 %) |
| Subtítulo | **1 palabra**, 0,27 s cada una, centro y = 69 %, altura de mayúscula ≈ 4,7 % del cuadro (~67 px), casi nunca en mayúsculas (medido). Blanco con borde oscuro de 4-5 px; palabras clave en rojo (visto 0:17, 0:23.5) |
| Voz | **226 ppm** hablando, 89 % del tiempo hablando, 13 palabras en los 3 primeros s, 10,6 palabras por frase, casi sin «yo» (medido). Voz masculina de narrador (oído) |
| Música | 97 % del tiempo, a −22 dB bajo la voz, ~104 BPM, «minimal tech house / chillhop», ánimo «inspiring / playful» (medido, oído). En el cartucho, música de Kevin MacLeod con CC-BY (meta) |
| Efectos | pocos añadidos: moneda, pop, boing, campanita (oído); el resto de candidatos era la música |
| Volumen | −14,2 LUFS (medido) |
| Color | claro (brillo 0,58-0,66), saturación baja-media, paleta del tema: beige y latón, gris y cielo, verde y madera (medido) |

## Gramática visual (visto)

1. **Un objeto, un decorado**: suelo de baldosa con líneas, pared con puntos o un escenario sencillo (centro comercial,
   corral). Todo con contorno negro y sombreado plano (cartucho 0:00-0:24, escalera 0:24-0:48).
2. **Desmontar**: las piezas se separan en el aire (punta y casquillo, 0:02-0:04), el objeto se corta y enseña el
   interior (0:16-0:17), las piezas que se mueven se pintan de verde o naranja brillante (escalera 0:36-0:47).
3. **Etiquetas**: palabra grande Poppins Black (parecido, no confirmado) en amarillo, verde, morado o cian con borde
   oscuro grueso y sombra dura, que entra con rebote junto a la pieza («CARTRIDGE» 0:05, «CASING» 0:12.5,
   «GUNPOWDER» 0:19); a veces se escribe letra a letra («DEFLAGRATION» 0:21.5-0:22.5).
4. **Signos**: X roja sobre lo falso (0:01, 0:20.5), flecha amarilla hacia abajo (0:02), herramientas de medida (pie de
   rey y regla con «9 mm / 0.35 in», 0:06-0:11), icono de rebobinar (0:21).
5. **Personajes pequeños** que hacen la acción (gente que resbala en la escalera, 0:32-0:34).
6. **Cámara**: siempre moviéndose (órbita lenta, acercamientos a la pieza de la que se habla, travellings a lo
   largo del objeto); los «cortes» son casi siempre saltos de cámara dentro del mismo mundo.

## Guion (fórmula, palabras nuevas)

«Esto no es [lo que crees]. Es [lo que es].» → «[Pieza 1] es [qué hace], [medida].» → «Dentro hay [pieza 2]…» →
«Y aquí viene lo que nadie sabe: [dato contraintuitivo].» → «Así que la próxima vez que veas [objeto], [mirada
nueva].» Frases cortas encadenadas, sin pausas, la cámara siempre enseña lo que se nombra.

## Recrear (en la skill explicador-tinta)

three.js dentro de HyperFrames: materiales toon de 3 tonos + líneas de tinta por detección de bordes (normales y
profundidad), textura de papel; cámara con fotogramas clave por palabra; etiquetas, X y flechas en HTML anclados a
la pieza 3D; subtítulo de una palabra; voz Voicebox acelerada a ~200-226 ppm; música alegre hecha en código a
−22 dB; pops suaves en las etiquetas. Nada suyo: ni objetos, ni guiones, ni música.
