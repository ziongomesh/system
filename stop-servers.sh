#!/bin/bash
echo "==============================================="
echo "        Parando Servidores - Git Bash"
echo "==============================================="
echo ""

echo "Parando servidores na porta 5000..."
# Encontrar processos na porta 5000
PORT_PIDS=$(netstat -aon | grep ":5000" | awk '{print $5}' | head -5)

if [ -n "$PORT_PIDS" ]; then
    echo "Processos encontrados na porta 5000:"
    for PID in $PORT_PIDS; do
        echo "Parando processo $PID"
        taskkill //F //PID $PID 2>/dev/null
    done
else
    echo "Nenhum processo encontrado na porta 5000"
fi

echo ""
echo "Parando todos os processos Node.js..."
taskkill //F //IM node.exe 2>/dev/null
taskkill //F //IM nodejs.exe 2>/dev/null

echo ""
echo "Parando processos NPM/TSX..."
taskkill //F //IM npm.exe 2>/dev/null
taskkill //F //IM tsx.exe 2>/dev/null

echo ""
echo "Verificando porta 5000..."
REMAINING=$(netstat -aon | grep ":5000")
if [ -n "$REMAINING" ]; then
    echo "Ainda há processos na porta 5000:"
    echo "$REMAINING"
else
    echo "✅ Porta 5000 liberada!"
fi

echo ""
echo "Servidores parados!"
read -p "Pressione Enter para continuar..."