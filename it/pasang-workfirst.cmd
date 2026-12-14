@echo off
setlocal
rem ============================================================
rem  WorkFirst - pasang paksa ekstensi + kunci Chrome
rem  Isi EXT_ID di bawah dengan ID dari Chrome Web Store,
rem  atau biarkan, nanti diminta saat dijalankan.
rem ============================================================
set "EXT_ID=ISI_ID_EKSTENSI_DI_SINI"

rem Minta hak Administrator otomatis
net session >nul 2>&1 || (
  powershell -NoProfile -Command "Start-Process -FilePath '%~f0' -Verb RunAs"
  exit /b
)

if "%EXT_ID%"=="ISI_ID_EKSTENSI_DI_SINI" set /p "EXT_ID=Masukkan ID ekstensi (32 huruf, dari Chrome Web Store): "
if "%EXT_ID%"=="" (echo ID kosong, dibatalkan. & pause & exit /b 1)

set "K=HKLM\SOFTWARE\Policies\Google\Chrome"
set "FL=%K%\ExtensionInstallForcelist"

call :forcelist

rem 1 = Incognito mati (ekstensi tidak jalan di Incognito)
reg add "%K%" /v IncognitoModeAvailability /t REG_DWORD /d 1 /f >nul
rem 2 = DevTools mati (tidak bisa mengakali overlay/password lewat console)
reg add "%K%" /v DeveloperToolsAvailability /t REG_DWORD /d 2 /f >nul
rem Tidak bisa bikin profil baru / mode tamu (di sana pengaturan ekstensi kosong)
reg add "%K%" /v BrowserAddPersonEnabled /t REG_DWORD /d 0 /f >nul
reg add "%K%" /v BrowserGuestModeEnabled /t REG_DWORD /d 0 /f >nul

echo.
echo [OK] Selesai. Tutup semua jendela Chrome lalu buka lagi.
echo      Cek di chrome://policy  (status harus OK)
echo      Lalu klik ikon ekstensi ^> Admin settings ^> Create an admin password.
pause
exit /b 0

:forcelist
reg query "%FL%" 2>nul | findstr /i "%EXT_ID%" >nul && (echo [=] Ekstensi sudah terdaftar. & exit /b)
rem Chrome membaca daftar bernomor 1,2,3,... jadi pakai nomor kosong pertama
for /l %%i in (1,1,100) do reg query "%FL%" /v %%i >nul 2>&1 || (
  reg add "%FL%" /v %%i /t REG_SZ /d "%EXT_ID%;https://clients2.google.com/service/update2/crx" /f >nul
  echo [+] Ekstensi didaftarkan untuk dipasang paksa.
  exit /b
)
echo [!] Gagal: daftar ExtensionInstallForcelist penuh.
exit /b
