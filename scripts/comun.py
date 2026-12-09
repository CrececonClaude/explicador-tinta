"""Lo que comparten construir.py y musica.py: leer palabras y plan, y pasar marcas a segundos."""
import json, re, subprocess, unicodedata
from pathlib import Path


def norm(w):
    w = unicodedata.normalize("NFD", str(w).lower())
    return re.sub(r"[^a-z0-9]", "", "".join(c for c in w if unicodedata.category(c) != "Mn"))


def cargar(d):
    d = Path(d)
    words = json.load(open(d / "palabras.json", encoding="utf-8"))
    plan = json.load(open(d / "plan.json", encoding="utf-8"))
    return words, plan


def duracion(d, words):
    f = Path(d) / "mezcla.wav"
    if not f.exists():
        f = Path(d) / "vo.wav"
    try:
        out = subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", str(f)],
                             capture_output=True, text=True, check=True).stdout
        return round(float(out) + 0.0, 3)
    except Exception:
        return round(words[-1]["e"] + 1.5, 3)


def indice(words, v):
    """«palabra», «palabra#2» (2.ª vez que suena) o un número de palabra → índice."""
    if isinstance(v, int):
        return v
    m = re.match(r"^(.*?)(?:#(\d+))?$", str(v)); w, n = norm(m.group(1)), int(m.group(2) or 1)
    vistos = 0
    for i, x in enumerate(words):
        if norm(x["w"]) == w:
            vistos += 1
            if vistos == n:
                return i
    raise SystemExit(f"marca: no encuentro la palabra «{v}» en palabras.json")


def marcas(words, plan, dur):
    M = {f"w{i}": round(w["s"], 3) for i, w in enumerate(words)}
    for k, v in plan.get("marcas", {}).items():
        if isinstance(v, (int, str)):
            M[k] = round(words[indice(words, v)]["s"], 3)
        else:
            M[k] = float(v["s"])
    M["fin"] = dur
    return M


def cuando(M, v):
    """Un tiempo del plan: segundos, «marca» o «marca+0.3» / «marca-0.2»."""
    if v is None:
        return None
    if isinstance(v, (int, float)):
        return float(v)
    m = re.match(r"^([^+-]+)([+-][\d.]+)?$", v.strip())
    if not m or m.group(1) not in M:
        raise SystemExit(f"tiempo «{v}»: la marca no existe (añádela a plan.marcas)")
    return M[m.group(1)] + float(m.group(2) or 0)
