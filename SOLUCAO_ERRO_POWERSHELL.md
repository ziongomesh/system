# 🔧 Solução: Erro PowerShell e IIS Manager Não Encontrado

## ❌ Problema Identificado
- PowerShell com erro de sintaxe
- IIS Manager (`inetmgr`) não encontrado
- Indica que IIS não foi instalado

## ✅ Solução: Instalar IIS via Interface Gráfica

### **Método 1: Server Manager (Recomendado)**

1. **Abrir Server Manager:**
   - Clique no botão **Windows** (canto inferior esquerdo)
   - Digite: `Server Manager`
   - Clique em **Server Manager** quando aparecer

2. **Adicionar Função Web Server:**
   - No Server Manager, clique: **"Manage"** → **"Add Roles and Features"**
   - Clique **"Next"** 3 vezes até chegar em **"Server Roles"**
   - Marque: **☑️ Web Server (IIS)**
   - Clique **"Add Features"** quando perguntado
   - Clique **"Next"** até **"Role Services"**

3. **Selecionar Componentes:**
   Marque os seguintes itens:
   
   **Common HTTP Features:**
   - ☑️ Default Document
   - ☑️ Directory Browsing  
   - ☑️ HTTP Errors
   - ☑️ HTTP Redirection
   - ☑️ Static Content

   **Application Development:**
   - ☑️ .NET Extensibility 4.8
   - ☑️ ASP.NET 4.8
   - ☑️ ISAPI Extensions
   - ☑️ ISAPI Filters

   **Management Tools:**
   - ☑️ IIS Management Console ← **IMPORTANTE**

4. **Finalizar Instalação:**
   - Clique **"Next"** até o final
   - Clique **"Install"**
   - Aguarde 5-10 minutos
   - Clique **"Close"**

### **Método 2: Painel de Controle**

1. **Abrir Recursos do Windows:**
   - `Windows + R` → Digite: `appwiz.cpl`
   - Clique **"Turn Windows features on or off"**

2. **Habilitar IIS:**
   - Marque: **☑️ Internet Information Services**
   - Expanda e marque:
     - **☑️ Web Management Tools** → **☑️ IIS Management Console**
     - **☑️ World Wide Web Services** → **☑️ Common HTTP Features**
   - Clique **"OK"**
   - Aguarde instalação

### **Verificação da Instalação:**

1. **Testar IIS Manager:**
   - `Windows + R` → Digite: `inetmgr`
   - Deve abrir sem erro

2. **Testar Página Padrão:**
   - Abra navegador
   - Acesse: `http://localhost`
   - Deve aparecer página "Welcome to IIS"

3. **Verificar Serviço:**
   - `Windows + R` → Digite: `services.msc`
   - Procure: **"World Wide Web Publishing Service"**
   - Status deve ser: **"Running"**

### **Próximos Passos Após IIS Instalado:**

1. **Baixar Módulos Manualmente:**
   - ARR: https://www.iis.net/downloads/microsoft/application-request-routing
   - URL Rewrite: https://www.iis.net/downloads/microsoft/url-rewrite

2. **Configurar Site:**
   - Abrir IIS Manager
   - Criar site para `painel.datasistemas.info`
   - Configurar proxy reverso

3. **Deploy Final:**
   - Copiar arquivo `web.config`
   - Configurar DNS Cloudflare
   - Testar acesso sem porta 5000

## 🎯 Resumo dos Comandos de Teste

```cmd
# Verificar se IIS foi instalado
inetmgr

# Testar página padrão
start http://localhost

# Verificar serviços
services.msc
```

Execute a instalação via Server Manager primeiro!