import { useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { FileText, Calendar, Shield, Download, Eye } from "lucide-react";
import Sidebar from "@/components/sidebar";
import Header from "@/components/header";

export default function Cnh2022() {
  useEffect(() => {
    document.title = "CNH 2022";
  }, []);

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950 flex">
      <Sidebar />
      
      <div className="flex-1 flex flex-col">
        <Header />
        
        <main className="p-6">
          <div className="max-w-7xl mx-auto space-y-6">
            <div className="mb-6">
              <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">CNH 2022</h1>
              <p className="text-gray-600 dark:text-gray-400">
                Sistema de CNH padrão 2022 com funcionalidades básicas de segurança
              </p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Recursos */}
              <Card className="lg:col-span-2">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Shield className="w-5 h-5" />
                    Recursos CNH 2022
                  </CardTitle>
                  <CardDescription>
                    Funcionalidades disponíveis na versão 2022
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="flex items-start gap-3">
                      <div className="w-2 h-2 bg-green-500 rounded-full mt-2"></div>
                      <div>
                        <h4 className="font-medium">QR Code de Verificação</h4>
                        <p className="text-sm text-gray-600 dark:text-gray-400">
                          QR Code padrão para validação básica do documento
                        </p>
                      </div>
                    </div>
                    
                    <div className="flex items-start gap-3">
                      <div className="w-2 h-2 bg-green-500 rounded-full mt-2"></div>
                      <div>
                        <h4 className="font-medium">Design Padrão DETRAN</h4>
                        <p className="text-sm text-gray-600 dark:text-gray-400">
                          Layout oficial conforme especificações do DETRAN 2022
                        </p>
                      </div>
                    </div>
                    
                    <div className="flex items-start gap-3">
                      <div className="w-2 h-2 bg-green-500 rounded-full mt-2"></div>
                      <div>
                        <h4 className="font-medium">Validação de Dados</h4>
                        <p className="text-sm text-gray-600 dark:text-gray-400">
                          Sistema básico de validação de CPF e dados pessoais
                        </p>
                      </div>
                    </div>
                    
                    <div className="flex items-start gap-3">
                      <div className="w-2 h-2 bg-green-500 rounded-full mt-2"></div>
                      <div>
                        <h4 className="font-medium">Foto e Assinatura Digital</h4>
                        <p className="text-sm text-gray-600 dark:text-gray-400">
                          Suporte para upload de foto e assinatura digitalizada
                        </p>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Informações Técnicas */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <FileText className="w-5 h-5" />
                    Especificações
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <div className="flex justify-between items-center mb-2">
                      <span className="text-sm font-medium">Versão</span>
                      <Badge variant="outline">2022.1</Badge>
                    </div>
                    <div className="flex justify-between items-center mb-2">
                      <span className="text-sm font-medium">Status</span>
                      <Badge variant="secondary">Ativo</Badge>
                    </div>
                    <div className="flex justify-between items-center mb-2">
                      <span className="text-sm font-medium">Formato</span>
                      <span className="text-sm text-gray-600">PDF/PNG</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-sm font-medium">Validade</span>
                      <span className="text-sm text-gray-600">5 anos</span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Status - Em Breve */}
            <Card className="border-yellow-200 dark:border-yellow-800 bg-yellow-50 dark:bg-yellow-950/20">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-yellow-600 dark:text-yellow-400">
                  <Calendar className="w-5 h-5" />
                  CNH 2022 - Em Breve
                </CardTitle>
                <CardDescription className="text-yellow-700 dark:text-yellow-300">
                  Sistema em desenvolvimento - Funcionalidades serão liberadas em breve
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="text-center py-8">
                  <div className="w-16 h-16 mx-auto mb-4 bg-yellow-100 dark:bg-yellow-900/50 rounded-full flex items-center justify-center">
                    <Calendar className="w-8 h-8 text-yellow-600 dark:text-yellow-400" />
                  </div>
                  <p className="text-lg font-medium text-yellow-800 dark:text-yellow-200 mb-2">
                    Em Desenvolvimento
                  </p>
                  <p className="text-sm text-yellow-600 dark:text-yellow-400">
                    O sistema CNH 2022 estará disponível em breve. Aguarde as próximas atualizações.
                  </p>
                </div>
              </CardContent>
            </Card>
          </div>
        </main>
      </div>
    </div>
  );
}