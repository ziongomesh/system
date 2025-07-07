# Solução para Git Bash no Windows

## Problema Identificado
O Git Bash não reconhece o comando `NODE_ENV=development` do jeito que está no package.json.

## ✅ Solução Rápida

### Opção 1: Script para Git Bash
```bash
# No Git Bash, execute:
./start.sh
```

### Opção 2: Comando direto no Git Bash
```bash
# Instalar dependências primeiro (se não instalou):
npm install

# Executar o sistema:
export NODE_ENV=development && npx tsx server/index.ts
```

### Opção 3: Usar cross-env
```bash
# Instalar cross-env:
npm install cross-env

# Executar:
npx cross-env NODE_ENV=development tsx server/index.ts
```

## 🎯 Recomendação

**Use o script que criei para você:**
```bash
./start.sh
```

Este script:
- ✅ Funciona no Git Bash
- ✅ Cria o arquivo .env automaticamente
- ✅ Instala dependências se precisar
- ✅ Inicia o servidor corretamente

## 📱 Depois de executar

Quando aparecer:
```
Iniciando servidor...
Acesse: http://localhost:5000
```

Abra seu navegador em: **http://localhost:5000**

## ⚠️ Se der erro de banco

Certifique-se que o PostgreSQL está instalado e rodando com um banco chamado `cnh`.

## 🛑 Para parar o sistema

Pressione `Ctrl + C` no Git Bash.