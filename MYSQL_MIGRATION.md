# Configuração MySQL para Sistema CNH

## 🎯 Sistema agora configurado para MySQL automaticamente!

### Configuração Automática
Quando executar no localhost, o sistema automaticamente:
- ✅ Usa MySQL (porta 3306)
- ✅ Conecta com suas credenciais do XAMPP
- ✅ Banco: ventura / Al061176aa!@@ / cnh

### Para confirmar que está usando MySQL
Execute o sistema e verifique no log:
```
📋 Configuration loaded:
  Environment: LOCALHOST
  Database Type: MYSQL
  Database: ventura@localhost:3306/cnh
```

### Criar o banco no MySQL (XAMPP)
No phpMyAdmin ou MySQL Workbench:
```sql
CREATE DATABASE cnh CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

### Executar sistema
```bash
export NODE_ENV=development && npx tsx server/index.ts
```

### Se quiser forçar MySQL manualmente
Crie arquivo `.env`:
```
DB_TYPE=mysql
DB_HOSTNAME=localhost
DB_USER=ventura
DB_PASSWORD=Al061176aa!@@
DB_DATABASE=cnh
DB_PORT=3306
DB_SSL=false
SERVER_PORT=5000
SERVER_HOST=127.0.0.1
NODE_ENV=development
```

### Migração de dados
Para migrar do PostgreSQL para MySQL:
```bash
npm run db:push
```

O sistema agora suporta ambos automaticamente!