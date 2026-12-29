"""Cria o som ambiente do zero (sem banco de áudio) e mistura com a narração."""
import json, sys
from pathlib import Path
import numpy as np, soundfile as sf

SR = 48000
R = np.random.default_rng(7)


def filtro(n, baixo, alto):
    """ruído só entre duas frequências"""
    m = 1 << int(np.ceil(np.log2(n)))
    e = np.fft.rfft(R.standard_normal(m)); f = np.fft.rfftfreq(m, 1 / SR)
    e *= 1 / (1 + (baixo / np.maximum(f, 1)) ** 4) / (1 + (f / alto) ** 4)
    a = np.fft.irfft(e, m)[:n]
    return a / np.abs(a).max()


def onda(n, hz, prof=0.4):
    return 1 - prof + prof * np.sin(2 * np.pi * hz * np.arange(n) / SR + R.uniform(0, 6))


def batida(n, forca=1.0):
    t = np.arange(n) / SR
    return forca * np.sin(2 * np.pi * (48 * t + 9 * (1 - np.exp(-t * 18)))) * np.exp(-t * 5.5)


def camada(nome, n, d, marca):
    t = np.arange(n) / SR
    if nome == "vento": return filtro(n, 180, 700) * onda(n, .13) * .11
    if nome == "chuva": return (filtro(n, 900, 7000) * .10 + filtro(n, 150, 600) * .07) * onda(n, .2, .15)
    if nome == "agua": return (filtro(n, 60, 420) * .20 + filtro(n, 500, 2400) * .05) * onda(n, .25, .25)
    if nome == "aviao":
        k = np.exp(-((t - d * .5) / (d * .42)) ** 2); f = np.cumsum(82 + 8 * (1 - 2 * t / d)) / SR
        return sum(np.sin(2 * np.pi * f * h) / h for h in (1, 2, 3, 5)) * k * .055 * onda(n, 11, .3)
    if nome == "tambor":
        a = np.zeros(n)
        for x in np.arange(.05, d - .4, 1.15):
            i = int(x * SR); b = batida(min(n - i, SR)); a[i:i + len(b)] += b * .30
            j = i + int(.23 * SR)
            if j < n: b = batida(min(n - j, SR), .5); a[j:j + len(b)] += b * .26
        return a
    if nome == "trovao":
        i = int(d * .52 * SR); m = n - i; q = np.arange(m) / SR; a = np.zeros(n)
        a[i:] = filtro(m, 30, 260) * np.exp(-q * 1.1) * (1 - np.exp(-q * 40)) * .55; return a
    if nome == "estrondo":
        i = int(marca * SR); m = n - i; q = np.arange(m) / SR; a = np.zeros(n)
        a[i:] = filtro(m, 24, 190) * np.exp(-q * .55) * .8 + filtro(m, 200, 1800) * (1 - np.exp(-q * 3)) * np.exp(-q * .5) * .2
        b = batida(min(m, 2 * SR), .7); a[i:i + len(b)] += b
        r = int(marca * .85 * SR); a[:r] += filtro(r, 30, 120) * np.linspace(0, .22, r); return a
    if nome == "sino":
        a = np.zeros(n)
        for x in np.arange(.3, max(.31, d - .8), 2.6):
            i = int(x * SR); q = np.arange(min(n - i, 4 * SR)) / SR
            a[i:i + len(q)] += sum(np.sin(2 * np.pi * 392 * h * q) * np.exp(-q * k) * v for h, k, v in ((.5, .7, .5), (1, 1.1, 1), (1.19, 1.6, .6), (1.56, 2.2, .4), (2, 2.6, .5), (2.74, 4, .25))) * .035
        return a
    if nome == "multidao": return sum(filtro(n, 200 + 90 * i, 700 + 260 * i) * onda(n, 1.7 + i * .8, .7) for i in range(4)) * .035
    if nome == "radio": return filtro(n, 900, 2600) * onda(n, 3.1, .5) * .05 + np.sin(2 * np.pi * 1210 * t + 3 * np.sin(2 * np.pi * .4 * t)) * .006
    if nome == "fogo":
        a = filtro(n, 60, 380) * .10; p = np.zeros(n); p[R.integers(0, n, int(d * 14))] = R.uniform(.2, 1, int(d * 14))
        return a + np.convolve(p, np.exp(-np.arange(500) / 60) * R.standard_normal(500), "same") * .06
    if nome == "motor":
        f = np.cumsum(46 + 5 * np.sin(2 * np.pi * .23 * t)) / SR
        return (sum(np.sin(2 * np.pi * f * h + h) / h for h in range(1, 7)) * onda(n, 12, .35) + filtro(n, 80, 500) * .6) * .05
    if nome == "grilos": return np.sin(2 * np.pi * 4150 * t) * (np.sin(2 * np.pi * 26 * t) > .2) * (np.sin(2 * np.pi * .9 * t) > -.1) * .010 + filtro(n, 2500, 6000) * .008
    raise SystemExit(f"som desconhecido: {nome}")


# ---- trilha: viola dedilhada e um fundo de rabeca, compostos por sorteio dentro de uma escala
CLIMA = {  # escala em semitons, segundos por nota, chance de tocar, viola, rabeca
    "seca": ([0, 2, 3, 5, 7, 9, 10], .62, .50, 1.0, .55), "calma": ([0, 2, 4, 6, 7, 9, 10], .56, .58, 1.0, .45),
    "tensao": ([0, 1, 3, 5, 7, 8, 10], .40, .60, .85, .9), "agua": ([0, 2, 3, 5, 7, 8, 10], .74, .40, .9, 1.0),
    "luto": ([0, 2, 3, 7, 8], .98, .36, .8, 1.15)}
_corda = {}


def corda(hz):
    """uma corda dedilhada (Karplus-Strong)"""
    if hz not in _corda:
        p = int(SR / hz); b = np.random.default_rng(p).uniform(-1, 1, p); b = (b + np.roll(b, 1) + np.roll(b, 2)) / 3; s = []
        for _ in range(int(3.2 * hz)): s.append(b); b = .4985 * (b + np.roll(b, 1))
        a = np.concatenate(s); a *= np.linspace(1, 0, len(a)) ** .5; _corda[hz] = (a / np.abs(a).max()).astype(np.float32)
    return _corda[hz]


def trilha(clima, dur, semente):
    esc, passo, chance, viola, rabeca = CLIMA[clima]; g = np.random.default_rng(semente); n = int(dur * SR); a = np.zeros(n + 5 * SR, np.float32)
    nota = lambda g_, o=0: round(146.83 * 2 ** ((esc[g_ % len(esc)] + 12 * (g_ // len(esc) + o)) / 12), 2)
    tema = [int(x) for x in np.cumsum(g.choice([-2, -1, -1, 0, 1, 1, 2, 3], 8)) % 9]
    for i, x in enumerate(np.arange(0, dur - 2, passo)):
        k = i % 8; compasso = i // 8
        if k == 0: b = corda(nota([0, 0, 3, 4][compasso % 4], -1)); j = int(x * SR); a[j:j + len(b)] += b[: len(a) - j] * .75
        if compasso % 5 == 4 or g.random() > chance: continue  # respiros
        t = tema[k] + (0 if g.random() < .75 else int(g.integers(-1, 3))); b = corda(nota(max(0, t))); j = int((x + g.uniform(0, .018)) * SR)
        a[j:j + len(b)] += b[: len(a) - j] * g.uniform(.4, .8)
    a = a[:n] * .040 * viola; q = np.arange(n, dtype=np.float32) / SR; bloco = passo * 16; r = np.zeros(n, np.float32)
    for i, x in enumerate(np.arange(0, dur, bloco)):
        i0, i1 = int(x * SR), min(n, int((x + bloco * 1.25) * SR)); z = q[i0:i1] - x; env = np.sin(np.pi * np.clip(z / (bloco * 1.25), 0, 1)) ** 1.3
        for grau in ([0, 4], [2, 4], [0, 3], [1, 4])[i % 4]:
            hz = nota(grau); f = hz * z + .9 * np.sin(2 * np.pi * 5.1 * z) * hz / 500
            r[i0:i1] += sum(np.sin(2 * np.pi * f * h) / h ** 1.5 for h in (1, 2, 3, 4, 5)) * env
    a += r * .0085 * rabeca; m = min(n // 2, int(1.6 * SR)); a[:m] *= np.linspace(0, 1, m); a[-m:] *= np.linspace(1, 0, m)
    return a


def main(roteiro, pasta):
    r, p = json.loads(Path(roteiro).read_text()), Path(pasta)
    T = json.loads((p / "tempos.json").read_text()); N = int(T["total"] * SR) + 1
    voz, sr = sf.read(p / "voz.wav"); voz = np.interp(np.arange(N) / SR, np.arange(len(voz)) / sr, voz)
    fundo = np.zeros(N); borda = int(.35 * SR)
    for b, tb in zip(r["blocos"], T["blocos"]):
        i, f = int(tb["ini"] * SR), min(N, int(tb["fim"] * SR) + borda); n = f - i
        marca = tb["frases"][-1]["fim"] - tb["ini"] - .55 if b["cena"] == "rompimento" else (tb["fim"] - tb["ini"]) * .5
        env = np.ones(n); m = min(borda, n // 2); env[:m] = np.linspace(0, 1, m); env[-m:] = np.linspace(1, 0, m)
        for nome in b.get("som", []): fundo[i:f] += camada(nome, n, tb["fim"] - tb["ini"], marca) * env
    trechos = [(tb["ini"], b["trilha"]) for b, tb in zip(r["blocos"], T["blocos"]) if b.get("trilha")] + [(T["total"], "fim")]
    for k, ((x, c), (y, _)) in enumerate(zip(trechos, trechos[1:])):
        if c in CLIMA and y - x > 4: a = trilha(c, y - x, 11 + k); i = int(x * SR); fundo[i:i + len(a)] += a[: N - i]
    # nota grave contínua, bem baixa, para dar tensão
    t = np.arange(N) / SR; fundo += sum(np.sin(2 * np.pi * h * t + k) * a for k, (h, a) in enumerate([(55, .03), (82.4, .018), (110.3, .010)])) * onda(N, .05, .5)
    # o fundo abaixa quando a voz fala
    e = np.convolve(np.abs(voz[::480]), np.ones(25) / 25, "same"); e = np.interp(np.arange(N), np.arange(len(e)) * 480, e)
    mix = voz * .9 + fundo * (1 - .55 * np.clip(e / .08, 0, 1))
    fade = int(1.2 * SR); mix[-fade:] *= np.linspace(1, 0, fade)
    sf.write(p / "mistura.wav", np.stack([mix, mix], 1) / max(1, np.abs(mix).max() / .95), SR)


if __name__ == "__main__":
    main(*sys.argv[1:3])
