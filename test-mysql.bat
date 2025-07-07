@echo off
echo ===============================================
echo     Testando Conexao MySQL - CNH System
echo ===============================================
echo.

echo Criando tabelas no MySQL...
mysql -u ventura -pAl061176aa!@@ -h localhost < fix-mysql.sql

if %errorlevel% equ 0 (
    echo ✅ Tabelas criadas com sucesso!
    echo.
    echo Agora execute o sistema:
    echo export NODE_ENV=development ^&^& npx tsx server/index.ts
) else (
    echo ❌ Erro ao conectar no MySQL
    echo.
    echo Verifique se:
    echo - XAMPP está rodando
    echo - Usuario 'ventura' existe
    echo - Senha está correta: Al061176aa!@@
)

echo.
pause