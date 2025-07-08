@echo off
cls
echo ================================================
echo    CNH SYSTEM - CONFIGURACAO DE DOMINIO
echo ================================================
echo.

echo Por favor, insira as informacoes do seu dominio:
echo.

set /p "DOMAIN_NAME=Digite seu dominio (ex: meudominio.com): "
set /p "SUBDOMAIN=Digite o subdominio (ex: cnh): "

echo.
echo Configurando dominio: https://%SUBDOMAIN%.%DOMAIN_NAME%
echo.

echo # Configuracao do Dominio Personalizado > .env
echo DOMAIN_URL=https://%SUBDOMAIN%.%DOMAIN_NAME% >> .env
echo QR_BASE_URL=https://%SUBDOMAIN%.%DOMAIN_NAME% >> .env
echo. >> .env

echo # Configuracao do Servidor >> .env
echo SERVER_PORT=5000 >> .env
echo SERVER_HOST=0.0.0.0 >> .env
echo NODE_ENV=production >> .env
echo. >> .env

echo # Configuracao do Banco de Dados MySQL >> .env
echo DB_TYPE=mysql >> .env
echo DB_HOSTNAME=localhost >> .env
echo DB_USER=ventura >> .env
echo DB_PASSWORD=Al061176aa!@@ >> .env
echo DB_DATABASE=cnh >> .env
echo DB_PORT=3306 >> .env
echo DB_SSL=false >> .env
echo. >> .env

echo # Configuracao Cloudflare >> .env
echo VITE_CLOUDFLARE_TURNSTILE_SITE_KEY=${CLOUDFLARE_TURNSTILE_SITE_KEY} >> .env

echo.
echo ✓ Arquivo .env configurado com sucesso!
echo.
echo Configuracoes aplicadas:
echo   Domain URL: https://%SUBDOMAIN%.%DOMAIN_NAME%
echo   QR Base URL: https://%SUBDOMAIN%.%DOMAIN_NAME%
echo   Server Port: 5000
echo   Database: MySQL localhost
echo.
echo Agora execute: setup-domain.bat
pause