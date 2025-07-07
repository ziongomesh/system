# Solução para Erro do PowerShell no Windows

## Problema
```
npm : O arquivo C:\Program Files\nodejs\npm.ps1 não pode ser carregado porque a execução de scripts foi desabilitada neste sistema.
```

## Soluções (Escolha UMA)

### ✅ Solução 1: Alterar Política de Execução (Recomendada)

1. **Abra o PowerShell como ADMINISTRADOR:**
   - Pressione `Win + X`
   - Clique em "Windows PowerShell (Admin)" ou "Terminal (Admin)"
   - Se aparecer controle de usuário, clique "Sim"

2. **Execute o comando:**
   ```powershell
   Set-ExecutionPolicy -ExecutionPolicy RemoteSigned -Scope CurrentUser
   ```

3. **Confirme digitando:** `S` ou `Y` e pressione Enter

4. **Teste se funcionou:**
   ```powershell
   npm --version
   ```

### ✅ Solução 2: Usar Prompt de Comando (CMD)

1. **Abra o CMD:**
   - Pressione `Win + R`
   - Digite `cmd` e pressione Enter

2. **Navegue até sua pasta:**
   ```cmd
   cd C:\HelloWorld\HelloWorld
   ```

3. **Execute o npm:**
   ```cmd
   npm install
   npm run dev
   ```

### ✅ Solução 3: Usar Git Bash

1. **Se você instalou o Git:**
   - Clique com botão direito na pasta do projeto
   - Selecione "Git Bash Here"

2. **Execute os comandos:**
   ```bash
   npm install
   npm run dev
   ```

### ✅ Solução 4: Usar VSCode Terminal

1. **Abra o VSCode na pasta do projeto**
2. **Abra o terminal:** `Ctrl + `` (acento grave)
3. **Mude para CMD clicando na seta ao lado de "powershell"**
4. **Selecione "Command Prompt"**

## Comandos Após Resolver o Erro

### Opção 1: Scripts Windows (Mais Fácil)
```bash
# 1. Instalar dependências
install.bat

# 2. Configurar o banco (crie o arquivo .env primeiro)
db-push.bat

# 3. Executar o sistema
dev.bat

# 4. Acessar no navegador: http://localhost:5000
```

### Opção 2: Comandos NPM
```bash
# 1. Instalar dependências e cross-env
npm install
npm install cross-env

# 2. Configurar o banco (crie o arquivo .env primeiro)
npx drizzle-kit push

# 3. Executar o sistema
npx cross-env NODE_ENV=development tsx server/index.ts

# 4. Acessar no navegador: http://localhost:5000
```

## Verificar se Deu Certo

Execute estes comandos para testar:
```bash
node --version
npm --version
```

Deve mostrar as versões instaladas.

## Se Nada Funcionar

1. **Reinstale o Node.js:**
   - Baixe em: https://nodejs.org/
   - Use a versão LTS (recomendada)
   - **IMPORTANTE:** Marque a opção "Add to PATH" durante a instalação
   - Reinicie o computador após a instalação

2. **Teste novamente:**
   ```bash
   node --version
   npm --version
   npm install
   ```

## Dica Extra

Para evitar problemas futuros, sempre use:
- **CMD** ou **Git Bash** para comandos npm
- **OU** configure o PowerShell uma única vez com a Solução 1