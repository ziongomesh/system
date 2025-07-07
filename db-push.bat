@echo off
echo Criando/atualizando tabelas do banco de dados...
npx drizzle-kit push
if %errorlevel% neq 0 (
    echo Erro ao criar tabelas!
    pause
    exit /b %errorlevel%
)
echo.
echo Tabelas criadas/atualizadas com sucesso!
pause