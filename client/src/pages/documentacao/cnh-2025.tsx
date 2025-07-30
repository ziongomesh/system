import { useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { FileText, Download, Eye, Zap, Star } from "lucide-react";
import Sidebar from "@/components/sidebar";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { useMutation } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";

export default function CnhDocumentacao2025() {
  const { toast } = useToast();

  useEffect(() => {
    document.title = "CNH 2025";
  }, []);

  const trackServiceUsage = useMutation({
    mutationFn: () => {
      const admin = JSON.parse(localStorage.getItem('admin') || '{}');
      return apiRequest('/api/service-usage', 'POST', {
        adminId: admin.id,
        serviceName: 'cnh_2025'
      });
    },
  });

  const handleDownload = () => {
    trackServiceUsage.mutate();
    toast({
      title: "Download iniciado",
      description: "Documentação CNH 2025 sendo baixada...",
    });
  };

  const handlePreview = () => {
    trackServiceUsage.mutate();
    toast({
      title: "Visualização aberta",
      description: "Abrindo preview da CNH 2025...",
    });
  };

  return (
    <div className="flex h-screen bg-gray-50 dark:bg-gray-900">
      <Sidebar />
      
      <div className="flex-1 p-8 overflow-auto">
        <div className="max-w-4xl mx-auto">
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white flex items-center gap-3">
              <FileText className="w-8 h-8 text-purple-600" />
              CNH 2025
              <Badge className="bg-gradient-to-r from-purple-500 to-pink-500 text-white">
                <Star className="w-3 h-3 mr-1" />
                NOVA VERSÃO
              </Badge>
            </h1>
            <p className="text-gray-600 dark:text-gray-400 mt-2">
              A mais recente versão da CNH com tecnologia de ponta e máxima segurança
            </p>
          </div>

          <div className="grid gap-6">
            <Card className="border-purple-200 dark:border-purple-800 bg-gradient-to-r from-purple-50 to-pink-50 dark:from-purple-950 dark:to-pink-950">
              <CardHeader>
                <CardTitle className="flex items-center justify-between">
                  <span className="flex items-center gap-2">
                    <Zap className="w-5 h-5 text-purple-600" />
                    Modelo CNH 2025
                  </span>
                  <Badge className="bg-gradient-to-r from-purple-600 to-pink-600 text-white">
                    Versão 2025 - Última Geração
                  </Badge>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-gray-600 dark:text-gray-400 mb-4">
                  Template revolucionário da CNH 2025 com inteligência artificial integrada e segurança máxima.
                </p>
                
                <div className="flex gap-3">
                  <Button onClick={handlePreview} variant="outline">
                    <Eye className="w-4 h-4 mr-2" />
                    Visualizar
                  </Button>
                  <Button onClick={handleDownload} className="bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700">
                    <Download className="w-4 h-4 mr-2" />
                    Baixar Template
                  </Button>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Inovações Revolucionárias 2025</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex items-start gap-3">
                    <div className="w-2 h-2 bg-purple-500 rounded-full mt-2"></div>
                    <div>
                      <h4 className="font-medium">Blockchain Integration</h4>
                      <p className="text-sm text-gray-600 dark:text-gray-400">
                        Validação descentralizada com tecnologia blockchain para máxima segurança
                      </p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <div className="w-2 h-2 bg-purple-500 rounded-full mt-2"></div>
                    <div>
                      <h4 className="font-medium">NFC e RFID Avançado</h4>
                      <p className="text-sm text-gray-600 dark:text-gray-400">
                        Comunicação sem fio de próxima geração para verificação instantânea
                      </p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <div className="w-2 h-2 bg-purple-500 rounded-full mt-2"></div>
                    <div>
                      <h4 className="font-medium">Biometria Integrada</h4>
                      <p className="text-sm text-gray-600 dark:text-gray-400">
                        Chip com dados biométricos criptografados para identificação única
                      </p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <div className="w-2 h-2 bg-purple-500 rounded-full mt-2"></div>
                    <div>
                      <h4 className="font-medium">IA de Validação</h4>
                      <p className="text-sm text-gray-600 dark:text-gray-400">
                        Inteligência artificial para detecção automática de falsificações
                      </p>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Especificações Técnicas Avançadas</CardTitle>
              </CardHeader>
              <CardContent>
                <ul className="space-y-2 text-gray-600 dark:text-gray-400">
                  <li>• Dimensões: 85.60mm x 53.98mm (padrão ISO/IEC 7810 ID-1)</li>
                  <li>• Material: Policarbonato com nanotecnologia</li>
                  <li>• Resolução: 1200 DPI (ultra-alta definição)</li>
                  <li>• Cores: CMYK + hologramas dinâmicos 3D</li>
                  <li>• Códigos: QR Code 3.0 + DataMatrix + Aztec Code</li>
                  <li>• Chip: NFC Type 4 com 8KB de memória criptografada</li>
                  <li>• Biometria: Template de impressão digital integrado</li>
                  <li>• Blockchain: Hash SHA-256 gravado no chip</li>
                  <li>• IA: Algoritmo de validação em tempo real</li>
                </ul>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Recursos Exclusivos</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="p-4 border border-purple-200 rounded-lg bg-purple-50 dark:bg-purple-950 dark:border-purple-700">
                    <h4 className="font-medium mb-2 text-purple-800 dark:text-purple-200">Validação Instantânea</h4>
                    <p className="text-sm text-purple-600 dark:text-purple-300">
                      Verificação em menos de 1 segundo via IA
                    </p>
                  </div>
                  <div className="p-4 border border-purple-200 rounded-lg bg-purple-50 dark:bg-purple-950 dark:border-purple-700">
                    <h4 className="font-medium mb-2 text-purple-800 dark:text-purple-200">Histórico Imutável</h4>
                    <p className="text-sm text-purple-600 dark:text-purple-300">
                      Registro permanente em blockchain público
                    </p>
                  </div>
                  <div className="p-4 border border-purple-200 rounded-lg bg-purple-50 dark:bg-purple-950 dark:border-purple-700">
                    <h4 className="font-medium mb-2 text-purple-800 dark:text-purple-200">Integração Digital</h4>
                    <p className="text-sm text-purple-600 dark:text-purple-300">
                      Sincronização automática com sistemas gov.br
                    </p>
                  </div>
                  <div className="p-4 border border-purple-200 rounded-lg bg-purple-50 dark:bg-purple-950 dark:border-purple-700">
                    <h4 className="font-medium mb-2 text-purple-800 dark:text-purple-200">Prova de Autenticidade</h4>
                    <p className="text-sm text-purple-600 dark:text-purple-300">
                      Certificado digital assinado pelo DENATRAN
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