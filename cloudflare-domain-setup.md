# Configuração de Domínio Personalizado com Cloudflare

## Pré-requisitos
- Domínio já hospedado na Cloudflare
- VPS com Windows Server em execução
- Aplicação rodando na porta 5000

## Passo 1: Configurar Subdomínio na Cloudflare

### 1.1 Adicionar Registro DNS
1. Acesse o painel da Cloudflare
2. Vá para **DNS** → **Records**
3. Adicione um novo registro:
   - **Type**: A
   - **Name**: `cnh` (ou o subdomínio desejado)
   - **IPv4 address**: IP do seu VPS
   - **Proxy status**: 🟠 Proxied (ativado)
   - **TTL**: Auto

### 1.2 Configurar SSL/TLS
1. Vá para **SSL/TLS** → **Overview**
2. Defina o modo como **Full (strict)**
3. Em **Edge Certificates**, ative:
   - ✅ Always Use HTTPS
   - ✅ HTTP Strict Transport Security (HSTS)

## Passo 2: Configurar Aplicação para Domínio

### 2.1 Atualizar Variáveis de Ambiente
Adicione ao arquivo `.env`:
```
# Domínio personalizado
DOMAIN_URL=https://cnh.seudominio.com
SERVER_PORT=5000
SERVER_HOST=0.0.0.0

# URLs para QR Code
QR_BASE_URL=https://cnh.seudominio.com
```

### 2.2 Configurar Proxy Reverso no IIS

#### Instalar Application Request Routing (ARR)
1. Baixe e instale o **Application Request Routing** do IIS
2. Baixe e instale o **URL Rewrite Module**

#### Configurar Site no IIS
1. Abra o **IIS Manager**
2. Clique em **Sites** → **Add Website**
3. Configure:
   - **Site name**: CNH-System
   - **Physical path**: C:\inetpub\wwwroot\cnh-system
   - **Binding**: 
     - Type: https
     - Port: 443
     - Host name: cnh.seudominio.com
     - SSL certificate: (selecione o certificado)

#### Configurar URL Rewrite
1. Selecione o site criado
2. Clique em **URL Rewrite**
3. Adicione uma nova regra:
   - **Name**: Proxy to Node.js
   - **Pattern**: `(.*)`
   - **Action Type**: Rewrite
   - **Rewrite URL**: `http://localhost:5000/{R:1}`
   - **Stop processing**: ✅ Checked

#### Configurar web.config
Crie o arquivo `C:\inetpub\wwwroot\cnh-system\web.config`:
```xml
<?xml version="1.0" encoding="UTF-8"?>
<configuration>
  <system.webServer>
    <rewrite>
      <rules>
        <rule name="Proxy to Node.js" stopProcessing="true">
          <match url="(.*)" />
          <action type="Rewrite" url="http://localhost:5000/{R:1}" />
        </rule>
      </rules>
    </rewrite>
  </system.webServer>
</configuration>
```

## Passo 3: Configurar Firewall do Windows

### 3.1 Abrir Porta 5000 (Inbound)
```powershell
# Executar como Administrador
New-NetFirewallRule -DisplayName "CNH System - Port 5000" -Direction Inbound -Protocol TCP -LocalPort 5000 -Action Allow
```

### 3.2 Permitir IIS no Firewall
```powershell
# Ativar regras do IIS
Enable-NetFirewallRule -DisplayName "World Wide Web Services (HTTP Traffic-In)"
Enable-NetFirewallRule -DisplayName "World Wide Web Services (HTTPS Traffic-In)"
```

## Passo 4: Configurar PM2 para Produção

### 4.1 Instalar PM2
```bash
npm install -g pm2
```

### 4.2 Criar ecosystem.config.js
```javascript
module.exports = {
  apps: [{
    name: 'cnh-system',
    script: 'npm',
    args: 'start',
    cwd: 'C:\\caminho\\para\\seu\\projeto',
    env: {
      NODE_ENV: 'production',
      PORT: '5000',
      HOST: '0.0.0.0'
    },
    restart_delay: 1000,
    max_restarts: 3,
    min_uptime: '10s'
  }]
};
```

### 4.3 Iniciar com PM2
```bash
pm2 start ecosystem.config.js
pm2 startup
pm2 save
```

## Passo 5: Testar Configuração

1. Verifique se a aplicação está rodando:
   ```bash
   curl http://localhost:5000
   ```

2. Teste o domínio:
   ```bash
   curl https://cnh.seudominio.com
   ```

3. Verifique SSL:
   - Acesse https://cnh.seudominio.com
   - Verifique o certificado SSL

## Passo 6: Atualizar URLs no Código

### 6.1 Atualizar QR Code URLs
A aplicação já está configurada para usar a variável `QR_BASE_URL` para gerar QR codes.

### 6.2 Verificar Links Internos
Certifique-se de que todos os links internos usem URLs relativas ou a variável de ambiente.

## Troubleshooting

### Erro 502 Bad Gateway
- Verifique se a aplicação está rodando na porta 5000
- Verifique se o firewall está permitindo a porta 5000
- Verifique os logs do IIS em `C:\inetpub\logs\LogFiles`

### Erro SSL
- Verifique se o certificado SSL está instalado corretamente
- Verifique se a configuração do Cloudflare está em "Full (strict)"

### Aplicação não inicia
- Verifique as variáveis de ambiente
- Verifique se o banco de dados está acessível
- Verifique os logs do PM2: `pm2 logs`

## Comandos Úteis

```bash
# Verificar status PM2
pm2 status

# Ver logs
pm2 logs cnh-system

# Reiniciar aplicação
pm2 restart cnh-system

# Monitorar aplicação
pm2 monit

# Verificar conexão com banco
npm run test:db
```

## Resultado Final

Após seguir todos os passos, você terá:
- ✅ Domínio personalizado funcionando (https://cnh.seudominio.com)
- ✅ SSL/TLS configurado automaticamente pelo Cloudflare
- ✅ Proxy reverso configurado no IIS
- ✅ Aplicação rodando sem mostrar porta 5000
- ✅ QR codes apontando para o domínio correto
- ✅ Gerenciamento de processos com PM2