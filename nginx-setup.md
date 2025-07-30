# Configuração Nginx para VPS - DATA SYSTEM com Cloudflare

## 1. Instalar Nginx na VPS

```bash
# Ubuntu/Debian
sudo apt update
sudo apt install nginx

# CentOS/RHEL
sudo yum install nginx
# ou
sudo dnf install nginx
```

## 2. Configurar Subdomínio no Cloudflare

1. Acesse seu painel do Cloudflare
2. Vá em **DNS** > **Records**
3. Adicione um registro **A**:
   - **Name**: `painel` (ou `admin`, `cnh`, etc.)
   - **IPv4 address**: IP da sua VPS
   - **Proxy status**: 🟠 Proxied (recomendado)
   - **TTL**: Auto

## 3. Configurar o Site no Nginx

Crie um arquivo de configuração:

```bash
sudo nano /etc/nginx/sites-available/data-system-painel
```

Cole esta configuração:

```nginx
server {
    listen 80;
    server_name painel.seudominio.com;  # Substitua pelo seu subdomínio
    
    # Configuração para Cloudflare
    real_ip_header CF-Connecting-IP;
    set_real_ip_from 173.245.48.0/20;
    set_real_ip_from 103.21.244.0/22;
    set_real_ip_from 103.22.200.0/22;
    set_real_ip_from 103.31.4.0/22;
    set_real_ip_from 141.101.64.0/18;
    set_real_ip_from 108.162.192.0/18;
    set_real_ip_from 190.93.240.0/20;
    set_real_ip_from 188.114.96.0/20;
    set_real_ip_from 197.234.240.0/22;
    set_real_ip_from 198.41.128.0/17;
    set_real_ip_from 162.158.0.0/15;
    set_real_ip_from 104.16.0.0/13;
    set_real_ip_from 104.24.0.0/14;
    set_real_ip_from 172.64.0.0/13;
    set_real_ip_from 131.0.72.0/22;
    
    # Redirecionar todas as requisições para o Node.js
    location / {
        proxy_pass http://localhost:5000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;
        
        # Headers adicionais para Cloudflare
        proxy_set_header CF-Connecting-IP $http_cf_connecting_ip;
        proxy_set_header CF-Ray $http_cf_ray;
    }
    
    # Configuração para arquivos estáticos (uploads, etc)
    location /uploads/ {
        proxy_pass http://localhost:5000/uploads/;
    }
}

# Servidor para manter outros sites (opcional)
server {
    listen 80 default_server;
    server_name _;
    
    # Redirecionar para o painel ou mostrar página padrão
    return 301 https://painel.seudominio.com$request_uri;
}
```

## 4. Ativar o Site

```bash
# Criar link simbólico
sudo ln -s /etc/nginx/sites-available/data-system-painel /etc/nginx/sites-enabled/

# Remover configuração padrão (opcional)
sudo rm /etc/nginx/sites-enabled/default

# Testar configuração
sudo nginx -t

# Reiniciar Nginx
sudo systemctl restart nginx
sudo systemctl enable nginx
```

## 5. Configurar Firewall

```bash
# Permitir HTTP (porta 80)
sudo ufw allow 80

# Permitir HTTPS (porta 443) - para futuro SSL
sudo ufw allow 443

# Bloquear acesso direto à porta 5000 (opcional)
sudo ufw deny 5000
```

## 6. Iniciar sua Aplicação

Na sua VPS, execute:

```bash
# Navegar para o diretório do projeto
cd /caminho/para/seu/projeto

# Instalar dependências
npm install

# Iniciar a aplicação (use PM2 para produção)
npm run dev

# OU com PM2 (recomendado para produção):
npm install -g pm2
pm2 start "npm run dev" --name "data-system"
pm2 startup
pm2 save
```

## 7. Configurar SSL no Cloudflare (Recomendado)

1. No painel Cloudflare, vá em **SSL/TLS**
2. Defina o modo para **Full (strict)** ou **Full**
3. Ative **Always Use HTTPS**
4. Configure **Auto-redirect HTTP to HTTPS**

Ou configure SSL local com Let's Encrypt:

## 8. SSL/HTTPS com Let's Encrypt (Opcional)

```bash
# Instalar Certbot
sudo apt install certbot python3-certbot-nginx

# Obter certificado SSL para subdomínio
sudo certbot --nginx -d painel.seudominio.com

# Renovação automática
sudo crontab -e
# Adicionar linha:
0 12 * * * /usr/bin/certbot renew --quiet
```

## Resultado Final

Após essa configuração:
- ✅ Acesso via subdomínio: `https://painel.seudominio.com`
- ✅ Sem porta visível no URL
- ✅ Sem pasta no caminho
- ✅ SSL automático via Cloudflare
- ✅ Proteção DDoS do Cloudflare
- ✅ Proxy automático para sua aplicação Node.js

## Exemplos de Subdomínios

Você pode criar diferentes subdomínios:
- `painel.seudominio.com` - Para o painel administrativo
- `admin.seudominio.com` - Alternativa para administração
- `cnh.seudominio.com` - Específico para CNH
- `app.seudominio.com` - Para aplicação principal

## Comandos Úteis

```bash
# Ver status do Nginx
sudo systemctl status nginx

# Recarregar configuração
sudo systemctl reload nginx

# Ver logs de erro
sudo tail -f /var/log/nginx/error.log

# Ver logs de acesso
sudo tail -f /var/log/nginx/access.log
```