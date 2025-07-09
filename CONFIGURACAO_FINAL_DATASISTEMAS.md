# 🎯 Configuração Final - datasistemas.info

## ✅ Configurações Aplicadas

**Domínio Principal**: https://painel.datasistemas.info  
**QR Code Base**: https://qrcode-escanerdigital-ops.fun  

## 📋 Próximos Passos

### 1. Cloudflare - DNS Configuration
- Acesse o painel Cloudflare para `datasistemas.info`
- Adicione registro DNS:
  - **Type**: A
  - **Name**: `painel`
  - **IPv4**: [IP do seu VPS Windows]
  - **Proxy**: 🟠 Ativado (nuvem laranja)
  - **TTL**: Auto

### 2. IIS - Site Configuration
1. Abra IIS Manager no Windows Server
2. Sites → Add Website
3. Configure:
   - **Site name**: CNH-DataSistemas
   - **Physical path**: C:\inetpub\wwwroot\datasistemas-cnh
   - **Binding**: 
     - Type: https
     - Port: 443
     - Host name: `painel.datasistemas.info`
     - SSL certificate: [Selecione certificado válido]
4. Copie o arquivo `web.config` atualizado para o diretório

### 3. SSL/TLS no Cloudflare
- SSL/TLS → Overview → **Full (strict)**
- Edge Certificates:
  - ✅ Always Use HTTPS
  - ✅ HSTS

### 4. Executar Deploy
```bash
# No VPS Windows
setup-domain.bat
```

## 🔧 Comandos de Gerenciamento

```bash
# Verificar status
pm2 status

# Ver logs
pm2 logs cnh-system

# Reiniciar
pm2 restart cnh-system

# Teste local
curl http://localhost:5000

# Teste domínio
curl https://painel.datasistemas.info
```

## 🎯 Resultado Final

Após a configuração:
- **Painel**: https://painel.datasistemas.info (sem porta)
- **QR Codes**: Apontam para qrcode-escanerdigital-ops.fun
- **SSL**: Automático via Cloudflare
- **Gerenciamento**: PM2 em produção

## ⚡ Arquivos Atualizados
- ✅ `.env` - Configurações de produção
- ✅ `web.config` - Host painel.datasistemas.info
- ✅ `pm2.config.js` - Variáveis de ambiente
- ✅ Sistema preparado para deploy

Execute `setup-domain.bat` quando o DNS estiver configurado!