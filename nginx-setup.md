# Configuração Nginx para VPS - DATA SYSTEM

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

## 2. Configurar o Site

Crie um arquivo de configuração:

```bash
sudo nano /etc/nginx/sites-available/data-system
```

Cole esta configuração:

```nginx
server {
    listen 80;
    server_name SEU_IP_DA_VPS;  # ou seu domínio
    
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
    }
    
    # Configuração para arquivos estáticos (uploads, etc)
    location /uploads/ {
        proxy_pass http://localhost:5000/uploads/;
    }
}
```

## 3. Ativar o Site

```bash
# Criar link simbólico
sudo ln -s /etc/nginx/sites-available/data-system /etc/nginx/sites-enabled/

# Remover configuração padrão (opcional)
sudo rm /etc/nginx/sites-enabled/default

# Testar configuração
sudo nginx -t

# Reiniciar Nginx
sudo systemctl restart nginx
sudo systemctl enable nginx
```

## 4. Configurar Firewall

```bash
# Permitir HTTP (porta 80)
sudo ufw allow 80

# Permitir HTTPS (porta 443) - para futuro SSL
sudo ufw allow 443

# Bloquear acesso direto à porta 5000 (opcional)
sudo ufw deny 5000
```

## 5. Iniciar sua Aplicação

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

## 6. Configuração com Domínio (Opcional)

Se você tem um domínio, substitua `SEU_IP_DA_VPS` pelo seu domínio:

```nginx
server_name meudominio.com www.meudominio.com;
```

## 7. SSL/HTTPS com Let's Encrypt (Opcional)

```bash
# Instalar Certbot
sudo apt install certbot python3-certbot-nginx

# Obter certificado SSL
sudo certbot --nginx -d meudominio.com -d www.meudominio.com

# Renovação automática
sudo crontab -e
# Adicionar linha:
0 12 * * * /usr/bin/certbot renew --quiet
```

## Resultado Final

Após essa configuração:
- ✅ Acesso direto via IP: `http://SEU_IP`
- ✅ Sem porta visível no URL
- ✅ Sem pasta no caminho
- ✅ Proxy automático para sua aplicação Node.js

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