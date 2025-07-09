# Script corrigido para instalar IIS + ARR + URL Rewrite
# Execute como Administrador

Write-Host "============================================" -ForegroundColor Cyan
Write-Host "    INSTALANDO IIS + ARR + URL REWRITE" -ForegroundColor Cyan
Write-Host "============================================" -ForegroundColor Cyan
Write-Host ""

Write-Host "1. Instalando IIS..." -ForegroundColor Green
try {
    $features = @(
        "IIS-WebServerRole",
        "IIS-WebServer",
        "IIS-CommonHttpFeatures",
        "IIS-HttpErrors",
        "IIS-HttpRedirect",
        "IIS-ApplicationDevelopment",
        "IIS-NetFxExtensibility45",
        "IIS-HealthAndDiagnostics",
        "IIS-HttpLogging",
        "IIS-Security",
        "IIS-RequestFiltering",
        "IIS-Performance",
        "IIS-WebServerManagementTools",
        "IIS-ManagementConsole",
        "IIS-ASPNET45"
    )
    
    foreach ($feature in $features) {
        Enable-WindowsOptionalFeature -Online -FeatureName $feature -All -NoRestart
    }
    Write-Host "   ✓ IIS instalado com sucesso" -ForegroundColor Yellow
} catch {
    Write-Host "   ❌ Erro na instalação do IIS: $($_.Exception.Message)" -ForegroundColor Red
}

Write-Host ""
Write-Host "2. Baixando Application Request Routing..." -ForegroundColor Green
$arrUrl = "https://download.microsoft.com/download/E/9/8/E9849D6A-020E-47E4-9FD0-A023E99B54EB/requestRouter_amd64.msi"
$arrPath = "$env:TEMP\ARR.msi"

try {
    if (Test-Path $arrPath) {
        Remove-Item $arrPath -Force
    }
    [Net.ServicePointManager]::SecurityProtocol = [Net.SecurityProtocolType]::Tls12
    Invoke-WebRequest -Uri $arrUrl -OutFile $arrPath -UseBasicParsing
    Write-Host "   ✓ Download concluído" -ForegroundColor Yellow
} catch {
    Write-Host "   ❌ Erro no download do ARR: $($_.Exception.Message)" -ForegroundColor Red
}

Write-Host ""
Write-Host "3. Instalando Application Request Routing..." -ForegroundColor Green
try {
    if (Test-Path $arrPath) {
        $process = Start-Process -FilePath "msiexec.exe" -ArgumentList "/i `"$arrPath`" /quiet /norestart" -Wait -PassThru
        if ($process.ExitCode -eq 0) {
            Write-Host "   ✓ ARR instalado" -ForegroundColor Yellow
        } else {
            Write-Host "   ⚠️  ARR pode já estar instalado ou erro na instalação" -ForegroundColor Yellow
        }
    } else {
        Write-Host "   ❌ Arquivo ARR não encontrado" -ForegroundColor Red
    }
} catch {
    Write-Host "   ❌ Erro na instalação do ARR: $($_.Exception.Message)" -ForegroundColor Red
}

Write-Host ""
Write-Host "4. Baixando URL Rewrite Module..." -ForegroundColor Green
$rewriteUrl = "https://download.microsoft.com/download/1/2/8/128E2E22-C1B9-44A4-BE2A-5859ED1D4592/rewrite_amd64_en-US.msi"
$rewritePath = "$env:TEMP\URLRewrite.msi"

try {
    if (Test-Path $rewritePath) {
        Remove-Item $rewritePath -Force
    }
    [Net.ServicePointManager]::SecurityProtocol = [Net.SecurityProtocolType]::Tls12
    Invoke-WebRequest -Uri $rewriteUrl -OutFile $rewritePath -UseBasicParsing
    Write-Host "   ✓ Download concluído" -ForegroundColor Yellow
} catch {
    Write-Host "   ❌ Erro no download do URL Rewrite: $($_.Exception.Message)" -ForegroundColor Red
}

Write-Host ""
Write-Host "5. Instalando URL Rewrite Module..." -ForegroundColor Green
try {
    if (Test-Path $rewritePath) {
        $process = Start-Process -FilePath "msiexec.exe" -ArgumentList "/i `"$rewritePath`" /quiet /norestart" -Wait -PassThru
        if ($process.ExitCode -eq 0) {
            Write-Host "   ✓ URL Rewrite instalado" -ForegroundColor Yellow
        } else {
            Write-Host "   ⚠️  URL Rewrite pode já estar instalado ou erro na instalação" -ForegroundColor Yellow
        }
    } else {
        Write-Host "   ❌ Arquivo URL Rewrite não encontrado" -ForegroundColor Red
    }
} catch {
    Write-Host "   ❌ Erro na instalação do URL Rewrite: $($_.Exception.Message)" -ForegroundColor Red
}

Write-Host ""
Write-Host "6. Limpando arquivos temporários..." -ForegroundColor Green
if (Test-Path $arrPath) {
    Remove-Item $arrPath -Force -ErrorAction SilentlyContinue
}
if (Test-Path $rewritePath) {
    Remove-Item $rewritePath -Force -ErrorAction SilentlyContinue
}
Write-Host "   ✓ Arquivos temporários removidos" -ForegroundColor Yellow

Write-Host ""
Write-Host "7. Iniciando serviço IIS..." -ForegroundColor Green
try {
    Start-Service -Name "W3SVC" -ErrorAction SilentlyContinue
    Write-Host "   ✓ Serviço IIS iniciado" -ForegroundColor Yellow
} catch {
    Write-Host "   ⚠️  Serviço IIS pode já estar em execução" -ForegroundColor Yellow
}

Write-Host ""
Write-Host "8. Testando instalação..." -ForegroundColor Green
Start-Sleep -Seconds 3
try {
    $response = Invoke-WebRequest -Uri "http://localhost" -UseBasicParsing -TimeoutSec 10
    if ($response.StatusCode -eq 200) {
        Write-Host "   ✓ IIS respondendo corretamente" -ForegroundColor Yellow
        Start-Process "http://localhost"
    } else {
        Write-Host "   ⚠️  IIS instalado, mas teste manual necessário" -ForegroundColor Yellow
    }
} catch {
    Write-Host "   ⚠️  Teste manual necessário - acesse http://localhost" -ForegroundColor Yellow
}

Write-Host ""
Write-Host "============================================" -ForegroundColor Cyan
Write-Host "    INSTALAÇÃO CONCLUÍDA!" -ForegroundColor Cyan
Write-Host "============================================" -ForegroundColor Cyan
Write-Host ""
Write-Host "Verificação rápida:" -ForegroundColor White
Write-Host "1. Acesse http://localhost no navegador" -ForegroundColor Yellow
Write-Host "2. Deve aparecer a página padrão do IIS" -ForegroundColor Yellow
Write-Host ""
Write-Host "Próximos passos:" -ForegroundColor White
Write-Host "1. Abra o IIS Manager: Windows + R → inetmgr" -ForegroundColor Yellow
Write-Host "2. Verifique se ARR e URL Rewrite estão instalados" -ForegroundColor Yellow
Write-Host "3. Configure o site para painel.datasistemas.info" -ForegroundColor Yellow
Write-Host "4. Configure DNS no Cloudflare" -ForegroundColor Yellow
Write-Host "5. Execute setup-domain.bat" -ForegroundColor Yellow
Write-Host ""
Write-Host "Pressione Enter para continuar..."
$null = Read-Host