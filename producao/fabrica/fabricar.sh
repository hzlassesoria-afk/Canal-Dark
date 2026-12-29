#!/usr/bin/env bash
# Um comando: roteiro entra, vídeo sai.   bash fabricar.sh roteiro.json [deitado|em-pe|os-dois]
set -euo pipefail
roteiro="$(realpath "$1")"; modo="${2:-os-dois}"; cd "$(dirname "$0")"
id=$(node -p "JSON.parse(require('fs').readFileSync('$roteiro')).id"); pasta="saida/$id"; mkdir -p "$pasta"; SECONDS=0
.venv/bin/python voz.py "$roteiro" "$pasta"; .venv/bin/python som.py "$roteiro" "$pasta"; echo "voz e som: ${SECONDS}s"
monta() {
  local n; n=$(nproc); local ids=(); : > "$pasta/$2.txt"
  for i in $(seq "$n"); do node desenho.js "$roteiro" "$pasta" "$pasta/$2-$i.mp4" "$1" "$i/$n" & ids+=($!); echo "file '$2-$i.mp4'" >> "$pasta/$2.txt"; done
  for p in "${ids[@]}"; do wait "$p"; done
  ffmpeg -y -loglevel error -f concat -safe 0 -i "$pasta/$2.txt" -i "$pasta/mistura.wav" -c:v copy -af loudnorm=I=-14:TP=-1.5:LRA=11 -ar 48000 -c:a aac -b:a 192k -shortest -movflags +faststart "$pasta/$id-$2.mp4"
  rm "$pasta/$2"-[0-9]*.mp4 "$pasta/$2.txt"; echo "$2: pronto em ${SECONDS}s -> producao/fabrica/$pasta/$id-$2.mp4"
}
[ "$modo" = em-pe ] || monta 1920x1080 deitado
[ "$modo" = deitado ] || monta 1080x1920 em-pe
