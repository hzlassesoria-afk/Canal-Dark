"""Lê o roteiro e grava a narração, os tempos de cada frase e a legenda .srt."""
import hashlib, json, re, sys
from pathlib import Path
import numpy as np, soundfile as sf
from kokoro_onnx import Kokoro

AQUI = Path(__file__).parent
SR = 24000
SOLTAS = set("a o as os um uma e é em de do da dos das no na nos nas ao à com por para pelo pela que se não mais um seu sua ou".split())


def vozes():
    arq = AQUI / "modelo/vozes.npz"
    if not arq.exists():
        np.savez(arq, **{p.stem: np.fromfile(p, dtype=np.float32).reshape(-1, 1, 256)
                         for p in (AQUI / "modelo").glob("p*_*.bin")})
    return str(arq)


def aparar(a, corte=0.004):
    forte = np.flatnonzero(np.abs(a) > corte)
    return a if len(forte) == 0 else a[max(0, forte[0] - 400): forte[-1] + 1600]


def tempo(s):
    ms = round(s * 1000)
    return f"{ms//3600000:02d}:{ms//60000%60:02d}:{ms//1000%60:02d},{ms%1000:03d}"


def pedacos(texto, limite=42):
    """divide a frase em partes de tamanho parecido, sem deixar palavra sozinha no fim"""
    n = -(-len(texto) // limite); alvo = len(texto) / n; linhas = [""]
    for p in texto.split():
        cheia = len(linhas[-1]) + len(p) / 2 > alvo and len(linhas) < n
        if cheia and linhas[-1]:
            linhas.append("")
        linhas[-1] = (linhas[-1] + " " + p).strip()
    for i in range(len(linhas) - 1):  # artigo ou preposição não fica pendurado no fim da linha
        while len(linhas[i].split()) > 2 and linhas[i].split()[-1].lower() in SOLTAS:
            linhas[i], solta = linhas[i].rsplit(" ", 1); linhas[i + 1] = solta + " " + linhas[i + 1]
    return linhas


def main(roteiro, pasta):
    r = json.loads(Path(roteiro).read_text())
    pasta = Path(pasta); pasta.mkdir(parents=True, exist_ok=True)
    guarda = AQUI / "saida/_voz"; guarda.mkdir(parents=True, exist_ok=True)
    motor, novas = None, 0
    som, t, blocos, legendas, capitulos = [], 0.0, [], [], []

    def diz(f):
        """grava a frase uma vez só; se o texto não mudou, usa a gravação guardada"""
        nonlocal motor, novas
        arq = guarda / (hashlib.sha1(f"{f}|{r['voz']}|{r['velocidade']}".encode()).hexdigest()[:16] + ".npy")
        if not arq.exists():
            motor = motor or Kokoro(str(AQUI / "modelo/voz.onnx"), vozes()); novas += 1
            a, _ = motor.create(f, voice=r["voz"], speed=r["velocidade"], lang="pt-br")
            np.save(arq, aparar(np.asarray(a).ravel()).astype(np.float32))
        return np.load(arq)

    def junta(a):
        nonlocal t
        som.append(a.astype(np.float32)); t += len(a) / SR

    junta(np.zeros(int(0.35 * SR)))
    for b in r["blocos"]:
        ini, frases = t, []
        for f in re.split(r"(?<=[.?!])\s+", b["fala"].strip()):
            d = f
            for de, para in r.get("pronuncia", {}).items(): d = d.replace(de, para)
            a = diz(d); f0 = t
            junta(a); frases.append({"texto": f, "ini": f0, "fim": t})
            ps = pedacos(f); total = sum(map(len, ps)); x = f0
            for p in ps:
                d = (t - f0) * len(p) / total
                legendas.append({"texto": p, "ini": x, "fim": x + d}); x += d
            junta(np.zeros(int(0.32 * SR)))
        junta(np.zeros(int(b.get("pausa", 0.15) * SR)))
        n = round(t * SR); junta(np.zeros(-n % (SR // 24)))  # fecha o bloco em um quadro exato
        if b.get("capitulo"): capitulos.append((ini if blocos else 0, b["capitulo"]))
        blocos.append({"ini": ini, "fim": t, "frases": frases})
    blocos[0]["ini"] = 0.0
    voz = np.concatenate(som)
    sf.write(pasta / "voz.wav", voz * 0.85 / max(0.85, np.abs(voz).max()), SR)
    (pasta / "tempos.json").write_text(json.dumps({"total": t, "blocos": blocos, "legendas": legendas}, ensure_ascii=False, indent=1))
    (pasta / "legenda.srt").write_text("\n".join(
        f"{i}\n{tempo(l['ini'])} --> {tempo(l['fim'])}\n{l['texto']}\n" for i, l in enumerate(legendas, 1)))
    if capitulos:
        (pasta / "capitulos.txt").write_text("\n".join(f"{int(x)//60}:{int(x)%60:02d} {c}" for x, c in capitulos) + "\n")
    n = sum(len(b["fala"].split()) for b in r["blocos"])
    print(f"narração: {t:.1f} s, {n} palavras, {n/t*60:.0f} por minuto, {novas} frases gravadas agora")


if __name__ == "__main__":
    main(*sys.argv[1:3])
