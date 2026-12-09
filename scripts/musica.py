"""Música alegre hecha en código (house mínimo y juguetón, ~104 BPM, como los explicadores medidos) + «pops» en cada
etiqueta y signo, mezclado bajo la voz y normalizado a -14 LUFS.

uso: python musica.py <carpeta> [--bpm 104] [--bed-db -21] [--sfx-db -12] [--seed 5]
Lee vo.wav, palabras.json y plan.json. Escribe musica.wav, sfx.wav y mezcla.wav.
"""
import subprocess, sys
from pathlib import Path
import numpy as np
import soundfile as sf
sys.path.insert(0, str(Path(__file__).resolve().parent))
from comun import cargar, marcas, cuando

SR = 48000


def arg(n, d):
    return type(d)(sys.argv[sys.argv.index(n) + 1]) if n in sys.argv else d


def env(n, a=0.005, r=0.2):
    t = np.arange(n) / SR
    return np.minimum(1, t / max(a, 1e-4)) * np.exp(-t / r)


def hz(m):
    return 440 * 2 ** ((m - 69) / 12)


def pon(out, s, w, pan=0.0):
    s = int(s * SR)
    if s >= len(out): return
    e = min(len(out), s + len(w)); w = w[:e - s]
    out[s:e, 0] += w * (1 - max(0, pan)); out[s:e, 1] += w * (1 + min(0, pan))


def base(dur, bpm, seed):
    rng = np.random.default_rng(seed); n = int(dur * SR); out = np.zeros((n, 2))
    b = 60 / bpm; bar = 4 * b
    prog = [(60, [0, 4, 7, 11]), (57, [0, 3, 7, 10]), (65, [0, 4, 7, 11]), (67, [0, 4, 7, 9])]   # Cmaj7 Am7 Fmaj7 G6
    for k in range(int(dur / b) + 1):
        t0 = k * b
        # bombo suave a negras
        L = int(.22 * SR); tt = np.arange(L) / SR
        pon(out, t0, np.sin(2 * np.pi * (48 + 70 * np.exp(-tt * 38)) * tt) * env(L, .001, .1) * .5)
        # charles abierto a contratiempo, cerrado a semicorcheas suaves
        L = int(.07 * SR); h = np.diff(rng.standard_normal(L + 1)) * env(L, .0005, .02)
        pon(out, t0 + b / 2, h * .1, .3)
        for q in (0.25, 0.75):
            L2 = int(.03 * SR); pon(out, t0 + q * b, np.diff(rng.standard_normal(L2 + 1)) * env(L2, .0003, .006) * .05, -.3)
        # chasquido de dedos en 2 y 4
        if k % 2 == 1:
            L = int(.09 * SR); pon(out, t0, rng.standard_normal(L) * env(L, .001, .018) * .14)
    # bajo saltarín en corcheas (raíz y octava)
    for k in range(int(dur / (b / 2)) + 1):
        t0 = k * b / 2; r, _ = prog[int(t0 // bar) % 4]
        if k % 8 in (3, 7): continue
        f = hz(r - 24 + (12 if k % 4 == 2 else 0)); L = int(b / 2 * .85 * SR); tt = np.arange(L) / SR
        pon(out, t0, (np.sin(2 * np.pi * f * tt) + .3 * np.sin(4 * np.pi * f * tt)) * env(L, .004, .12) * .3)
    # acordes punteados (marimba) a síncopas
    pat = [0, 1.5, 2.5, 3.5]
    for c in range(int(dur / bar) + 1):
        r, iv = prog[c % 4]
        for j, p in enumerate(pat):
            t0 = c * bar + p * b
            for m in iv[:3]:
                f = hz(r + m); L = int(.35 * SR); tt = np.arange(L) / SR
                w = (np.sin(2 * np.pi * f * tt) + .25 * np.sin(2 * np.pi * 4 * f * tt) * np.exp(-tt * 40)) * env(L, .002, .09) * .07
                pon(out, t0, w, (-.25, .25)[j % 2])
    # melodía juguetona de campanitas cada 4 compases
    mel = [12, 14, 16, 19, 16, 14, 12, 7]
    for c in range(0, int(dur / bar) + 1, 4):
        r, _ = prog[c % 4]
        for j, m in enumerate(mel):
            t0 = c * bar + 2 * bar + j * b / 2
            f = hz(r + m); L = int(.3 * SR); tt = np.arange(L) / SR
            pon(out, t0, np.sin(2 * np.pi * f * tt) * env(L, .001, .07) * .05, .2)
    f = int(1.5 * SR); out[-f:] *= np.linspace(1, 0, f)[:, None]
    f = int(.6 * SR); out[:f] *= np.linspace(0, 1, f)[:, None]
    return out


def pop(L=int(.1 * SR)):
    tt = np.arange(L) / SR; f = 1100 * np.exp(-tt * 30) + 420
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * env(L, .001, .03)


def ding():
    L = int(.5 * SR); tt = np.arange(L) / SR
    return (np.sin(2 * np.pi * 1568 * tt) + .5 * np.sin(2 * np.pi * 2093 * tt)) * env(L, .001, .14) * .6


def tachon():
    L = int(.16 * SR); tt = np.arange(L) / SR; rng = np.random.default_rng(1)
    return (rng.standard_normal(L) * .5 + np.sin(2 * np.pi * (300 - 200 * tt / .16) * tt)) * env(L, .002, .05) * .7


def rms_db(x):
    return 20 * np.log10(np.sqrt(np.mean(x ** 2)) + 1e-9)


if __name__ == "__main__":
    d = Path(sys.argv[1])
    words, plan = cargar(d)
    vo, sr = sf.read(d / "vo.wav")
    if vo.ndim > 1: vo = vo.mean(1)
    dur = len(vo) / SR
    M = marcas(words, plan, dur)
    bed = base(dur, arg("--bpm", 104.0), arg("--seed", 5))
    sfx = np.zeros_like(bed)
    for et in plan.get("etiquetas", []):
        pon(sfx, cuando(M, et["en"]), pop() * (.5 if et.get("tecleo") else 1))
    for sg in plan.get("signos", []):
        pon(sfx, cuando(M, sg["en"]), {"x": tachon, "check": ding}.get(sg.get("tipo", "x"), pop)())
    v_db = rms_db(vo[np.abs(vo) > 0.02])
    bed *= 10 ** ((v_db + arg("--bed-db", -21.0) - rms_db(bed)) / 20)
    if np.any(sfx):
        sfx *= 10 ** ((v_db + arg("--sfx-db", -12.0) - rms_db(sfx[np.abs(sfx).max(1) > 0.01])) / 20)
    mix = bed + sfx + np.stack([vo, vo], 1)
    sf.write(d / "musica.wav", bed, SR); sf.write(d / "sfx.wav", sfx, SR); sf.write(d / "mezcla_raw.wav", mix, SR)
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", str(d / "mezcla_raw.wav"), "-af", "loudnorm=I=-14:TP=-1.5:LRA=7",
                    "-ar", "48000", str(d / "mezcla.wav")], check=True)
    print(f"mezcla.wav {dur:.1f} s · música {arg('--bed-db', -21.0)} dB bajo la voz · {len(plan.get('etiquetas', []))} pops")
