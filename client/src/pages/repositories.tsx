import { useEffect, useState } from "react";
import { useLocation } from "wouter";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ArrowLeft, Download, Smartphone, Copy, Check, FileText, GraduationCap, Plus, ChevronDown, ChevronUp, User } from "lucide-react";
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
  const [expandedSections, setExpandedSections] = useState<{[key: string]: boolean}>({});
  const { toast } = useToast();

  const iphoneLink = "https://condutor-cnhdigital-vio-web.info/index.php?chave=4837834dsadsaasdsadhj";
  const rgDigitalLink = "https://consulta-rgdigital-vio.info/index.php?chave=4837834dsadsaasdsadhj";

  const toggleSection = (sectionId: string) => {
    setExpandedSections(prev => ({
      ...prev,
      [sectionId]: !prev[sectionId]
    }));
  };

  useEffect(() => {
    document.title = "Data Sistemas - Repositórios";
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

  // Loading state - evita tela em branco
  if (!admin) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-gray-900 dark:to-gray-800 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600 dark:text-gray-400">Carregando...</p>
        </div>
      </div>
    );
  }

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
            <CardContent className="space-y-4">
              {/* CNH 2024 - Seção Expansível */}
              <div className="border rounded-lg">
                <div 
                  className="p-4 cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-800 flex items-center justify-between"
                  onClick={() => toggleSection('cnh2024')}
                >
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-blue-100 dark:bg-blue-900 rounded-lg">
                      <FileText className="h-5 w-5 text-blue-600 dark:text-blue-400" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-lg">CNH 2024</h3>
                      <p className="text-sm text-muted-foreground">
                        Aplicativos para Carteira Nacional de Habilitação
                      </p>
                    </div>
                  </div>
                  {expandedSections['cnh2024'] ? (
                    <ChevronUp className="h-5 w-5 text-gray-500" />
                  ) : (
                    <ChevronDown className="h-5 w-5 text-gray-500" />
                  )}
                </div>
                
                {expandedSections['cnh2024'] && (
                  <div className="px-4 pb-4 border-t bg-gray-50 dark:bg-gray-800/50">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
                      {/* Android CNH */}
                      <div className="flex items-center justify-between p-3 border rounded-lg bg-white dark:bg-gray-900">
                        <div className="flex items-center space-x-3">
                          <div className="p-2 bg-blue-100 dark:bg-blue-900 rounded-lg">
                            <Smartphone className="h-5 w-5 text-blue-600 dark:text-blue-400" />
                          </div>
                          <div>
                            <h4 className="font-medium">Android</h4>
                            <p className="text-xs text-muted-foreground">APK disponível</p>
                          </div>
                        </div>
                        <Button size="sm" onClick={() => window.open('https://condutor-cnhdigital-vio-web.info/repo/Aplicativo.apk', '_blank')}>
                          <Download className="h-4 w-4 mr-1" />
                          APK
                        </Button>
                      </div>
                      
                      {/* iPhone CNH */}
                      <div className="flex items-center justify-between p-3 border rounded-lg bg-white dark:bg-gray-900">
                        <div className="flex items-center space-x-3">
                          <div className="p-2 bg-blue-100 dark:bg-blue-900 rounded-lg">
                            <Smartphone className="h-5 w-5 text-blue-600 dark:text-blue-400" />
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
                )}
              </div>

              {/* Carteira de Estudante - Seção Expansível */}
              <div className="border rounded-lg">
                <div 
                  className="p-4 cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-800 flex items-center justify-between"
                  onClick={() => toggleSection('carteira')}
                >
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-green-100 dark:bg-green-900 rounded-lg">
                      <GraduationCap className="h-5 w-5 text-green-600 dark:text-green-400" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-lg">Carteira de Estudante</h3>
                      <p className="text-sm text-muted-foreground">
                        Aplicativos para Carteira de Estudante
                      </p>
                    </div>
                  </div>
                  {expandedSections['carteira'] ? (
                    <ChevronUp className="h-5 w-5 text-gray-500" />
                  ) : (
                    <ChevronDown className="h-5 w-5 text-gray-500" />
                  )}
                </div>
                
                {expandedSections['carteira'] && (
                  <div className="px-4 pb-4 border-t bg-gray-50 dark:bg-gray-800/50">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
                      {/* Android Carteira */}
                      <div className="flex items-center justify-between p-3 border rounded-lg bg-white dark:bg-gray-900">
                        <div className="flex items-center space-x-3">
                          <div className="p-2 bg-green-100 dark:bg-green-900 rounded-lg">
                            <Smartphone className="h-5 w-5 text-green-600 dark:text-green-400" />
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
                      <div className="flex items-center justify-between p-3 border rounded-lg bg-white dark:bg-gray-900 opacity-60">
                        <div className="flex items-center space-x-3">
                          <div className="p-2 bg-yellow-100 dark:bg-yellow-900 rounded-lg">
                            <Smartphone className="h-5 w-5 text-yellow-600 dark:text-yellow-400" />
                          </div>
                          <div>
                            <h4 className="font-medium">iPhone</h4>
                            <p className="text-xs text-muted-foreground">Em desenvolvimento</p>
                          </div>
                        </div>
                        <div className="px-3 py-1 bg-yellow-100 dark:bg-yellow-900 text-yellow-700 dark:text-yellow-300 rounded text-xs font-medium">
                          Em breve
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* RG Digital - Nova Seção Expansível */}
              <div className="border rounded-lg">
                <div 
                  className="p-4 cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-800 flex items-center justify-between"
                  onClick={() => toggleSection('rgdigital')}
                >
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-purple-100 dark:bg-purple-900 rounded-lg">
                      <User className="h-5 w-5 text-purple-600 dark:text-purple-400" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-lg">RG Digital</h3>
                      <p className="text-sm text-muted-foreground">
                        Aplicativos para RG Digital
                      </p>
                    </div>
                  </div>
                  {expandedSections['rgdigital'] ? (
                    <ChevronUp className="h-5 w-5 text-gray-500" />
                  ) : (
                    <ChevronDown className="h-5 w-5 text-gray-500" />
                  )}
                </div>
                
                {expandedSections['rgdigital'] && (
                  <div className="px-4 pb-4 border-t bg-gray-50 dark:bg-gray-800/50">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
                      {/* Android RG Digital */}
                      <div className="flex items-center justify-between p-3 border rounded-lg bg-white dark:bg-gray-900">
                        <div className="flex items-center space-x-3">
                          <div className="p-2 bg-purple-100 dark:bg-purple-900 rounded-lg">
                            <Smartphone className="h-5 w-5 text-purple-600 dark:text-purple-400" />
                          </div>
                          <div>
                            <h4 className="font-medium">Android</h4>
                            <p className="text-xs text-muted-foreground">APK disponível</p>
                          </div>
                        </div>
                        <Button size="sm" onClick={() => window.open('https://condutor-cnhdigital-vio-web.info/repo/rgdigital.apk', '_blank')}>
                          <Download className="h-4 w-4 mr-1" />
                          APK
                        </Button>
                      </div>
                      
                      {/* iPhone RG Digital */}
                      <div className="flex items-center justify-between p-3 border rounded-lg bg-white dark:bg-gray-900">
                        <div className="flex items-center space-x-3">
                          <div className="p-2 bg-purple-100 dark:bg-purple-900 rounded-lg">
                            <Smartphone className="h-5 w-5 text-purple-600 dark:text-purple-400" />
                          </div>
                          <div>
                            <h4 className="font-medium">iPhone</h4>
                            <p className="text-xs text-muted-foreground">Link disponível</p>
                          </div>
                        </div>
                        <Button size="sm" variant="outline" onClick={() => {
                          navigator.clipboard.writeText(rgDigitalLink).then(() => {
                            toast({
                              title: "Copiado!",
                              description: "Link RG Digital copiado para a área de transferência",
                            });
                          });
                        }}>
                          <Copy className="h-4 w-4 mr-1" />
                          Copiar
                        </Button>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              <div className="bg-blue-50 dark:bg-blue-900/20 p-4 rounded-lg">
                <h4 className="font-medium text-blue-900 dark:text-blue-100 mb-2">
                  Instruções de Instalação
                </h4>
                <ul className="text-sm text-blue-700 dark:text-blue-200 space-y-1">
                  <li>• <strong>CNH 2024:</strong> APK e link iPhone disponíveis</li>
                  <li>• <strong>Carteira de Estudante:</strong> APK disponível, iPhone em breve</li>
                  <li>• <strong>RG Digital:</strong> APK e link iPhone disponíveis</li>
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