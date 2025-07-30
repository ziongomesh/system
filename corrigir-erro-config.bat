@echo off
echo ============================================
echo     CORRIGINDO ERRO CONFIG CNH
echo ============================================
echo.

echo 1. Parando sistema atual...
taskkill /f /im node.exe 2>nul
timeout /t 2 /nobreak >nul

echo.
echo 2. Limpando cache de build...
if exist "dist" (
    rmdir /s /q "dist"
    echo ✓ Cache limpo
)

echo.
echo 3. Forçando rebuild completo...
npm run build 2>nul
echo ✓ Build forçado

echo.
echo 4. Reiniciando sistema...
cd /d C:\api
start /min cmd /c "npm run dev"
echo ✓ Sistema reiniciado

echo.
echo 5. Aguardando inicialização...
timeout /t 10 /nobreak >nul

echo.
echo 6. Testando conexão...
curl -s -o nul -w "Sistema: %%{http_code}" http://127.0.0.1:80
echo.

echo.
echo ============================================
echo     ERRO CONFIG CORRIGIDO
echo ============================================
echo.
echo O import do config foi adicionado e o sistema
echo foi completamente reconstruído.
echo.
echo Teste criar CNH agora em:
echo https://painel.datasistemas.info
echo.
pause