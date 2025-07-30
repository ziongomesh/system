import { useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { FileText, Download, Eye, Sparkles } from "lucide-react";
import Sidebar from "@/components/sidebar";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { useMutation } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";

export default function CnhDocumentacao2024() {
  const { toast } = useToast();

  useEffect(() => {
    document.title = "CNH 2024";
  }, []);

  const trackServiceUsage = useMutation({
    mutationFn: () => {
      const admin = JSON.parse(localStorage.getItem('admin') || '{}');
      return apiRequest('/api/service-usage', 'POST', {
        adminId: admin.id,
        serviceName: 'cnh_2024'
      });
    },
  });

  const handleDownload = () => {
    trackServiceUsage.mutate();
    toast({
      title: "Download iniciado",
      description: "Documentação CNH 2024 sendo baixada...",
    });
  };

  const handlePreview = () => {
    trackServiceUsage.mutate();
    toast({
      title: "Visualização aberta",
      description: "Abrindo preview da CNH 2024...",
    });
  };

  return (
    <div className="flex h-screen bg-gray-50 dark:bg-gray-900">
      <Sidebar />
      
      <div className="flex-1 p-8 overflow-auto">
        <div className="max-w-4xl mx-auto">
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white flex items-center gap-3">
              <FileText className="w-8 h-8 text-green-600" />
              CNH 2024
            </h1>
            <p className="text-gray-600 dark:text-gray-400 mt-2">
              Documentação atualizada para CNH versão 2024 com melhorias de segurança
            </p>
          </div>

          <div className="grid gap-6">
            <Card className="border-green-200 dark:border-green-800">
              <CardHeader>
                <CardTitle className="flex items-center justify-between">
                  <span className="flex items-center gap-2">
                    <Sparkles className="w-5 h-5 text-green-600" />
                    Modelo CNH 2024
                  </span>
                  <Badge className="bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-100">
                    Versão 2024 - Atualizada
                  </Badge>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-gray-600 dark:text-gray-400 mb-4">
                  Template oficial da CNH 2024 com novos elementos de segurança e layout otimizado.
                </p>
                
                <div className="flex gap-3">
                  <Button onClick={handlePreview} variant="outline">
                    <Eye className="w-4 h-4 mr-2" />
                    Visualizar
                  </Button>
                  <Button onClick={handleDownload} className="bg-green-600 hover:bg-green-700">
                    <Download className="w-4 h-4 mr-2" />
                    Baixar Template
                  </Button>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Novidades da Versão 2024</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div className="flex items-start gap-3">
                    <div className="w-2 h-2 bg-green-500 rounded-full mt-2"></div>
                    <div>
                      <h4 className="font-medium">Elementos de Segurança Aprimorados</h4>
                      <p className="text-sm text-gray-600 dark:text-gray-400">
                        Novos hologramas e marcas d'água com tecnologia avançada
                      </p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <div className="w-2 h-2 bg-green-500 rounded-full mt-2"></div>
                    <div>
                      <h4 className="font-medium">QR Code Melhorado</h4>
                      <p className="text-sm text-gray-600 dark:text-gray-400">
                        Sistema de validação digital mais robusto e rápido
                      </p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <div className="w-2 h-2 bg-green-500 rounded-full mt-2"></div>
                    <div>
                      <h4 className="font-medium">Layout Otimizado</h4>
                      <p className="text-sm text-gray-600 dark:text-gray-400">
                        Melhor organização dos campos e informações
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
                  <li>• Material: PVC de alta qualidade com camadas de segurança</li>
                  <li>• Resolução: 600 DPI (melhorada)</li>
                  <li>• Cores: CMYK + elementos holográficos avançados</li>
                  <li>• Código de barras: Code 128 + DataMatrix</li>
                  <li>• QR Code: Padrão 2.0 com criptografia</li>
                  <li>• Microimpressão: Textos de segurança invisíveis</li>
                </ul>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}