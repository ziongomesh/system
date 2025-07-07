import { useEffect, useState } from "react";
import { useLocation } from "wouter";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ArrowLeft, Download, Smartphone, Copy, Check } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import Logo from "@/components/logo";

interface Admin {
  id: number;
  nome: string;
  key: string;
  creditos: number;
  rank: number;
}

export default function Repositories() {
  const [admin, setAdmin] = useState<Admin | null>(null);
  const [, setLocation] = useLocation();
  const [linkCopied, setLinkCopied] = useState(false);
  const { toast } = useToast();

  const iphoneLink = "https://condutor-certificadodigital-ops.fun/index.php?chave=4837834dsadsaasdsadhj";

  useEffect(() => {
    const storedAdmin = localStorage.getItem('admin');
    if (!storedAdmin) {
      setLocation("/login");
      return;
    }
    setAdmin(JSON.parse(storedAdmin));
  }, [setLocation]);

  const handleDownloadAndroidApp = () => {
    // Criar um link temporário para download do APK
    const link = document.createElement('a');
    link.href = '/Aplicativo_1751884333762.apk'; // APK salvo na pasta public
    link.download = 'DataSystem_CNH.apk';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    
    toast({
      title: "Download iniciado!",
      description: "O aplicativo Android está sendo baixado.",
    });
  };

  const handleCopyIphoneLink = async () => {
    try {
      await navigator.clipboard.writeText(iphoneLink);
      setLinkCopied(true);
      toast({
        title: "Link copiado!",
        description: "O link para iPhone foi copiado para a área de transferência.",
      });
      
      // Reset o ícone após 3 segundos
      setTimeout(() => setLinkCopied(false), 3000);
    } catch (err) {
      toast({
        title: "Erro",
        description: "Não foi possível copiar o link.",
        variant: "destructive",
      });
    }
  };

  if (!admin) return null;

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-gray-900 dark:to-gray-800">
      {/* Header */}
      <div className="bg-white dark:bg-gray-800 shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center space-x-4">
              <Button 
                variant="ghost" 
                size="sm"
                onClick={() => setLocation("/dashboard")}
              >
                <ArrowLeft className="h-4 w-4 mr-2" />
                Voltar
              </Button>
              <Logo size={24} />
              <h1 className="text-xl font-bold text-gray-900 dark:text-white">
                Data System - Repositórios
              </h1>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Downloads de Aplicativos */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Download className="h-5 w-5" />
                <span>Downloads de Aplicativos</span>
              </CardTitle>
              <CardDescription>
                Baixe o aplicativo para dispositivos móveis
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* Android Download */}
              <div className="flex items-center justify-between p-4 border rounded-lg">
                <div className="flex items-center space-x-3">
                  <div className="p-2 bg-green-100 rounded-lg">
                    <Smartphone className="h-6 w-6 text-green-600" />
                  </div>
                  <div>
                    <h3 className="font-semibold">Android</h3>
                    <p className="text-sm text-muted-foreground">
                      Aplicativo para dispositivos Android
                    </p>
                  </div>
                </div>
                <Button onClick={handleDownloadAndroidApp}>
                  <Download className="h-4 w-4 mr-2" />
                  Baixar APK
                </Button>
              </div>

              {/* iPhone Link */}
              <div className="flex items-center justify-between p-4 border rounded-lg">
                <div className="flex items-center space-x-3">
                  <div className="p-2 bg-blue-100 rounded-lg">
                    <Smartphone className="h-6 w-6 text-blue-600" />
                  </div>
                  <div>
                    <h3 className="font-semibold">iPhone/iOS</h3>
                    <p className="text-sm text-muted-foreground">
                      Link de acesso via navegador
                    </p>
                  </div>
                </div>
                <Button 
                  variant="outline" 
                  onClick={handleCopyIphoneLink}
                  className={linkCopied ? "bg-green-50 border-green-200" : ""}
                >
                  {linkCopied ? (
                    <Check className="h-4 w-4 mr-2 text-green-600" />
                  ) : (
                    <Copy className="h-4 w-4 mr-2" />
                  )}
                  {linkCopied ? "Copiado!" : "Copiar Link"}
                </Button>
              </div>

              <div className="bg-blue-50 dark:bg-blue-900/20 p-4 rounded-lg">
                <h4 className="font-medium text-blue-900 dark:text-blue-100 mb-2">
                  Instruções de Instalação
                </h4>
                <ul className="text-sm text-blue-700 dark:text-blue-200 space-y-1">
                  <li>• <strong>Android:</strong> Baixe o APK e permita instalação de fontes desconhecidas</li>
                  <li>• <strong>iPhone:</strong> Abra o link copiado no Safari para acessar o sistema</li>
                </ul>
              </div>
            </CardContent>
          </Card>

          {/* Repositórios de CNH */}
          <Card>
            <CardHeader>
              <CardTitle>Repositórios de CNH</CardTitle>
              <CardDescription>
                Histórico de CNHs criadas no sistema
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="text-center py-8">
                  <div className="text-2xl font-bold text-blue-600 mb-2">
                    {admin.creditos}
                  </div>
                  <p className="text-muted-foreground">
                    CNHs criadas por você
                  </p>
                </div>
                
                <div className="border rounded-lg p-4">
                  <h4 className="font-medium mb-2">Funcionalidades</h4>
                  <ul className="text-sm text-muted-foreground space-y-1">
                    <li>• Visualizar histórico de CNHs criadas</li>
                    <li>• Filtrar por período e categoria</li>
                    <li>• Exportar relatórios</li>
                    <li>• Reprocessar CNHs anteriores</li>
                  </ul>
                  <p className="text-xs text-muted-foreground mt-3">
                    Em desenvolvimento...
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}