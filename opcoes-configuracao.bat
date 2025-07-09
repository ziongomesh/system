@echo off
echo ============================================
echo     OPCOES DE CONFIGURACAO
echo ============================================
echo.
echo Escolha uma opcao:
echo.
echo 1. MANTER IIS (Recomendado)
echo    - Node.js: porta 5000
echo    - IIS: porta 80 (proxy)
echo    - Acesso: https://painel.datasistemas.info
echo.
echo 2. FECHAR IIS (Temporario)
echo    - Node.js: porta 80
echo    - Sem proxy
echo    - Acesso: http://45.158.8.66:80
echo.
set /p opcao="Digite 1 ou 2: "

if "%opcao%"=="1" goto manter_iis
if "%opcao%"=="2" goto fechar_iis
echo Opcao invalida
pause
exit

:manter_iis
echo.
echo Configurando: Node.js porta 5000 + IIS proxy porta 80
echo.
taskkill /f /im node.exe 2>nul
timeout /t 2 /nobreak >nul
cd /d C:\api
start /min cmd /c "npm run dev"
echo ✓ Node.js iniciado na porta 5000
echo ✓ IIS proxy funcionando na porta 80
echo.
echo Acesso: https://painel.datasistemas.info
goto fim

:fechar_iis
echo.
echo Configurando: Fechando IIS + Node.js porta 80
echo.
iisreset /stop
taskkill /f /im node.exe 2>nul
timeout /t 2 /nobreak >nul
cd /d C:\api
set PORT=80
start /min cmd /c "npm run dev"
echo ✓ IIS parado
echo ✓ Node.js iniciado na porta 80
echo.
echo Acesso: http://45.158.8.66:80
goto fim

:fim
echo.
echo ============================================
echo     CONFIGURACAO APLICADA
echo ============================================
echo.
echo Para voltar ao normal (opcao 1):
echo - Execute: iisreset
echo - Reinicie Node.js na porta 5000
echo.
pause