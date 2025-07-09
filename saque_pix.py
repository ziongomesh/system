#!/usr/bin/env python3
"""
Script simples para saque PIX via VizzionPay
Chave PIX: d0b6dd28-5a6c-43d0-ad5f-da4099f5044d
"""

import requests
import json
from datetime import datetime

# Configurações
PUBLIC_KEY = "vizzionpay_5b9e0b7b-3c94-4b5e-9a6f-6b7f8c9d0e1f"
PRIVATE_KEY = "vizzionpay_sk_7c8d9e0f-1a2b-3c4d-5e6f-7a8b9c0d1e2f"
PIX_KEY = "d0b6dd28-5a6c-43d0-ad5f-da4099f5044d"
BASE_URL = "https://app.vizzionpay.com/api/v1"

def consultar_saldo():
    """Consulta saldo da conta VizzionPay"""
    print("🔍 Consultando saldo na VizzionPay...")
    
    headers = {
        'Content-Type': 'application/json',
        'x-public-key': PUBLIC_KEY,
        'x-secret-key': PRIVATE_KEY
    }
    
    try:
        # Lista de endpoints para testar (baseado na documentação VizzionPay)
        endpoints = [
            "/wallet/balance",
            "/account/balance", 
            "/gateway/balance",
            "/user/wallet",
            "/v1/wallet/balance",
            "/balance",
            "/me/wallet",
            "/api/wallet/balance",
            "/api/v1/balance"
        ]
        
        for i, endpoint in enumerate(endpoints, 1):
            print(f"  [{i}/{len(endpoints)}] Testando: {BASE_URL}{endpoint}")
            
            try:
                response = requests.get(f"{BASE_URL}{endpoint}", headers=headers, timeout=10)
                
                if response.status_code == 200:
                    data = response.json()
                    print(f"✅ Resposta: {data}")
                    
                    # Tentar diferentes campos para o saldo
                    saldo = (data.get('balance') or 
                            data.get('amount') or 
                            data.get('value') or 
                            data.get('wallet_balance') or 
                            data.get('available_balance') or 0)
                    
                    print(f"💰 Saldo encontrado: R$ {saldo:.2f}")
                    return saldo
                    
                elif response.status_code == 404:
                    print(f"    404 - Endpoint não existe")
                    continue
                else:
                    print(f"    Erro {response.status_code}: {response.text[:100]}")
                    
            except requests.exceptions.Timeout:
                print(f"    Timeout - Endpoint demorou para responder")
            except Exception as e:
                print(f"    Exceção: {e}")
        
        print("❌ Nenhum endpoint de saldo funcionou")
        print("💡 Dica: Verifique se as credenciais estão corretas")
        return None
            
    except Exception as e:
        print(f"❌ Erro geral: {e}")
        return None

def fazer_saque(valor):
    """Faz saque PIX"""
    print(f"💸 Fazendo saque de R$ {valor:.2f} para {PIX_KEY}")
    
    headers = {
        'Content-Type': 'application/json',
        'x-public-key': PUBLIC_KEY,
        'x-secret-key': PRIVATE_KEY
    }
    
    dados = {
        "amount": valor,
        "pixKey": PIX_KEY,
        "description": f"Saque automático - {datetime.now().strftime('%d/%m/%Y %H:%M')}",
        "identifier": f"SAQUE_{datetime.now().strftime('%Y%m%d_%H%M%S')}"
    }
    
    try:
        # Tentar diferentes endpoints de saque PIX
        endpoints = [
            "/gateway/pix/send",
            "/pix/transfer",
            "/wallet/withdraw",
            "/gateway/pix/withdrawal",
            "/v1/pix/send"
        ]
        
        for endpoint in endpoints:
            print(f"  Tentando: {BASE_URL}{endpoint}")
            response = requests.post(f"{BASE_URL}{endpoint}", headers=headers, json=dados)
            
            if response.status_code == 200:
                result = response.json()
                print(f"✅ Saque realizado!")
                print(f"   ID: {result.get('transactionId', result.get('id', 'N/A'))}")
                print(f"   Status: {result.get('status', 'N/A')}")
                return result
            elif response.status_code == 404:
                continue
            else:
                print(f"❌ Erro {response.status_code}: {response.text}")
        
        print("❌ Nenhum endpoint de saque funcionou")
        return None
            
    except Exception as e:
        print(f"❌ Erro: {e}")
        return None

def main():
    print("🏦 Sistema de Saque PIX - VizzionPay")
    print("=" * 40)
    
    while True:
        print("\nOpções:")
        print("1. Consultar saldo")
        print("2. Fazer saque")
        print("3. Sair")
        
        opcao = input("\nDigite sua opção: ").strip()
        
        if opcao == "1":
            consultar_saldo()
            
        elif opcao == "2":
            try:
                valor = float(input("Valor do saque (R$): "))
                if valor > 0:
                    fazer_saque(valor)
                else:
                    print("❌ Valor deve ser maior que 0")
            except ValueError:
                print("❌ Valor inválido")
                
        elif opcao == "3":
            print("👋 Até logo!")
            break
            
        else:
            print("❌ Opção inválida")

if __name__ == "__main__":
    main()