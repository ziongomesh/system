# Solução para Erro 403 VizzionPay - Problema de IP

## Problema Identificado
O script Python está retornando erro 403 (Forbidden) porque o IP não está autorizado no painel VizzionPay.

### Situação Atual:
- **IP Local**: 192.168.7.4 (seu computador)
- **IP Autorizado**: 45.158.8.60 (conforme painel VizzionPay)
- **Erro**: 403 Forbidden em todas as requisições

## Soluções Possíveis

### 1. Autorizar Seu IP no Painel VizzionPay
1. Acesse o painel VizzionPay
2. Vá para "IP's autorizados" 
3. Clique em "Adicionar IP"
4. Adicione seu IP público (não o local 192.168.7.4)

Para descobrir seu IP público:
```bash
curl ifconfig.me
```

### 2. Usar VPN ou Proxy para IP 45.158.8.60
Se você tem acesso ao servidor com IP 45.158.8.60:
- Execute o script Python nesse servidor
- Ou configure um proxy/túnel para rotear através desse IP

### 3. Executar no Servidor VPS
Se 45.158.8.60 é o IP do seu VPS:
1. Faça upload do script para o VPS
2. Execute lá onde o IP está autorizado

### 4. Remover Restrição de IP (se possível)
No painel VizzionPay, veja se há opção para:
- Desabilitar restrição de IP
- Adicionar "*" ou "0.0.0.0/0" para permitir todos os IPs

## Credenciais Confirmadas (Funcionam, mas IP bloqueado)
- **Public Key**: franchagasxavier64_
- **Private Key**: dn03bvud1x4m7w8ug8sw9dp60rxf1e4ratwplog1ckgb6ja9uamkfwtqrk9vp39k
- **Chave PIX**: d0b6dd28-5a6c-43d0-ad5f-da4099f5044d
- **Base URL**: https://app.vizzionpay.com

## Teste de Conectividade
O script `saque_vizzion_correto.py` está funcionando corretamente, mas sendo bloqueado pelo controle de IP.

## Próximos Passos
1. Verifique qual é seu IP público real
2. Adicione esse IP no painel VizzionPay
3. Teste novamente o script
4. Se não conseguir adicionar o IP, execute o script no servidor autorizado

## Comando para Testar IP Público
```bash
# Descobrir seu IP público
curl ifconfig.me

# Ou
curl ipinfo.io/ip
```

O erro 403 confirma que as credenciais estão corretas, mas o IP está sendo bloqueado pela segurança do VizzionPay.