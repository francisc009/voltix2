#!/usr/bin/env bash
set -e
cd "$(dirname "$0")"
command -v python3 >/dev/null 2>&1 || { echo "Instala Python 3."; exit 1; }
[ -x venv/bin/python ] || python3 -m venv venv
. venv/bin/activate
python -m pip install --upgrade pip
pip install -r requirements.txt
VOLTIX_OPEN=1 python app.py
