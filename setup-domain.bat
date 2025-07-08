@echo off
echo ================================================
echo    CNH SYSTEM - CONFIGURACAO DE DOMINIO
echo ================================================
echo.

echo 1. Verificando arquivo .env...
if exist .env (
    echo ✓ Arquivo .env encontrado
    echo ✓ Configuracoes de dominio ja aplicadas
) else (
    echo ❌ Arquivo .env nao encontrado
    echo Por favor, configure o arquivo .env com suas configuracoes
    pause
    exit /b 1
)

echo.
echo 2. Instalando dependencias...
call npm install

echo.
echo 3. Instalando PM2 globalmente...
call npm install -g pm2

echo.
echo 4. Criando diretorio de logs...
if not exist logs mkdir logs

echo.
echo 5. Compilando aplicacao...
call npm run build

echo.
echo 6. Iniciando aplicacao com PM2...
call pm2 start pm2.config.js --env production

echo.
echo 7. Salvando configuracao PM2...
call pm2 save
call pm2 startup

echo.
echo ================================================
echo    CONFIGURACAO CONCLUIDA!
echo ================================================
echo.
echo Proximos passos:
echo 1. Configure o IIS com proxy reverso
echo 2. Configure o DNS no Cloudflare
echo 3. Configure o SSL/TLS
echo.
echo Comandos uteis:
echo   pm2 status          - Ver status da aplicacao
echo   pm2 logs cnh-system - Ver logs
echo   pm2 restart cnh-system - Reiniciar aplicacao
echo   pm2 stop cnh-system    - Parar aplicacao
echo.
pause