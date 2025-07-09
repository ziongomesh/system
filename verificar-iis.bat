@echo off
echo ============================================
echo     VERIFICADOR IIS - CNH DATA SYSTEM
echo ============================================
echo.

echo 1. Verificando se IIS está instalado...
sc query W3SVC >nul 2>&1
if %errorLevel% == 0 (
    echo ✓ Serviço IIS encontrado
) else (
    echo ❌ IIS não está instalado
    echo Execute instalar-iis.bat primeiro
    pause
    exit /b 1
)

echo.
echo 2. Verificando se IIS está rodando...
sc query W3SVC | find "RUNNING" >nul 2>&1
if %errorLevel% == 0 (
    echo ✓ IIS está rodando
) else (
    echo ⚠️  IIS não está rodando, iniciando...
    net start W3SVC >nul 2>&1
    if %errorLevel% == 0 (
        echo ✓ IIS iniciado com sucesso
    ) else (
        echo ❌ Erro ao iniciar IIS
    )
)

echo.
echo 3. Testando página padrão do IIS...
echo Abrindo http://localhost no navegador...
start http://localhost

echo.
echo 4. Verificando módulos instalados...
echo Abra o IIS Manager para verificar:
echo - Windows + R → inetmgr
echo - Procure por: Application Request Routing
echo - Procure por: URL Rewrite

echo.
echo ============================================
echo     VERIFICAÇÃO CONCLUÍDA
echo ============================================
echo.
echo Se a página do IIS abriu no navegador, a instalação está OK!
echo.
pause