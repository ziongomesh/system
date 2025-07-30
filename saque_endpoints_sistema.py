#!/usr/bin/env python3
"""
Script para saque PIX usando os mesmos endpoints do sistema DATA SYSTEM
Baseado nos endpoints que funcionam no sistema de pagamentos
"""

import requests
import json
from datetime import datetime

# Configurações VizzionPay (mesmas do sistema)
BASE_URL = "https://app.vizzionpay.com"
PIX_KEY = "d0b6dd28-5a6c-43d0-ad5f-da4099f5044d"
PUBLIC_KEY = "franchagasxavier64_"
PRIVATE_KEY = "dn03bvud1x4m7w8ug8sw9dp60rxf1e4ratwplog1ckgb6ja9uamkfwtqrk9vp39k"

print(f"""
🏦 VizzionPay Gateway - Saque PIX (Endpoints do Sistema)
💳 Chave PIX: {PIX_KEY}
🔑 Public Key: {PUBLIC_KEY}
🌐 Base URL: {BASE_URL}
🎯 Usando endpoints do sistema DATA SYSTEM
""" + "=" * 60)

def fazer_requisicao(method, endpoint, data=None):
    """Faz requisição usando o mesmo formato do sistema"""
    url = f"{BASE_URL}{endpoint}"
    
    headers = {
        'Content-Type': 'application/json',
        'x-public-key': PUBLIC_KEY,
        'x-secret-key': PRIVATE_KEY,
        'Accept': 'application/json',
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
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
        print(f"📥 Resposta: {response.text}")
        
        if response.status_code == 200:
            return response.json()
        else:
            print(f"❌ Erro {response.status_code}: {response.text}")
            return None
            
    except Exception as e:
        print(f"❌ Exceção: {e}")
        return None

def consultar_saldo_sistema():
    """Consulta saldo usando endpoints do sistema DATA SYSTEM"""
    print("💰 Consultando saldo usando endpoints do sistema...")
    
    # Endpoints baseados no sistema de pagamentos DATA SYSTEM
    endpoints_sistema = [
        "/api/gateway/balance",           # Endpoint principal do sistema
        "/api/gateway/wallet",            # Wallet do gateway
        "/api/merchant/balance",          # Merchant balance
        "/api/merchant/wallet",           # Merchant wallet
        "/api/v1/merchant/balance",       # Merchant v1
        "/api/v1/gateway/balance",        # Gateway v1
        "/api/balance",                   # Balance direto
        "/gateway/balance",               # Gateway direto
        "/merchant/balance",              # Merchant direto
        "/wallet",                        # Wallet direto
    ]
    
    for endpoint in endpoints_sistema:
        print(f"\n🔍 Testando endpoint do sistema: {endpoint}")
        result = fazer_requisicao("GET", endpoint)
        
        if result:
            # Verificar campos possíveis de saldo
            saldo = (result.get('balance') or 
                    result.get('amount') or 
                    result.get('wallet_balance') or
                    result.get('available_balance') or
                    result.get('current_balance') or
                    result.get('value') or
                    result.get('saldo'))
            
            if saldo is not None:
                print(f"✅ Saldo encontrado: R$ {float(saldo):.2f}")
                return float(saldo)
    
    print("❌ Não foi possível consultar o saldo")
    return None

def fazer_saque_sistema(valor):
    """Realiza saque usando endpoints do sistema DATA SYSTEM"""
    print(f"💸 Iniciando saque PIX de R$ {valor:.2f}...")
    
    # Dados do saque baseados no sistema
    dados_saque = {
        "value": valor,                   # Campo usado no sistema
        "amount": valor,                  # Alternativo
        "pix_key": PIX_KEY,              # Chave PIX
        "pixKey": PIX_KEY,               # Alternativo
        "description": f"Saque DATA SYSTEM - {datetime.now().strftime('%d/%m/%Y %H:%M')}",
        "type": "PIX_TRANSFER",
        "currency": "BRL",
        "identifier": f"SAQUE_DS_{datetime.now().strftime('%Y%m%d_%H%M%S')}",
    }
    
    # Endpoints baseados no sistema de saques
    endpoints_saque = [
        "/api/gateway/pix/transfer",      # Endpoint principal do sistema
        "/api/gateway/transfer",          # Transfer gateway
        "/api/merchant/pix/send",         # Merchant PIX
        "/api/merchant/transfer",         # Merchant transfer
        "/api/v1/gateway/pix/transfer",   # Gateway v1 PIX
        "/api/v1/merchant/pix/send",      # Merchant v1 PIX
        "/api/pix/transfer",              # PIX direto
        "/api/transfer",                  # Transfer direto
        "/gateway/pix/transfer",          # Gateway PIX direto
        "/merchant/pix/send",             # Merchant PIX direto
    ]
    
    for endpoint in endpoints_saque:
        print(f"\n💰 Tentando saque via endpoint do sistema: {endpoint}")
        result = fazer_requisicao("POST", endpoint, dados_saque)
        
        if result:
            print(f"✅ Saque realizado com sucesso!")
            print(f"📄 Detalhes completos:")
            print(json.dumps(result, indent=2))
            return result
    
    print("❌ Não foi possível realizar o saque")
    return None

def testar_endpoints_sistema():
    """Testa endpoints específicos do sistema DATA SYSTEM"""
    print("🔍 Testando endpoints do sistema DATA SYSTEM...")
    
    # Endpoints de status/health do sistema
    endpoints_teste = [
        "/api/gateway/status",
        "/api/merchant/status", 
        "/api/gateway/health",
        "/api/merchant/health",
        "/api/status",
        "/api/health",
        "/gateway/status",
        "/merchant/status",
        "/status",
        "/health"
    ]
    
    for endpoint in endpoints_teste:
        print(f"\n🔗 Testando endpoint do sistema: {endpoint}")
        result = fazer_requisicao("GET", endpoint)
        
        if result:
            print(f"✅ Conectividade OK com endpoint do sistema")
            print(f"📄 Resposta: {json.dumps(result, indent=2)}")
            return True
    
    print("❌ Problemas com endpoints do sistema")
    return False

def main():
    """Menu principal usando endpoints do sistema"""
    while True:
        print("\n🔧 Opções do sistema DATA SYSTEM:")
        print("1. 💰 Consultar saldo (endpoints sistema)")
        print("2. 💸 Fazer saque (endpoints sistema)")
        print("3. 🔍 Testar endpoints sistema")
        print("4. 🚪 Sair")
        
        try:
            opcao = input("\nEscolha uma opção (1-4): ").strip()
        except (EOFError, KeyboardInterrupt):
            print("\n👋 Saindo...")
            break
        
        if opcao == "1":
            consultar_saldo_sistema()
            
        elif opcao == "2":
            try:
                valor = float(input("💰 Valor do saque (R$): "))
                if valor > 0:
                    fazer_saque_sistema(valor)
                else:
                    print("❌ Valor deve ser maior que zero")
            except ValueError:
                print("❌ Valor inválido")
                
        elif opcao == "3":
            testar_endpoints_sistema()
            
        elif opcao == "4":
            print("👋 Encerrando...")
            break
            
        else:
            print("❌ Opção inválida")

if __name__ == "__main__":
    main()