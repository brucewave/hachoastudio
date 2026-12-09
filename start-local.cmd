@echo off
cd /d "%~dp0"
echo Dang mo Hac Hoa Studio tai http://localhost:5173
start "" http://localhost:5173
node server.mjs
pause
