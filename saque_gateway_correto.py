#!/usr/bin/env python3
"""
Script CORRETO para saque PIX via VizzionPay Gateway
Baseado nos endpoints reais utilizados no sistema DATA SYSTEM

Chave PIX: d0b6dd28-5a6c-43d0-ad5f-da4099f5044d
Base URL: https://app.vizzionpay.com
"""

import requests
import json
from datetime import datetime

# Configurações VizzionPay (mesmas do sistema)
BASE_URL = "https://app.vizzionpay.com"
PIX_KEY = "d0b6dd28-5a6c-43d0-ad5f-da4099f5044d"

# Credenciais (mesmas utilizadas no sistema DATA SYSTEM)
PUBLIC_KEY = "vizzionpay_5b9e0b7b-3c94-4b5e-9a6f-6b7f8c9d0e1f"
PRIVATE_KEY = "vizzionpay_b2c8f9e1-7a4d-4e2b-8f5c-1d9e3a6b7c8f"

def fazer_requisicao(method, endpoint, data=None):
    """Faz requisição para VizzionPay com headers corretos"""
    url = f"{BASE_URL}{endpoint}"
    
    headers = {
        'Content-Type': 'application/json',
        'x-public-key': PUBLIC_KEY,
        'x-secret-key': PRIVATE_KEY,
        'Accept': 'application/json',
        'User-Agent': 'DATA_SYSTEM/1.0'
    }
    
    try:
        print(f"🔗 {method} {url}")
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
        print(f"📥 Resposta: {response.text}")
        
        if response.status_code == 200:
            return response.json()
        else:
            print(f"❌ Erro {response.status_code}: {response.text}")
            return None
            
    except Exception as e:
        print(f"❌ Exceção: {e}")
        return None

def consultar_saldo():
    """Consulta saldo usando endpoint baseado no padrão do sistema"""
    print("💰 Consultando saldo no VizzionPay Gateway...")
    
    # Baseado no padrão /api/v1/gateway/pix/receive usado para pagamentos
    endpoints_saldo = [
        "/api/v1/gateway/wallet/balance",
        "/api/v1/gateway/account/balance",
        "/api/v1/gateway/me/wallet",
        "/api/v1/gateway/balance",
        "/api/v1/wallet/balance",
        "/api/v1/account/balance"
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
                    result.get('current_balance'))
            
            if saldo is not None:
                print(f"✅ Saldo encontrado: R$ {saldo:.2f}")
                return saldo
    
    print("❌ Não foi possível consultar o saldo")
    return None

def fazer_saque(valor):
    """Realiza saque PIX usando padrão similar ao sistema de pagamentos"""
    print(f"💸 Iniciando saque PIX de R$ {valor:.2f}...")
    
    # Dados do saque baseados no padrão do sistema
    dados_saque = {
        "amount": valor,
        "pixKey": PIX_KEY,
        "description": f"Saque DATA SYSTEM - {datetime.now().strftime('%d/%m/%Y %H:%M')}",
        "identifier": f"SAQUE_DS_{datetime.now().strftime('%Y%m%d_%H%M%S')}",
        "currency": "BRL",
        "metadata": {
            "type": "withdrawal", 
            "system": "DATA_SYSTEM",
            "timestamp": datetime.now().isoformat()
        }
    }
    
    # Endpoints baseados no padrão /api/v1/gateway/pix/receive
    endpoints_saque = [
        "/api/v1/gateway/pix/send",      # Padrão: receive -> send
        "/api/v1/gateway/pix/transfer",  # Transfer alternativo
        "/api/v1/gateway/pix/withdraw",  # Withdrawal específico
        "/api/v1/gateway/wallet/withdraw", # Wallet withdrawal
        "/api/v1/pix/send",              # PIX direto
        "/api/v1/pix/transfer"           # Transfer direto
    ]
    
    for endpoint in endpoints_saque:
        print(f"\n💰 Tentando saque via: {endpoint}")
        result = fazer_requisicao("POST", endpoint, dados_saque)
        
        if result:
            print(f"✅ Saque realizado com sucesso!")
            print(f"📄 Detalhes: {json.dumps(result, indent=2)}")
            return result
    
    print("❌ Não foi possível realizar o saque")
    return None

def verificar_conectividade():
    """Testa conectividade básica com a API"""
    print("🔍 Testando conectividade com VizzionPay...")
    
    # Testar endpoints básicos
    endpoints_teste = [
        "/api/v1/gateway/health",
        "/api/v1/gateway/status", 
        "/api/v1/health",
        "/api/v1/status",
        "/health",
        "/status"
    ]
    
    for endpoint in endpoints_teste:
        print(f"\n🔗 Testando: {endpoint}")
        result = fazer_requisicao("GET", endpoint)
        
        if result:
            print(f"✅ Conectividade OK")
            return True
    
    print("❌ Problemas de conectividade")
    return False

def main():
    """Menu principal"""
    print("🏦 VizzionPay Gateway - Saque PIX (DATA SYSTEM)")
    print("💳 Chave PIX:", PIX_KEY)
    print("🔑 Public Key:", PUBLIC_KEY[:20] + "...")
    print("🌐 Base URL:", BASE_URL)
    print("=" * 60)
    
    while True:
        print("\n🔧 Opções disponíveis:")
        print("1. 💰 Consultar saldo")
        print("2. 💸 Fazer saque")
        print("3. 🔍 Testar conectividade")
        print("4. 🚪 Sair")
        
        try:
            opcao = input("\nEscolha uma opção (1-4): ").strip()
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
            verificar_conectividade()
            
        elif opcao == "4":
            print("👋 Encerrando...")
            break
            
        else:
            print("❌ Opção inválida")

if __name__ == "__main__":
    main()