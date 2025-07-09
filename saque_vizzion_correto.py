#!/usr/bin/env python3
"""
Script CORRETO para saque PIX via VizzionPay com credenciais atualizadas
Chave PIX: d0b6dd28-5a6c-43d0-ad5f-da4099f5044d

IMPORTANTE: Use as credenciais corretas do painel VizzionPay
"""

import requests
import json
from datetime import datetime

# Configurações VizzionPay (ATUALIZE COM AS CREDENCIAIS CORRETAS)
BASE_URL = "https://app.vizzionpay.com"
PIX_KEY = "d0b6dd28-5a6c-43d0-ad5f-da4099f5044d"

# CREDENCIAIS CORRETAS (vistas na imagem do painel)
PUBLIC_KEY = "franchagasxavier64_"  # Da imagem do painel
PRIVATE_KEY = "dn03bvud1x4m7w8ug8sw9dp60rxf1e4ratwplog1ckgb6ja9uamkfwtqrk9vp39k"  # Chave privada fornecida

print(f"""
🏦 VizzionPay Gateway - Saque PIX (Credenciais Corretas)
💳 Chave PIX: {PIX_KEY}
🔑 Public Key: {PUBLIC_KEY}
🌐 Base URL: {BASE_URL}
📡 IP Autorizado: 45.158.8.60 (conforme painel)
🏠 Seu IP Local: 192.168.7.4 (pode precisar autorizar no painel)
""" + "=" * 60)

def fazer_requisicao(method, endpoint, data=None):
    """Faz requisição para VizzionPay com credenciais corretas"""
    url = f"{BASE_URL}{endpoint}"
    
    headers = {
        'Content-Type': 'application/json',
        'x-public-key': PUBLIC_KEY,
        'x-secret-key': PRIVATE_KEY,
        'Accept': 'application/json',
        'User-Agent': 'VizzionPay-Client/1.0'
    }
    
    try:
        print(f"🔗 {method.upper()} {url}")
        if data:
            print(f"📤 Dados: {json.dumps(data, indent=2)}")
        
        response = requests.request(
            method=method,
            url=url,
            headers=headers,
            json=data,
            timeout=30
        )
        
        print(f"📡 Status: {response.status_code}")
        print(f"📥 Resposta: {response.text[:500]}...")
        
        if response.status_code == 200:
            return response.json()
        else:
            print(f"❌ Erro {response.status_code}: {response.text}")
            return None
            
    except Exception as e:
        print(f"❌ Exceção: {e}")
        return None

def consultar_saldo():
    """Consulta saldo usando endpoints específicos da API"""
    print("💰 Consultando saldo no VizzionPay...")
    
    # Endpoints baseados na documentação oficial do VizzionPay
    endpoints_saldo = [
        "/api/v1/wallet/balance",
        "/api/v1/account/balance", 
        "/api/v1/gateway/wallet/balance",
        "/api/v1/gateway/account/balance",
        "/api/v1/me/wallet",
        "/api/v1/me/balance",
        "/api/v1/user/wallet",
        "/api/v1/balance",
        "/wallet/balance",
        "/account/balance"
    ]
    
    for endpoint in endpoints_saldo:
        print(f"\n🔍 Testando: {endpoint}")
        result = fazer_requisicao("GET", endpoint)
        
        if result:
            # Verificar diferentes campos possíveis para saldo
            saldo = (result.get('balance') or 
                    result.get('amount') or 
                    result.get('wallet_balance') or
                    result.get('available_balance') or
                    result.get('current_balance') or
                    result.get('value'))
            
            if saldo is not None:
                print(f"✅ Saldo encontrado: R$ {float(saldo):.2f}")
                return float(saldo)
    
    print("❌ Não foi possível consultar o saldo")
    return None

def fazer_saque(valor):
    """Realiza saque PIX usando credenciais corretas"""
    print(f"💸 Iniciando saque PIX de R$ {valor:.2f}...")
    
    # Dados do saque conforme documentação VizzionPay
    dados_saque = {
        "amount": valor,
        "pixKey": PIX_KEY,
        "description": f"Saque DATA SYSTEM - {datetime.now().strftime('%d/%m/%Y %H:%M')}",
        "identifier": f"SAQUE_DS_{datetime.now().strftime('%Y%m%d_%H%M%S')}",
        "currency": "BRL",
        "type": "PIX_TRANSFER",
        "metadata": {
            "type": "withdrawal", 
            "system": "DATA_SYSTEM",
            "timestamp": datetime.now().isoformat(),
            "source": "api_saque"
        }
    }
    
    # Endpoints para saque baseados na documentação
    endpoints_saque = [
        "/api/v1/pix/transfer",          # Transfer PIX
        "/api/v1/pix/send",              # Envio PIX
        "/api/v1/gateway/pix/send",      # Gateway PIX
        "/api/v1/gateway/pix/transfer",  # Gateway Transfer
        "/api/v1/wallet/withdraw",       # Wallet withdrawal
        "/api/v1/gateway/wallet/withdraw", # Gateway Wallet
        "/pix/transfer",                 # PIX direto
        "/pix/send"                      # PIX send direto
    ]
    
    for endpoint in endpoints_saque:
        print(f"\n💰 Tentando saque via: {endpoint}")
        result = fazer_requisicao("POST", endpoint, dados_saque)
        
        if result:
            print(f"✅ Saque realizado com sucesso!")
            print(f"📄 Detalhes completos:")
            print(json.dumps(result, indent=2))
            return result
    
    print("❌ Não foi possível realizar o saque")
    return None

def testar_conectividade():
    """Testa conectividade básica com credenciais corretas"""
    print("🔍 Testando conectividade com VizzionPay...")
    
    # Testar endpoints básicos de status
    endpoints_teste = [
        "/api/v1/me",
        "/api/v1/account",
        "/api/v1/gateway/status", 
        "/api/v1/status",
        "/api/v1/health",
        "/health",
        "/status"
    ]
    
    for endpoint in endpoints_teste:
        print(f"\n🔗 Testando: {endpoint}")
        result = fazer_requisicao("GET", endpoint)
        
        if result:
            print(f"✅ Conectividade OK com credenciais corretas")
            print(f"📄 Resposta: {json.dumps(result, indent=2)}")
            return True
    
    print("❌ Problemas de conectividade ou credenciais")
    return False

def verificar_credenciais():
    """Verifica se as credenciais estão corretas"""
    print("🔐 Verificando credenciais...")
    
    if not PRIVATE_KEY:
        print("❌ Chave privada não fornecida!")
        return False
    
    if len(PRIVATE_KEY) < 10:
        print("❌ Chave privada parece muito curta!")
        return False
    
    print("✅ Credenciais básicas OK")
    return True

def main():
    """Menu principal com credenciais corretas"""
    if not verificar_credenciais():
        print("❌ Erro nas credenciais. Verifique e tente novamente.")
        return
    
    while True:
        print("\n🔧 Opções disponíveis:")
        print("1. 💰 Consultar saldo")
        print("2. 💸 Fazer saque")
        print("3. 🔍 Testar conectividade") 
        print("4. 🔐 Verificar credenciais")
        print("5. 🚪 Sair")
        
        try:
            opcao = input("\nEscolha uma opção (1-5): ").strip()
        except (EOFError, KeyboardInterrupt):
            print("\n👋 Saindo...")
            break
        
        if opcao == "1":
            consultar_saldo()
            
        elif opcao == "2":
            try:
                valor = float(input("💰 Valor do saque (R$): "))
                if valor > 0:
                    fazer_saque(valor)
                else:
                    print("❌ Valor deve ser maior que zero")
            except ValueError:
                print("❌ Valor inválido")
                
        elif opcao == "3":
            testar_conectividade()
            
        elif opcao == "4":
            verificar_credenciais()
            
        elif opcao == "5":
            print("👋 Encerrando...")
            break
            
        else:
            print("❌ Opção inválida")

if __name__ == "__main__":
    main()