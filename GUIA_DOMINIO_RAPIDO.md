# 🎯 Configuração Rápida: Subdomínio Apenas

## Situação Atual
- ✅ XAMPP rodando no IP principal da VPS (Apache porta 80)
- ✅ Sistema CNH rodando na porta 5000
- 🎯 Objetivo: `painel.datasistemas.info` → Sistema CNH
- 🎯 Manter: IP da VPS → XAMPP

## Solução: Host Header no IIS

### 1. Execute o Script
```cmd
configurar-subdominio.bat
```

### 2. Configuração IIS Manager
**Parar Default Web Site:**
- Abrir IIS Manager (`Windows + R` → `inetmgr`)
- Clicar em "Default Web Site"
- No painel direito → **"Stop"**

**Criar Site Específico:**
- Botão direito em "Sites" → "Add Website"
- **Site name:** `painel.datasistemas.info`
- **Physical path:** `C:\inetpub\wwwroot\painel`
- **Port:** `80`
- **Host name:** `painel.datasistemas.info` ← **OBRIGATÓRIO**

**Habilitar Proxy:**
- Clicar no servidor (nível raiz)
- "Application Request Routing Cache"
- "Server Proxy Settings" → "Enable proxy"

### 3. Resultado Final
```
http://[IP-DA-VPS]          → XAMPP/Apache (mantém como está)
https://painel.datasistemas.info → Sistema CNH via IIS
```

### 4. Configuração Cloudflare
**DNS:**
- Tipo: `A`
- Nome: `painel`
- Conteúdo: `[IP da VPS]`
- Proxy: `Ativado`

### 5. Como Funciona
1. Requisições para IP da VPS → Apache (XAMPP)
2. Requisições para `painel.datasistemas.info` → IIS → Porta 5000
3. Host Header no IIS direciona apenas subdomínio específico
4. Sem conflito entre Apache e IIS

### 6. Teste
```bash
# Deve mostrar XAMPP
http://[IP-DA-VPS]

# Deve mostrar Sistema CNH
https://painel.datasistemas.info
```

### 7. Troubleshooting
Se houver conflito:
- Parar "Default Web Site" no IIS
- Verificar se Apache está na porta 80
- Confirmar Host Header configurado corretamente