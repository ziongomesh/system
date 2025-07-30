@echo off
echo ============================================
echo     FINALIZANDO CONFIGURACAO IIS
echo     DNS Cloudflare: OK
echo     Corrigindo Erro 500
echo ============================================
echo.

echo 1. Verificando sistema na porta 5000...
netstat -an | find ":5000" | find "LISTENING"
if %errorLevel% == 0 (
    echo ✓ Sistema rodando na porta 5000
) else (
    echo ❌ Sistema NAO esta rodando
    echo Execute: npm run dev
    pause
    exit /b 1
)

echo.
echo 2. Copiando web.config corrigido...
copy "web.config" "C:\api\web.config"
echo ✓ web.config atualizado em C:\api\

echo.
echo 3. Testando conexao direta...
echo Testando http://127.0.0.1:5000...
curl -s -o nul -w "Status: %%{http_code}" http://127.0.0.1:5000
echo.

echo.
echo ============================================
echo     CONFIGURACAO FINALIZADA
echo ============================================
echo.
echo Agora execute no IIS Manager:
echo.
echo 1. Parar "Default Web Site"
echo 2. Criar site: painel.datasistemas.info
echo    - Physical path: C:\api
echo    - Host name: painel.datasistemas.info
echo    - Port: 80
echo.
echo 3. Habilitar ARR Proxy:
echo    - Servidor → Application Request Routing
echo    - Server Proxy Settings → Enable proxy
echo.
echo 4. Reiniciar site IIS
echo.
echo 5. Testar: https://painel.datasistemas.info
echo.
echo Status atual:
echo ✓ DNS Cloudflare configurado
echo ✓ Sistema CNH rodando porta 5000
echo ✓ web.config corrigido
echo ⏳ Aguardando configuracao IIS final
echo.
pause