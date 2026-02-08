@echo off
echo ===============================================
echo       Instalacao do Sistema CNH
echo ===============================================
echo.

echo 1/3 Instalando dependencias do projeto...
npm install
if %errorlevel% neq 0 (
    echo Erro durante instalacao das dependencias!
    pause
    exit /b %errorlevel%
)

echo.
echo 2/3 Instalando tsx globalmente...
npm install -g tsx
if %errorlevel% neq 0 (
    echo AVISO: Erro ao instalar tsx globalmente.
    echo O sistema usara npx tsx automaticamente.
)

echo.
echo 3/3 Instalando cross-env...
npm install cross-env
if %errorlevel% neq 0 (
    echo AVISO: Erro ao instalar cross-env.
)

echo.
echo ✅ Instalacao concluida!
echo.
echo Proximos passos:
echo   1. db-push.bat    (criar tabelas do banco)
echo   2. dev.bat        (executar sistema)
echo   3. Acesse: http://localhost:3000
echo.
pause