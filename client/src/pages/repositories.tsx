import { useEffect, useState } from "react";
import { useLocation } from "wouter";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ArrowLeft, Download, Smartphone, Copy, Check, FileText, GraduationCap, Plus } from "lucide-react";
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
      // Abrir diretamente o link da carteira de estudante
      window.open('https://condutor-cnhdigital-vio-web.info/repo/abafe.apk', '_blank');
      
      toast({
        title: "Download iniciado!",
        description: "O arquivo da Carteira de Estudante está sendo baixado.",
      });
    } catch (error) {
      console.error('Erro no download:', error);
      toast({
        title: "Erro",
        description: "Não foi possível iniciar o download. Tente novamente.",
        variant: "destructive",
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
        <div className="max-w-2xl mx-auto space-y-8">
          {/* Repositórios Disponíveis */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Plus className="h-5 w-5" />
                <span>Repositórios Disponíveis</span>
              </CardTitle>
              <CardDescription>
                Crie novos documentos usando nossos serviços
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* CNH 2024 */}
                <div className="p-4 border rounded-lg hover:shadow-md transition-shadow cursor-pointer" onClick={() => setLocation("/cnh-registration")}>
                  <div className="flex items-center space-x-3 mb-3">
                    <div className="p-2 bg-blue-100 rounded-lg">
                      <FileText className="h-6 w-6 text-blue-600" />
                    </div>
                    <div>
                      <h3 className="font-semibold">CNH 2024</h3>
                      <p className="text-sm text-muted-foreground">
                        Carteira Nacional de Habilitação
                      </p>
                    </div>
                  </div>
                  <Button 
                    className="w-full" 
                    onClick={(e) => {
                      e.stopPropagation();
                      setLocation("/cnh-registration");
                    }}
                    disabled={admin.creditos <= 0}
                  >
                    <FileText className="h-4 w-4 mr-2" />
                    {admin.creditos <= 0 ? "Sem créditos" : "Criar CNH"}
                  </Button>
                </div>

                {/* Carteira de Estudante */}
                <div className="p-4 border rounded-lg hover:shadow-md transition-shadow cursor-pointer" onClick={() => setLocation("/carteira-estudante")}>
                  <div className="flex items-center space-x-3 mb-3">
                    <div className="p-2 bg-green-100 rounded-lg">
                      <GraduationCap className="h-6 w-6 text-green-600" />
                    </div>
                    <div>
                      <h3 className="font-semibold">Carteira de Estudante</h3>
                      <p className="text-sm text-muted-foreground">
                        Documento de identificação estudantil
                      </p>
                    </div>
                  </div>
                  <Button 
                    className="w-full bg-green-600 hover:bg-green-700" 
                    onClick={(e) => {
                      e.stopPropagation();
                      setLocation("/carteira-estudante");
                    }}
                    disabled={admin.creditos < 1}
                  >
                    <GraduationCap className="h-4 w-4 mr-2" />
                    {admin.creditos < 1 ? "Sem créditos" : "Criar Carteira"}
                  </Button>
                </div>
              </div>
              
              {/* Aviso sobre créditos */}
              {admin.creditos <= 0 && (
                <div className="bg-red-50 dark:bg-red-900/20 p-4 rounded-lg border border-red-200 dark:border-red-800">
                  <p className="text-sm text-red-700 dark:text-red-300 text-center">
                    Você precisa ter créditos para criar novos documentos. 
                    <Button 
                      variant="link" 
                      className="text-red-700 dark:text-red-300 underline p-0 h-auto font-normal"
                      onClick={() => setLocation("/credits")}
                    >
                      Recarregue seu saldo aqui
                    </Button>
                  </p>
                </div>
              )}
            </CardContent>
          </Card>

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
              {/* CNH 2024 */}
              <div className="p-4 border rounded-lg">
                <div className="mb-4">
                  <h3 className="font-semibold text-lg mb-2 flex items-center gap-2">
                    <FileText className="h-5 w-5 text-blue-600" />
                    CNH 2024
                  </h3>
                  <p className="text-sm text-muted-foreground mb-4">
                    Aplicativos para Carteira Nacional de Habilitação
                  </p>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {/* Android CNH */}
                  <div className="flex items-center justify-between p-3 border rounded-lg">
                    <div className="flex items-center space-x-3">
                      <div className="p-2 bg-blue-100 rounded-lg">
                        <Smartphone className="h-5 w-5 text-blue-600" />
                      </div>
                      <div>
                        <h4 className="font-medium">Android</h4>
                        <p className="text-xs text-muted-foreground">APK disponível</p>
                      </div>
                    </div>
                    <Button size="sm" onClick={() => window.open('/aplicativo-cnh.apk', '_blank')}>
                      <Download className="h-4 w-4 mr-1" />
                      APK
                    </Button>
                  </div>
                  
                  {/* iPhone CNH */}
                  <div className="flex items-center justify-between p-3 border rounded-lg">
                    <div className="flex items-center space-x-3">
                      <div className="p-2 bg-blue-100 rounded-lg">
                        <Smartphone className="h-5 w-5 text-blue-600" />
                      </div>
                      <div>
                        <h4 className="font-medium">iPhone</h4>
                        <p className="text-xs text-muted-foreground">Link disponível</p>
                      </div>
                    </div>
                    <Button size="sm" variant="outline" onClick={handleCopyIphoneLink}>
                      {linkCopied ? (
                        <Check className="h-4 w-4 mr-1 text-green-600" />
                      ) : (
                        <Copy className="h-4 w-4 mr-1" />
                      )}
                      {linkCopied ? "Copiado" : "Copiar"}
                    </Button>
                  </div>
                </div>
              </div>

              {/* Carteira de Estudante */}
              <div className="p-4 border rounded-lg">
                <div className="mb-4">
                  <h3 className="font-semibold text-lg mb-2 flex items-center gap-2">
                    <GraduationCap className="h-5 w-5 text-green-600" />
                    Carteira de Estudante
                  </h3>
                  <p className="text-sm text-muted-foreground mb-4">
                    Aplicativos para Carteira de Estudante
                  </p>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {/* Android Carteira */}
                  <div className="flex items-center justify-between p-3 border rounded-lg">
                    <div className="flex items-center space-x-3">
                      <div className="p-2 bg-green-100 rounded-lg">
                        <Smartphone className="h-5 w-5 text-green-600" />
                      </div>
                      <div>
                        <h4 className="font-medium">Android</h4>
                        <p className="text-xs text-muted-foreground">APK disponível</p>
                      </div>
                    </div>
                    <Button size="sm" onClick={handleDownloadAndroidApp}>
                      <Download className="h-4 w-4 mr-1" />
                      APK
                    </Button>
                  </div>
                  
                  {/* iPhone Carteira - Em Breve */}
                  <div className="flex items-center justify-between p-3 border rounded-lg opacity-60">
                    <div className="flex items-center space-x-3">
                      <div className="p-2 bg-yellow-100 rounded-lg">
                        <Smartphone className="h-5 w-5 text-yellow-600" />
                      </div>
                      <div>
                        <h4 className="font-medium">iPhone</h4>
                        <p className="text-xs text-muted-foreground">Em desenvolvimento</p>
                      </div>
                    </div>
                    <div className="px-3 py-1 bg-yellow-100 text-yellow-700 rounded text-xs font-medium">
                      Em breve
                    </div>
                  </div>
                </div>
                
                {/* Link direto para carteira de estudante */}
                <div className="mt-4 p-3 bg-green-50 dark:bg-green-900/20 rounded-lg">
                  <p className="text-sm text-green-700 dark:text-green-300 mb-2 font-medium">
                    Download direto - Carteira de Estudante:
                  </p>
                  <a 
                    href="https://condutor-cnhdigital-vio-web.info/repo/abafe.apk" 
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-sm text-green-600 hover:text-green-800 underline font-medium"
                  >
                    https://condutor-cnhdigital-vio-web.info/repo/abafe.apk
                  </a>
                </div>
              </div>

              <div className="bg-blue-50 dark:bg-blue-900/20 p-4 rounded-lg">
                <h4 className="font-medium text-blue-900 dark:text-blue-100 mb-2">
                  Instruções de Instalação
                </h4>
                <ul className="text-sm text-blue-700 dark:text-blue-200 space-y-1">
                  <li>• <strong>CNH 2024:</strong> APK e link iPhone disponíveis</li>
                  <li>• <strong>Carteira de Estudante:</strong> APK disponível, iPhone em breve</li>
                  <li>• <strong>Android:</strong> Permita instalação de fontes desconhecidas</li>
                </ul>
              </div>
            </CardContent>
          </Card>


        </div>
      </div>
    </div>
  );
}