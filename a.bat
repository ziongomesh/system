@echo off
echo Limpando cache do npm...
call npm cache clean --force

echo Removendo build anterior...
if exist dist rmdir /s /q dist

echo Construindo cliente (Vite)...
set NODE_OPTIONS=--max-old-space-size=4096
call vite build

echo Construindo servidor (esbuild)...
REM Use a versão nativa do esbuild para Windows
if exist node_modules\.bin\esbuild.cmd (
    call node_modules\.bin\esbuild.cmd server/index.ts --platform=node --packages=external --bundle --format=esm --outdir=dist
) else (
    echo Erro: esbuild não encontrado!
    pause
    exit /b 1
)

echo Build completo!
pause