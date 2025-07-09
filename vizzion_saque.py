#!/usr/bin/env python3
"""
Script para consulta de saldo e saque via VizzionPay API
Chave PIX: d0b6dd28-5a6c-43d0-ad5f-da4099f5044d
"""

import requests
import json
import os
from datetime import datetime
import uuid

class VizzionPay:
    def __init__(self):
        # Credenciais VizzionPay (usar as mesmas do sistema)
        self.public_key = os.getenv('VIZZIONPAY_PUBLIC_KEY', 'vizzionpay_5b9e0b7b-3c94-4b5e-9a6f-6b7f8c9d0e1f')
        self.private_key = os.getenv('VIZZIONPAY_PRIVATE_KEY', 'vizzionpay_sk_7c8d9e0f-1a2b-3c4d-5e6f-7a8b9c0d1e2f')
        self.base_url = 'https://app.vizzionpay.com/api/v1'
        self.pix_key = 'd0b6dd28-5a6c-43d0-ad5f-da4099f5044d'
        
        # Headers padrão para as requisições
        self.headers = {
            'Content-Type': 'application/json',
            'x-public-key': self.public_key,
            'x-secret-key': self.private_key
        }
    
    def consultar_saldo(self):
        """Consulta o saldo disponível na conta VizzionPay"""
        try:
            print("🔍 Consultando saldo...")
            
            # Endpoint para consultar saldo (verificar documentação real da API)
            url = f"{self.base_url}/wallet/balance"
            
            response = requests.get(url, headers=self.headers)
            
            if response.status_code == 200:
                data = response.json()
                saldo = data.get('balance', 0)
                print(f"💰 Saldo atual: R$ {saldo:.2f}")
                return saldo
            else:
                print(f"❌ Erro ao consultar saldo: {response.status_code}")
                print(f"   Resposta: {response.text}")
                return None
                
        except Exception as e:
            print(f"❌ Erro na consulta: {e}")
            return None
    
    def fazer_saque(self, valor, descricao="Saque automático"):
        """Realiza um saque PIX via API"""
        try:
            print(f"💸 Iniciando saque de R$ {valor:.2f}...")
            
            # Dados do saque
            saque_data = {
                "amount": valor,
                "pixKey": self.pix_key,
                "description": descricao,
                "identifier": f"SAQUE_{datetime.now().strftime('%Y%m%d_%H%M%S')}",
                "metadata": {
                    "type": "withdrawal",
                    "timestamp": datetime.now().isoformat()
                }
            }
            
            # Endpoint para saque PIX (verificar documentação real da API)
            url = f"{self.base_url}/gateway/pix/send"
            
            response = requests.post(url, headers=self.headers, json=saque_data)
            
            if response.status_code == 200:
                data = response.json()
                print(f"✅ Saque realizado com sucesso!")
                print(f"   ID da transação: {data.get('transactionId', 'N/A')}")
                print(f"   Status: {data.get('status', 'N/A')}")
                return data
            else:
                print(f"❌ Erro no saque: {response.status_code}")
                print(f"   Resposta: {response.text}")
                return None
                
        except Exception as e:
            print(f"❌ Erro no saque: {e}")
            return None
    
    def listar_transacoes(self, limite=10):
        """Lista as últimas transações"""
        try:
            print(f"📊 Consultando últimas {limite} transações...")
            
            url = f"{self.base_url}/transactions?limit={limite}"
            response = requests.get(url, headers=self.headers)
            
            if response.status_code == 200:
                data = response.json()
                transacoes = data.get('transactions', [])
                
                print(f"\n📋 Últimas {len(transacoes)} transações:")
                for i, tx in enumerate(transacoes, 1):
                    print(f"{i}. {tx.get('type', 'N/A')} - R$ {tx.get('amount', 0):.2f} - {tx.get('status', 'N/A')}")
                
                return transacoes
            else:
                print(f"❌ Erro ao listar transações: {response.status_code}")
                return []
                
        except Exception as e:
            print(f"❌ Erro ao listar transações: {e}")
            return []

def main():
    """Função principal do script"""
    print("🏦 VizzionPay - Sistema de Saque PIX")
    print("=" * 50)
    
    # Inicializar cliente VizzionPay
    vizzion = VizzionPay()
    
    # Verificar se as credenciais estão configuradas
    if vizzion.public_key == 'sua_public_key_aqui' or vizzion.private_key == 'sua_private_key_aqui':
        print("⚠️  CONFIGURE AS CREDENCIAIS:")
        print("   export VIZZIONPAY_PUBLIC_KEY='sua_public_key'")
        print("   export VIZZIONPAY_PRIVATE_KEY='sua_private_key'")
        print("   ou edite diretamente no script")
        return
    
    while True:
        print("\n🔧 Opções disponíveis:")
        print("1. Consultar saldo")
        print("2. Fazer saque")
        print("3. Listar transações")
        print("4. Sair")
        
        opcao = input("\nEscolha uma opção (1-4): ").strip()
        
        if opcao == "1":
            saldo = vizzion.consultar_saldo()
            
        elif opcao == "2":
            try:
                valor = float(input("Digite o valor do saque (R$): "))
                if valor <= 0:
                    print("❌ Valor deve ser maior que zero")
                    continue
                
                descricao = input("Descrição (opcional): ").strip()
                if not descricao:
                    descricao = "Saque automático"
                
                resultado = vizzion.fazer_saque(valor, descricao)
                
            except ValueError:
                print("❌ Valor inválido. Digite um número.")
                
        elif opcao == "3":
            try:
                limite = int(input("Quantas transações mostrar? (padrão: 10): ") or "10")
                vizzion.listar_transacoes(limite)
            except ValueError:
                vizzion.listar_transacoes()
                
        elif opcao == "4":
            print("👋 Saindo...")
            break
            
        else:
            print("❌ Opção inválida. Digite 1, 2, 3 ou 4.")

if __name__ == "__main__":
    main()