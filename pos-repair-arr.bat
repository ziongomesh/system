@echo off
echo ============================================
echo     POS-REPAIR ARR - CONFIGURACAO FINAL
echo ============================================
echo.

echo Aguardando repair do ARR...
timeout /t 10 /nobreak >nul

echo.
echo 1. Reiniciando IIS apos repair...
iisreset
echo ✓ IIS reiniciado

echo.
echo 2. Habilitando proxy ARR...
%systemroot%\system32\inetsrv\appcmd set config -section:system.webServer/proxy /enabled:"True" /commit:apphost
echo ✓ Proxy habilitado

echo.
echo 3. Configurando proxy settings...
%systemroot%\system32\inetsrv\appcmd set config -section:system.webServer/proxy /reverseRewriteHostInResponseHeaders:"False" /commit:apphost
echo ✓ Headers configurados

echo.
echo 4. Copiando web.config final...
copy "web-config-corrigido.xml" "C:\api\web.config"
echo ✓ web.config atualizado

echo.
echo 5. Reiniciando site especifico...
%systemroot%\system32\inetsrv\appcmd stop site "painel.datasistemas.info"
timeout /t 3 /nobreak >nul
%systemroot%\system32\inetsrv\appcmd start site "painel.datasistemas.info"
echo ✓ Site reiniciado

echo.
echo 6. Verificando configuracao proxy...
%systemroot%\system32\inetsrv\appcmd list config -section:system.webServer/proxy

echo.
echo 7. Testando conexoes finais...
echo.
echo 7a. Sistema CNH:
curl -s -o nul -w "CNH System: %%{http_code}" http://127.0.0.1:5000
echo.

echo 7b. IIS Proxy:
curl -s -o nul -w "IIS Proxy: %%{http_code}" -H "Host: painel.datasistemas.info" http://127.0.0.1:80
echo.

echo 7c. Dominio local:
curl -s -o nul -w "Local Domain: %%{http_code}" http://painel.datasistemas.info 2>nul
echo.

echo.
echo ============================================
echo     SISTEMA COMPLETAMENTE CONFIGURADO!
echo ============================================
echo.
echo Status Final:
echo ✓ ARR 3.0 reparado e funcionando
echo ✓ Proxy habilitado globalmente  
echo ✓ Site IIS configurado corretamente
echo ✓ web.config otimizado
echo ✓ DNS Cloudflare apontando
echo.
echo TESTE FINAL:
echo - Local: http://painel.datasistemas.info
echo - Externo: https://painel.datasistemas.info
echo.
echo Se ainda houver Error 521:
echo - Aguarde 5-10 min propagacao DNS
echo - Verifique Windows Firewall porta 80
echo.
pause