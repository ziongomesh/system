@echo off
echo =====================================
echo CONFIGURACAO FIREWALL WINDOWS SERVER
echo DATA SYSTEM - PORTA 5000
echo =====================================

echo.
echo 1. Liberando porta 5000 entrada (TCP)...
netsh advfirewall firewall add rule name="DATA SYSTEM - Entrada TCP 5000" dir=in action=allow protocol=TCP localport=5000

echo.
echo 2. Liberando porta 5000 saida (TCP)...
netsh advfirewall firewall add rule name="DATA SYSTEM - Saida TCP 5000" dir=out action=allow protocol=TCP localport=5000

echo.
echo 3. Liberando Node.js atraves do firewall...
netsh advfirewall firewall add rule name="Node.js DATA SYSTEM" dir=in action=allow program="C:\Program Files\nodejs\node.exe"

echo.
echo 4. Verificando regras criadas...
netsh advfirewall firewall show rule name="DATA SYSTEM - Entrada TCP 5000"

echo.
echo =====================================
echo CONFIGURACAO CONCLUIDA!
echo =====================================
echo.
echo Teste agora: http://45.158.8.66:5000
echo.
pause