@echo off
echo ============================================
echo     TESTE CONECTIVIDADE EXTERNA
echo ============================================
echo.

echo 1. Verificando IP externo do servidor...
curl -s ipinfo.io/ip
echo.

echo 2. Testando se portas estao abertas externamente...
echo Testando porta 80 externa...
telnet 45.158.8.66 80 2>nul
echo.

echo 3. Verificando configuracao de rede...
ipconfig | find "IPv4"

echo.
echo 4. Testando DNS local...
nslookup painel.datasistemas.info 8.8.8.8

echo.
echo 5. Verificando se IIS responde no IP externo...
curl -s -o nul -w "IP Externo: %%{http_code}" -H "Host: painel.datasistemas.info" http://45.158.8.66:80
echo.

echo 6. Listando todas as conexoes ativas...
netstat -an | find ":80"
netstat -an | find ":443"

echo.
echo ============================================
echo     DIAGNOSTICO COMPLETO
echo ============================================
echo.
echo Se IP externo = 45.158.8.66: ✓ Correto
echo Se DNS resolve: ✓ Correto  
echo Se porta 80 responde: ✓ Problema resolvido
echo Se porta 80 NAO responde: ❌ Problema VPS/Firewall
echo.
pause