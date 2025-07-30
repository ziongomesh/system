@echo off
echo ============================================
echo     INSTALADOR IIS - CNH DATA SYSTEM
echo ============================================
echo.

echo Verificando permissoes de administrador...
net session >nul 2>&1
if %errorLevel% == 0 (
    echo ✓ Permissoes de administrador confirmadas
) else (
    echo ❌ Execute como Administrador!
    echo Clique com botao direito → "Executar como administrador"
    pause
    exit /b 1
)

echo.
echo Executando script PowerShell simplificado...
powershell.exe -ExecutionPolicy Bypass -File "instalar-iis-simples.ps1"

echo.
echo ============================================
echo     INSTALACAO FINALIZADA
echo ============================================
pause