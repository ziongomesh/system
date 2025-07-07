@echo off
echo Construindo e iniciando sistema CNH...
call npm run build
if %errorlevel% neq 0 (
    echo Erro durante o build!
    pause
    exit /b %errorlevel%
)
set NODE_ENV=production
node dist/index.js