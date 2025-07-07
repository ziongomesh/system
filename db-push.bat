@echo off
echo ===============================================
echo      Configuracao do Banco de Dados CNH
echo ===============================================
echo.

if not exist .env (
    echo ERRO: Arquivo .env nao encontrado!
    echo Execute install.bat primeiro ou crie o arquivo .env
    pause
    exit /b 1
)

echo Lendo configuracoes do arquivo .env...
echo.
echo Criando/atualizando tabelas do banco de dados...
npx drizzle-kit push

if %errorlevel% neq 0 (
    echo.
    echo ❌ ERRO ao criar tabelas!
    echo.
    echo Possiveis causas:
    echo - PostgreSQL nao esta rodando
    echo - Credenciais incorretas no .env
    echo - Banco 'cnh' nao existe
    echo.
    echo Solucoes:
    echo 1. Inicie o PostgreSQL
    echo 2. Crie o banco: CREATE DATABASE cnh;
    echo 3. Verifique usuario/senha no .env
    echo.
    pause
    exit /b %errorlevel%
)

echo.
echo ✅ Tabelas criadas/atualizadas com sucesso!
echo.
echo Proximo passo: Execute dev.bat para iniciar o sistema
pause