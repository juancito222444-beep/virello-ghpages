#!/bin/bash
set -e
cd "$(dirname "$0")"
if [ ! -x .venv/bin/python ]; then
  for py in python3.12 python3.11 python3.13 python3; do
    if "$py" -c 'import sys; assert (3,10)<=sys.version_info[:2]<=(3,13)' 2>/dev/null; then
      "$py" -m venv .venv
      break
    fi
  done
fi
if [ ! -x .venv/bin/python ]; then
 echo 'Instala Python 3.12 desde python.org y vuelve a abrir este archivo.'
 exit 1
fi
if ! cmp -s backend/requirements.txt .venv/anto-deps; then
 .venv/bin/python -m pip install -r backend/requirements.txt
 cp backend/requirements.txt .venv/anto-deps
fi
export STUDIO_CLOUD_ONLY=1
export MPLCONFIGDIR="$PWD/local-data/matplotlib"
export XDG_CACHE_HOME="$PWD/local-data/cache"
mkdir -p "$MPLCONFIGDIR" "$XDG_CACHE_HOME"
if curl -fsS http://127.0.0.1:8765/openapi.json >/dev/null 2>&1; then
 echo 'El puerto 8765 está ocupado. Cierra la sesión anterior y vuelve a intentarlo.'
 exit 1
fi
( for i in {1..60}; do
 if curl -fsS http://127.0.0.1:8765/openapi.json >/dev/null 2>&1; then open http://127.0.0.1:8765; exit; fi
 sleep 1
done ) &
exec .venv/bin/python -m uvicorn backend.app:app --host 127.0.0.1 --port 8765
