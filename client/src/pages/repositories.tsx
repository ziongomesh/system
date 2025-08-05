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
    document.title = "Repositórios";
    const storedAdmin = localStorage.getItem('admin');
    if (!storedAdmin) {
      setLocation("/login");
      return;
    }
    
    const adminData = JSON.parse(storedAdmin);
    
    // Verificar se o usuário tem permissão para acessar repositórios
    // Apenas dono, admin e revendedor podem acessar
    if (adminData.rank !== 'dono' && adminData.rank !== 'admin' && adminData.rank !== 'revendedor') {
      toast({
        title: "Acesso Negado",
        description: "Apenas administradores e revendedores podem acessar os repositórios.",
        variant: "destructive",
      });
      setLocation("/dashboard");
      return;
    }
    
    // Verificar se o usuário tem créditos
    if (adminData.creditos <= 0) {
      toast({
        title: "Sem Créditos",
        description: "Você precisa ter créditos para acessar os repositórios.",
        variant: "destructive",
      });
      setLocation("/dashboard");
      return;
    }
    
    setAdmin(adminData);
  }, [setLocation, toast]);

  const handleDownloadAndroidApp = () => {
    try {
      // Tentar primeiro o método direto
      const link = document.createElement('a');
      link.href = '/aplicativo.apk';
      link.download = 'CNH_App.apk';
      link.style.display = 'none';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      
      toast({
        title: "Download iniciado!",
        description: "O arquivo CNH_App.apk está sendo baixado. Verifique a pasta de downloads.",
      });

      // Fallback: abrir o arquivo em nova aba se o download direto falhar
      setTimeout(() => {
        toast({
          title: "Dica",
          description: "Se o download não iniciou, clique com o botão direito no link e selecione 'Salvar como'.",
        });
      }, 3000);
    } catch (error) {
      console.error('Erro no download:', error);
      // Fallback: redirecionar para o arquivo
      window.open('/aplicativo.apk', '_blank');
      toast({
        title: "Redirecionando...",
        description: "Abrindo o arquivo APK em nova aba. Use 'Salvar como' para baixar.",
        variant: "default",
      });
    }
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

  const handleOpenIphoneLink = () => {
    // Abrir o link em uma nova aba/janela
    window.open(iphoneLink, '_blank');
    
    toast({
      title: "Redirecionando...",
      description: "Abrindo o aplicativo iPhone em uma nova aba.",
    });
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
              <div className="flex items-center space-x-2">
                <Download className="h-6 w-6 text-blue-600" />
                <h1 className="text-xl font-bold text-gray-900 dark:text-white">
                  Repositórios
                </h1>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="max-w-2xl mx-auto">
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
              <div className="p-4 border rounded-lg">
                <div className="flex items-center justify-between mb-3">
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
                
                {/* Link alternativo para download */}
                <div className="text-center">
                  <p className="text-xs text-muted-foreground mb-2">
                    Ou baixe diretamente:
                  </p>
                  <a 
                    href="/aplicativo.apk" 
                    download="CNH_App.apk"
                    className="text-sm text-blue-600 hover:text-blue-800 underline"
                  >
                    Clique aqui para download direto do APK
                  </a>
                </div>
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
                      Acesso direto ao aplicativo
                    </p>
                  </div>
                </div>
                <div className="flex space-x-2">
                  <Button 
                    onClick={handleOpenIphoneLink}
                    className="bg-blue-600 hover:bg-blue-700"
                  >
                    <Smartphone className="h-4 w-4 mr-2" />
                    Abrir App
                  </Button>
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
                    {linkCopied ? "Copiado!" : "Copiar"}
                  </Button>
                </div>
              </div>

              <div className="bg-blue-50 dark:bg-blue-900/20 p-4 rounded-lg">
                <h4 className="font-medium text-blue-900 dark:text-blue-100 mb-2">
                  Instruções de Instalação
                </h4>
                <ul className="text-sm text-blue-700 dark:text-blue-200 space-y-1">
                  <li>• <strong>Android:</strong> Baixe o APK e permita instalação de fontes desconhecidas</li>
                  <li>• <strong>iPhone:</strong> Clique em "Abrir App" para acesso direto ou "Copiar" para compartilhar o link</li>
                </ul>
              </div>
            </CardContent>
          </Card>


        </div>
      </div>
    </div>
  );
}