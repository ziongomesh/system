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
    print("🔍 Consultando saldo...")
    
    headers = {
        'Content-Type': 'application/json',
        'x-public-key': PUBLIC_KEY,
        'x-secret-key': PRIVATE_KEY
    }
    
    try:
        # Tentar endpoint de saldo
        response = requests.get(f"{BASE_URL}/wallet/balance", headers=headers)
        
        if response.status_code == 200:
            data = response.json()
            saldo = data.get('balance', 0)
            print(f"💰 Saldo atual: R$ {saldo:.2f}")
            return saldo
        else:
            print(f"❌ Erro {response.status_code}: {response.text}")
            return None
            
    except Exception as e:
        print(f"❌ Erro: {e}")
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
        response = requests.post(f"{BASE_URL}/gateway/pix/send", headers=headers, json=dados)
        
        if response.status_code == 200:
            result = response.json()
            print(f"✅ Saque realizado!")
            print(f"   ID: {result.get('transactionId', 'N/A')}")
            print(f"   Status: {result.get('status', 'N/A')}")
            return result
        else:
            print(f"❌ Erro {response.status_code}: {response.text}")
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