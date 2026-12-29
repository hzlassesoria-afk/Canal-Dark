#!/usr/bin/env bash
# Um comando: roteiro entra, vídeo sai.   bash fabricar.sh roteiro.json [deitado|em-pe|os-dois]
set -euo pipefail
roteiro="$(realpath "$1")"; modo="${2:-os-dois}"; cd "$(dirname "$0")"
id=$(node -p "JSON.parse(require('fs').readFileSync('$roteiro')).id"); pasta="saida/$id"; mkdir -p "$pasta"; SECONDS=0
.venv/bin/python voz.py "$roteiro" "$pasta"; .venv/bin/python som.py "$roteiro" "$pasta"; echo "voz e som: ${SECONDS}s"
[ "$modo" = em-pe ] || node montar.js "$roteiro" "$pasta" deitado
[ "$modo" = deitado ] || node montar.js "$roteiro" "$pasta" em-pe
