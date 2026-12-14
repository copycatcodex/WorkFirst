@echo off
setlocal
rem ============================================================
rem  Fokus Kerja - copot ekstensi + buka lagi kunci Chrome
rem  Pengaturan & password di PC ini ikut terhapus.
rem ============================================================
set "EXT_ID=ISI_ID_EKSTENSI_DI_SINI"

net session >nul 2>&1 || (
  powershell -NoProfile -Command "Start-Process -FilePath '%~f0' -Verb RunAs"
  exit /b
)

if "%EXT_ID%"=="ISI_ID_EKSTENSI_DI_SINI" set /p "EXT_ID=Masukkan ID ekstensi yang mau dicopot: "
if "%EXT_ID%"=="" (echo ID kosong, dibatalkan. & pause & exit /b 1)

set "K=HKLM\SOFTWARE\Policies\Google\Chrome"
set "FL=%K%\ExtensionInstallForcelist"

for /f "tokens=1" %%a in ('reg query "%FL%" 2^>nul ^| findstr /i "%EXT_ID%"') do (
  reg delete "%FL%" /v %%a /f >nul
  echo [-] Ekstensi dihapus dari daftar pasang paksa.
)

for %%v in (IncognitoModeAvailability DeveloperToolsAvailability BrowserAddPersonEnabled BrowserGuestModeEnabled) do (
  reg delete "%K%" /v %%v /f >nul 2>&1
)

echo.
echo [OK] Selesai. Tutup semua jendela Chrome lalu buka lagi.
pause
