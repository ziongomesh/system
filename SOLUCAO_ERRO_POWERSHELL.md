# Solução para Erro ENOTSUP no Windows

## Problema
```
Error: listen ENOTSUP: operation not supported on socket 0.0.0.0:5000
```

Este erro acontece no Windows porque o `0.0.0.0` não é suportado em algumas configurações.

## ✅ Solução Aplicada

Modifiquei o sistema para automaticamente usar `127.0.0.1` (IPv4) quando detectar ambiente Windows/localhost, evitando problemas com IPv6.

## Para executar agora:

### Opção 1: Usar o sistema modificado
```bash
export NODE_ENV=development && npx tsx server/index.ts
```

### Opção 2: Forçar IPv4
```bash
export NODE_ENV=development && export SERVER_HOST=127.0.0.1 && npx tsx server/index.ts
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
SERVER_HOST=127.0.0.1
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
  Server: 127.0.0.1:5000
```

Acesse: http://localhost:5000