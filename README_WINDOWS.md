# Como Executar o Sistema CNH no Windows

## ✅ Build Concluído com Sucesso!

Parabéns! O build foi finalizado. Agora você pode executar o sistema.

## 🚀 Próximos Passos

### 1. Criar arquivo de configuração
Crie um arquivo `.env` na pasta raiz com:

```env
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

### 2. Executar o Sistema

**Opção 1 - Scripts Windows (Recomendado):**
```cmd
# Execute um por vez:
install.bat    # Instala dependências + tsx
db-push.bat    # Para criar as tabelas
dev.bat        # Para iniciar o sistema
```

**Opção 2 - Se der erro "tsx não reconhecido":**
```cmd
dev-fix.bat   # Corrige dependências e executa
```

**Opção 3 - Comandos diretos:**
```cmd
npx tsx server/index.ts
```

### 3. Configurar PostgreSQL

Se usar PostgreSQL local, certifique-se que:
- PostgreSQL está instalado e rodando
- Existe um banco chamado `cnh` 
- Usuário `ventura` tem acesso ao banco

**Comandos SQL para configurar:**
```sql
-- Conecte como postgres
CREATE DATABASE cnh;
CREATE USER ventura WITH PASSWORD 'Al061176aa!@@';
GRANT ALL PRIVILEGES ON DATABASE cnh TO ventura;
```

### 4. Acessar o Sistema

Abra o navegador em: **http://localhost:5000**

## 🛠️ Solução de Problemas

### Se der erro de banco:
1. Verifique se o PostgreSQL está rodando
2. Teste a conexão no pgAdmin ou psql
3. Confirme as credenciais no arquivo .env

### Se der erro "porta ocupada":
Mude a porta no arquivo .env:
```env
SERVER_PORT=3000
```

### Se precisar usar MySQL:
Mude no arquivo .env:
```env
DB_TYPE=mysql
DB_PORT=3306
```

## 📱 Sistema Funcionando

Quando tudo estiver configurado, você verá:
- ✅ Login administrativo (use a chave de admin)
- ✅ Dashboard com estatísticas
- ✅ Cadastro de CNH
- ✅ Geração de matrizes
- ✅ Editor visual
- ✅ Sistema de upload

## 🔑 Login Inicial

Use uma das chaves de admin cadastradas no banco ou crie uma nova no sistema.