@echo off
echo ============================================
echo     INSTALACAO MANUAL ARR 3.0
echo ============================================
echo.

echo Baixando Application Request Routing 3.0...
echo URL: https://download.microsoft.com/download/4/9/8/498B5F6E-C0BE-4E9E-9C12-8D6CCBF3C9C3/requestRouter_amd64.msi

echo.
echo IMPORTANTE:
echo 1. Baixe ARR 3.0 do link oficial Microsoft
echo 2. Execute o instalador requestRouter_amd64.msi
echo 3. Reinicie o IIS Manager
echo 4. Execute habilitar-arr-proxy.bat
echo.

echo Tentando download automatico...
powershell -Command "& {Invoke-WebRequest -Uri 'https://download.microsoft.com/download/4/9/8/498B5F6E-C0BE-4E9E-9C12-8D6CCBF3C9C3/requestRouter_amd64.msi' -OutFile 'requestRouter_amd64.msi'}" 2>nul

if exist "requestRouter_amd64.msi" (
    echo ✓ Download concluido: requestRouter_amd64.msi
    echo.
    echo Executando instalador...
    msiexec /i requestRouter_amd64.msi /quiet /norestart
    echo.
    echo Aguardando instalacao...
    timeout /t 30 /nobreak
    echo.
    echo Reiniciando IIS...
    iisreset
    echo.
    echo ✓ ARR instalado! Feche e reabra o IIS Manager
) else (
    echo ❌ Falha no download automatico
    echo.
    echo Baixe manualmente:
    echo https://www.iis.net/downloads/microsoft/application-request-routing
)

echo.
pause