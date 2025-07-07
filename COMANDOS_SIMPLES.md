# Comandos Simples para Git Bash

Como você tem Node.js instalado, pode executar diretamente:

## Comando Único (Mais Simples)
```bash
export NODE_ENV=development && npx tsx server/index.ts
```

## OU usar o script que criei
```bash
./start.sh
```

## OU instalar cross-env e usar
```bash
npm install cross-env
npx cross-env NODE_ENV=development tsx server/index.ts
```

## Depois de executar
Acesse: http://localhost:5000

## Para parar
Pressione Ctrl+C

Escolha o comando que preferir!