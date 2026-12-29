#!/usr/bin/env bash
# Prepara a fábrica uma vez: bibliotecas de desenho e voz grátis (Kokoro, licença Apache 2.0).
set -euo pipefail
cd "$(dirname "$0")"
command -v ffmpeg >/dev/null || { echo "Falta o ffmpeg"; exit 1; }
npm install --no-fund --no-audit --silent
[ -x .venv/bin/python ] || python3 -m venv .venv
.venv/bin/python -m pip install -q -r requirements.txt
base=https://huggingface.co/onnx-community/Kokoro-82M-v1.0-ONNX/resolve/main
mkdir -p modelo
[ -s modelo/voz.onnx ] || { curl -fsSL --retry 6 --retry-all-errors --retry-delay 5 -o modelo/voz.parte "$base/onnx/model.onnx"; mv modelo/voz.parte modelo/voz.onnx; }
for v in pm_alex pm_santa pf_dora; do
  [ -s "modelo/$v.bin" ] || { curl -fsSL --retry 6 --retry-all-errors --retry-delay 5 -o modelo/voz.parte "$base/voices/$v.bin"; mv modelo/voz.parte "modelo/$v.bin"; }
done
echo "Fábrica pronta."
