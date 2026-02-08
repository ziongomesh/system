import { useEffect, useState } from "react";
import { useLocation } from "wouter";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ArrowLeft, Download, Smartphone, Copy, Check, FileText, GraduationCap, ChevronDown, ChevronUp, User, ExternalLink, Globe, Shield, Clock, Smartphone as SmartphoneIcon, Package } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import Logo from "@/components/logo";
import { Badge } from "@/components/ui/badge";

interface Admin {
  id: number;
  nome: string;
  key: string;
  creditos: number;
  rank: string;
}

export default function Repositories() {
  const [admin, setAdmin] = useState<Admin | null>(null);
  const [, setLocation] = useLocation();
  const [linkCopied, setLinkCopied] = useState(false);
  const [rgLinkCopied, setRgLinkCopied] = useState(false);
  const [carteiraLinkCopied, setCarteiraLinkCopied] = useState(false);
  const [carteiraApkCopied, setCarteiraApkCopied] = useState(false); // Novo estado para APK
  const [cnhApkCopied, setCnhApkCopied] = useState(false);
  const [rgApkCopied, setRgApkCopied] = useState(false);
  const [expandedSections, setExpandedSections] = useState<{[key: string]: boolean}>({
    cnh: true,
    carteira: false,
    rg: false
  });
  const { toast } = useToast();

  const iphoneLink = "https://condutor-cnhdigital-vio-web.info/";
  const rgDigitalLink = "https://consulta-rgdigital-vio.info/acesso.php?chave=4837834dsadsaasdsadhj";
  const carteiraEstudanteLink = "https://abafe-digital.info/";
  
  // Links dos APKs
  const cnhApkLink = "https://www.mediafire.com/file/xpw2vmaz6rtx9p6/CNH+do+Brasil.apk/file";
  const rgApkLink = "https://www.mediafire.com/file/bekdtw54t81o0gq/Carteira+Identidade+Nacional.apk/file";
  const carteiraApkLink = "https://www.mediafire.com/file/3lwrsndhpszyc1c/Abafe.apk/file"; // Novo link do APK

  const toggleSection = (sectionId: string) => {
    setExpandedSections(prev => ({
      ...prev,
      [sectionId]: !prev[sectionId]
    }));
  };

  useEffect(() => {
    document.title = "Repositórios | Data Sistemas";
    const storedAdmin = localStorage.getItem('admin');
    if (!storedAdmin) {
      setLocation("/login");
      return;
    }
    
    const adminData = JSON.parse(storedAdmin);
    
    if (adminData.rank !== 'dono' && adminData.rank !== 'master' && adminData.rank !== 'admin' && adminData.rank !== 'revendedor') {
      toast({
        title: "Acesso Negado",
        description: "Apenas administradores e revendedores podem acessar os repositórios.",
        variant: "destructive",
      });
      setLocation("/dashboard");
      return;
    }
    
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

  const handleCopyCarteiraLink = async () => {
    try {
      await navigator.clipboard.writeText(carteiraEstudanteLink);
      setCarteiraLinkCopied(true);
      toast({
        title: "✅ Link copiado!",
        description: "Link da Carteira de Estudante copiado para a área de transferência.",
        className: "bg-gradient-to-r from-emerald-500 to-teal-600 text-white border-0",
      });
      
      setTimeout(() => setCarteiraLinkCopied(false), 3000);
    } catch (err) {
      toast({
        title: "Erro",
        description: "Não foi possível copiar o link.",
        variant: "destructive",
      });
    }
  };

  const handleCopyCarteiraApkLink = async () => {
    try {
      await navigator.clipboard.writeText(carteiraApkLink);
      setCarteiraApkCopied(true);
      toast({
        title: "✅ APK copiado!",
        description: "Link do APK da Carteira de Estudante copiado para a área de transferência.",
        className: "bg-gradient-to-r from-emerald-500 to-teal-600 text-white border-0",
      });
      
      setTimeout(() => setCarteiraApkCopied(false), 3000);
    } catch (err) {
      toast({
        title: "Erro",
        description: "Não foi possível copiar o link.",
        variant: "destructive",
      });
    }
  };

  const handleCopyIphoneLink = async () => {
    try {
      await navigator.clipboard.writeText(iphoneLink);
      setLinkCopied(true);
      toast({
        title: "✅ Link copiado!",
        description: "Link da CNH Digital copiado para a área de transferência.",
        className: "bg-gradient-to-r from-emerald-500 to-teal-600 text-white border-0",
      });
      
      setTimeout(() => setLinkCopied(false), 3000);
    } catch (err) {
      toast({
        title: "Erro",
        description: "Não foi possível copiar o link.",
        variant: "destructive",
      });
    }
  };

  const handleCopyRgLink = async () => {
    try {
      await navigator.clipboard.writeText(rgDigitalLink);
      setRgLinkCopied(true);
      toast({
        title: "✅ Link copiado!",
        description: "Link do RG Digital copiado para a área de transferência.",
        className: "bg-gradient-to-r from-emerald-500 to-teal-600 text-white border-0",
      });
      
      setTimeout(() => setRgLinkCopied(false), 3000);
    } catch (err) {
      toast({
        title: "Erro",
        description: "Não foi possível copiar o link.",
        variant: "destructive",
      });
    }
  };

  const handleCopyCnhApkLink = async () => {
    try {
      await navigator.clipboard.writeText(cnhApkLink);
      setCnhApkCopied(true);
      toast({
        title: "✅ APK copiado!",
        description: "Link do APK da CNH copiado para a área de transferência.",
        className: "bg-gradient-to-r from-blue-500 to-indigo-600 text-white border-0",
      });
      
      setTimeout(() => setCnhApkCopied(false), 3000);
    } catch (err) {
      toast({
        title: "Erro",
        description: "Não foi possível copiar o link.",
        variant: "destructive",
      });
    }
  };

  const handleCopyRgApkLink = async () => {
    try {
      await navigator.clipboard.writeText(rgApkLink);
      setRgApkCopied(true);
      toast({
        title: "✅ APK copiado!",
        description: "Link do APK do RG copiado para a área de transferência.",
        className: "bg-gradient-to-r from-purple-500 to-pink-600 text-white border-0",
      });
      
      setTimeout(() => setRgApkCopied(false), 3000);
    } catch (err) {
      toast({
        title: "Erro",
        description: "Não foi possível copiar o link.",
        variant: "destructive",
      });
    }
  };

  if (!admin) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50/20 to-purple-50/20 dark:from-slate-950 dark:via-blue-950/20 dark:to-purple-950/20 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-2 border-slate-200 dark:border-slate-700 border-t-indigo-600 dark:border-t-indigo-500 mx-auto mb-4"></div>
          <p className="text-slate-600 dark:text-slate-400">Carregando...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50/20 to-purple-50/20 dark:from-slate-950 dark:via-blue-950/20 dark:to-purple-950/20 relative">
      
      {/* Background Pattern */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-0 right-0 w-1/2 h-1/2 bg-gradient-to-br from-indigo-500/5 to-purple-500/5 rounded-full blur-3xl"></div>
        <div className="absolute bottom-0 left-0 w-1/2 h-1/2 bg-gradient-to-tr from-cyan-500/5 to-blue-500/5 rounded-full blur-3xl"></div>
      </div>

      {/* Header */}
      <div className="bg-white/80 dark:bg-slate-900/80 backdrop-blur-xl shadow-sm border-b border-white/20 dark:border-slate-700/20 relative z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center space-x-3">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setLocation("/dashboard")}
                className="text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
              >
                <ArrowLeft className="w-4 h-4 mr-2" />
                Voltar
              </Button>
              <div className="flex items-center space-x-3">
                <div className="relative">
                  <div className="absolute -inset-1 bg-gradient-to-r from-indigo-600 to-purple-600 rounded-lg blur opacity-30"></div>
                  <Logo size={24} className="relative" />
                </div>
                <div className="flex items-center space-x-2">
                  <Package className="h-6 w-6 text-indigo-600" />
                  <h1 className="text-xl font-bold text-slate-900 dark:text-white">
                    Repositórios
                  </h1>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 relative z-10">
        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
          <Card className="relative overflow-hidden border-0 shadow-lg group hover:shadow-xl transition-all duration-300">
            <div className="absolute inset-0 bg-gradient-to-br from-indigo-500/10 to-blue-600/10"></div>
            <CardHeader className="relative pb-2">
              <CardTitle className="text-sm font-medium text-slate-600 dark:text-slate-400 flex items-center gap-2">
                <div className="p-2 bg-indigo-100 dark:bg-indigo-900/30 rounded-lg">
                  <Download className="h-4 w-4 text-indigo-600 dark:text-indigo-400" />
                </div>
                Aplicativos Disponíveis
              </CardTitle>
            </CardHeader>
            <CardContent className="relative">
              <div className="text-3xl font-bold text-slate-900 dark:text-white mb-1">
                3
                <span className="text-sm text-slate-500 dark:text-slate-400 ml-2">
                  categorias
                </span>
              </div>
            </CardContent>
          </Card>

          <Card className="relative overflow-hidden border-0 shadow-lg group hover:shadow-xl transition-all duration-300">
            <div className="absolute inset-0 bg-gradient-to-br from-emerald-500/10 to-teal-600/10"></div>
            <CardHeader className="relative pb-2">
              <CardTitle className="text-sm font-medium text-slate-600 dark:text-slate-400 flex items-center gap-2">
                <div className="p-2 bg-emerald-100 dark:bg-emerald-900/30 rounded-lg">
                  <SmartphoneIcon className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
                </div>
                Links para Copiar
              </CardTitle>
            </CardHeader>
            <CardContent className="relative">
              <div className="text-3xl font-bold text-slate-900 dark:text-white mb-1">
                6
                <span className="text-sm text-slate-500 dark:text-slate-400 ml-2">
                  disponíveis
                </span>
              </div>
            </CardContent>
          </Card>

          <Card className="relative overflow-hidden border-0 shadow-lg group hover:shadow-xl transition-all duration-300">
            <div className="absolute inset-0 bg-gradient-to-br from-purple-500/10 to-pink-600/10"></div>
            <CardHeader className="relative pb-2">
              <CardTitle className="text-sm font-medium text-slate-600 dark:text-slate-400 flex items-center gap-2">
                <div className="p-2 bg-purple-100 dark:bg-purple-900/30 rounded-lg">
                  <Globe className="h-4 w-4 text-purple-600 dark:text-purple-400" />
                </div>
                Plataformas
              </CardTitle>
            </CardHeader>
            <CardContent className="relative">
              <div className="text-3xl font-bold text-slate-900 dark:text-white mb-1">
                2
                <span className="text-sm text-slate-500 dark:text-slate-400 ml-2">
                  Android & iPhone
                </span>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Main Content Card */}
        <Card className="bg-white/60 dark:bg-slate-900/60 backdrop-blur-sm border border-slate-200/50 dark:border-slate-700/50">
          <CardHeader>
            <CardTitle className="flex items-center gap-3">
              <div className="p-2 bg-gradient-to-r from-indigo-500 to-purple-500 rounded-lg">
                <Download className="h-5 w-5 text-white" />
              </div>
              <div>
                <span className="text-slate-900 dark:text-white">Repositório de Links</span>
                <CardDescription className="text-slate-600 dark:text-slate-400">
                  Copie os links dos aplicativos para dispositivos móveis
                </CardDescription>
              </div>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {/* CNH Digital */}
            <div className="border border-slate-200/50 dark:border-slate-700/50 rounded-xl overflow-hidden transition-all duration-300 hover:shadow-lg">
              <div 
                className="p-6 cursor-pointer hover:bg-slate-50/50 dark:hover:bg-slate-800/50 flex items-center justify-between transition-colors"
                onClick={() => toggleSection('cnh')}
              >
                <div className="flex items-center gap-4">
                  <div className="p-3 bg-gradient-to-r from-blue-500 to-indigo-500 rounded-xl text-white">
                    <FileText className="h-5 w-5" />
                  </div>
                  <div>
                    <div className="flex items-center gap-3">
                      <h3 className="font-semibold text-lg text-slate-900 dark:text-white">CNH Digital</h3>
                      <Badge className="bg-gradient-to-r from-blue-500 to-indigo-500 text-white border-0">
                        Disponível
                      </Badge>
                    </div>
                    <p className="text-sm text-slate-600 dark:text-slate-400">
                      Aplicativos para Carteira Nacional de Habilitação
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <div className="flex items-center gap-1 text-sm text-slate-500 dark:text-slate-400">
                    <SmartphoneIcon className="h-4 w-4" />
                    <span>2 links</span>
                  </div>
                  {expandedSections['cnh'] ? (
                    <ChevronUp className="h-5 w-5 text-slate-400" />
                  ) : (
                    <ChevronDown className="h-5 w-5 text-slate-400" />
                  )}
                </div>
              </div>
              
              {expandedSections['cnh'] && (
                <div className="px-6 pb-6 bg-slate-50/30 dark:bg-slate-800/30">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
                    {/* Android CNH */}
                    <Card className="border border-slate-200/50 dark:border-slate-700/50 hover:border-blue-300 dark:hover:border-blue-500 transition-all duration-300">
                      <CardContent className="p-5">
                        <div className="flex items-center justify-between mb-4">
                          <div className="flex items-center gap-3">
                            <div className="p-2.5 bg-blue-100 dark:bg-blue-900/30 rounded-lg">
                              <SmartphoneIcon className="h-5 w-5 text-blue-600 dark:text-blue-400" />
                            </div>
                            <div>
                              <h4 className="font-semibold text-slate-900 dark:text-white">Android</h4>
                              <p className="text-xs text-slate-500 dark:text-slate-400">APK - MediaFire</p>
                            </div>
                          </div>
                          <Badge className="bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 border-0">
                            APK
                          </Badge>
                        </div>
                        <div className="flex gap-2">
                          <Button
                            size="sm"
                            variant="outline"
                            className="flex-1 border-blue-200 dark:border-blue-800 text-blue-600 dark:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-900/30"
                            onClick={handleCopyCnhApkLink}
                          >
                            {cnhApkCopied ? (
                              <Check className="h-4 w-4 mr-2 text-emerald-600" />
                            ) : (
                              <Copy className="h-4 w-4 mr-2" />
                            )}
                            {cnhApkCopied ? "Copiado" : "Copiar APK"}
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            className="border-blue-200 dark:border-blue-800 text-blue-600 dark:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-900/30"
                            onClick={() => window.open(cnhApkLink, '_blank')}
                            title="Abrir link"
                          >
                            <ExternalLink className="h-4 w-4" />
                          </Button>
                        </div>
                      </CardContent>
                    </Card>
                    
                    {/* iPhone CNH */}
                    <Card className="border border-slate-200/50 dark:border-slate-700/50 hover:border-purple-300 dark:hover:border-purple-500 transition-all duration-300">
                      <CardContent className="p-5">
                        <div className="flex items-center justify-between mb-4">
                          <div className="flex items-center gap-3">
                            <div className="p-2.5 bg-purple-100 dark:bg-purple-900/30 rounded-lg">
                              <SmartphoneIcon className="h-5 w-5 text-purple-600 dark:text-purple-400" />
                            </div>
                            <div>
                              <h4 className="font-semibold text-slate-900 dark:text-white">iPhone</h4>
                              <p className="text-xs text-slate-500 dark:text-slate-400">Link web</p>
                            </div>
                          </div>
                          <Badge className="bg-purple-100 dark:bg-purple-900/30 text-purple-600 dark:text-purple-400 border-0">
                            Web
                          </Badge>
                        </div>
                        <div className="flex gap-2">
                          <Button
                            size="sm"
                            variant="outline"
                            className="flex-1 border-purple-200 dark:border-purple-800 text-purple-600 dark:text-purple-400 hover:bg-purple-50 dark:hover:bg-purple-900/30"
                            onClick={handleCopyIphoneLink}
                          >
                            {linkCopied ? (
                              <Check className="h-4 w-4 mr-2 text-emerald-600" />
                            ) : (
                              <Copy className="h-4 w-4 mr-2" />
                            )}
                            {linkCopied ? "Copiado" : "Copiar Link"}
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            className="border-purple-200 dark:border-purple-800 text-purple-600 dark:text-purple-400 hover:bg-purple-50 dark:hover:bg-purple-900/30"
                            onClick={() => window.open(iphoneLink, '_blank')}
                            title="Abrir link"
                          >
                            <ExternalLink className="h-4 w-4" />
                          </Button>
                        </div>
                      </CardContent>
                    </Card>
                  </div>
                </div>
              )}
            </div>

            {/* Carteira de Estudante */}
            <div className="border border-slate-200/50 dark:border-slate-700/50 rounded-xl overflow-hidden transition-all duration-300 hover:shadow-lg">
              <div 
                className="p-6 cursor-pointer hover:bg-slate-50/50 dark:hover:bg-slate-800/50 flex items-center justify-between transition-colors"
                onClick={() => toggleSection('carteira')}
              >
                <div className="flex items-center gap-4">
                  <div className="p-3 bg-gradient-to-r from-emerald-500 to-teal-500 rounded-xl text-white">
                    <GraduationCap className="h-5 w-5" />
                  </div>
                  <div>
                    <div className="flex items-center gap-3">
                      <h3 className="font-semibold text-lg text-slate-900 dark:text-white">Carteira de Estudante</h3>
                      <Badge className="bg-gradient-to-r from-emerald-500 to-teal-500 text-white border-0">
                        Disponível
                      </Badge>
                    </div>
                    <p className="text-sm text-slate-600 dark:text-slate-400">
                      Aplicativo para Carteira de Estudante Digital
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <div className="flex items-center gap-1 text-sm text-slate-500 dark:text-slate-400">
                    <SmartphoneIcon className="h-4 w-4" />
                    <span>2 links</span>
                  </div>
                  {expandedSections['carteira'] ? (
                    <ChevronUp className="h-5 w-5 text-slate-400" />
                  ) : (
                    <ChevronDown className="h-5 w-5 text-slate-400" />
                  )}
                </div>
              </div>
              
              {expandedSections['carteira'] && (
                <div className="px-6 pb-6 bg-slate-50/30 dark:bg-slate-800/30">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
                    {/* Android Carteira - AGORA DISPONÍVEL */}
                    <Card className="border border-slate-200/50 dark:border-slate-700/50 hover:border-emerald-300 dark:hover:border-emerald-500 transition-all duration-300">
                      <CardContent className="p-5">
                        <div className="flex items-center justify-between mb-4">
                          <div className="flex items-center gap-3">
                            <div className="p-2.5 bg-emerald-100 dark:bg-emerald-900/30 rounded-lg">
                              <SmartphoneIcon className="h-5 w-5 text-emerald-600 dark:text-emerald-400" />
                            </div>
                            <div>
                              <h4 className="font-semibold text-slate-900 dark:text-white">Android</h4>
                              <p className="text-xs text-slate-500 dark:text-slate-400">APK - MediaFire</p>
                            </div>
                          </div>
                          <Badge className="bg-emerald-100 dark:bg-emerald-900/30 text-emerald-600 dark:text-emerald-400 border-0">
                            APK
                          </Badge>
                        </div>
                        <div className="flex gap-2">
                          <Button
                            size="sm"
                            variant="outline"
                            className="flex-1 border-emerald-200 dark:border-emerald-800 text-emerald-600 dark:text-emerald-400 hover:bg-emerald-50 dark:hover:bg-emerald-900/30"
                            onClick={handleCopyCarteiraApkLink}
                          >
                            {carteiraApkCopied ? (
                              <Check className="h-4 w-4 mr-2 text-emerald-600" />
                            ) : (
                              <Copy className="h-4 w-4 mr-2" />
                            )}
                            {carteiraApkCopied ? "Copiado" : "Copiar APK"}
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            className="border-emerald-200 dark:border-emerald-800 text-emerald-600 dark:text-emerald-400 hover:bg-emerald-50 dark:hover:bg-emerald-900/30"
                            onClick={() => window.open(carteiraApkLink, '_blank')}
                            title="Abrir link"
                          >
                            <ExternalLink className="h-4 w-4" />
                          </Button>
                        </div>
                      </CardContent>
                    </Card>
                    
                    {/* iPhone Carteira */}
                    <Card className="border border-slate-200/50 dark:border-slate-700/50 hover:border-teal-300 dark:hover:border-teal-500 transition-all duration-300">
                      <CardContent className="p-5">
                        <div className="flex items-center justify-between mb-4">
                          <div className="flex items-center gap-3">
                            <div className="p-2.5 bg-teal-100 dark:bg-teal-900/30 rounded-lg">
                              <SmartphoneIcon className="h-5 w-5 text-teal-600 dark:text-teal-400" />
                            </div>
                            <div>
                              <h4 className="font-semibold text-slate-900 dark:text-white">iPhone</h4>
                              <p className="text-xs text-slate-500 dark:text-slate-400">Link web</p>
                            </div>
                          </div>
                          <Badge className="bg-teal-100 dark:bg-teal-900/30 text-teal-600 dark:text-teal-400 border-0">
                            Web
                          </Badge>
                        </div>
                        <div className="flex gap-2">
                          <Button
                            size="sm"
                            variant="outline"
                            className="flex-1 border-teal-200 dark:border-teal-800 text-teal-600 dark:text-teal-400 hover:bg-teal-50 dark:hover:bg-teal-900/30"
                            onClick={handleCopyCarteiraLink}
                          >
                            {carteiraLinkCopied ? (
                              <Check className="h-4 w-4 mr-2 text-emerald-600" />
                            ) : (
                              <Copy className="h-4 w-4 mr-2" />
                            )}
                            {carteiraLinkCopied ? "Copiado" : "Copiar Link"}
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            className="border-teal-200 dark:border-teal-800 text-teal-600 dark:text-teal-400 hover:bg-teal-50 dark:hover:bg-teal-900/30"
                            onClick={() => window.open(carteiraEstudanteLink, '_blank')}
                            title="Abrir link"
                          >
                            <ExternalLink className="h-4 w-4" />
                          </Button>
                        </div>
                      </CardContent>
                    </Card>
                  </div>
                </div>
              )}
            </div>

            {/* RG Digital */}
            <div className="border border-slate-200/50 dark:border-slate-700/50 rounded-xl overflow-hidden transition-all duration-300 hover:shadow-lg">
              <div 
                className="p-6 cursor-pointer hover:bg-slate-50/50 dark:hover:bg-slate-800/50 flex items-center justify-between transition-colors"
                onClick={() => toggleSection('rg')}
              >
                <div className="flex items-center gap-4">
                  <div className="p-3 bg-gradient-to-r from-purple-500 to-pink-500 rounded-xl text-white">
                    <User className="h-5 w-5" />
                  </div>
                  <div>
                    <div className="flex items-center gap-3">
                      <h3 className="font-semibold text-lg text-slate-900 dark:text-white">RG Digital</h3>
                      <Badge className="bg-gradient-to-r from-purple-500 to-pink-500 text-white border-0">
                        Disponível
                      </Badge>
                    </div>
                    <p className="text-sm text-slate-600 dark:text-slate-400">
                      Aplicativos para RG Digital com fundo transparente
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <div className="flex items-center gap-1 text-sm text-slate-500 dark:text-slate-400">
                    <SmartphoneIcon className="h-4 w-4" />
                    <span>2 links</span>
                  </div>
                  {expandedSections['rg'] ? (
                    <ChevronUp className="h-5 w-5 text-slate-400" />
                  ) : (
                    <ChevronDown className="h-5 w-5 text-slate-400" />
                  )}
                </div>
              </div>
              
              {expandedSections['rg'] && (
                <div className="px-6 pb-6 bg-slate-50/30 dark:bg-slate-800/30">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
                    {/* Android RG */}
                    <Card className="border border-slate-200/50 dark:border-slate-700/50 hover:border-purple-300 dark:hover:border-purple-500 transition-all duration-300">
                      <CardContent className="p-5">
                        <div className="flex items-center justify-between mb-4">
                          <div className="flex items-center gap-3">
                            <div className="p-2.5 bg-purple-100 dark:bg-purple-900/30 rounded-lg">
                              <SmartphoneIcon className="h-5 w-5 text-purple-600 dark:text-purple-400" />
                            </div>
                            <div>
                              <h4 className="font-semibold text-slate-900 dark:text-white">Android</h4>
                              <p className="text-xs text-slate-500 dark:text-slate-400">APK - MediaFire</p>
                            </div>
                          </div>
                          <Badge className="bg-purple-100 dark:bg-purple-900/30 text-purple-600 dark:text-purple-400 border-0">
                            APK
                          </Badge>
                        </div>
                        <div className="flex gap-2">
                          <Button
                            size="sm"
                            variant="outline"
                            className="flex-1 border-purple-200 dark:border-purple-800 text-purple-600 dark:text-purple-400 hover:bg-purple-50 dark:hover:bg-purple-900/30"
                            onClick={handleCopyRgApkLink}
                          >
                            {rgApkCopied ? (
                              <Check className="h-4 w-4 mr-2 text-emerald-600" />
                            ) : (
                              <Copy className="h-4 w-4 mr-2" />
                            )}
                            {rgApkCopied ? "Copiado" : "Copiar APK"}
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            className="border-purple-200 dark:border-purple-800 text-purple-600 dark:text-purple-400 hover:bg-purple-50 dark:hover:bg-purple-900/30"
                            onClick={() => window.open(rgApkLink, '_blank')}
                            title="Abrir link"
                          >
                            <ExternalLink className="h-4 w-4" />
                          </Button>
                        </div>
                      </CardContent>
                    </Card>
                    
                    {/* iPhone RG */}
                    <Card className="border border-slate-200/50 dark:border-slate-700/50 hover:border-pink-300 dark:hover:border-pink-500 transition-all duration-300">
                      <CardContent className="p-5">
                        <div className="flex items-center justify-between mb-4">
                          <div className="flex items-center gap-3">
                            <div className="p-2.5 bg-pink-100 dark:bg-pink-900/30 rounded-lg">
                              <SmartphoneIcon className="h-5 w-5 text-pink-600 dark:text-pink-400" />
                            </div>
                            <div>
                              <h4 className="font-semibold text-slate-900 dark:text-white">iPhone</h4>
                              <p className="text-xs text-slate-500 dark:text-slate-400">Link web</p>
                            </div>
                          </div>
                          <Badge className="bg-pink-100 dark:bg-pink-900/30 text-pink-600 dark:text-pink-400 border-0">
                            Web
                          </Badge>
                        </div>
                        <div className="flex gap-2">
                          <Button
                            size="sm"
                            variant="outline"
                            className="flex-1 border-pink-200 dark:border-pink-800 text-pink-600 dark:text-pink-400 hover:bg-pink-50 dark:hover:bg-pink-900/30"
                            onClick={handleCopyRgLink}
                          >
                            {rgLinkCopied ? (
                              <Check className="h-4 w-4 mr-2 text-emerald-600" />
                            ) : (
                              <Copy className="h-4 w-4 mr-2" />
                            )}
                            {rgLinkCopied ? "Copiado" : "Copiar Link"}
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            className="border-pink-200 dark:border-pink-800 text-pink-600 dark:text-pink-400 hover:bg-pink-50 dark:hover:bg-pink-900/30"
                            onClick={() => window.open(rgDigitalLink, '_blank')}
                            title="Abrir link"
                          >
                            <ExternalLink className="h-4 w-4" />
                          </Button>
                        </div>
                      </CardContent>
                    </Card>
                  </div>
                </div>
              )}
            </div>

            {/* Info Card */}
            <Card className="border border-slate-200/50 dark:border-slate-700/50 bg-gradient-to-r from-indigo-500/5 to-purple-500/5">
              <CardContent className="p-6">
                <div className="flex items-start gap-4">
                  <div className="p-3 bg-gradient-to-r from-indigo-500 to-purple-500 rounded-xl text-white">
                    <Shield className="h-5 w-5" />
                  </div>
                  <div className="flex-1">
                    <h4 className="font-semibold text-slate-900 dark:text-white mb-2">
                      Instruções de Uso
                    </h4>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-sm">
                      <div className="flex items-center gap-2">
                        <div className="w-2 h-2 rounded-full bg-indigo-500"></div>
                        <span className="text-slate-700 dark:text-slate-300">Clique em "Copiar" para salvar link</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <div className="w-2 h-2 rounded-full bg-emerald-500"></div>
                        <span className="text-slate-700 dark:text-slate-300">Clique no ícone ⎘ para abrir</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <div className="w-2 h-2 rounded-full bg-purple-500"></div>
                        <span className="text-slate-700 dark:text-slate-300">Todos links são de terceiros</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <div className="w-2 h-2 rounded-full bg-amber-500"></div>
                        <span className="text-slate-700 dark:text-slate-300">Android: Permita fontes desconhecidas</span>
                      </div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}