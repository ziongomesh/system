# Solução para Erro ENOTSUP no Windows

## Problema
```
Error: listen ENOTSUP: operation not supported on socket 0.0.0.0:5000
```

Este erro acontece no Windows porque o `0.0.0.0` não é suportado em algumas configurações.

## ✅ Solução Aplicada

Modifiquei o sistema para automaticamente usar `localhost` quando detectar ambiente Windows/localhost.

## Para executar agora:

### Opção 1: Usar o sistema modificado
```bash
export NODE_ENV=development && npx tsx server/index.ts
```

### Opção 2: Forçar localhost
```bash
export NODE_ENV=development && export SERVER_HOST=localhost && npx tsx server/index.ts
```

### Opção 3: Criar arquivo .env
Crie um arquivo `.env` com:
```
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
```

Depois execute:
```bash
npx tsx server/index.ts
```

## Resultado Esperado
```
📋 Configuration loaded:
  Environment: LOCALHOST
  Database Type: POSTGRESQL
  Database: ventura@localhost:5432/cnh
  SSL: disabled
  Server: localhost:5000
```

Acesse: http://localhost:5000