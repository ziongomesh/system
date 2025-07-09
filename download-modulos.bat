@echo off
echo ============================================
echo     DOWNLOAD ARR E URL REWRITE
echo ============================================
echo.

echo Baixando Application Request Routing...
curl -L -o ARR.msi "https://download.microsoft.com/download/E/9/8/E9849D6A-020E-47E4-9FD0-A023E99B54EB/requestRouter_amd64.msi"

echo.
echo Baixando URL Rewrite Module...
curl -L -o URLRewrite.msi "https://download.microsoft.com/download/1/2/8/128E2E22-C1B9-44A4-BE2A-5859ED1D4592/rewrite_amd64_en-US.msi"

echo.
echo Instalando ARR...
msiexec /i ARR.msi /quiet

echo.
echo Instalando URL Rewrite...
msiexec /i URLRewrite.msi /quiet

echo.
echo Limpando arquivos...
del ARR.msi
del URLRewrite.msi

echo.
echo ============================================
echo     MODULOS INSTALADOS!
echo ============================================
echo.
echo Agora abra o IIS Manager: Windows + R → inetmgr
echo Verifique se aparecem os modulos ARR e URL Rewrite
pause