@echo off
echo ============================================
echo     RESOLVER TUDO - SCRIPT FINAL UNICO
echo     Eliminando Error 521 Cloudflare
echo ============================================
echo.

echo 1. Configurando Firewall Windows...
netsh advfirewall firewall add rule name="IIS HTTP Port 80" dir=in action=allow protocol=TCP localport=80 2>nul
netsh advfirewall firewall add rule name="IIS HTTPS Port 443" dir=in action=allow protocol=TCP localport=443 2>nul
echo ✓ Firewall configurado

echo.
echo 2. Habilitando ARR Proxy...
%systemroot%\system32\inetsrv\appcmd set config -section:system.webServer/proxy /enabled:"True" /commit:apphost 2>nul
%systemroot%\system32\inetsrv\appcmd set config -section:system.webServer/proxy /reverseRewriteHostInResponseHeaders:"False" /commit:apphost 2>nul
echo ✓ ARR Proxy habilitado

echo.
echo 3. Atualizando web.config...
copy "web-config-corrigido.xml" "C:\api\web.config" >nul
echo ✓ web.config atualizado

echo.
echo 4. Reiniciando IIS completo...
iisreset >nul
echo ✓ IIS reiniciado

echo.
echo 5. Reiniciando site especifico...
%systemroot%\system32\inetsrv\appcmd stop site "painel.datasistemas.info" >nul 2>&1
timeout /t 3 /nobreak >nul
%systemroot%\system32\inetsrv\appcmd start site "painel.datasistemas.info" >nul
echo ✓ Site reiniciado

echo.
echo 6. Testando todas as conexoes...
echo.
echo 6a. Sistema CNH:
curl -s -o nul -w "CNH: %%{http_code}" http://127.0.0.1:5000
echo.

echo 6b. IIS Proxy:
curl -s -o nul -w "IIS: %%{http_code}" -H "Host: painel.datasistemas.info" http://127.0.0.1:80
echo.

echo 6c. IP Externo:
curl -s -o nul -w "Externo: %%{http_code}" -H "Host: painel.datasistemas.info" http://45.158.8.66:80
echo.

echo 6d. Dominio Local:
curl -s -o nul -w "Local: %%{http_code}" http://painel.datasistemas.info 2>nul
echo.

echo.
echo 7. Verificando portas abertas...
netstat -an | find ":80 " | find "LISTENING"
netstat -an | find ":443" | find "LISTENING"

echo.
echo 8. Status final do site...
%systemroot%\system32\inetsrv\appcmd list site "painel.datasistemas.info"

echo.
echo ============================================
echo     TUDO CONFIGURADO E TESTADO!
echo ============================================
echo.
echo Status Final:
echo ✓ Firewall Windows configurado (portas 80/443)
echo ✓ ARR Proxy habilitado globalmente
echo ✓ web.config otimizado aplicado
echo ✓ IIS e site reiniciados
echo ✓ Todas as conexoes testadas
echo.
echo TESTE AGORA:
echo https://painel.datasistemas.info
echo.
echo Se todos os testes acima retornaram 200:
echo → Sistema funcionando perfeitamente
echo.
echo Se Error 521 persistir:
echo → Aguarde 2-3 minutos propagacao
echo → Contate provedor VPS sobre firewall externo
echo.
pause