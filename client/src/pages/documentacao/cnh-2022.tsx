import { useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { FileText, Download, Eye } from "lucide-react";
import Sidebar from "@/components/sidebar";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { useMutation } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";

export default function CnhDocumentacao2022() {
  const { toast } = useToast();

  useEffect(() => {
    document.title = "CNH 2022";
  }, []);

  const trackServiceUsage = useMutation({
    mutationFn: () => {
      const admin = JSON.parse(localStorage.getItem('admin') || '{}');
      return apiRequest('/api/service-usage', 'POST', {
        adminId: admin.id,
        serviceName: 'cnh_2022'
      });
    },
  });

  const handleDownload = () => {
    trackServiceUsage.mutate();
    toast({
      title: "Download iniciado",
      description: "Documentação CNH 2022 sendo baixada...",
    });
  };

  const handlePreview = () => {
    trackServiceUsage.mutate();
    toast({
      title: "Visualização aberta",
      description: "Abrindo preview da CNH 2022...",
    });
  };

  return (
    <div className="flex h-screen bg-gray-50 dark:bg-gray-900">
      <Sidebar />
      
      <div className="flex-1 p-8 overflow-auto">
        <div className="max-w-4xl mx-auto">
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white flex items-center gap-3">
              <FileText className="w-8 h-8 text-blue-600" />
              CNH 2022
            </h1>
            <p className="text-gray-600 dark:text-gray-400 mt-2">
              Documentação e templates para CNH versão 2022
            </p>
          </div>

          <div className="grid gap-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center justify-between">
                  <span>Modelo CNH 2022</span>
                  <Badge variant="secondary">Versão 2022</Badge>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-gray-600 dark:text-gray-400 mb-4">
                  Template oficial da Carteira Nacional de Habilitação versão 2022 com todas as especificações técnicas.
                </p>
                
                <div className="flex gap-3">
                  <Button onClick={handlePreview} variant="outline">
                    <Eye className="w-4 h-4 mr-2" />
                    Visualizar
                  </Button>
                  <Button onClick={handleDownload}>
                    <Download className="w-4 h-4 mr-2" />
                    Baixar Template
                  </Button>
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
                  <li>• Material: PVC com elementos de segurança</li>
                  <li>• Resolução: 300 DPI mínimo</li>
                  <li>• Cores: CMYK + elementos holográficos</li>
                  <li>• Código de barras: Code 128</li>
                  <li>• QR Code: Para validação digital</li>
                </ul>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Recursos Disponíveis</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="p-4 border rounded-lg">
                    <h4 className="font-medium mb-2">Template Base</h4>
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                      Modelo vazio para personalização
                    </p>
                  </div>
                  <div className="p-4 border rounded-lg">
                    <h4 className="font-medium mb-2">Exemplo Preenchido</h4>
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                      CNH de exemplo com dados fictícios
                    </p>
                  </div>
                  <div className="p-4 border rounded-lg">
                    <h4 className="font-medium mb-2">Guia de Preenchimento</h4>
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                      Manual com posicionamento dos campos
                    </p>
                  </div>
                  <div className="p-4 border rounded-lg">
                    <h4 className="font-medium mb-2">Elementos de Segurança</h4>
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                      Hologramas e marcas d'água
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