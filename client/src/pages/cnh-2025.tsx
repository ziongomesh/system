import { useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { FileText, Calendar, Shield, Download, Eye, Zap, Cpu, Lock } from "lucide-react";
import Sidebar from "@/components/sidebar";
import Header from "@/components/header";

export default function Cnh2025() {
  useEffect(() => {
    document.title = "CNH 2025";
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
                <h1 className="text-3xl font-bold text-gray-900 dark:text-white">CNH 2025</h1>
                <Badge className="bg-gradient-to-r from-purple-500 to-pink-600 text-white animate-pulse">
                  <Zap className="w-3 h-3 mr-1" />
                  Premium
                </Badge>
              </div>
              <p className="text-gray-600 dark:text-gray-400 mt-2">
                Versão premium com tecnologia blockchain, AI e recursos futuristas de alta segurança
              </p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Recursos */}
              <Card className="lg:col-span-2 border-purple-200 dark:border-purple-800">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-purple-600 dark:text-purple-400">
                    <Shield className="w-5 h-5" />
                    Recursos CNH 2025
                  </CardTitle>
                  <CardDescription>
                    Tecnologias avançadas da versão premium 2025
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="flex items-start gap-3">
                      <div className="w-2 h-2 bg-purple-500 rounded-full mt-2"></div>
                      <div>
                        <h4 className="font-medium">Blockchain Security</h4>
                        <p className="text-sm text-gray-600 dark:text-gray-400">
                          Verificação via blockchain para autenticidade imutável
                        </p>
                      </div>
                    </div>
                    
                    <div className="flex items-start gap-3">
                      <div className="w-2 h-2 bg-purple-500 rounded-full mt-2"></div>
                      <div>
                        <h4 className="font-medium">AI Face Recognition</h4>
                        <p className="text-sm text-gray-600 dark:text-gray-400">
                          Reconhecimento facial por inteligência artificial
                        </p>
                      </div>
                    </div>
                    
                    <div className="flex items-start gap-3">
                      <div className="w-2 h-2 bg-pink-500 rounded-full mt-2"></div>
                      <div>
                        <h4 className="font-medium">Biometric QR Code</h4>
                        <p className="text-sm text-gray-600 dark:text-gray-400">
                          QR Code com dados biométricos integrados
                        </p>
                      </div>
                    </div>
                    
                    <div className="flex items-start gap-3">
                      <div className="w-2 h-2 bg-pink-500 rounded-full mt-2"></div>
                      <div>
                        <h4 className="font-medium">Smart Validation</h4>
                        <p className="text-sm text-gray-600 dark:text-gray-400">
                          Validação inteligente com machine learning
                        </p>
                      </div>
                    </div>
                    
                    <div className="flex items-start gap-3">
                      <div className="w-2 h-2 bg-yellow-500 rounded-full mt-2"></div>
                      <div>
                        <h4 className="font-medium">NFC Integration</h4>
                        <p className="text-sm text-gray-600 dark:text-gray-400">
                          Suporte para leitura NFC em dispositivos móveis
                        </p>
                      </div>
                    </div>
                    
                    <div className="flex items-start gap-3">
                      <div className="w-2 h-2 bg-yellow-500 rounded-full mt-2"></div>
                      <div>
                        <h4 className="font-medium">Real-time Sync</h4>
                        <p className="text-sm text-gray-600 dark:text-gray-400">
                          Sincronização em tempo real com bases governamentais
                        </p>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Informações Técnicas */}
              <Card className="border-purple-200 dark:border-purple-800">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Cpu className="w-5 h-5 text-purple-600" />
                    Especificações
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <div className="flex justify-between items-center mb-2">
                      <span className="text-sm font-medium">Versão</span>
                      <Badge className="bg-gradient-to-r from-purple-500 to-pink-600">2025.0</Badge>
                    </div>
                    <div className="flex justify-between items-center mb-2">
                      <span className="text-sm font-medium">Status</span>
                      <Badge className="bg-green-500 animate-pulse">Premium</Badge>
                    </div>
                    <div className="flex justify-between items-center mb-2">
                      <span className="text-sm font-medium">Formato</span>
                      <span className="text-sm text-gray-600">Multi-format</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-sm font-medium">Validade</span>
                      <span className="text-sm text-gray-600">Indefinida</span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Tecnologias Futuras */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <Card className="bg-gradient-to-br from-purple-50 to-pink-50 dark:from-purple-950/20 dark:to-pink-950/20 border-purple-200 dark:border-purple-800">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-purple-600 dark:text-purple-400">
                    <Lock className="w-5 h-5" />
                    Blockchain
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    Cada CNH é registrada em blockchain, garantindo autenticidade permanente e rastreabilidade completa.
                  </p>
                </CardContent>
              </Card>
              
              <Card className="bg-gradient-to-br from-blue-50 to-purple-50 dark:from-blue-950/20 dark:to-purple-950/20 border-blue-200 dark:border-blue-800">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-blue-600 dark:text-blue-400">
                    <Cpu className="w-5 h-5" />
                    AI Engine
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    Inteligência artificial detecta fraudes e valida documentos automaticamente.
                  </p>
                </CardContent>
              </Card>
              
              <Card className="bg-gradient-to-br from-pink-50 to-purple-50 dark:from-pink-950/20 dark:to-purple-950/20 border-pink-200 dark:border-pink-800">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-pink-600 dark:text-pink-400">
                    <Zap className="w-5 h-5" />
                    IoT Ready
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    Compatível com Internet das Coisas para veículos autônomos e smart cities.
                  </p>
                </CardContent>
              </Card>
            </div>

            {/* Status - Em Breve */}
            <Card className="border-purple-200 dark:border-purple-800 bg-gradient-to-r from-purple-50 to-pink-50 dark:from-purple-950/20 dark:to-pink-950/20">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-purple-600 dark:text-purple-400">
                  <Zap className="w-5 h-5" />
                  CNH 2025 Premium - Em Breve
                </CardTitle>
                <CardDescription className="text-purple-700 dark:text-purple-300">
                  Versão premium com tecnologias avançadas - Lançamento em breve
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="text-center py-8">
                  <div className="w-16 h-16 mx-auto mb-4 bg-gradient-to-r from-purple-100 to-pink-100 dark:from-purple-900/50 dark:to-pink-900/50 rounded-full flex items-center justify-center">
                    <Zap className="w-8 h-8 text-purple-600 dark:text-purple-400 animate-pulse" />
                  </div>
                  <p className="text-lg font-medium text-purple-800 dark:text-purple-200 mb-2">
                    Tecnologia Premium
                  </p>
                  <p className="text-sm text-purple-600 dark:text-purple-400">
                    A versão CNH 2025 com recursos futuristas estará disponível em breve. Aguarde o lançamento oficial.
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