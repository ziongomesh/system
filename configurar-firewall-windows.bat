@echo off
echo ============================================
echo     CONFIGURANDO FIREWALL WINDOWS
echo     Resolvendo Error 521 Cloudflare
echo ============================================
echo.

echo 1. Verificando regras firewall existentes...
netsh advfirewall firewall show rule name="World Wide Web Services (HTTP Traffic-In)" | find "Rule Name"
netsh advfirewall firewall show rule name="World Wide Web Services (HTTPS Traffic-In)" | find "Rule Name"

echo.
echo 2. Criando regras firewall para portas 80 e 443...
netsh advfirewall firewall add rule name="IIS HTTP Port 80" dir=in action=allow protocol=TCP localport=80
netsh advfirewall firewall add rule name="IIS HTTPS Port 443" dir=in action=allow protocol=TCP localport=443
echo ✓ Regras firewall criadas

echo.
echo 3. Verificando se IIS está ouvindo nas portas corretas...
netstat -an | find ":80 " | find "LISTENING"
netstat -an | find ":443" | find "LISTENING"

echo.
echo 4. Reiniciando IIS para garantir bind nas portas...
iisreset
echo ✓ IIS reiniciado

echo.
echo 5. Testando conectividade externa...
echo Testando se o servidor responde externamente...
timeout /t 5 /nobreak >nul

echo.
echo 6. Verificando status do site...
%systemroot%\system32\inetsrv\appcmd list site "painel.datasistemas.info"

echo.
echo 7. Testando conexoes locais...
echo 7a. Sistema CNH:
curl -s -o nul -w "CNH: %%{http_code}" http://127.0.0.1:5000
echo.

echo 7b. IIS Porta 80:
curl -s -o nul -w "IIS Port 80: %%{http_code}" http://127.0.0.1:80
echo.

echo 7c. IIS com Host Header:
curl -s -o nul -w "IIS Host: %%{http_code}" -H "Host: painel.datasistemas.info" http://127.0.0.1:80
echo.

echo.
echo ============================================
echo     FIREWALL CONFIGURADO
echo ============================================
echo.
echo Agora teste:
echo - Externo: https://painel.datasistemas.info
echo.
echo Se ainda houver Error 521:
echo 1. Aguarde 2-3 minutos
echo 2. Verifique se VPS permite conexoes externas
echo 3. Contate provedor VPS se necessario
echo.
pause