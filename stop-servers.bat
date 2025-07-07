@echo off
echo ===============================================
echo        Parando Servidores - Windows
echo ===============================================
echo.

echo Parando servidores Node.js na porta 5000...
for /f "tokens=5" %%a in ('netstat -aon ^| find ":5000" ^| find "LISTENING"') do (
    echo Parando processo %%a
    taskkill /F /PID %%a 2>nul
)

echo.
echo Parando todos os processos Node.js...
taskkill /F /IM node.exe 2>nul
taskkill /F /IM nodejs.exe 2>nul

echo.
echo Parando processos NPM/TSX...
taskkill /F /IM npm.exe 2>nul
taskkill /F /IM tsx.exe 2>nul

echo.
echo Verificando se ainda há processos na porta 5000...
netstat -aon | find ":5000"
if %errorlevel% equ 0 (
    echo Ainda há processos rodando na porta 5000
) else (
    echo Porta 5000 liberada!
)

echo.
echo Servidores parados!
pause