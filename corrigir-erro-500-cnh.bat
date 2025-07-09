@echo off
echo ============================================
echo     CORRIGINDO ERRO 500 AO CRIAR CNH
echo ============================================
echo.

echo 1. Verificando se Node.js esta na porta 5000...
netstat -an | find ":5000" | find "LISTENING"
if %errorLevel% == 0 (
    echo ✓ Node.js rodando na porta 5000
) else (
    echo ❌ Node.js NAO esta na porta 5000
    echo Execute: npm run dev
)

echo.
echo 2. Verificando se IIS esta na porta 80...
netstat -an | find ":80 " | find "LISTENING"
if %errorLevel% == 0 (
    echo ✓ IIS rodando na porta 80
) else (
    echo ❌ IIS NAO esta na porta 80
)

echo.
echo 3. Parando possiveis conflitos de porta...
taskkill /f /im node.exe 2>nul
echo Aguardando 3 segundos...
timeout /t 3 /nobreak >nul

echo.
echo 4. Reiniciando Node.js na porta 5000...
cd /d C:\api
start /min cmd /c "npm run dev"
echo Aguardando Node.js iniciar...
timeout /t 5 /nobreak >nul

echo.
echo 5. Verificando se Node.js voltou...
netstat -an | find ":5000" | find "LISTENING"
if %errorLevel% == 0 (
    echo ✓ Node.js voltou na porta 5000
) else (
    echo ❌ Node.js NAO voltou - inicie manualmente
)

echo.
echo 6. Testando sistema CNH...
curl -s -o nul -w "CNH Test: %%{http_code}" http://127.0.0.1:5000
echo.

echo.
echo 7. Testando proxy IIS...
curl -s -o nul -w "IIS Proxy: %%{http_code}" -H "Host: painel.datasistemas.info" http://127.0.0.1:80
echo.

echo.
echo ============================================
echo     CORRECAO APLICADA
echo ============================================
echo.
echo REGRA IMPORTANTE:
echo - Node.js CNH: porta 5000 (sempre)
echo - IIS Proxy: porta 80 (redireciona para 5000)
echo - NUNCA rode Node.js na porta 80
echo.
echo Agora teste criar CNH em:
echo https://painel.datasistemas.info
echo.
pause