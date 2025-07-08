# 🚀 Guia Rápido - Configurar Domínio Personalizado

## ⚡ Configuração Rápida (2 minutos)

### 1. Configure o arquivo .env
O arquivo `.env` já está configurado com as variáveis necessárias. Apenas altere:

```env
# Substitua "seudominio.com" pelo seu domínio real
DOMAIN_URL=https://cnh.seudominio.com
QR_BASE_URL=https://cnh.seudominio.com
```

### 2. No Cloudflare (DNS)
1. Vá para **DNS** → **Records**
2. Adicione:
   - **Type**: A
   - **Name**: `cnh`
   - **IPv4**: IP do seu VPS
   - **Proxy**: 🟠 Ativado (nuvem laranja)

### 3. No IIS (Windows Server)
1. Instale **Application Request Routing (ARR)** se não tiver
2. Crie novo site:
   - **Site name**: CNH-System
   - **Port**: 443 (HTTPS)
   - **Host name**: `cnh.seudominio.com`
   - **SSL**: Selecione certificado
3. Copie o arquivo `web.config` fornecido para o diretório do site

### 4. Execute o setup
```bash
# No VPS Windows
setup-domain.bat
```

## 🔧 Comandos Úteis

```bash
# Ver status da aplicação
pm2 status

# Ver logs em tempo real
pm2 logs cnh-system

# Reiniciar aplicação
pm2 restart cnh-system

# Parar aplicação
pm2 stop cnh-system

# Verificar se está rodando
curl http://localhost:5000
```

## ✅ Resultado Final

Após a configuração:
- **Acesso**: https://cnh.seudominio.com (sem porta)
- **SSL**: Automático via Cloudflare
- **QR Codes**: Apontam para o domínio correto
- **Gerenciamento**: PM2 para produção

## 🆘 Resolução de Problemas

### Erro 502 Bad Gateway
- Verifique: `pm2 status`
- Reinicie: `pm2 restart cnh-system`

### Domínio não funciona
- Verifique DNS no Cloudflare
- Verifique se o proxy está ativado (🟠)
- Aguarde propagação DNS (até 24h)

### Aplicação não inicia
- Verifique: `pm2 logs cnh-system`
- Teste banco: conecte no MySQL manualmente

## 📞 Suporte

Se precisar de ajuda, forneça:
1. Resultado de `pm2 status`
2. Logs de `pm2 logs cnh-system`
3. Configuração DNS do Cloudflare
4. Arquivo `.env` (sem senhas)