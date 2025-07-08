# Configuração IIS para Windows Server - DATA SYSTEM com Cloudflare

## 1. Instalar IIS e Application Request Routing (ARR)

### Instalar IIS via PowerShell (como Administrador):
```powershell
# Habilitar IIS
Enable-WindowsOptionalFeature -Online -FeatureName IIS-WebServerRole, IIS-WebServer, IIS-CommonHttpFeatures, IIS-HttpErrors, IIS-HttpLogging, IIS-HttpRedirect, IIS-ApplicationDevelopment, IIS-NetFxExtensibility45, IIS-HealthAndDiagnostics, IIS-HttpCompressionStatic, IIS-Security, IIS-RequestFiltering, IIS-Performance, IIS-WebServerManagementTools, IIS-ManagementConsole, IIS-IIS6ManagementCompatibility, IIS-Metabase

# Ou via GUI: Painel de Controle > Programas > Ativar recursos do Windows
```

### Instalar Application Request Routing (ARR):
1. Baixe o ARR em: https://www.iis.net/downloads/microsoft/application-request-routing
2. Execute o instalador como Administrador
3. Reinicie o IIS Manager

**Nota:** Se a instalação do ARR falhar ou terminar prematuramente, prossiga - o IIS pode funcionar com URL Rewrite como alternativa.

## 2. Configurar Subdomínio no Cloudflare

1. Acesse seu painel do Cloudflare
2. Vá em **DNS** > **Records**
3. Adicione um registro **A**:
   - **Name**: `painel` (ou `admin`, `cnh`, etc.)
   - **IPv4 address**: IP da sua VPS Windows
   - **Proxy status**: 🟠 Proxied (recomendado)
   - **TTL**: Auto

## 3. Configurar Site no IIS

### Abrir IIS Manager:
1. Pressione `Win + R`, digite `inetmgr` e pressione Enter
2. Ou vá em Ferramentas Administrativas > Gerenciador do IIS

### Criar novo site:
1. Clique direito em **Sites** > **Add Website**
2. Configure:
   - **Site name**: `DataSystemPainel`
   - **Physical path**: `C:\inetpub\wwwroot\datasystem` (crie essa pasta)
   - **Binding**:
     - Type: `http`
     - IP address: `All Unassigned`
     - Port: `80`
     - Host name: `painel.seudominio.com`

## 4. Configurar Proxy Reverso (ARR)

### Habilitar Proxy:
1. No IIS Manager, clique no **servidor** (nível raiz)
2. Duplo clique em **Application Request Routing Cache**
3. No painel direito, clique em **Server Proxy Settings**
4. Marque **Enable proxy**
5. Clique **Apply**

### Configurar Rewrite Rules:
1. Selecione o site `DataSystemPainel`
2. Duplo clique em **URL Rewrite**
3. Clique **Add Rule(s)** > **Reverse Proxy**
4. Configure:
   - **Inbound Rules**: `.*`
   - **Server name**: `localhost:5000`
   - Marque **Enable SSL Offloading**

### Ou adicione manualmente no web.config:
Crie o arquivo `C:\inetpub\wwwroot\datasystem\web.config`:

```xml
<?xml version="1.0" encoding="utf-8"?>
<configuration>
  <system.webServer>
    <rewrite>
      <rules>
        <rule name="ReverseProxyInboundRule" stopProcessing="true">
          <match url="(.*)" />
          <action type="Rewrite" url="http://localhost:5000/{R:1}" />
          <serverVariables>
            <set name="HTTP_X_FORWARDED_PROTO" value="https" />
            <set name="HTTP_X_FORWARDED_FOR" value="{REMOTE_ADDR}" />
            <set name="HTTP_HOST" value="{HTTP_HOST}" />
          </serverVariables>
        </rule>
      </rules>
    </rewrite>
    <httpProtocol>
      <customHeaders>
        <add name="X-Forwarded-Proto" value="https" />
      </customHeaders>
    </httpProtocol>
  </system.webServer>
</configuration>
```

## 5. Configurar Firewall do Windows

### Via PowerShell (como Administrador):
```powershell
# Permitir HTTP (porta 80)
New-NetFirewallRule -DisplayName "Allow HTTP" -Direction Inbound -Protocol TCP -LocalPort 80 -Action Allow

# Permitir HTTPS (porta 443)
New-NetFirewallRule -DisplayName "Allow HTTPS" -Direction Inbound -Protocol TCP -LocalPort 443 -Action Allow

# Bloquear acesso direto à porta 5000 (opcional)
New-NetFirewallRule -DisplayName "Block Direct Node.js Access" -Direction Inbound -Protocol TCP -LocalPort 5000 -Action Block
```

## 6. Instalar Node.js e Iniciar Aplicação

### Instalar Node.js:
1. Baixe em: https://nodejs.org/
2. Execute o instalador
3. Reinicie o PowerShell/CMD

### Iniciar sua aplicação:
```cmd
# Navegar para o diretório do projeto
cd C:\caminho\para\seu\projeto

# Instalar dependências
npm install

# Iniciar a aplicação
npm run dev

# OU usar PM2 para produção:
npm install -g pm2
pm2 start "npm run dev" --name "data-system"
pm2 startup
pm2 save
```

## 7. Configurar SSL no Cloudflare (Recomendado)

1. No painel Cloudflare, vá em **SSL/TLS**
2. Defina o modo para **Flexible** ou **Full**
3. Ative **Always Use HTTPS**
4. Configure **Auto-redirect HTTP to HTTPS**

## 8. Configurar SSL Local (Opcional)

### Usar Certbot para Windows:
1. Baixe em: https://certbot.eff.org/
2. Execute como Administrador:
```cmd
certbot certonly --standalone -d painel.seudominio.com
```

### Ou usar certificado autoassinado:
```powershell
# Criar certificado autoassinado
New-SelfSignedCertificate -DnsName "painel.seudominio.com" -CertStoreLocation "cert:\LocalMachine\My"
```

## 9. Configurar HTTPS Binding (se usar SSL local):

1. No IIS Manager, selecione o site
2. Clique **Bindings** no painel direito
3. Clique **Add**
4. Configure:
   - Type: `https`
   - Port: `443`
   - Host name: `painel.seudominio.com`
   - SSL Certificate: Selecione o certificado

## Resultado Final

Após essa configuração:
- ✅ Acesso via subdomínio: `https://painel.seudominio.com`
- ✅ Sem porta visível no URL
- ✅ Sem pasta no caminho
- ✅ SSL automático via Cloudflare
- ✅ Proteção DDoS do Cloudflare
- ✅ Proxy reverso IIS para Node.js

## Comandos Úteis Windows

```cmd
# Verificar se o IIS está rodando
iisreset

# Parar IIS
iisreset /stop

# Iniciar IIS
iisreset /start

# Ver processos Node.js
tasklist | findstr node

# Matar processo Node.js
taskkill /f /im node.exe
```

## Troubleshooting

### Se der erro 502/503:
1. Verifique se a aplicação Node.js está rodando na porta 5000
2. Verifique o web.config
3. Verifique os logs do IIS em: `C:\inetpub\logs\LogFiles`

### Se não conseguir acessar:
1. Verifique o firewall do Windows
2. Verifique se o DNS do Cloudflare propagou
3. Teste localmente: `http://localhost` primeiro