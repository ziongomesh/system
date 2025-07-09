@echo off
echo ============================================
echo     DEBUG ERRO 500 - IIS PROXY
echo ============================================
echo.

echo 1. Verificando sistema CNH na porta 5000...
netstat -an | find ":5000" | find "LISTENING"
if %errorLevel% == 0 (
    echo ✓ Porta 5000 esta ouvindo
) else (
    echo ❌ Porta 5000 NAO esta ouvindo
    echo Inicie o sistema: npm run dev
)

echo.
echo 2. Testando conexao local para porta 5000...
curl -s http://127.0.0.1:5000 | find "html" >nul 2>&1
if %errorLevel% == 0 (
    echo ✓ Sistema CNH responde na porta 5000
) else (
    echo ❌ Sistema CNH NAO responde na porta 5000
)

echo.
echo 3. Verificando configuracao IIS...
if exist "C:\inetpub\wwwroot\painel\web.config" (
    echo ✓ web.config existe
) else (
    echo ❌ web.config NAO encontrado
    echo Copiando web.config...
    copy "web-config-corrigido.xml" "C:\inetpub\wwwroot\painel\web.config"
)

echo.
echo 4. Verificando logs IIS...
echo Verifique os logs em: C:\inetpub\logs\LogFiles\W3SVC1\
echo.

echo 5. Solucoes para erro 500:
echo.
echo A) Substitua web.config:
echo    copy "web-config-corrigido.xml" "C:\inetpub\wwwroot\painel\web.config"
echo.
echo B) No IIS Manager:
echo    - Clique no site painel.datasistemas.info
echo    - URL Rewrite → View Server Variables
echo    - Add: HTTP_X_FORWARDED_PROTO, HTTP_X_FORWARDED_HOST
echo.
echo C) Reinicie site IIS:
echo    - IIS Manager → Sites → painel.datasistemas.info
echo    - Stop → Start
echo.
echo D) Teste direto: http://127.0.0.1:5000
echo.
pause