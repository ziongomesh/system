# Guia Passo a Passo - Sistema CNH

## 🎯 Você está aqui: PowerShell configurado ✅

Agora vamos executar o sistema seguindo estes passos simples:

## Passo 1: Navegar para a pasta do projeto
```powershell
# No PowerShell, navegue até a pasta onde baixou o projeto
cd C:\HelloWorld\HelloWorld
```

## Passo 2: Executar o script de instalação
```powershell
# Execute o script PowerShell que criei para você
.\run-system.ps1
```

### O que esse script faz:
- ✅ Verifica se está na pasta correta
- ✅ Cria o arquivo .env automaticamente
- ✅ Instala as dependências necessárias
- ✅ Instala o tsx se precisar
- ✅ Inicia o servidor

## Passo 3: Acessar o sistema
Quando aparecer a mensagem "Acesse: http://localhost:5000", abra seu navegador e vá para:
```
http://localhost:5000
```

## 🚨 Se der algum erro:

### Erro de política de execução:
```powershell
Set-ExecutionPolicy -ExecutionPolicy Bypass -Scope Process
```

### Erro de banco de dados:
1. Certifique-se que o PostgreSQL está rodando
2. Execute este comando para criar o banco:
```sql
CREATE DATABASE cnh;
```

### Erro "arquivo não encontrado":
Certifique-se que está na pasta correta onde estão os arquivos do projeto.

## 📱 Quando funcionar:
Você verá a tela de login do sistema. Use uma chave de admin para entrar no sistema.

## ⏹️ Para parar o sistema:
Pressione `Ctrl + C` no PowerShell onde está rodando.