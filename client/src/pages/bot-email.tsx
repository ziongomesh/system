import { useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Mail, Send, Settings, BarChart3, FileText, Paperclip } from "lucide-react";
import Sidebar from "@/components/sidebar";
import Header from "@/components/header";

export default function BotEmail() {
  useEffect(() => {
    document.title = "Bot Email";
  }, []);

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950 flex">
      <Sidebar />
      
      <div className="flex-1 flex flex-col">
        <Header />
        
        <main className="p-6">
          <div className="max-w-7xl mx-auto space-y-6">
            <div className="mb-6">
              <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">Bot Email</h1>
              <p className="text-gray-600 dark:text-gray-400">
                Sistema automatizado de envio de emails com anexos e templates personalizados
              </p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Funcionalidades */}
              <Card className="lg:col-span-2">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Mail className="w-5 h-5" />
                    Funcionalidades do Bot Email
                  </CardTitle>
                  <CardDescription>
                    Recursos avançados para automação de email
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="flex items-start gap-3">
                      <div className="w-2 h-2 bg-green-500 rounded-full mt-2"></div>
                      <div>
                        <h4 className="font-medium">Envio com Anexos</h4>
                        <p className="text-sm text-gray-600 dark:text-gray-400">
                          Envio automático de CNH em PDF anexado ao email
                        </p>
                      </div>
                    </div>
                    
                    <div className="flex items-start gap-3">
                      <div className="w-2 h-2 bg-green-500 rounded-full mt-2"></div>
                      <div>
                        <h4 className="font-medium">Templates HTML</h4>
                        <p className="text-sm text-gray-600 dark:text-gray-400">
                          Templates responsivos com design profissional
                        </p>
                      </div>
                    </div>
                    
                    <div className="flex items-start gap-3">
                      <div className="w-2 h-2 bg-blue-500 rounded-full mt-2"></div>
                      <div>
                        <h4 className="font-medium">Múltiplos Destinatários</h4>
                        <p className="text-sm text-gray-600 dark:text-gray-400">
                          Envio em massa com personalização individual
                        </p>
                      </div>
                    </div>
                    
                    <div className="flex items-start gap-3">
                      <div className="w-2 h-2 bg-blue-500 rounded-full mt-2"></div>
                      <div>
                        <h4 className="font-medium">Tracking de Abertura</h4>
                        <p className="text-sm text-gray-600 dark:text-gray-400">
                          Rastreamento de abertura e cliques nos emails
                        </p>
                      </div>
                    </div>
                    
                    <div className="flex items-start gap-3">
                      <div className="w-2 h-2 bg-purple-500 rounded-full mt-2"></div>
                      <div>
                        <h4 className="font-medium">Assinatura Digital</h4>
                        <p className="text-sm text-gray-600 dark:text-gray-400">
                          Emails com assinatura digital da empresa
                        </p>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Status */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <BarChart3 className="w-5 h-5" />
                    Estatísticas
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <div className="flex justify-between items-center mb-2">
                      <span className="text-sm font-medium">Status</span>
                      <Badge className="bg-green-500">Ativo</Badge>
                    </div>
                    <div className="flex justify-between items-center mb-2">
                      <span className="text-sm font-medium">Emails Enviados</span>
                      <span className="text-sm text-gray-600">1,234</span>
                    </div>
                    <div className="flex justify-between items-center mb-2">
                      <span className="text-sm font-medium">Taxa de Entrega</span>
                      <span className="text-sm text-green-600">99.2%</span>
                    </div>
                    <div className="flex justify-between items-center mb-2">
                      <span className="text-sm font-medium">Taxa de Abertura</span>
                      <span className="text-sm text-blue-600">67.8%</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-sm font-medium">Última Sincronização</span>
                      <span className="text-sm text-gray-600">2 min atrás</span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Templates */}
            <Card>
              <CardHeader>
                <CardTitle>Templates de Email</CardTitle>
                <CardDescription>
                  Templates disponíveis para diferentes tipos de notificação
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  <div className="p-4 border rounded-lg">
                    <div className="flex items-center gap-2 mb-3">
                      <FileText className="w-4 h-4 text-blue-500" />
                      <h4 className="font-medium">CNH Criada</h4>
                    </div>
                    <p className="text-sm text-gray-600 dark:text-gray-400 mb-3">
                      Template para notificar criação de nova CNH com PDF anexo
                    </p>
                    <div className="flex items-center gap-2">
                      <Badge variant="outline" className="text-xs">PDF Anexo</Badge>
                      <Badge variant="outline" className="text-xs">Responsivo</Badge>
                    </div>
                  </div>
                  
                  <div className="p-4 border rounded-lg">
                    <div className="flex items-center gap-2 mb-3">
                      <Paperclip className="w-4 h-4 text-green-500" />
                      <h4 className="font-medium">Backup Completo</h4>
                    </div>
                    <p className="text-sm text-gray-600 dark:text-gray-400 mb-3">
                      Email com todos os arquivos da CNH (PDF, PNG, QR Code)
                    </p>
                    <div className="flex items-center gap-2">
                      <Badge variant="outline" className="text-xs">Multi-anexo</Badge>
                      <Badge variant="outline" className="text-xs">Backup</Badge>
                    </div>
                  </div>
                  
                  <div className="p-4 border rounded-lg">
                    <div className="flex items-center gap-2 mb-3">
                      <Mail className="w-4 h-4 text-purple-500" />
                      <h4 className="font-medium">Lembrete</h4>
                    </div>
                    <p className="text-sm text-gray-600 dark:text-gray-400 mb-3">
                      Template para lembretes de vencimento e renovação
                    </p>
                    <div className="flex items-center gap-2">
                      <Badge variant="outline" className="text-xs">Agendado</Badge>
                      <Badge variant="outline" className="text-xs">Lembrete</Badge>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Configurações SMTP */}
            <Card>
              <CardHeader>
                <CardTitle>Configuração SMTP</CardTitle>
                <CardDescription>
                  Configure o servidor de email para envio
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-4">
                    <h4 className="font-medium">Servidor Atual</h4>
                    <div className="space-y-3">
                      <div className="flex justify-between items-center">
                        <span className="text-sm">Servidor SMTP</span>
                        <span className="text-sm text-gray-600">smtp.gmail.com</span>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-sm">Porta</span>
                        <span className="text-sm text-gray-600">587</span>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-sm">Segurança</span>
                        <Badge variant="outline">TLS</Badge>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-sm">Autenticação</span>
                        <Badge className="bg-green-500">Conectado</Badge>
                      </div>
                    </div>
                  </div>
                  
                  <div className="space-y-4">
                    <h4 className="font-medium">Limites e Configurações</h4>
                    <div className="space-y-3">
                      <div className="flex justify-between items-center">
                        <span className="text-sm">Emails por Hora</span>
                        <span className="text-sm text-gray-600">500</span>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-sm">Tamanho Máximo</span>
                        <span className="text-sm text-gray-600">25 MB</span>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-sm">Retry Automático</span>
                        <Badge variant="outline">3x</Badge>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-sm">Fila de Envio</span>
                        <span className="text-sm text-blue-600">12 pendentes</span>
                      </div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Ações */}
            <Card>
              <CardHeader>
                <CardTitle>Ações Disponíveis</CardTitle>
                <CardDescription>
                  Gerencie seu bot de email
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="flex flex-wrap gap-4">
                  <Button className="flex items-center gap-2">
                    <Send className="w-4 h-4" />
                    Enviar Email Teste
                  </Button>
                  
                  <Button variant="outline" className="flex items-center gap-2">
                    <Settings className="w-4 h-4" />
                    Configurar SMTP
                  </Button>
                  
                  <Button variant="outline" className="flex items-center gap-2">
                    <FileText className="w-4 h-4" />
                    Editar Templates
                  </Button>
                  
                  <Button variant="outline" className="flex items-center gap-2">
                    <BarChart3 className="w-4 h-4" />
                    Relatórios Detalhados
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