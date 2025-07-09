@echo off
echo ============================================
echo     CONFIGURACAO FINAL - PAINEL.DATASISTEMAS.INFO
echo ============================================
echo.

echo Verificando se IIS esta rodando...
sc query W3SVC | find "RUNNING" >nul 2>&1
if %errorLevel% == 0 (
    echo ✓ IIS esta rodando
) else (
    echo ⚠️  Iniciando IIS...
    net start W3SVC
)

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
echo Copiando web.config para pasta do IIS...
if exist "C:\inetpub\wwwroot\web.config" (
    del "C:\inetpub\wwwroot\web.config"
)
copy "web.config" "C:\inetpub\wwwroot\"
echo ✓ web.config copiado

echo.
echo Criando pasta do site se nao existir...
if not exist "C:\inetpub\wwwroot\painel" (
    mkdir "C:\inetpub\wwwroot\painel"
)
copy "web.config" "C:\inetpub\wwwroot\painel\"
echo ✓ Estrutura de pastas criada

echo.
echo ============================================
echo     CONFIGURACAO CONCLUIDA!
echo ============================================
echo.
echo Proximos passos MANUAIS no IIS Manager:
echo.
echo 1. Abra IIS Manager: Windows + R → inetmgr
echo 2. Clique com botao direito em "Sites" → "Add Website"
echo 3. Preencha:
echo    - Site name: painel.datasistemas.info
echo    - Physical path: C:\inetpub\wwwroot\painel
echo    - Host name: painel.datasistemas.info
echo    - Port: 80
echo.
echo 4. Clique no servidor (WIN-FT17PINBBK8)
echo 5. Procure "Application Request Routing Cache"
echo 6. Clique "Server Proxy Settings"
echo 7. Marque "Enable proxy"
echo 8. Clique "Apply"
echo.
echo 9. Teste: http://painel.datasistemas.info
echo.
pause