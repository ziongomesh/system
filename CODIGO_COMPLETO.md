# Scripts de Controle - Sistema CNH

## 🛑 Para Parar Servidores

### Windows (PowerShell/CMD):
```cmd
.\stop-servers.bat
```

### Git Bash/Linux:
```bash
./stop-servers.sh
```

### Manual (qualquer terminal):
```bash
# Ctrl + C no terminal onde está rodando
# OU encontrar processo e matar:
netstat -aon | find ":5000"
taskkill /F /PID [número_do_processo]
```

## 🚀 Para Iniciar Sistema

### Git Bash:
```bash
export NODE_ENV=development && npx tsx server/index.ts
```

### PowerShell:
```powershell
.\run-system.ps1
```

### Com arquivo .env:
```bash
# Criar .env primeiro, depois:
npx tsx server/index.ts
```

## 📋 Verificar se está rodando
```bash
netstat -aon | find ":5000"
```

## 🔧 Configurações

### MySQL (automático no localhost):
- Host: localhost:3306
- User: ventura
- Password: Al061176aa!@@
- Database: cnh

### PostgreSQL (Replit/Neon):
- Usado automaticamente em ambiente remoto

## ⚡ Solução de Problemas

### Erro "porta em uso":
Execute o script stop-servers primeiro

### Erro de banco:
Verifique se XAMPP está rodando (MySQL)

### Erro IPv6:
Sistema configurado para usar 127.0.0.1 automaticamente