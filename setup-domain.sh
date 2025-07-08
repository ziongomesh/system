#!/bin/bash

echo "================================================"
echo "    CNH SYSTEM - CONFIGURACAO DE DOMINIO"
echo "================================================"
echo

echo "1. Configurando variaveis de ambiente..."
if [ -f .env.production ]; then
    cp .env.production .env
    echo "✓ Arquivo .env criado a partir de .env.production"
else
    echo "❌ Arquivo .env.production nao encontrado"
    exit 1
fi

echo
echo "2. Instalando dependencias..."
npm install

echo
echo "3. Instalando PM2 globalmente..."
npm install -g pm2

echo
echo "4. Criando diretorio de logs..."
mkdir -p logs

echo
echo "5. Compilando aplicacao..."
npm run build

echo
echo "6. Iniciando aplicacao com PM2..."
pm2 start pm2.config.js --env production

echo
echo "7. Salvando configuracao PM2..."
pm2 save
pm2 startup

echo
echo "================================================"
echo "    CONFIGURACAO CONCLUIDA!"
echo "================================================"
echo
echo "Proximos passos:"
echo "1. Configure o Nginx com proxy reverso"
echo "2. Configure o DNS no Cloudflare"
echo "3. Configure o SSL/TLS"
echo
echo "Comandos uteis:"
echo "  pm2 status          - Ver status da aplicacao"
echo "  pm2 logs cnh-system - Ver logs"
echo "  pm2 restart cnh-system - Reiniciar aplicacao"
echo "  pm2 stop cnh-system    - Parar aplicacao"
echo