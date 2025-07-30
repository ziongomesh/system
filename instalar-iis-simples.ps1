# Script simplificado para instalar IIS
# Execute como Administrador

Write-Host "============================================" -ForegroundColor Cyan
Write-Host "    INSTALANDO IIS - VERSAO SIMPLES" -ForegroundColor Cyan
Write-Host "============================================" -ForegroundColor Cyan

Write-Host ""
Write-Host "1. Instalando IIS..." -ForegroundColor Green
dism /online /enable-feature /featurename:IIS-WebServerRole /all /norestart
dism /online /enable-feature /featurename:IIS-WebServer /all /norestart
dism /online /enable-feature /featurename:IIS-CommonHttpFeatures /all /norestart
dism /online /enable-feature /featurename:IIS-HttpErrors /all /norestart
dism /online /enable-feature /featurename:IIS-HttpRedirect /all /norestart
dism /online /enable-feature /featurename:IIS-ApplicationDevelopment /all /norestart
dism /online /enable-feature /featurename:IIS-NetFxExtensibility45 /all /norestart
dism /online /enable-feature /featurename:IIS-HealthAndDiagnostics /all /norestart
dism /online /enable-feature /featurename:IIS-HttpLogging /all /norestart
dism /online /enable-feature /featurename:IIS-Security /all /norestart
dism /online /enable-feature /featurename:IIS-RequestFiltering /all /norestart
dism /online /enable-feature /featurename:IIS-Performance /all /norestart
dism /online /enable-feature /featurename:IIS-WebServerManagementTools /all /norestart
dism /online /enable-feature /featurename:IIS-ManagementConsole /all /norestart
dism /online /enable-feature /featurename:IIS-ASPNET45 /all /norestart

Write-Host ""
Write-Host "2. Iniciando servico IIS..." -ForegroundColor Green
net start W3SVC

Write-Host ""
Write-Host "3. Testando IIS..." -ForegroundColor Green
Start-Sleep -Seconds 3
start http://localhost

Write-Host ""
Write-Host "============================================" -ForegroundColor Cyan
Write-Host "    IIS INSTALADO!" -ForegroundColor Cyan
Write-Host "============================================" -ForegroundColor Cyan
Write-Host ""
Write-Host "IMPORTANTE:" -ForegroundColor Yellow
Write-Host "1. Uma pagina do IIS deve ter aberto no navegador" -ForegroundColor White
Write-Host "2. Instale manualmente ARR e URL Rewrite:" -ForegroundColor White
Write-Host "   - ARR: https://www.iis.net/downloads/microsoft/application-request-routing" -ForegroundColor Gray
Write-Host "   - URL Rewrite: https://www.iis.net/downloads/microsoft/url-rewrite" -ForegroundColor Gray
Write-Host ""
Write-Host "3. Abra IIS Manager: Windows + R → inetmgr" -ForegroundColor White
Write-Host ""
Read-Host "Pressione Enter para continuar"