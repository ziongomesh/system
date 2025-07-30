@echo off
echo ============================================
echo     VERIFICANDO STATUS COMPLETO
echo ============================================
echo.

echo 1. Sistema CNH na porta 5000:
netstat -an | find ":5000" | find "LISTENING"
if %errorLevel% == 0 (
    echo ✓ Sistema rodando na porta 5000
) else (
    echo ❌ Sistema CNH NAO esta rodando
)

echo.
echo 2. Portas HTTP/HTTPS:
netstat -an | find ":80 " | find "LISTENING"
if %errorLevel% == 0 (
    echo ✓ Porta 80 ouvindo
) else (
    echo ❌ Porta 80 NAO esta ouvindo
)

netstat -an | find ":443" | find "LISTENING"
if %errorLevel% == 0 (
    echo ✓ Porta 443 ouvindo
) else (
    echo ❌ Porta 443 NAO esta ouvindo
)

echo.
echo 3. Sites IIS ativos:
%systemroot%\system32\inetsrv\appcmd list site

echo.
echo 4. Status do IIS:
sc query W3SVC | find "STATE"

echo.
echo 5. Testando conexoes:
echo.
echo 5a. Teste interno porta 5000:
curl -s -o nul -w "Status 5000: %%{http_code}" http://127.0.0.1:5000
echo.

echo 5b. Teste IIS porta 80:
curl -s -o nul -w "Status 80: %%{http_code}" http://127.0.0.1:80
echo.

echo 5c. Teste com Host header:
curl -s -o nul -w "Status Host: %%{http_code}" -H "Host: painel.datasistemas.info" http://127.0.0.1:80
echo.

echo.
echo ============================================
echo     DIAGNOSTICO COMPLETO
echo ============================================
pause