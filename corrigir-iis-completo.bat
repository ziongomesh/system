@echo off
echo ============================================
echo     CORRECAO COMPLETA IIS + ARR
echo     Resolvendo Error 521 Cloudflare
echo ============================================
echo.

echo 1. Parando todos os sites IIS...
%systemroot%\system32\inetsrv\appcmd stop site "Default Web Site" 2>nul
%systemroot%\system32\inetsrv\appcmd stop site "painel.datasistemas.info" 2>nul

echo.
echo 2. Removendo site existente se houver...
%systemroot%\system32\inetsrv\appcmd delete site "painel.datasistemas.info" 2>nul

echo.
echo 3. Criando site com configuracao completa...
%systemroot%\system32\inetsrv\appcmd add site /name:"painel.datasistemas.info" /bindings:http/*:80:painel.datasistemas.info /physicalPath:"C:\api"

echo.
echo 4. Copiando web.config otimizado...
copy "web-config-corrigido.xml" "C:\api\web.config"

echo.
echo 5. Configurando Application Pool...
%systemroot%\system32\inetsrv\appcmd set apppool "DefaultAppPool" /processModel.identityType:ApplicationPoolIdentity
%systemroot%\system32\inetsrv\appcmd set apppool "DefaultAppPool" /enable32BitAppOnWin64:false

echo.
echo 6. Iniciando site...
%systemroot%\system32\inetsrv\appcmd start site "painel.datasistemas.info"

echo.
echo 7. Verificando status...
%systemroot%\system32\inetsrv\appcmd list site "painel.datasistemas.info"

echo.
echo ============================================
echo     CONFIGURACAO CONCLUIDA
echo ============================================
echo.
echo Agora configure no IIS Manager:
echo.
echo 1. Abrir IIS Manager
echo 2. Servidor → Application Request Routing Cache
echo 3. Server Proxy Settings → "Enable proxy" → Apply
echo.
echo 4. Testar:
echo    - Local: http://painel.datasistemas.info
echo    - Externo: https://painel.datasistemas.info
echo.
pause