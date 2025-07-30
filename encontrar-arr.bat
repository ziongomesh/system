@echo off
echo ============================================
echo     LOCALIZANDO APPLICATION REQUEST ROUTING
echo ============================================
echo.

echo Verificando se ARR esta instalado...
%systemroot%\system32\inetsrv\appcmd list module | find "ApplicationRequestRouting"
if %errorLevel% == 0 (
    echo ✓ ARR Module esta instalado
    echo.
    echo No IIS Manager:
    echo.
    echo 1. Na tela atual, procure por:
    echo    "Application Request Routing Cache"
    echo    - Pode estar na secao "IIS" ou "Management"
    echo    - Se nao aparece, role para baixo
    echo.
    echo 2. Se NAO encontrar, clique em:
    echo    "Get New Web Platform Components"
    echo    - Procure "Application Request Routing"
    echo    - Instale a versao 3.0
    echo.
    echo 3. Alternativa via comando:
    echo    Execute: habilitar-arr-proxy.bat
    echo.
) else (
    echo ❌ ARR Module NAO esta instalado
    echo.
    echo SOLUCAO:
    echo 1. Baixe ARR 3.0 manualmente:
    echo    https://www.iis.net/downloads/microsoft/application-request-routing
    echo.
    echo 2. OU use Web Platform Installer:
    echo    - No IIS Manager → "Get New Web Platform Components"
    echo    - Procure "Application Request Routing 3.0"
    echo    - Instale
    echo.
    echo 3. Depois execute: habilitar-arr-proxy.bat
    echo.
)

echo.
echo Habilitando proxy via comando agora...
%systemroot%\system32\inetsrv\appcmd set config -section:system.webServer/proxy /enabled:"True" /commit:apphost 2>nul
if %errorLevel% == 0 (
    echo ✓ Proxy habilitado via comando
) else (
    echo ❌ Falha ao habilitar proxy - ARR pode nao estar instalado
)

echo.
pause