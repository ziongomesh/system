# Script completo para instalar IIS + ARR + URL Rewrite
# Execute como Administrador

Write-Host "============================================" -ForegroundColor Cyan
Write-Host "    INSTALANDO IIS + ARR + URL REWRITE" -ForegroundColor Cyan
Write-Host "============================================" -ForegroundColor Cyan
Write-Host ""

Write-Host "1. Instalando IIS..." -ForegroundColor Green
Enable-WindowsOptionalFeature -Online -FeatureName IIS-WebServerRole, IIS-WebServer, IIS-CommonHttpFeatures, IIS-HttpErrors, IIS-HttpRedirect, IIS-ApplicationDevelopment, IIS-NetFxExtensibility45, IIS-HealthAndDiagnostics, IIS-HttpLogging, IIS-Security, IIS-RequestFiltering, IIS-Performance, IIS-WebServerManagementTools, IIS-ManagementConsole, IIS-ASPNET45 -All

Write-Host "2. Baixando Application Request Routing..." -ForegroundColor Green
try {
    Invoke-WebRequest -Uri "https://download.microsoft.com/download/E/9/8/E9849D6A-020E-47E4-9FD0-A023E99B54EB/requestRouter_amd64.msi" -OutFile "$env:TEMP\ARR.msi"
    Write-Host "   ✓ Download concluído" -ForegroundColor Yellow
} catch {
    Write-Host "   ❌ Erro no download do ARR" -ForegroundColor Red
}

Write-Host "3. Instalando Application Request Routing..." -ForegroundColor Green
try {
    Start-Process msiexec.exe -Wait -ArgumentList "/i $env:TEMP\ARR.msi /quiet"
    Write-Host "   ✓ ARR instalado" -ForegroundColor Yellow
} catch {
    Write-Host "   ❌ Erro na instalação do ARR" -ForegroundColor Red
}

Write-Host "4. Baixando URL Rewrite Module..." -ForegroundColor Green
try {
    Invoke-WebRequest -Uri "https://download.microsoft.com/download/1/2/8/128E2E22-C1B9-44A4-BE2A-5859ED1D4592/rewrite_amd64_en-US.msi" -OutFile "$env:TEMP\URLRewrite.msi"
    Write-Host "   ✓ Download concluído" -ForegroundColor Yellow
} catch {
    Write-Host "   ❌ Erro no download do URL Rewrite" -ForegroundColor Red
}

Write-Host "5. Instalando URL Rewrite Module..." -ForegroundColor Green
try {
    Start-Process msiexec.exe -Wait -ArgumentList "/i $env:TEMP\URLRewrite.msi /quiet"
    Write-Host "   ✓ URL Rewrite instalado" -ForegroundColor Yellow
} catch {
    Write-Host "   ❌ Erro na instalação do URL Rewrite" -ForegroundColor Red
}

Write-Host "6. Limpando arquivos temporários..." -ForegroundColor Green
Remove-Item "$env:TEMP\ARR.msi" -Force -ErrorAction SilentlyContinue
Remove-Item "$env:TEMP\URLRewrite.msi" -Force -ErrorAction SilentlyContinue

Write-Host "7. Testando instalação..." -ForegroundColor Green
Start-Sleep -Seconds 2
try {
    Start-Process "http://localhost"
    Write-Host "   ✓ Página padrão do IIS aberta" -ForegroundColor Yellow
} catch {
    Write-Host "   ⚠️  Teste manual necessário" -ForegroundColor Yellow
}

Write-Host ""
Write-Host "============================================" -ForegroundColor Cyan
Write-Host "    INSTALAÇÃO CONCLUÍDA!" -ForegroundColor Cyan
Write-Host "============================================" -ForegroundColor Cyan
Write-Host ""
Write-Host "Próximos passos:" -ForegroundColor White
Write-Host "1. Abra o IIS Manager: Windows + R → inetmgr" -ForegroundColor Yellow
Write-Host "2. Configure o site para painel.datasistemas.info" -ForegroundColor Yellow
Write-Host "3. Configure DNS no Cloudflare" -ForegroundColor Yellow
Write-Host "4. Execute setup-domain.bat" -ForegroundColor Yellow
Write-Host ""
Read-Host "Pressione Enter para continuar..."