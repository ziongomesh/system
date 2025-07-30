@echo off
echo ============================================
echo     HABILITANDO ARR PROXY - PASSO FINAL
echo ============================================
echo.

echo 1. Verificando se ARR esta instalado...
%systemroot%\system32\inetsrv\appcmd list module | find "ApplicationRequestRouting"
if %errorLevel% == 0 (
    echo ✓ ARR Module encontrado
) else (
    echo ❌ ARR Module NAO encontrado
    echo Instale o ARR 3.0 primeiro
    pause
    exit /b 1
)

echo.
echo 2. Habilitando proxy globalmente...
%systemroot%\system32\inetsrv\appcmd set config -section:system.webServer/proxy /enabled:"True" /commit:apphost

echo.
echo 3. Configurando proxy settings...
%systemroot%\system32\inetsrv\appcmd set config -section:system.webServer/proxy /reverseRewriteHostInResponseHeaders:"False" /commit:apphost

echo.
echo 4. Reiniciando site...
%systemroot%\system32\inetsrv\appcmd stop site "painel.datasistemas.info"
timeout /t 2 /nobreak >nul
%systemroot%\system32\inetsrv\appcmd start site "painel.datasistemas.info"

echo.
echo 5. Verificando status final...
%systemroot%\system32\inetsrv\appcmd list site "painel.datasistemas.info"

echo.
echo 6. Testando conexao...
timeout /t 3 /nobreak >nul
curl -s -o nul -w "Status: %%{http_code}" -H "Host: painel.datasistemas.info" http://127.0.0.1:80
echo.

echo.
echo ============================================
echo     CONFIGURACAO FINALIZADA!
echo ============================================
echo.
echo Status:
echo ✓ IIS Site criado
echo ✓ ARR Proxy habilitado
echo ✓ web.config configurado
echo.
echo Teste agora:
echo - Local: http://painel.datasistemas.info
echo - Externo: https://painel.datasistemas.info
echo.
echo Se ainda houver erro, verifique no IIS Manager:
echo - Servidor → Application Request Routing Cache
echo - Server Proxy Settings → Enable proxy ✓
echo.
pause