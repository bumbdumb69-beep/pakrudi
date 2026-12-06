@echo off
cd /d "%~dp0"
set VIDEO=02_pak_rudi
if not exist node_modules (
  echo Memasang paket, tunggu beberapa menit...
  call npm install
)
if not exist out mkdir out
echo Render PRATINJAU 540x960 ...
call npx remotion render src/index.ts Preview out\pak_rudi_preview.mp4
echo.
echo Selesai: out\pak_rudi_preview.mp4
pause
