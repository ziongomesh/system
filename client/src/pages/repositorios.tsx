import { useEffect, useState } from "react";
import { useLocation } from "wouter";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { 
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator
} from "@/components/ui/dropdown-menu";
import { 
  ArrowLeft,
  Download,
  RefreshCw,
  Shield,
  LogOut,
  Settings,
  ChevronDown,
  Smartphone,
  Monitor,
  Copy,
  ExternalLink
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import Logo from "@/components/logo";

interface Admin {
  id: number;
  nome: string;
  key: string;
  creditos: number;
  rank: number;
}

export default function Repositorios() {
  const [admin, setAdmin] = useState<Admin | null>(null);
  const [, setLocation] = useLocation();
  const { toast } = useToast();

  useEffect(() => {
    const storedAdmin = localStorage.getItem('admin');
    if (!storedAdmin) {
      setLocation("/login");
      return;
    }
    setAdmin(JSON.parse(storedAdmin));
  }, [setLocation]);

  const handleLogout = () => {
    localStorage.removeItem('admin');
    setLocation("/login");
  };

  const handleCopyLink = (link: string) => {
    navigator.clipboard.writeText(link);
    toast({
      title: "Link copiado!",
      description: "O link foi copiado para sua área de transferência.",
    });
  };

  if (!admin) return null;

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-gray-900 dark:to-gray-800">
      {/* Header */}
      <div className="bg-white dark:bg-gray-800 shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center space-x-4">
              <Logo size={32} />
              <h1 className="text-xl font-bold text-gray-900 dark:text-white">
                Data System
              </h1>
            </div>
            
            {/* Navigation Menu */}
            <div className="flex items-center space-x-6">
              <Button 
                variant="ghost" 
                className="flex items-center space-x-2 hover:text-blue-600"
                onClick={() => setLocation("/dashboard")}
              >
                <Shield className="h-4 w-4" />
                <span>Dashboard</span>
              </Button>
              
              <Button 
                variant="ghost" 
                className="flex items-center space-x-2 text-blue-600 hover:text-blue-700"
                onClick={() => setLocation("/repositorios")}
              >
                <Download className="h-4 w-4" />
                <span>Repositórios</span>
              </Button>
              
              <Button 
                variant="ghost" 
                className="flex items-center space-x-2 text-green-600 hover:text-green-700"
                onClick={() => setLocation("/recharge")}
              >
                <RefreshCw className="h-4 w-4" />
                <span>Recarregar Saldo</span>
              </Button>
            </div>

            <div className="flex items-center space-x-4">
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" className="flex items-center space-x-2">
                    <Avatar className="h-8 w-8">
                      <AvatarFallback className="bg-blue-500 text-white">
                        {admin.nome.split(' ').map(n => n[0]).join('').toUpperCase()}
                      </AvatarFallback>
                    </Avatar>
                    <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                      {admin.nome}
                    </span>
                    <ChevronDown className="h-4 w-4" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-48">
                  <DropdownMenuItem onClick={() => setLocation("/profile")}>
                    <Settings className="h-4 w-4 mr-2" />
                    Alterar Senha
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onClick={handleLogout}>
                    <LogOut className="h-4 w-4 mr-2" />
                    Sair
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Back Button */}
        <div className="mb-6">
          <Button 
            variant="ghost" 
            onClick={() => setLocation("/dashboard")}
            className="flex items-center space-x-2 text-gray-600 hover:text-gray-800"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Voltar</span>
          </Button>
        </div>

        {/* Page Header */}
        <div className="mb-8">
          <h2 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
            📁 Repositórios
          </h2>
          <p className="text-gray-600 dark:text-gray-400">
            Acesse e baixe os aplicativos disponíveis para diferentes plataformas
          </p>
        </div>

        {/* Downloads Section */}
        <Card className="mb-8">
          <CardHeader>
            <div className="flex items-center space-x-2">
              <Download className="h-6 w-6 text-blue-600" />
              <div>
                <CardTitle className="text-xl">Downloads de Aplicativos</CardTitle>
                <CardDescription>Baixe o aplicativo para dispositivos móveis</CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Android App */}
              <Card className="group hover:shadow-lg transition-all duration-200 border-2 hover:border-green-200">
                <CardContent className="p-6">
                  <div className="flex items-start space-x-4">
                    <div className="w-16 h-16 bg-green-100 rounded-lg flex items-center justify-center group-hover:bg-green-200 transition-colors">
                      <Smartphone className="h-8 w-8 text-green-600" />
                    </div>
                    <div className="flex-1">
                      <h3 className="font-semibold text-lg mb-1">Android</h3>
                      <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">
                        Aplicativo para dispositivos Android
                      </p>
                      <Button 
                        className="w-full bg-green-600 hover:bg-green-700 mb-2"
                        onClick={() => {
                          // Download direto do APK
                          const link = document.createElement('a');
                          link.href = '/uploads/CNH_System.apk';
                          link.download = 'CNH_System.apk';
                          link.click();
                        }}
                      >
                        <Download className="h-4 w-4 mr-2" />
                        Baixar APK
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* iPhone/iOS App */}
              <Card className="group hover:shadow-lg transition-all duration-200 border-2 hover:border-blue-200">
                <CardContent className="p-6">
                  <div className="flex items-start space-x-4">
                    <div className="w-16 h-16 bg-blue-100 rounded-lg flex items-center justify-center group-hover:bg-blue-200 transition-colors">
                      <Monitor className="h-8 w-8 text-blue-600" />
                    </div>
                    <div className="flex-1">
                      <h3 className="font-semibold text-lg mb-1">iPhone/iOS</h3>
                      <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">
                        Link de acesso via navegador
                      </p>
                      <Button 
                        variant="outline"
                        className="w-full mb-2"
                        onClick={() => handleCopyLink(window.location.origin)}
                      >
                        <Copy className="h-4 w-4 mr-2" />
                        Copiar Link
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </CardContent>
        </Card>

        {/* Instructions Section */}
        <Card>
          <CardHeader>
            <CardTitle className="text-xl">Instruções de Instalação</CardTitle>
            <CardDescription>Como instalar e usar os aplicativos</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-6">
              {/* Android Instructions */}
              <div>
                <h4 className="font-semibold text-lg mb-3 text-green-600">
                  • Android:
                </h4>
                <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">
                  Baixe o APK e permita instalação de fontes desconhecidas
                </p>
              </div>

              {/* iPhone Instructions */}
              <div>
                <h4 className="font-semibold text-lg mb-3 text-blue-600">
                  • iPhone:
                </h4>
                <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">
                  Abra o link copiado no Safari para acessar o sistema
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Back to Dashboard */}
        <div className="mt-8 text-center">
          <Button 
            size="lg" 
            className="bg-gradient-to-r from-blue-500 to-indigo-600 hover:from-blue-600 hover:to-indigo-700 text-white px-8 py-3"
            onClick={() => setLocation("/dashboard")}
          >
            <ArrowLeft className="h-5 w-5 mr-2" />
            Voltar ao Dashboard
          </Button>
        </div>
      </div>
    </div>
  );
}