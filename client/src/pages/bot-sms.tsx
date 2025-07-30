import { useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { MessageSquare, Send, Settings, BarChart3, Phone } from "lucide-react";
import Sidebar from "@/components/sidebar";
import Header from "@/components/header";

export default function BotSms() {
  useEffect(() => {
    document.title = "Bot SMS";
  }, []);

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950 flex">
      <Sidebar />
      
      <div className="flex-1 flex flex-col">
        <Header />
        
        <main className="p-6">
          <div className="max-w-7xl mx-auto space-y-6">
            <div className="mb-6">
              <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">Bot SMS</h1>
              <p className="text-gray-600 dark:text-gray-400">
                Sistema automatizado de envio de SMS para notificações e alertas
              </p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Funcionalidades */}
              <Card className="lg:col-span-2">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <MessageSquare className="w-5 h-5" />
                    Funcionalidades do Bot SMS
                  </CardTitle>
                  <CardDescription>
                    Recursos disponíveis para automação via SMS
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="flex items-start gap-3">
                      <div className="w-2 h-2 bg-green-500 rounded-full mt-2"></div>
                      <div>
                        <h4 className="font-medium">Envio Automático</h4>
                        <p className="text-sm text-gray-600 dark:text-gray-400">
                          Envio automático de SMS quando CNH for criada ou atualizada
                        </p>
                      </div>
                    </div>
                    
                    <div className="flex items-start gap-3">
                      <div className="w-2 h-2 bg-green-500 rounded-full mt-2"></div>
                      <div>
                        <h4 className="font-medium">Templates Personalizados</h4>
                        <p className="text-sm text-gray-600 dark:text-gray-400">
                          Mensagens customizáveis com dados do usuário
                        </p>
                      </div>
                    </div>
                    
                    <div className="flex items-start gap-3">
                      <div className="w-2 h-2 bg-blue-500 rounded-full mt-2"></div>
                      <div>
                        <h4 className="font-medium">Agendamento</h4>
                        <p className="text-sm text-gray-600 dark:text-gray-400">
                          Agendamento de mensagens para datas específicas
                        </p>
                      </div>
                    </div>
                    
                    <div className="flex items-start gap-3">
                      <div className="w-2 h-2 bg-blue-500 rounded-full mt-2"></div>
                      <div>
                        <h4 className="font-medium">Relatórios de Entrega</h4>
                        <p className="text-sm text-gray-600 dark:text-gray-400">
                          Acompanhamento do status de entrega das mensagens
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
                    Status do Sistema
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <div className="flex justify-between items-center mb-2">
                      <span className="text-sm font-medium">Status</span>
                      <Badge className="bg-green-500">Online</Badge>
                    </div>
                    <div className="flex justify-between items-center mb-2">
                      <span className="text-sm font-medium">Mensagens Hoje</span>
                      <span className="text-sm text-gray-600">247</span>
                    </div>
                    <div className="flex justify-between items-center mb-2">
                      <span className="text-sm font-medium">Taxa de Entrega</span>
                      <span className="text-sm text-green-600">98.5%</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-sm font-medium">Última Atualização</span>
                      <span className="text-sm text-gray-600">Agora</span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Configurações */}
            <Card>
              <CardHeader>
                <CardTitle>Configurações de SMS</CardTitle>
                <CardDescription>
                  Configure os parâmetros de envio de mensagens
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-4">
                    <h4 className="font-medium">Templates de Mensagem</h4>
                    <div className="p-4 bg-gray-50 dark:bg-gray-800 rounded-lg">
                      <p className="text-sm font-medium mb-2">CNH Criada:</p>
                      <p className="text-sm text-gray-600 dark:text-gray-400">
                        "Olá {nome}, sua CNH foi criada com sucesso! Número: {numero}. Acesse: {link}"
                      </p>
                    </div>
                    <div className="p-4 bg-gray-50 dark:bg-gray-800 rounded-lg">
                      <p className="text-sm font-medium mb-2">Lembrete Vencimento:</p>
                      <p className="text-sm text-gray-600 dark:text-gray-400">
                        "Atenção {nome}, sua CNH vence em 30 dias. Renove através do nosso sistema."
                      </p>
                    </div>
                  </div>
                  
                  <div className="space-y-4">
                    <h4 className="font-medium">Configurações Avançadas</h4>
                    <div className="space-y-3">
                      <div className="flex justify-between items-center">
                        <span className="text-sm">Envio Automático</span>
                        <Badge variant="outline">Ativado</Badge>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-sm">Limite Diário</span>
                        <span className="text-sm text-gray-600">1000 SMS</span>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-sm">Retry Automático</span>
                        <Badge variant="outline">3x</Badge>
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
                  Gerencie seu bot SMS
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="flex flex-wrap gap-4">
                  <Button className="flex items-center gap-2">
                    <Send className="w-4 h-4" />
                    Enviar SMS Teste
                  </Button>
                  
                  <Button variant="outline" className="flex items-center gap-2">
                    <Settings className="w-4 h-4" />
                    Configurar Templates
                  </Button>
                  
                  <Button variant="outline" className="flex items-center gap-2">
                    <BarChart3 className="w-4 h-4" />
                    Ver Relatórios
                  </Button>
                  
                  <Button variant="outline" className="flex items-center gap-2">
                    <Phone className="w-4 h-4" />
                    Configurar Gateway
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