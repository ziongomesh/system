@echo off
echo Instalando dependencias do sistema CNH...
npm install
if %errorlevel% neq 0 (
    echo Erro durante instalacao das dependencias!
    pause
    exit /b %errorlevel%
)
echo.
echo Dependencias instaladas com sucesso!
echo.
echo Para executar o sistema:
echo   - Modo desenvolvimento: dev.bat
echo   - Criar tabelas: db-push.bat
echo   - Modo producao: start.bat
echo.
pause