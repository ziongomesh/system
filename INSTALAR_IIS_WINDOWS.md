# 🛠️ Como Instalar IIS no Windows Server

## Método 1: Via Interface Gráfica (Mais Fácil)

### Passo 1: Abrir Server Manager
1. Pressione `Windows + R`
2. Digite `ServerManager.exe` e pressione Enter
3. Ou clique no ícone do Server Manager na barra de tarefas

### Passo 2: Adicionar Funções e Recursos
1. No Server Manager, clique em **"Add roles and features"**
2. Clique **"Next"** até chegar em **"Server Roles"**
3. Marque **"Web Server (IIS)"**
4. Uma janela aparecerá perguntando sobre ferramentas de gerenciamento
5. Clique **"Add Features"**
6. Clique **"Next"** até **"Role Services"**

### Passo 3: Selecionar Componentes Necessários
Marque os seguintes itens:

**Web Server:**
- ✅ Common HTTP Features
  - ✅ Default Document
  - ✅ Directory Browsing
  - ✅ HTTP Errors
  - ✅ HTTP Redirection
  - ✅ Static Content

**Application Development:**
- ✅ .NET Extensibility 4.8
- ✅ ASP.NET 4.8
- ✅ ISAPI Extensions
- ✅ ISAPI Filters

**Health and Diagnostics:**
- ✅ HTTP Logging
- ✅ Request Monitor

**Security:**
- ✅ Request Filtering

**Performance:**
- ✅ Static Content Compression

**Management Tools:**
- ✅ IIS Management Console
- ✅ IIS Management Scripts and Tools

### Passo 4: Instalar
1. Clique **"Next"** até o final
2. Clique **"Install"**
3. Aguarde a instalação (pode demorar alguns minutos)
4. Clique **"Close"** quando terminar

## Método 2: Via PowerShell (Mais Rápido)

Abra PowerShell como Administrador e execute:

```powershell
# Instalar IIS com componentes essenciais
Enable-WindowsOptionalFeature -Online -FeatureName IIS-WebServerRole, IIS-WebServer, IIS-CommonHttpFeatures, IIS-HttpErrors, IIS-HttpRedirect, IIS-ApplicationDevelopment, IIS-NetFxExtensibility45, IIS-HealthAndDiagnostics, IIS-HttpLogging, IIS-Security, IIS-RequestFiltering, IIS-Performance, IIS-WebServerManagementTools, IIS-ManagementConsole, IIS-IIS6ManagementCompatibility, IIS-Metabase, IIS-ASPNET45 -All

# Verificar se foi instalado
Get-WindowsOptionalFeature -Online -FeatureName IIS-WebServerRole
```

## Passo 5: Instalar Application Request Routing (ARR)

### Download e Instalação:
1. Acesse: https://www.iis.net/downloads/microsoft/application-request-routing
2. Baixe a versão mais recente
3. Execute o instalador como Administrador
4. Siga o assistente de instalação

### Ou via PowerShell:
```powershell
# Baixar ARR
Invoke-WebRequest -Uri "https://download.microsoft.com/download/E/9/8/E9849D6A-020E-47E4-9FD0-A023E99B54EB/requestRouter_amd64.msi" -OutFile "ARR.msi"

# Instalar ARR
msiexec /i ARR.msi /quiet
```

## Passo 6: Instalar URL Rewrite Module

### Download e Instalação:
1. Acesse: https://www.iis.net/downloads/microsoft/url-rewrite
2. Baixe a versão mais recente
3. Execute o instalador como Administrador

### Ou via PowerShell:
```powershell
# Baixar URL Rewrite
Invoke-WebRequest -Uri "https://download.microsoft.com/download/1/2/8/128E2E22-C1B9-44A4-BE2A-5859ED1D4592/rewrite_amd64_en-US.msi" -OutFile "URLRewrite.msi"

# Instalar URL Rewrite
msiexec /i URLRewrite.msi /quiet
```

## Verificação da Instalação

### 1. Testar IIS:
1. Abra o navegador
2. Acesse: `http://localhost`
3. Deve aparecer a página padrão do IIS

### 2. Abrir IIS Manager:
1. Pressione `Windows + R`
2. Digite `inetmgr` e pressione Enter
3. O IIS Manager deve abrir

### 3. Verificar ARR e URL Rewrite:
1. No IIS Manager, clique no servidor (nível raiz)
2. Deve aparecer os ícones:
   - **Application Request Routing Cache**
   - **URL Rewrite**

## Script Completo de Instalação

Salve este script como `instalar-iis.ps1` e execute como Administrador:

```powershell
# Script completo para instalar IIS + ARR + URL Rewrite

Write-Host "Instalando IIS..." -ForegroundColor Green
Enable-WindowsOptionalFeature -Online -FeatureName IIS-WebServerRole, IIS-WebServer, IIS-CommonHttpFeatures, IIS-HttpErrors, IIS-HttpRedirect, IIS-ApplicationDevelopment, IIS-NetFxExtensibility45, IIS-HealthAndDiagnostics, IIS-HttpLogging, IIS-Security, IIS-RequestFiltering, IIS-Performance, IIS-WebServerManagementTools, IIS-ManagementConsole, IIS-ASPNET45 -All

Write-Host "Baixando Application Request Routing..." -ForegroundColor Green
Invoke-WebRequest -Uri "https://download.microsoft.com/download/E/9/8/E9849D6A-020E-47E4-9FD0-A023E99B54EB/requestRouter_amd64.msi" -OutFile "$env:TEMP\ARR.msi"

Write-Host "Instalando Application Request Routing..." -ForegroundColor Green
Start-Process msiexec.exe -Wait -ArgumentList "/i $env:TEMP\ARR.msi /quiet"

Write-Host "Baixando URL Rewrite Module..." -ForegroundColor Green
Invoke-WebRequest -Uri "https://download.microsoft.com/download/1/2/8/128E2E22-C1B9-44A4-BE2A-5859ED1D4592/rewrite_amd64_en-US.msi" -OutFile "$env:TEMP\URLRewrite.msi"

Write-Host "Instalando URL Rewrite Module..." -ForegroundColor Green
Start-Process msiexec.exe -Wait -ArgumentList "/i $env:TEMP\URLRewrite.msi /quiet"

Write-Host "Limpando arquivos temporários..." -ForegroundColor Green
Remove-Item "$env:TEMP\ARR.msi" -Force
Remove-Item "$env:TEMP\URLRewrite.msi" -Force

Write-Host "Testando instalação..." -ForegroundColor Green
Start-Process "http://localhost"

Write-Host "Instalação concluída! Abra o IIS Manager com 'inetmgr'" -ForegroundColor Yellow
```

## Próximos Passos

Após instalar o IIS:
1. ✅ Configure o site no IIS Manager
2. ✅ Copie o arquivo `web.config` 
3. ✅ Configure DNS no Cloudflare
4. ✅ Execute `setup-domain.bat`

O IIS ficará pronto para fazer o proxy reverso da porta 5000!