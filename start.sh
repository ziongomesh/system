#!/bin/bash
echo "==============================================="
echo "        Sistema CNH - Git Bash"
echo "==============================================="
echo ""

# Criar arquivo .env se não existir
if [ ! -f ".env" ]; then
    echo "Criando arquivo .env..."
    cat > .env << EOL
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
EOL
    echo "Arquivo .env criado!"
    echo ""
fi

echo "Verificando dependências..."
if [ ! -d "node_modules" ]; then
    echo "Instalando dependências..."
    npm install
    if [ $? -ne 0 ]; then
        echo "Erro ao instalar dependências!"
        read -p "Pressione Enter para sair..."
        exit 1
    fi
fi

echo ""
echo "Iniciando servidor..."
echo "Acesse: http://localhost:5000"
echo "Pressione Ctrl+C para parar"
echo ""

# Executar com cross-env para compatibilidade Windows
export NODE_ENV=development
npx tsx server/index.ts