# Canal Dark

Cinco canais sem rosto para YouTube, TikTok e Instagram. Meta: **5x a exigência do YouTube em cada canal de vídeo longo** (5.000 inscritos e 40.000 horas em 12 meses).

| Canal | Nome | Entra no mês |
|---|---|---|
| Tragédias esquecidas do Brasil | Caso Soterrado | 1 |
| Dinheiro e negócios | O Preço da Queda | 1 |
| Achados e produtos (só curtos) | Como Nasceu Isso | 1 |
| Zumbi e pós-apocalipse | Brasil Depois do Fim | 4 |
| Ciência e curiosidades | Escala do Absurdo | 7 |

## Por onde começar
1. [O que aprendi](aprendizado/01-o-que-aprendi.md) e [o estudo dos seus links](aprendizado/02-links-enviados.md)
2. [Identidade](marca/identidade.md): nomes, @, textos e artes
3. [Criar os canais](marca/criar-canais.md): comando pronto para a extensão do Chrome
4. [Plano de 12 meses](estrategia/plano-12-meses.md) e [planilha](estrategia/meta-5x.xlsx)
5. [Calendário de 30 dias](conteudo/calendario-30-dias.md)
6. [Fábrica de vídeos](producao/fabrica/README.md): um comando transforma o roteiro em vídeo
7. [Modelo de roteiro](producao/modelo-roteiro.md) e [checklist](producao/checklist-publicacao.md)

## Situação
- [x] Estudo do método e dos canais que funcionam
- [x] Plano, planilha, identidade e modelos
- [x] Nomes aprovados
- [ ] Canais criados
- [x] Primeiros roteiros: 4 longos e 6 curtos em `conteudo/`
- [x] Fontes de Fordlândia e Varig lidas e roteiros corrigidos
- [ ] Abrir as fontes marcadas com ★ dos outros roteiros antes de gravar
- [x] Fábrica de vídeos grátis (voz, desenho, som e legenda), sem gastar créditos no Higgsfield
- [x] Vídeo completo de Orós aprovado: 18min28s, 3 curtos e 3 miniaturas
- [ ] [Rotina semanal](producao/rotina-semanal.md) ligada (depende do canal criado)

## Rotina semanal (fase 1, cerca de 5 h)
| Dia | Tarefa | Tempo |
|---|---|---|
| Segunda | Escolher temas e aprovar roteiros | 1h30 |
| Quarta | Rever o 1º longo e os curtos, publicar | 1h30 |
| Sábado | Rever o 2º longo, publicar | 1h15 |
| Domingo | Responder comentários e anotar números | 40 min |

## Vídeos de negócios brasileiros

Outro projeto do mesmo repositório, na pasta principal. Os temas combinam com o canal O Preço da Queda.

Transforma um roteiro em vídeo com voz e animações próprias. Custo zero: nenhum crédito, banco de imagem ou chave.

```bash
pip install piper-tts
python3 montar.py americanas
```

O resultado vai para `saida/<nome>/`: `video.mp4` e `folha.jpg` (dois quadros por cena, para revisar). Vídeos não entram no git.

### Roteiro (`videos/<nome>/roteiro.json`)

Cada cena tem `chapeu`, `titulo`, `apoio` (opcional), `narracao` e `cena`.

- `narracao`: números sempre por extenso.
- `cena.tipo`: um dos desenhos de `cenas.js`: documento, dias, queda, lupa, fluxo, troca, barras, anos, proporcao, marcos, risca, saldo, divergencia, poco, anuncios, linha, comparar. Também: pessoas, rede, ranking, funil, domino, perguntas, motor, engrenagens, peixes, aneis, contador, carros, esteira. Exemplos nos roteiros da Americanas, da OGX e da WEG.
- `cena.quando`: trechos exatos da narração. O desenho reage quando a voz chega neles.

### Regras

1. Todo número e data precisa de fonte conferida. Sem fonte, sai do roteiro.
2. Gráfico com valores usa a escala real. Sem valores, leva o aviso "ilustração".
3. Acusação só com atribuição ("segundo a empresa").
4. Cada vídeo tem um ângulo próprio e uma lição. O YouTube não monetiza conteúdo repetitivo feito em massa.
5. Nada é publicado sem aprovação do dono do canal.
6. Olhar a `folha.jpg` antes de entregar.

Voz: Piper `faber` (base CC0). Fonte: Archivo (licença OFL em `fontes/OFL.txt`).
