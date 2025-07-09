@echo off
echo ============================================
echo     CONFIGURACAO SUBDOMINIO APENAS
echo     XAMPP no IP principal
echo     CNH no subdominio painel.datasistemas.info
echo ============================================
echo.

echo Verificando conflitos de porta...
echo.
echo Apache (XAMPP) deve estar na porta 80 (IP principal)
echo IIS sera configurado apenas para subdominio especifico
echo.

echo Verificando se sistema CNH esta rodando na porta 5000...
netstat -an | find ":5000" >nul 2>&1
if %errorLevel% == 0 (
    echo ✓ Sistema CNH rodando na porta 5000
) else (
    echo ❌ Sistema CNH NAO esta rodando!
    echo Execute: npm run dev
    pause
    exit /b 1
)

echo.
echo Criando estrutura para subdominio...
if not exist "C:\inetpub\wwwroot\painel" (
    mkdir "C:\inetpub\wwwroot\painel"
)

echo.
echo Copiando web.config para subdominio...
copy "web.config" "C:\inetpub\wwwroot\painel\"
echo ✓ web.config copiado para subdominio

echo.
echo ============================================
echo     CONFIGURACAO CONCLUIDA!
echo ============================================
echo.
echo IMPORTANTE: Configuracao manual no IIS Manager:
echo.
echo 1. Abra IIS Manager: Windows + R → inetmgr
echo.
echo 2. PARAR o site "Default Web Site" para evitar conflito:
echo    - Clique em "Default Web Site"
echo    - No painel direito → "Stop"
echo.
echo 3. Criar novo site APENAS para subdominio:
echo    - Botao direito em "Sites" → "Add Website"
echo    - Site name: painel.datasistemas.info
echo    - Physical path: C:\inetpub\wwwroot\painel
echo    - Port: 80
echo    - Host name: painel.datasistemas.info (OBRIGATORIO)
echo.
echo 4. Habilitar proxy ARR:
echo    - Clique no servidor (WIN-FT17PINBBK8)
echo    - "Application Request Routing Cache"
echo    - "Server Proxy Settings" → "Enable proxy"
echo.
echo 5. Testar:
echo    - Local: http://painel.datasistemas.info
echo    - Externo: https://painel.datasistemas.info
echo.
echo RESULTADO:
echo - IP da VPS: XAMPP/Apache (como esta)
echo - painel.datasistemas.info: Sistema CNH via IIS
echo.
pause