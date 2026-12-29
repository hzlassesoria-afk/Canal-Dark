# Fábrica de vídeos

Um roteiro entra, um vídeo sai: voz, desenho animado, som e legenda. **Não gasta crédito nenhum.**

## Usar
Uma vez, para instalar:

```bash
bash producao/fabrica/preparar.sh
```

Para cada vídeo:

```bash
bash producao/fabrica/fabricar.sh conteudo/04-oros/abertura.json os-dois
```

O segundo valor pode ser `deitado` (YouTube), `em-pe` (Shorts, TikTok, Reels) ou `os-dois`. O resultado fica em `producao/fabrica/saida/`, que não vai para o repositório. A legenda `.srt` do YouTube sai junto; no formato em pé, ela já vem escrita na tela.

## Peças
| Arquivo | O que faz |
|---|---|
| `voz.py` | Narração em português (Kokoro), tempos e legenda |
| `som.py` | Chuva, vento, avião, tambor e estrondo, criados do zero |
| `gravura.js` | O traço do Caso Soterrado: xilogravura de cordel |
| `cenas.js` | Cenas prontas: panfletos, corrida, aviso, procissão, chuva, barragem, rompimento, mapa, pergunta, título |
| `desenho.js` | Desenha cada quadro |
| `fabricar.sh` | Junta tudo |

## Tempo medido (29/12/2026)
O piloto de cerca de 70 s levou uns 25 s de voz e som e cerca de 40 s de desenho por formato. Nesse ritmo, um vídeo de 20 min leva cerca de 20 min no formato deitado. **Isso é uma conta, ainda não um teste.**

## Licenças
- **Voz:** Kokoro-82M, [licença Apache 2.0](https://huggingface.co/hexgrad/Kokoro-82M), que permite uso comercial.
- **Letras:** Alfa Slab One e Zilla Slab, licença aberta (OFL).
- **Som e desenho:** feitos por este código.

## O que falta
- Mais cenas. Hoje são 10; um vídeo de 20 min precisa de umas 30 a 40 para não repetir.
- Um traço próprio para cada canal. O cordel é só do Caso Soterrado.
