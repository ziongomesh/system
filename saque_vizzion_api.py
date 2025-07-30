#!/usr/bin/env python3
"""
Script para consulta de saldo e saque PIX via VizzionPay API
Baseado nas mesmas configurações do sistema DATA SYSTEM

Chave PIX: d0b6dd28-5a6c-43d0-ad5f-da4099f5044d
Credenciais: vizzionpay_5b9e0b7b-3c94-4b5e-9a6f-6b7f8c9d0e1f
"""

import requests
import json
from datetime import datetime
import sys

# Configurações da API VizzionPay (mesmas do sistema principal)
PUBLIC_KEY = "vizzionpay_5b9e0b7b-3c94-4b5e-9a6f-6b7f8c9d0e1f"
PRIVATE_KEY = "vizzionpay_sk_7c8d9e0f-1a2b-3c4d-5e6f-7a8b9c0d1e2f"
PIX_KEY = "d0b6dd28-5a6c-43d0-ad5f-da4099f5044d"
BASE_URL = "https://app.vizzionpay.com/api/v1"

def fazer_requisicao(method, endpoint, data=None):
    """Função genérica para fazer requisições à API VizzionPay"""
    headers = {
        'Content-Type': 'application/json',
        'x-public-key': PUBLIC_KEY,
        'x-secret-key': PRIVATE_KEY
    }
    
    url = f"{BASE_URL}{endpoint}"
    print(f"📡 {method.upper()} {url}")
    
    try:
        if method.lower() == 'get':
            response = requests.get(url, headers=headers)
        else:
            response = requests.post(url, headers=headers, json=data)
        
        print(f"📊 Status: {response.status_code}")
        
        if response.status_code == 200:
            return response.json()
        else:
            print(f"❌ Erro: {response.text}")
            return None
            
    except Exception as e:
        print(f"❌ Exceção: {e}")
        return None

def consultar_saldo():
    """Consulta saldo da conta VizzionPay tentando vários endpoints"""
    print("💰 Consultando saldo na VizzionPay Gateway...")
    
    # Endpoints corretos baseados na URL usada no sistema (app.vizzionpay.com/api/v1/gateway)
    endpoints = [
        "/api/v1/gateway/wallet",
        "/api/v1/gateway/balance", 
        "/api/v1/gateway/account",
        "/api/v1/gateway/me",
        "/api/v1/wallet/balance",
        "/api/v1/account/balance",
        "/api/v1/user/wallet",
        "/v1/gateway/wallet",
        "/v1/gateway/balance",
        "/gateway/wallet",
        "/gateway/balance"
    ]
    
    for endpoint in endpoints:
        print(f"\n🔍 Tentando endpoint: {endpoint}")
        result = fazer_requisicao("GET", endpoint)
        
        if result:
            # Tentar diferentes campos para o saldo
            saldo = result.get('balance', result.get('amount', result.get('value', result.get('wallet_balance', 0))))
            if saldo is not None:
                print(f"✅ Saldo encontrado: R$ {saldo:.2f}")
                return saldo
    
    print("❌ Não foi possível consultar o saldo")
    return None

def fazer_saque(valor):
    """Realiza saque PIX tentando vários endpoints"""
    print(f"💸 Iniciando saque de R$ {valor:.2f} para chave PIX: {PIX_KEY}")
    
    dados_saque = {
        "amount": valor,
        "pixKey": PIX_KEY,
        "description": f"Saque automático DATA SYSTEM - {datetime.now().strftime('%d/%m/%Y %H:%M')}",
        "identifier": f"SAQUE_DS_{datetime.now().strftime('%Y%m%d_%H%M%S')}",
        "currency": "BRL"
    }
    
    print(f"📦 Dados do saque: {json.dumps(dados_saque, indent=2)}")
    
    # Endpoints corretos baseados na URL usada no sistema para PIX
    endpoints = [
        "/api/v1/gateway/pix/send",
        "/api/v1/gateway/pix/transfer", 
        "/api/v1/gateway/pix/withdrawal",
        "/api/v1/gateway/wallet/withdraw",
        "/api/v1/pix/send",
        "/api/v1/pix/transfer",
        "/v1/gateway/pix/send",
        "/v1/gateway/pix/transfer",
        "/gateway/pix/send",
        "/gateway/pix/transfer"
    ]
    
    for endpoint in endpoints:
        print(f"\n🔍 Tentando endpoint: {endpoint}")
        result = fazer_requisicao("POST", endpoint, dados_saque)
        
        if result:
            print(f"✅ Saque realizado com sucesso!")
            print(f"📄 Resposta completa: {json.dumps(result, indent=2)}")
            return result
    
    print("❌ Não foi possível realizar o saque")
    return None

def listar_transacoes():
    """Lista transações da conta"""
    print("📊 Consultando transações...")
    
    endpoints = [
        "/transactions",
        "/wallet/transactions",
        "/gateway/transactions",
        "/me/transactions"
    ]
    
    for endpoint in endpoints:
        print(f"\n🔍 Tentando endpoint: {endpoint}")
        result = fazer_requisicao("GET", endpoint)
        
        if result:
            transacoes = result if isinstance(result, list) else result.get('transactions', result.get('data', []))
            print(f"✅ {len(transacoes)} transações encontradas")
            
            for i, tx in enumerate(transacoes[:10], 1):  # Mostrar apenas as 10 primeiras
                print(f"{i}. {tx}")
            
            return transacoes
    
    print("❌ Não foi possível listar transações")
    return []

def main():
    """Função principal com menu interativo"""
    print("🏦 VizzionPay - Sistema de Saque PIX")
    print("💳 Chave PIX:", PIX_KEY)
    print("🔑 Public Key:", PUBLIC_KEY[:20] + "...")
    print("=" * 50)
    
    while True:
        print("\n🔧 Opções disponíveis:")
        print("1. Consultar saldo")
        print("2. Fazer saque")
        print("3. Listar transações")
        print("4. Testar conectividade")
        print("5. Sair")
        
        try:
            opcao = input("\nEscolha uma opção (1-5): ").strip()
        except (EOFError, KeyboardInterrupt):
            print("\n👋 Saindo...")
            break
        
        if opcao == "1":
            consultar_saldo()
            
        elif opcao == "2":
            try:
                valor = float(input("💰 Digite o valor do saque (R$): "))
                if valor > 0:
                    fazer_saque(valor)
                else:
                    print("❌ Valor deve ser maior que zero")
            except ValueError:
                print("❌ Valor inválido. Digite um número.")
                
        elif opcao == "3":
            listar_transacoes()
            
        elif opcao == "4":
            print("🔄 Testando conectividade com a API...")
            result = fazer_requisicao("GET", "/")
            if result:
                print("✅ API respondeu:")
                print(json.dumps(result, indent=2))
            else:
                print("❌ API não respondeu corretamente")
                
        elif opcao == "5":
            print("👋 Até logo!")
            break
            
        else:
            print("❌ Opção inválida. Digite 1, 2, 3, 4 ou 5.")

if __name__ == "__main__":
    # Se executado sem input interativo, apenas testar
    if len(sys.argv) > 1 and sys.argv[1] == "--test":
        print("🧪 Modo de teste - apenas consultas")
        consultar_saldo()
        listar_transacoes()
    else:
        main()