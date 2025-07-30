@echo off
echo ============================================
echo     VERIFICANDO ARR INSTALACAO
echo ============================================
echo.

echo 1. Verificando modulos IIS...
%systemroot%\system32\inetsrv\appcmd list module | find -i "request"
echo.

echo 2. Verificando arquivos ARR...
if exist "%systemroot%\system32\inetsrv\iisreset.exe" (
    dir "%systemroot%\system32\inetsrv\" | find -i "request"
)

echo.
echo 3. Verificando configuracao proxy...
%systemroot%\system32\inetsrv\appcmd list config -section:system.webServer/proxy 2>nul
if %errorLevel% == 0 (
    echo ✓ Secao proxy existe
) else (
    echo ❌ Secao proxy NAO existe - ARR nao instalado
)

echo.
echo 4. Tentando habilitar proxy mesmo assim...
%systemroot%\system32\inetsrv\appcmd set config -section:system.webServer/proxy /enabled:"True" /commit:apphost 2>nul
if %errorLevel% == 0 (
    echo ✓ Proxy habilitado com sucesso!
    echo.
    echo Reiniciando site...
    %systemroot%\system32\inetsrv\appcmd stop site "painel.datasistemas.info"
    timeout /t 2 /nobreak >nul
    %systemroot%\system32\inetsrv\appcmd start site "painel.datasistemas.info"
    echo.
    echo Testando...
    timeout /t 3 /nobreak >nul
    curl -s -o nul -w "Status: %%{http_code}" -H "Host: painel.datasistemas.info" http://127.0.0.1:80
    echo.
) else (
    echo ❌ Falha ao habilitar proxy - ARR precisa ser instalado
    echo.
    echo SOLUCAO: Execute instalar-arr-manual.bat
)

echo.
pause