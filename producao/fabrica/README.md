# Fábrica de vídeos

Um roteiro entra, um vídeo sai: voz, desenho animado, som e legenda. **Não gasta crédito nenhum.**

## Usar
Uma vez, para instalar:

```bash
bash producao/fabrica/preparar.sh
```

O ambiente `canal-dark` já faz isso sozinho quando uma sessão começa do zero.

Para cada vídeo:

```bash
bash producao/fabrica/fabricar.sh conteudo/04-oros/video.json deitado
```

O segundo valor pode ser `deitado` (YouTube), `em-pe` (Shorts, TikTok, Reels) ou `os-dois`. O resultado fica em `producao/fabrica/saida/<id do roteiro>/`, que não vai para o repositório: baixe o que quiser guardar.

Saem juntos o vídeo, a `legenda.srt` e o `capitulos.txt`. No formato em pé, a legenda já vem escrita na tela.

Miniaturas de Orós:

```bash
node producao/fabrica/miniaturas-oros.js producao/fabrica/saida/oros-1960
```

## Mudar uma coisa só
Mudou uma frase, rode o mesmo comando. A fábrica guarda cada frase gravada e cada bloco desenhado e refaz só o que mudou. Mexer em `gravura.js`, `desenho.js` ou `pecas.js` refaz tudo.

Se a voz errar um nome, escreva no roteiro como ele soa. A legenda continua certa:

```json
"pronuncia": { "Kubitschek": "Kubitcheque" }
```

## Peças
| Arquivo | O que faz |
|---|---|
| `voz.py` | Narração em português (Kokoro), tempos, legenda e capítulos |
| `som.py` | Trilha, chuva, vento, avião, tambor e estrondo, criados do zero |
| `gravura.js` | O traço do Caso Soterrado: xilogravura de cordel |
| `pecas.js` | Pessoas, casas, barcos, placas e mapas usados nas cenas |
| `cenas.js`, `cenas-historia.js` | As 48 cenas prontas |
| `desenho.js` | Desenha cada quadro |
| `montar.js` | Divide em blocos, desenha em paralelo e junta |
| `miniaturas-oros.js` | As três miniaturas de Orós |
| `fabricar.sh` | Roda tudo na ordem |

## Tempo medido (29/12/2026)
| Etapa | Vídeo de 18min28s | Curto de 70 s |
|---|---|---|
| Voz | cerca de 4 min | menos de 30 s |
| Trilha e sons | 27 s | poucos segundos |
| Desenho | cerca de 8 min | cerca de 1 min |
| Trocar uma frase depois de pronto | 88 s | não medido |

O vídeo completo fica com 395 MB. O limite de envio pelo aplicativo é 400 MiB; se passar, suba o `CRF` em `desenho.js` (hoje 26).

## Licenças
- **Voz:** Kokoro-82M, [licença Apache 2.0](https://huggingface.co/hexgrad/Kokoro-82M), que permite uso comercial.
- **Letras:** Alfa Slab One e Zilla Slab, licença aberta (OFL).
- **Som e desenho:** feitos por este código.

## O que falta
- Um traço próprio para cada canal. O cordel é só do Caso Soterrado.
- Cenas novas a cada história: as 48 de hoje foram feitas para Orós, e só parte serve para outros temas.
