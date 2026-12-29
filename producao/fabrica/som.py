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
    raise SystemExit(f"som desconhecido: {nome}")


def main(roteiro, pasta):
    r, p = json.loads(Path(roteiro).read_text()), Path(pasta)
    T = json.loads((p / "tempos.json").read_text()); N = int(T["total"] * SR) + 1
    voz, sr = sf.read(p / "voz.wav"); voz = np.interp(np.arange(N) / SR, np.arange(len(voz)) / sr, voz)
    fundo = np.zeros(N); borda = int(.35 * SR)
    for b, tb in zip(r["blocos"], T["blocos"]):
        i, f = int(tb["ini"] * SR), min(N, int(tb["fim"] * SR) + borda); n = f - i
        marca = tb["frases"][-1]["fim"] - tb["ini"] - .55
        env = np.ones(n); m = min(borda, n // 2); env[:m] = np.linspace(0, 1, m); env[-m:] = np.linspace(1, 0, m)
        for nome in b.get("som", []): fundo[i:f] += camada(nome, n, tb["fim"] - tb["ini"], marca) * env
    # nota grave contínua, bem baixa, para dar tensão
    t = np.arange(N) / SR; fundo += sum(np.sin(2 * np.pi * h * t + k) * a for k, (h, a) in enumerate([(55, .03), (82.4, .018), (110.3, .010)])) * onda(N, .05, .5)
    # o fundo abaixa quando a voz fala
    e = np.convolve(np.abs(voz[::480]), np.ones(25) / 25, "same"); e = np.interp(np.arange(N), np.arange(len(e)) * 480, e)
    mix = voz * .9 + fundo * (1 - .55 * np.clip(e / .08, 0, 1))
    fade = int(1.2 * SR); mix[-fade:] *= np.linspace(1, 0, fade)
    sf.write(p / "mistura.wav", np.stack([mix, mix], 1) / max(1, np.abs(mix).max() / .95), SR)


if __name__ == "__main__":
    main(*sys.argv[1:3])
