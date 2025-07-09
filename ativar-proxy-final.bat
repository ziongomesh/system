@echo off
echo ============================================
echo     ATIVANDO PROXY ARR - PASSO FINAL
echo ============================================
echo.

echo 1. Habilitando proxy globalmente...
%systemroot%\system32\inetsrv\appcmd set config -section:system.webServer/proxy /enabled:"True" /commit:apphost
echo ✓ Proxy habilitado

echo.
echo 2. Configurando headers de proxy...
%systemroot%\system32\inetsrv\appcmd set config -section:system.webServer/proxy /reverseRewriteHostInResponseHeaders:"False" /commit:apphost
echo ✓ Headers configurados

echo.
echo 3. Atualizando web.config...
copy "web-config-corrigido.xml" "C:\api\web.config"
echo ✓ web.config atualizado

echo.
echo 4. Reiniciando site IIS...
%systemroot%\system32\inetsrv\appcmd stop site "painel.datasistemas.info"
timeout /t 3 /nobreak >nul
%systemroot%\system32\inetsrv\appcmd start site "painel.datasistemas.info"
echo ✓ Site reiniciado

echo.
echo 5. Verificando status...
%systemroot%\system32\inetsrv\appcmd list site "painel.datasistemas.info"

echo.
echo 6. Testando conexoes...
echo.
echo 6a. Sistema CNH (porta 5000):
curl -s -o nul -w "CNH: %%{http_code}" http://127.0.0.1:5000
echo.

echo 6b. IIS com Host Header:
curl -s -o nul -w "IIS: %%{http_code}" -H "Host: painel.datasistemas.info" http://127.0.0.1:80
echo.

echo 6c. Dominio local:
curl -s -o nul -w "Local: %%{http_code}" http://painel.datasistemas.info 2>nul
echo.

echo.
echo ============================================
echo     SISTEMA FINALIZADO!
echo ============================================
echo.
echo ✓ ARR Proxy ativado
echo ✓ Site IIS configurado
echo ✓ web.config otimizado
echo.
echo TESTE AGORA:
echo - Local: http://painel.datasistemas.info
echo - Externo: https://painel.datasistemas.info
echo.
echo Se funcionar local mas nao externo:
echo - Aguarde 5-10 min propagacao DNS
echo - Verifique firewall Windows porta 80/443
echo.
pause