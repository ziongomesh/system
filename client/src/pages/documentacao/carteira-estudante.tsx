import { useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { IdCard, Download, Eye, GraduationCap } from "lucide-react";
import Sidebar from "@/components/sidebar";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { useMutation } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";

export default function CarteiraEstudanteDocumentacao() {
  const { toast } = useToast();

  useEffect(() => {
    document.title = "Carteira de Estudante";
  }, []);

  const trackServiceUsage = useMutation({
    mutationFn: () => {
      const admin = JSON.parse(localStorage.getItem('admin') || '{}');
      return apiRequest('/api/service-usage', 'POST', {
        adminId: admin.id,
        serviceName: 'carteira_estudante'
      });
    },
  });

  const handleDownload = () => {
    trackServiceUsage.mutate();
    toast({
      title: "Download iniciado",
      description: "Documentação Carteira de Estudante sendo baixada...",
    });
  };

  const handlePreview = () => {
    trackServiceUsage.mutate();
    toast({
      title: "Visualização aberta",
      description: "Abrindo preview da Carteira de Estudante...",
    });
  };

  return (
    <div className="flex h-screen bg-gray-50 dark:bg-gray-900">
      <Sidebar />
      
      <div className="flex-1 p-8 overflow-auto">
        <div className="max-w-4xl mx-auto">
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white flex items-center gap-3">
              <IdCard className="w-8 h-8 text-orange-600" />
              Carteira de Estudante
            </h1>
            <p className="text-gray-600 dark:text-gray-400 mt-2">
              Template oficial para Carteira de Identificação Estudantil (CIE)
            </p>
          </div>

          <div className="grid gap-6">
            <Card className="border-orange-200 dark:border-orange-800">
              <CardHeader>
                <CardTitle className="flex items-center justify-between">
                  <span className="flex items-center gap-2">
                    <GraduationCap className="w-5 h-5 text-orange-600" />
                    Modelo Carteira Estudante
                  </span>
                  <Badge className="bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-100">
                    Padrão Nacional
                  </Badge>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-gray-600 dark:text-gray-400 mb-4">
                  Template oficial da Carteira de Identificação Estudantil conforme padrões do MEC e ANPAE.
                </p>
                
                <div className="flex gap-3">
                  <Button onClick={handlePreview} variant="outline">
                    <Eye className="w-4 h-4 mr-2" />
                    Visualizar
                  </Button>
                  <Button onClick={handleDownload} className="bg-orange-600 hover:bg-orange-700">
                    <Download className="w-4 h-4 mr-2" />
                    Baixar Template
                  </Button>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Benefícios da Carteira Estudantil</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div className="flex items-start gap-3">
                    <div className="w-2 h-2 bg-orange-500 rounded-full mt-2"></div>
                    <div>
                      <h4 className="font-medium">Meia-entrada em Eventos</h4>
                      <p className="text-sm text-gray-600 dark:text-gray-400">
                        Desconto de 50% em cinemas, teatros, shows e eventos culturais
                      </p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <div className="w-2 h-2 bg-orange-500 rounded-full mt-2"></div>
                    <div>
                      <h4 className="font-medium">Transporte Público</h4>
                      <p className="text-sm text-gray-600 dark:text-gray-400">
                        Tarifa reduzida em ônibus, metrô e trens em várias cidades
                      </p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <div className="w-2 h-2 bg-orange-500 rounded-full mt-2"></div>
                    <div>
                      <h4 className="font-medium">Comprovação de Escolaridade</h4>
                      <p className="text-sm text-gray-600 dark:text-gray-400">
                        Documento oficial para comprovar vínculo estudantil
                      </p>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Especificações Técnicas</CardTitle>
              </CardHeader>
              <CardContent>
                <ul className="space-y-2 text-gray-600 dark:text-gray-400">
                  <li>• Dimensões: 85.60mm x 53.98mm (padrão ISO/IEC 7810 ID-1)</li>
                  <li>• Material: PVC resistente com proteção UV</li>
                  <li>• Resolução: 300 DPI mínimo</li>
                  <li>• Cores: CMYK com elementos de segurança</li>
                  <li>• Código de barras: Code 128</li>
                  <li>• QR Code: Para validação digital ANPAE</li>
                  <li>• Validade: Conforme período letivo</li>
                  <li>• Holografia: Selo de autenticidade</li>
                </ul>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Documentos Necessários</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="p-4 border rounded-lg">
                    <h4 className="font-medium mb-2">Para Estudantes</h4>
                    <ul className="text-sm text-gray-600 dark:text-gray-400 space-y-1">
                      <li>• RG ou CNH</li>
                      <li>• CPF</li>
                      <li>• Declaração de matrícula</li>
                      <li>• Foto 3x4 recente</li>
                    </ul>
                  </div>
                  <div className="p-4 border rounded-lg">
                    <h4 className="font-medium mb-2">Para Instituições</h4>
                    <ul className="text-sm text-gray-600 dark:text-gray-400 space-y-1">
                      <li>• CNPJ da instituição</li>
                      <li>• Autorização do MEC</li>
                      <li>• Credenciamento ANPAE</li>
                      <li>• Lista de alunos ativos</li>
                    </ul>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Tipos de Carteira</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="p-4 border border-blue-200 rounded-lg bg-blue-50 dark:bg-blue-950 dark:border-blue-700">
                    <h4 className="font-medium mb-2 text-blue-800 dark:text-blue-200">Ensino Fundamental</h4>
                    <p className="text-sm text-blue-600 dark:text-blue-300">
                      Para alunos de 6 a 14 anos
                    </p>
                  </div>
                  <div className="p-4 border border-green-200 rounded-lg bg-green-50 dark:bg-green-950 dark:border-green-700">
                    <h4 className="font-medium mb-2 text-green-800 dark:text-green-200">Ensino Médio</h4>
                    <p className="text-sm text-green-600 dark:text-green-300">
                      Para alunos de 15 a 17 anos
                    </p>
                  </div>
                  <div className="p-4 border border-purple-200 rounded-lg bg-purple-50 dark:bg-purple-950 dark:border-purple-700">
                    <h4 className="font-medium mb-2 text-purple-800 dark:text-purple-200">Ensino Superior</h4>
                    <p className="text-sm text-purple-600 dark:text-purple-300">
                      Para universitários e pós-graduandos
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}