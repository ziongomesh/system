# Script PowerShell para executar o Sistema CNH
Write-Host "===============================================" -ForegroundColor Cyan
Write-Host "        Sistema CNH - PowerShell Script" -ForegroundColor Cyan
Write-Host "===============================================" -ForegroundColor Cyan
Write-Host ""

# Verificar se está na pasta correta
if (!(Test-Path "package.json")) {
    Write-Host "ERRO: Execute este script na pasta raiz do projeto!" -ForegroundColor Red
    Write-Host "Certifique-se que existe o arquivo package.json" -ForegroundColor Red
    Read-Host "Pressione Enter para sair"
    exit 1
}

# Criar arquivo .env se não existir
if (!(Test-Path ".env")) {
    Write-Host "Criando arquivo .env com configurações padrão..." -ForegroundColor Yellow
    
    $envContent = @"
DB_TYPE=postgresql
DB_HOSTNAME=localhost
DB_USER=ventura
DB_PASSWORD=Al061176aa!@@
DB_DATABASE=cnh
DB_PORT=5432
DB_SSL=false
SERVER_PORT=5000
SERVER_HOST=localhost
NODE_ENV=development
"@
    
    $envContent | Out-File -FilePath ".env" -Encoding UTF8
    Write-Host "Arquivo .env criado!" -ForegroundColor Green
    Write-Host ""
}

# Verificar dependências
Write-Host "Verificando dependências..." -ForegroundColor Yellow
if (!(Test-Path "node_modules")) {
    Write-Host "Instalando dependências..." -ForegroundColor Yellow
    npm install
    if ($LASTEXITCODE -ne 0) {
        Write-Host "Erro ao instalar dependências!" -ForegroundColor Red
        Read-Host "Pressione Enter para sair"
        exit 1
    }
}

# Instalar tsx se não estiver disponível
try {
    npx tsx --version | Out-Null
    Write-Host "tsx disponível" -ForegroundColor Green
} catch {
    Write-Host "Instalando tsx..." -ForegroundColor Yellow
    npm install -g tsx
}

Write-Host ""
Write-Host "Iniciando servidor..." -ForegroundColor Green
Write-Host "Acesse: http://localhost:5000" -ForegroundColor Cyan
Write-Host "Pressione Ctrl+C para parar o servidor" -ForegroundColor Yellow
Write-Host ""

# Configurar variável de ambiente e executar
$env:NODE_ENV = "development"
npx tsx server/index.ts

Write-Host ""
Write-Host "Sistema encerrado." -ForegroundColor Yellow
Read-Host "Pressione Enter para sair"