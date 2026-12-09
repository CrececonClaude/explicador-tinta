# explicador-tinta

Skill de Claude Code para hacer Reels/Shorts verticales de explicador 3D con contorno de tinta («esto no es X, es Y»):
un mundo continuo dibujado en código con three.js dentro de HyperFrames, etiquetas grandes con rebote, X rojas,
subtítulo de una palabra, voz local gratis (Voicebox) y música hecha en código.

- `SKILL.md`: el proceso completo.
- `scripts/motor.js`: mundo de dibujo (tinta por bordes de profundidad y normales, sombreado de 3 tonos, papel, cámara).
- `scripts/construir.py`: composición HyperFrames (lienzo 3D + etiquetas + signos + subtítulos).
- `scripts/musica.py`: música alegre y pops, mezcla a −14 LUFS.
- `scripts/voz.py`, `alinear.py`, `acelerar.py`: voz, tiempos por palabra y ritmo.
- `references/`: el estilo medido con reverse-video en tres explicadores virales.
- `examples/video01-viral-claude/`: guion, plan y escena del primer vídeo.
