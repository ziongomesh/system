@echo off
echo ========================================
echo    INSTALADOR SISTEMA CNH DIGITAL
echo ========================================
echo.
echo Verificando Node.js...
node --version
if %errorlevel% neq 0 (
    echo ERRO: Node.js nao encontrado!
    echo Por favor, instale o Node.js antes de continuar.
    pause
    exit /b 1
)
echo.
echo Instalando dependencias do projeto...
npm install
echo.
echo Criando arquivo .env se nao existir...
if not exist .env (
    copy .env.example .env
    echo Arquivo .env criado. Configure suas variaveis de ambiente.
) else (
    echo Arquivo .env ja existe.
)
echo.
echo ========================================
echo    INSTALACAO CONCLUIDA!
echo ========================================
echo.
echo Para iniciar o sistema, execute: start.bat
echo ou use: npm run dev
echo.
pause