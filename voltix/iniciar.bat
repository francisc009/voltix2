@echo off
cd /d "%~dp0"
where python >nul 2>nul
if errorlevel 1 (
  echo ERROR: Python no esta instalado o no esta agregado al PATH.
  pause
  exit /b 1
)
if not exist venv\Scripts\python.exe (
  python -m venv venv
  if errorlevel 1 goto error
)
call venv\Scripts\activate.bat
if not exist .env (
  copy .env.example .env >nul
  echo Se creo .env. Configura ahi tu usuario y contrasena de MySQL.
  notepad .env
)
python -m pip install --upgrade pip
if errorlevel 1 goto error
pip install -r requirements.txt
if errorlevel 1 goto error
set VOLTIX_OPEN=1
python app.py
if errorlevel 1 goto error
pause
exit /b 0
:error
echo.
echo No se pudo iniciar VOLTIX. Revisa los mensajes anteriores.
pause
exit /b 1
