@echo off
cd /d "%~dp0"
where py >nul 2>nul
if errorlevel 1 (set "PYTHON=python") else (set "PYTHON=py")
%PYTHON% -V
if errorlevel 1 (
 echo Please install Python 3 or open index.html with VS Code Live Server.
 pause
 exit /b
)
%PYTHON% serve.py
pause
