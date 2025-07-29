import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { 
  Users, 
  FileText, 
  TrendingUp, 
  BarChart3, 
  Download, 
  RefreshCw, 
  ChevronDown, 
  Settings, 
  LogOut,
  User,
  CreditCard,
  Car,
  IdCard,
  Globe,
  Activity,
  Calendar,
  Eye
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { getQueryFn } from "@/lib/queryClient";
import Logo from "@/components/logo";

interface Admin {
  id: number;
  nome: string;
  key: string;
  creditos: number;
  rank: number;
  planoAtivo?: string;
  planoVencimento?: string;
}

interface Noticia {
  id: number;
  titulo: string;
  informacao: string;
  data_post: string;
}

export default function Dashboard() {
  const [admin, setAdmin] = useState<Admin | null>(null);
  const [, setLocation] = useLocation();
  const { toast } = useToast();

  useEffect(() => {
    document.title = "Dashboard - Data System";
    const storedAdmin = localStorage.getItem('admin');
    if (!storedAdmin) {
      setLocation("/login");
      return;
    }
    setAdmin(JSON.parse(storedAdmin));
  }, [setLocation]);

  const { data: allAdmins } = useQuery({
    queryKey: ['/api/admins'],
    queryFn: getQueryFn({ on401: "returnNull" }),
    enabled: !!admin
  });

  const { data: cnhStats } = useQuery({
    queryKey: ['/api/stats/total-cnh'],
    queryFn: getQueryFn({ on401: "returnNull" }),
    enabled: !!admin
  });

  const { data: noticias } = useQuery({
    queryKey: ['/api/noticias'],
    queryFn: getQueryFn({ on401: "returnNull" }),
    enabled: !!admin
  });

  const handleLogout = () => {
    localStorage.removeItem('admin');
    setLocation("/login");
  };

  if (!admin) return null;

  const totalUsers = Array.isArray(allAdmins) ? allAdmins.length : 0;
  const totalCnhs = typeof cnhStats === 'object' && cnhStats && 'total' in cnhStats ? cnhStats.total : 0;

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      {/* Header */}
      <div className="bg-white dark:bg-gray-800 shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center space-x-6">
              <div className="flex items-center space-x-3">
                <Logo size={28} />
                <h1 className="text-xl font-bold text-gray-900 dark:text-white">
                  Data System
                </h1>
              </div>
              
              <nav className="hidden md:flex space-x-4">
                <Button 
                  variant="ghost" 
                  size="sm"
                  className="text-gray-600 hover:text-blue-600"
                  onClick={() => setLocation("/repositorios")}
                >
                  <Download className="h-4 w-4 mr-2" />
                  Repositórios
                </Button>
                
                <Button 
                  variant="ghost" 
                  size="sm"
                  className="text-gray-600 hover:text-purple-600"
                  onClick={() => setLocation("/analiticas")}
                >
                  <BarChart3 className="h-4 w-4 mr-2" />
                  Analíticas
                </Button>
                
                <Button 
                  variant="ghost" 
                  size="sm"
                  className="text-gray-600 hover:text-green-600"
                  onClick={() => setLocation("/recharge")}
                >
                  <RefreshCw className="h-4 w-4 mr-2" />
                  Recarregar
                </Button>
                
                <Button 
                  variant="ghost" 
                  size="sm"
                  className="text-gray-600 hover:text-blue-600 font-semibold"
                  onClick={() => setLocation("/planos")}
                >
                  <CreditCard className="h-4 w-4 mr-2" />
                  {admin?.planoAtivo ? 'Estender Plano' : 'Assinar'}
                </Button>
              </nav>
            </div>

            <div className="flex items-center space-x-4">
              <div className="text-right">
                <p className="text-sm font-medium text-gray-900 dark:text-white">
                  Quinta-feira, 28 Janeiro 2025
                </p>
                <p className="text-xs text-gray-500">
                  Semanal ▼
                </p>
              </div>
              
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
                    Alterar Perfil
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
        <div className="grid grid-cols-12 gap-6">
          {/* Sidebar */}
          <div className="col-span-12 lg:col-span-3">
            <Card>
              <CardHeader>
                <CardTitle className="text-sm font-medium text-gray-600 uppercase tracking-wide">
                  CATEGORIAS DE SERVIÇOS
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div 
                  className={`flex items-center space-x-3 p-2 rounded-lg cursor-pointer ${
                    (admin?.planoAtivo && admin?.planoVencimento && new Date(admin.planoVencimento) > new Date()) || (admin && admin.creditos > 0)
                      ? 'bg-blue-50 dark:bg-blue-900/20 hover:bg-blue-100 dark:hover:bg-blue-900/30' 
                      : 'bg-gray-50 dark:bg-gray-700 opacity-60 cursor-not-allowed'
                  }`} 
                  onClick={() => {
                    const hasActivePlan = admin?.planoAtivo && admin?.planoVencimento && new Date(admin.planoVencimento) > new Date();
                    const hasCredits = admin && admin.creditos > 0;
                    
                    if (hasActivePlan || hasCredits) {
                      setLocation('/repositorios');
                    } else {
                      toast({
                        title: "Acesso Negado",
                        description: "Você precisa de um plano ativo ou créditos para acessar este serviço",
                        variant: "destructive",
                      });
                    }
                  }}
                >
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
                    (admin?.planoAtivo && admin?.planoVencimento && new Date(admin.planoVencimento) > new Date()) || (admin && admin.creditos > 0) ? 'bg-blue-500' : 'bg-gray-400'
                  }`}>
                    <FileText className="h-4 w-4 text-white" />
                  </div>
                  <div>
                    <p className={`font-medium text-sm ${
                      (admin?.planoAtivo && admin?.planoVencimento && new Date(admin.planoVencimento) > new Date()) || (admin && admin.creditos > 0) ? '' : 'text-gray-400'
                    }`}>
                      Documentações
                    </p>
                    <p className={`text-xs ${
                      (admin?.planoAtivo && admin?.planoVencimento && new Date(admin.planoVencimento) > new Date()) || (admin && admin.creditos > 0) ? 'text-gray-500' : 'text-gray-400'
                    }`}>
                      {(admin?.planoAtivo && admin?.planoVencimento && new Date(admin.planoVencimento) > new Date()) || (admin && admin.creditos > 0) 
                        ? 'Gere documentações com personagem' 
                        : 'Sem créditos ou plano ativo'
                      }
                    </p>
                  </div>
                </div>

                <div className="flex items-center space-x-3 p-2 hover:bg-gray-50 dark:hover:bg-gray-800 rounded-lg cursor-pointer opacity-60">
                  <div className="w-8 h-8 bg-purple-500 rounded-full flex items-center justify-center">
                    <Car className="h-4 w-4 text-white" />
                  </div>
                  <div>
                    <p className="font-medium text-sm">Veículos</p>
                    <p className="text-xs text-gray-500">Documentação veicular (Em breve)</p>
                  </div>
                </div>

                <div className="flex items-center space-x-3 p-2 hover:bg-gray-50 dark:hover:bg-gray-800 rounded-lg cursor-pointer opacity-60">
                  <div className="w-8 h-8 bg-green-500 rounded-full flex items-center justify-center">
                    <IdCard className="h-4 w-4 text-white" />
                  </div>
                  <div>
                    <p className="font-medium text-sm">Identidades</p>
                    <p className="text-xs text-gray-500">RG, CPF e outros (Em breve)</p>
                  </div>
                </div>

                <div className="flex items-center space-x-3 p-2 hover:bg-gray-50 dark:hover:bg-gray-800 rounded-lg cursor-pointer opacity-60">
                  <div className="w-8 h-8 bg-orange-500 rounded-full flex items-center justify-center">
                    <Globe className="h-4 w-4 text-white" />
                  </div>
                  <div>
                    <p className="font-medium text-sm">Internacionais</p>
                    <p className="text-xs text-gray-500">Passaportes e vistos (Em breve)</p>
                  </div>
                </div>

                <div className="flex items-center space-x-3 p-2 hover:bg-gray-50 dark:hover:bg-gray-800 rounded-lg cursor-pointer opacity-60">
                  <div className="w-8 h-8 bg-red-500 rounded-full flex items-center justify-center">
                    <CreditCard className="h-4 w-4 text-white" />
                  </div>
                  <div>
                    <p className="font-medium text-sm">Comerciais</p>
                    <p className="text-xs text-gray-500">CNPJ e licenças (Em breve)</p>
                  </div>
                </div>

                <div className="space-y-2 mt-4">
                  <Button 
                    variant="outline" 
                    className={`w-full justify-start ${
                      (admin?.planoAtivo && admin?.planoVencimento && new Date(admin.planoVencimento) > new Date()) || (admin && admin.creditos > 0)
                        ? 'text-blue-600 border-blue-200 hover:bg-blue-50'
                        : 'text-gray-400 border-gray-200 cursor-not-allowed'
                    }`}
                    size="sm"
                    onClick={() => {
                      const hasActivePlan = admin?.planoAtivo && admin?.planoVencimento && new Date(admin.planoVencimento) > new Date();
                      const hasCredits = admin && admin.creditos > 0;
                      
                      if (hasActivePlan || hasCredits) {
                        setLocation('/servicos');
                      } else {
                        toast({
                          title: "Acesso Negado",
                          description: "Você precisa de um plano ativo ou créditos para acessar os serviços",
                          variant: "destructive",
                        });
                      }
                    }}
                    disabled={!(admin?.planoAtivo && admin?.planoVencimento && new Date(admin.planoVencimento) > new Date()) && (!admin || admin.creditos <= 0)}
                  >
                    <Settings className="h-4 w-4 mr-2" />
                    Ver Todos os Serviços
                  </Button>
                  <Button 
                    variant="outline" 
                    className={`w-full justify-start ${
                      admin && admin.creditos >= 0  // Histórico pode ser acessado mesmo sem créditos
                        ? 'text-green-600 border-green-200 hover:bg-green-50'
                        : 'text-gray-400 border-gray-200 cursor-not-allowed'
                    }`}
                    size="sm"
                    onClick={() => setLocation('/historico-servicos')}
                  >
                    <Calendar className="h-4 w-4 mr-2" />
                    Histórico de Serviços
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Main Content */}
          <div className="col-span-12 lg:col-span-9 space-y-6">
            {/* Personal Statistics */}
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle className="text-sm font-medium text-gray-600 uppercase tracking-wide">
                    ESTATÍSTICAS PESSOAIS
                  </CardTitle>
                  <Button variant="ghost" size="sm">
                    <BarChart3 className="h-4 w-4" />
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="text-center">
                    <div className="flex items-center justify-center space-x-2 mb-2">
                      <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                      <p className="text-2xl font-bold">{admin.creditos}</p>
                    </div>
                    <p className="text-sm text-gray-500">Créditos Disponíveis</p>
                  </div>
                  
                  <div className="text-center">
                    <div className="flex items-center justify-center space-x-2 mb-2">
                      <div className="w-2 h-2 bg-purple-500 rounded-full"></div>
                      <p className="text-2xl font-bold">0</p>
                    </div>
                    <p className="text-sm text-gray-500">CNHs Criadas Hoje</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Account Status */}
            <Card className="border-2 border-blue-200 bg-blue-50 dark:bg-blue-900/20">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle className="text-sm font-medium text-blue-800 uppercase tracking-wide">
                    STATUS DA CONTA
                  </CardTitle>
                  <div className="flex items-center space-x-2">
                    <div className="w-2 h-2 bg-blue-500 rounded-full animate-pulse"></div>
                    <span className="text-xs text-blue-600 font-medium">ATIVA</span>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div>
                    <h3 className="text-lg font-bold text-blue-800">Conta Profissional</h3>
                    <p className="text-sm text-blue-600">Sistema de despachante e soluções gráficas</p>
                  </div>
                  
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <p className="text-xs text-blue-600 font-medium">CRÉDITOS</p>
                      <p className="text-sm font-bold text-blue-800">{admin.creditos}</p>
                    </div>
                    <div>
                      <p className="text-xs text-blue-600 font-medium">RANK</p>
                      <p className="text-sm font-bold text-blue-800 capitalize">{admin.rank || 'Usuário'}</p>
                    </div>
                  </div>
                  
                  <div className="bg-blue-100 dark:bg-blue-900/20 p-3 rounded-lg border border-blue-200">
                    <p className="text-xs text-blue-800 font-medium">
                      💡 Use o sistema responsavelmente. Documentos gerados para fins legítimos apenas.
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Actions */}
              <Card>
                <CardHeader>
                  <CardTitle className="text-sm font-medium text-gray-600 uppercase tracking-wide">
                    AÇÕES RÁPIDAS
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <Button
                    onClick={() => {
                      if (admin.creditos <= 0) {
                        toast({
                          title: "Sem créditos",
                          description: "Você não tem créditos suficientes para criar uma CNH.",
                          variant: "destructive",
                        });
                        return;
                      }
                      setLocation("/criar-cnh-2024");
                    }}
                    className="w-full bg-blue-600 hover:bg-blue-700 text-white justify-start"
                  >
                    <Car className="h-4 w-4 mr-2" />
                    Criar CNH 2024
                  </Button>
                  
                  <Button
                    variant="outline"
                    className="w-full justify-start opacity-60"
                    disabled
                  >
                    <IdCard className="h-4 w-4 mr-2" />
                    Criar CNH 2025 (Em breve)
                  </Button>
                  
                  <Button
                    onClick={() => setLocation("/recharge")}
                    variant="outline"
                    className="w-full justify-start text-green-600 border-green-200 hover:bg-green-50"
                  >
                    <CreditCard className="h-4 w-4 mr-2" />
                    Recarregar Créditos ({admin.creditos})
                  </Button>
                </CardContent>
              </Card>

              {/* Popular Content */}
              <Card>
                <CardHeader>
                  <CardTitle className="text-sm font-medium text-gray-600 uppercase tracking-wide">
                    CONTEÚDO POPULAR
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="bg-gradient-to-br from-blue-100 to-green-100 dark:from-blue-900/20 dark:to-green-900/20 rounded-lg p-4">
                    <div className="flex items-center justify-between mb-3">
                      <h3 className="font-semibold">Sistema CNH</h3>
                      <Badge className="bg-green-100 text-green-700">
                        Sistema online
                      </Badge>
                    </div>
                    <div className="flex items-center justify-between text-sm text-gray-600">
                      <div className="flex items-center space-x-4">
                        <span className="flex items-center">
                          <Activity className="h-3 w-3 mr-1 text-pink-500" />
                          168 Likes
                        </span>
                        <span className="flex items-center">
                          <Eye className="h-3 w-3 mr-1 text-blue-500" />
                          68 Views
                        </span>
                      </div>
                    </div>
                    <div className="mt-3 text-xs text-gray-500">
                      06 Jan - 13 Jan ——— 20 Jan - 27 Jan
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>


          </div>
        </div>
      </div>
    </div>
  );
}