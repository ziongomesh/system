# Guia de Instalação - Windows com XAMPP MySQL

## Pré-requisitos

1. **Node.js** (versão 18 ou superior)
   - Download: https://nodejs.org/
   - Instale a versão LTS recomendada

2. **XAMPP** (para MySQL)
   - Download: https://www.apachefriends.org/
   - Instale e inicie o MySQL no painel de controle

3. **Git** (opcional, para clonar o projeto)
   - Download: https://git-scm.com/

## Configuração do Banco de Dados

### 1. Configurar MySQL no XAMPP
```bash
# Abra o XAMPP Control Panel
# Inicie o MySQL (clique em "Start")
# Acesse http://localhost/phpmyadmin/
```

### 2. Criar o Banco de Dados
```sql
-- No phpMyAdmin, execute:
CREATE DATABASE cnh_system CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

### 3. Criar Usuário (Opcional - Recomendado)
```sql
-- Criar usuário específico para o sistema
CREATE USER 'cnh_user'@'localhost' IDENTIFIED BY 'sua_senha_segura';
GRANT ALL PRIVILEGES ON cnh_system.* TO 'cnh_user'@'localhost';
FLUSH PRIVILEGES;
```

## Instalação do Projeto

### 1. Resolver Erro de Execução de Scripts (PowerShell)

Se você receber o erro "execução de scripts foi desabilitada", execute:

**Opção 1 - Solução Rápida (Recomendada):**
```bash
# Abra o PowerShell como ADMINISTRADOR e execute:
Set-ExecutionPolicy -ExecutionPolicy RemoteSigned -Scope CurrentUser

# Digite 'S' para confirmar
```

**Opção 2 - Use o Prompt de Comando:**
```bash
# Pressione Win + R, digite "cmd" e pressione Enter
# Navegue até a pasta do projeto:
cd C:\HelloWorld\HelloWorld
npm install
```

**Opção 3 - Use o Git Bash:**
```bash
# Se instalou o Git, use o Git Bash
# Clique com botão direito na pasta → Git Bash Here
npm install
```

### 2. Baixar/Clonar o Projeto
```bash
# Se tiver Git instalado:
git clone <url-do-repositorio>
cd projeto-cnh

# OU baixe o ZIP e extraia
```

### 3. Instalar Dependências
```bash
# No terminal (PowerShell, CMD ou Git Bash):
npm install
```

### 3. Configurar Variáveis de Ambiente

Crie um arquivo `.env` na raiz do projeto com o seguinte conteúdo:

```env
# Configuração do MySQL (XAMPP)
DB_HOSTNAME=localhost
DB_USER=cnh_user
DB_PASSWORD=sua_senha_segura
DB_DATABASE=cnh_system
DB_PORT=3306
DB_SSL=false

# OU use a URL completa (substitua pelos seus dados):
# DATABASE_URL=mysql://cnh_user:sua_senha_segura@localhost:3306/cnh_system

# Configuração do Servidor
SERVER_PORT=5000
SERVER_HOST=localhost
NODE_ENV=development
```

### 4. Configurar Drizzle para MySQL

Edite o arquivo `drizzle.config.ts`:
```typescript
import { defineConfig } from 'drizzle-kit';

export default defineConfig({
  dialect: 'mysql',
  schema: './shared/schema.ts',
  out: './drizzle',
  dbCredentials: {
    host: process.env.DB_HOSTNAME || 'localhost',
    user: process.env.DB_USER || 'cnh_user',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_DATABASE || 'cnh_system',
    port: parseInt(process.env.DB_PORT || '3306'),
  },
});
```

## Executar o Sistema

### 1. Criar as Tabelas
```bash
# Gerar e executar migrações
npm run db:push
```

### 2. Iniciar o Servidor
```bash
# Modo desenvolvimento (com hot reload)
npm run dev

# OU modo produção
npm run build
npm start
```

### 3. Acessar o Sistema
```
http://localhost:5000
```

## Estrutura de Diretórios
```
projeto-cnh/
├── client/          # Frontend React
├── server/          # Backend Express
├── shared/          # Código compartilhado
├── public/          # Arquivos estáticos
│   └── uploads/     # Upload de imagens
├── .env             # Configurações (CRIAR)
├── package.json     # Dependências
└── README.md        # Documentação
```

## Comandos Úteis

```bash
# Instalar dependências
npm install

# Desenvolvimento
npm run dev

# Build para produção
npm run build

# Executar produção
npm start

# Reset do banco
npm run db:push

# Ver logs
# Os logs aparecem no terminal onde executou npm run dev
```

## Solução de Problemas Comuns

### Erro "execução de scripts foi desabilitada"
```bash
# PowerShell como ADMINISTRADOR:
Set-ExecutionPolicy -ExecutionPolicy RemoteSigned -Scope CurrentUser

# OU use o Prompt de Comando (cmd) ao invés do PowerShell
```

### Erro de Conexão MySQL
```bash
# Verifique se o MySQL está rodando no XAMPP
# Verifique as credenciais no arquivo .env
# Teste a conexão no phpMyAdmin
```

### Erro de Porta Ocupada
```bash
# Mude a porta no .env:
SERVER_PORT=3000
```

### Problema com Uploads
```bash
# Certifique-se que a pasta public/uploads existe
# E tem permissões de escrita
```

### Erro de Dependências
```bash
# No Windows, use:
rmdir /s node_modules
del package-lock.json
npm install

# OU no PowerShell/Git Bash:
rm -rf node_modules package-lock.json
npm install
```

### Node.js não reconhecido
```bash
# Verifique se o Node.js está instalado:
node --version

# Se não funcionar, reinstale o Node.js:
# https://nodejs.org/
# Marque a opção "Add to PATH" durante a instalação
```

## Configuração de Produção

Para produção, configure:

```env
NODE_ENV=production
DB_SSL=true
SERVER_HOST=0.0.0.0
```

## Backup do Banco

```bash
# Via phpMyAdmin: Exportar > SQL
# OU via linha de comando:
mysqldump -u cnh_user -p cnh_system > backup.sql
```

## Suporte

- Verifique os logs no terminal
- Acesse http://localhost:5000/api/health para testar a API
- Confira as configurações no arquivo .env