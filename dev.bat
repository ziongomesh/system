@echo off
echo ===============================================
echo        Sistema CNH - Modo Desenvolvimento
echo ===============================================
echo.
echo Verificando configuracoes...

if not exist .env (
    echo AVISO: Arquivo .env nao encontrado!
    echo Criando arquivo .env com configuracoes padrao...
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
    echo.
    echo Arquivo .env criado!
    echo.
)

echo Iniciando servidor...
echo Acesse: http://localhost:5000
echo.
set NODE_ENV=development

echo Verificando dependencias...
where tsx >nul 2>&1
if %errorlevel% neq 0 (
    echo tsx nao encontrado, usando npx...
    npx tsx server/index.ts
) else (
    tsx server/index.ts
)

echo.
echo Sistema encerrado.
pause