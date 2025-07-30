import { useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { FileText, Calendar, Shield, Download, Eye, Star } from "lucide-react";
import Sidebar from "@/components/sidebar";
import Header from "@/components/header";

export default function Cnh2024() {
  useEffect(() => {
    document.title = "CNH 2024";
  }, []);

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950 flex">
      <Sidebar />
      
      <div className="flex-1 flex flex-col">
        <Header />
        
        <main className="p-6">
          <div className="max-w-7xl mx-auto space-y-6">
            <div className="mb-6">
              <div className="flex items-center gap-3">
                <h1 className="text-3xl font-bold text-gray-900 dark:text-white">CNH 2024</h1>
                <Badge className="bg-gradient-to-r from-blue-500 to-purple-600 text-white">
                  <Star className="w-3 h-3 mr-1" />
                  Recomendado
                </Badge>
              </div>
              <p className="text-gray-600 dark:text-gray-400 mt-2">
                Versão aprimorada com recursos de segurança avançados e melhor experiência do usuário
              </p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Recursos */}
              <Card className="lg:col-span-2">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Shield className="w-5 h-5" />
                    Recursos CNH 2024
                  </CardTitle>
                  <CardDescription>
                    Funcionalidades disponíveis na versão 2024
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="flex items-start gap-3">
                      <div className="w-2 h-2 bg-green-500 rounded-full mt-2"></div>
                      <div>
                        <h4 className="font-medium">QR Code Criptografado</h4>
                        <p className="text-sm text-gray-600 dark:text-gray-400">
                          QR Code com criptografia avançada para maior segurança
                        </p>
                      </div>
                    </div>
                    
                    <div className="flex items-start gap-3">
                      <div className="w-2 h-2 bg-green-500 rounded-full mt-2"></div>
                      <div>
                        <h4 className="font-medium">Design Modernizado</h4>
                        <p className="text-sm text-gray-600 dark:text-gray-400">
                          Layout atualizado com elementos visuais aprimorados
                        </p>
                      </div>
                    </div>
                    
                    <div className="flex items-start gap-3">
                      <div className="w-2 h-2 bg-blue-500 rounded-full mt-2"></div>
                      <div>
                        <h4 className="font-medium">Validação Aprimorada</h4>
                        <p className="text-sm text-gray-600 dark:text-gray-400">
                          Sistema avançado de validação com verificação em tempo real
                        </p>
                      </div>
                    </div>
                    
                    <div className="flex items-start gap-3">
                      <div className="w-2 h-2 bg-blue-500 rounded-full mt-2"></div>
                      <div>
                        <h4 className="font-medium">Recursos Antifraude</h4>
                        <p className="text-sm text-gray-600 dark:text-gray-400">
                          Elementos de segurança adicionais contra falsificação
                        </p>
                      </div>
                    </div>
                    
                    <div className="flex items-start gap-3">
                      <div className="w-2 h-2 bg-purple-500 rounded-full mt-2"></div>
                      <div>
                        <h4 className="font-medium">Integração Digital</h4>
                        <p className="text-sm text-gray-600 dark:text-gray-400">
                          Compatibilidade com sistemas digitais governamentais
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
                      <Badge variant="default">2024.2</Badge>
                    </div>
                    <div className="flex justify-between items-center mb-2">
                      <span className="text-sm font-medium">Status</span>
                      <Badge className="bg-green-500">Ativo</Badge>
                    </div>
                    <div className="flex justify-between items-center mb-2">
                      <span className="text-sm font-medium">Formato</span>
                      <span className="text-sm text-gray-600">PDF/PNG/JPEG</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-sm font-medium">Validade</span>
                      <span className="text-sm text-gray-600">10 anos</span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Novidades */}
            <Card className="border-blue-200 dark:border-blue-800">
              <CardHeader>
                <CardTitle className="text-blue-600 dark:text-blue-400">Novidades na Versão 2024</CardTitle>
                <CardDescription>
                  Recursos exclusivos desta versão
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="p-4 bg-blue-50 dark:bg-blue-950/30 rounded-lg">
                    <h4 className="font-medium text-blue-900 dark:text-blue-100 mb-2">Código de Segurança</h4>
                    <p className="text-sm text-blue-700 dark:text-blue-300">
                      Novo campo de código de segurança para validação adicional
                    </p>
                  </div>
                  
                  <div className="p-4 bg-purple-50 dark:bg-purple-950/30 rounded-lg">
                    <h4 className="font-medium text-purple-900 dark:text-purple-100 mb-2">RENACH Atualizado</h4>
                    <p className="text-sm text-purple-700 dark:text-purple-300">
                      Sistema RENACH integrado com validação automática
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Ações */}
            <Card>
              <CardHeader>
                <CardTitle>Ações Disponíveis</CardTitle>
                <CardDescription>
                  Ferramentas e funcionalidades para CNH 2024
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="flex flex-wrap gap-4">
                  <Button className="flex items-center gap-2 bg-gradient-to-r from-blue-500 to-purple-600">
                    <FileText className="w-4 h-4" />
                    Criar Nova CNH 2024
                  </Button>
                  
                  <Button variant="outline" className="flex items-center gap-2">
                    <Eye className="w-4 h-4" />
                    Visualizar Modelo
                  </Button>
                  
                  <Button variant="outline" className="flex items-center gap-2">
                    <Download className="w-4 h-4" />
                    Download Template
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        </main>
      </div>
    </div>
  );
}