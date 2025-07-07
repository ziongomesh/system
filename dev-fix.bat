@echo off
echo ===============================================
echo     Sistema CNH - Corrigindo Dependencias
echo ===============================================
echo.

echo Instalando tsx globalmente...
npm install -g tsx

if %errorlevel% neq 0 (
    echo Erro ao instalar tsx globalmente.
    echo Tentando com npx...
    echo.
)

echo.
echo Executando sistema...
echo Acesse: http://localhost:5000
echo.

if not exist .env (
    echo Criando arquivo .env...
    echo DB_TYPE=postgresql > .env
    echo DB_HOSTNAME=localhost >> .env
    echo DB_USER=ventura >> .env
    echo DB_PASSWORD=Al061176aa!@@ >> .env
    echo DB_DATABASE=cnh >> .env
    echo DB_PORT=5432 >> .env
    echo DB_SSL=false >> .env
    echo SERVER_PORT=5000 >> .env
    echo SERVER_HOST=localhost >> .env
    echo NODE_ENV=development >> .env
)

set NODE_ENV=development
npx tsx server/index.ts

pause