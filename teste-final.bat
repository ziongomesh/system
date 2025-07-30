@echo off
echo ============================================
echo     TESTE FINAL COMPLETO
echo ============================================
echo.

echo 1. Sistema CNH (porta 5000):
curl -s -o nul -w "CNH System: %%{http_code}" http://127.0.0.1:5000
echo.

echo 2. IIS Default (porta 80):
curl -s -o nul -w "IIS Default: %%{http_code}" http://127.0.0.1:80
echo.

echo 3. IIS com Host Header:
curl -s -o nul -w "IIS Host Header: %%{http_code}" -H "Host: painel.datasistemas.info" http://127.0.0.1:80
echo.

echo 4. Dominio local:
curl -s -o nul -w "Local Domain: %%{http_code}" http://painel.datasistemas.info
echo.

echo 5. Sites IIS ativos:
%systemroot%\system32\inetsrv\appcmd list site /state:Started

echo.
echo 6. Proxy ARR status:
%systemroot%\system32\inetsrv\appcmd list config -section:system.webServer/proxy

echo.
echo ============================================
echo     RESULTADO FINAL
echo ============================================
echo.
echo Se todos os testes retornarem 200:
echo ✓ Sistema funcionando localmente
echo.
echo Se dominio externo ainda nao funcionar:
echo - Aguarde propagacao DNS (5-10 min)
echo - Verifique firewall Windows porta 80
echo.
pause