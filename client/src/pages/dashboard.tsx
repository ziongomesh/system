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
  Eye,
  Menu,
  X,
  HelpCircle
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { getQueryFn } from "@/lib/queryClient";
import Logo from "@/components/logo";
import { ModeToggle } from "@/components/mode-toggle";

interface Admin {
  id: number;
  nome: string;
  key: string;
  creditos: number;
  rank: number;
  planoAtivo?: string;
  planoVencimento?: string;
  // Sistema de hierarquia
  cargo: string; // dono, admin, revenda_master, revenda
  totalRecargas: number;
  recargasMes: number;
  ultimaPromocao?: string;
  metaDiaria: number;
  metasCumpridas: number;
  bonusProximo: number;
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
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    document.title = "Dashboard - Data System";
    const storedAdmin = localStorage.getItem('admin');
    if (!storedAdmin) {
      setLocation("/login");
      return;
    }
    const adminData = JSON.parse(storedAdmin);
    console.log('Admin loaded from localStorage:', adminData);
    setAdmin(adminData);
  }, [setLocation]);

  const { data: allAdmins } = useQuery({
    queryKey: [`/api/admins?userId=${admin?.id || ''}`],
    queryFn: getQueryFn({ on401: "returnNull" }),
    enabled: !!admin && !!admin.id,
    retry: 1,
    refetchOnMount: true,
    refetchInterval: 2000, // Atualiza a cada 2 segundos
    refetchIntervalInBackground: true
  });

  // Hook para atualizar dados do admin logado baseado na query de allAdmins
  useEffect(() => {
    if (allAdmins && Array.isArray(allAdmins) && admin?.id) {
      const updatedAdmin = allAdmins.find((a: any) => a.id === admin.id);
      if (updatedAdmin) {
        // Atualiza o localStorage com dados frescos do banco
        localStorage.setItem('admin', JSON.stringify(updatedAdmin));
        setAdmin(updatedAdmin);
      }
    }
  }, [allAdmins, admin?.id]);

  const { data: cnhStats } = useQuery({
    queryKey: ['/api/stats/total-cnh'],
    queryFn: getQueryFn({ on401: "returnNull" }),
    enabled: !!admin,
    refetchInterval: 3000, // Atualiza a cada 3 segundos
    refetchIntervalInBackground: true
  });

  const { data: dailyCnhStats } = useQuery({
    queryKey: ['/api/stats/daily-cnh'],
    queryFn: getQueryFn({ on401: "returnNull" }),
    enabled: !!admin,
    refetchInterval: 3000, // Atualiza a cada 3 segundos
    refetchIntervalInBackground: true
  });

  const { data: noticias } = useQuery({
    queryKey: ['/api/noticias'],
    queryFn: getQueryFn({ on401: "returnNull" }),
    enabled: !!admin,
    refetchInterval: 10000, // Atualiza a cada 10 segundos
    refetchIntervalInBackground: true
  });

  const handleLogout = () => {
    localStorage.removeItem('admin');
    setLocation("/login");
  };

  if (!admin) return null;

  const totalUsers = Array.isArray(allAdmins) ? allAdmins.length : 0;
  const totalCnhs = typeof cnhStats === 'object' && cnhStats && 'total' in cnhStats ? Number(cnhStats.total) || 0 : 0;
  const dailyCnhs = typeof dailyCnhStats === 'object' && dailyCnhStats && 'dailyCount' in dailyCnhStats ? Number(dailyCnhStats.dailyCount) || 0 : 0;

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      {/* Header */}
      <div className="bg-white dark:bg-gray-800 shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-2 sm:px-4 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center space-x-2 sm:space-x-6">
              <div className="flex items-center space-x-2 sm:space-x-3">
                <Logo size={24} className="sm:w-7 sm:h-7" />
                <h1 className="text-lg sm:text-xl font-bold text-gray-900 dark:text-white truncate">
                  Data System
                </h1>
              </div>
              
              {/* Hierarquia Badge */}
              <div className="hidden sm:flex items-center">
                <Badge 
                  variant={admin.cargo === 'dono' ? 'destructive' : admin.cargo === 'admin' ? 'default' : admin.cargo === 'revenda_master' ? 'secondary' : 'outline'}
                  className="text-xs font-medium"
                >
                  {admin.cargo === 'dono' ? '👑 DONO' : 
                   admin.cargo === 'admin' ? '🛡️ ADMIN' : 
                   admin.cargo === 'revenda_master' ? '⭐ REVENDA MASTER' : 
                   '📊 REVENDA'}
                </Badge>
              </div>
              
              <nav className="hidden lg:flex space-x-2 xl:space-x-4">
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
                  onClick={() => setLocation("/creditos")}
                >
                  <CreditCard className="h-4 w-4 mr-2" />
                  Comprar Créditos
                </Button>
                
                <Button 
                  variant="ghost" 
                  size="sm"
                  className="text-gray-600 hover:text-orange-600"
                  onClick={() => setLocation("/faq")}
                >
                  <HelpCircle className="h-4 w-4 mr-2" />
                  FAQ
                </Button>
              </nav>
              
              {/* Mobile Menu Button */}
              <Button
                variant="ghost"
                size="sm"
                className="lg:hidden p-1"
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              >
                {mobileMenuOpen ? (
                  <X className="h-5 w-5" />
                ) : (
                  <Menu className="h-5 w-5" />
                )}
              </Button>
            </div>

            <div className="flex items-center space-x-2 sm:space-x-4">
              <div className="hidden sm:block text-right">
                <p className="text-sm font-medium text-gray-900 dark:text-white">
                  28, Jan
                </p>
                <p className="text-xs text-gray-500">
                  Semanal ▼
                </p>
              </div>
              
              <ModeToggle />
              
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" className="flex items-center space-x-1 sm:space-x-2">
                    <Avatar className="h-6 w-6 sm:h-8 sm:w-8">
                      <AvatarFallback className="bg-blue-500 text-white text-xs sm:text-sm">
                        {admin.nome.split(' ').map(n => n[0]).join('').toUpperCase()}
                      </AvatarFallback>
                    </Avatar>
                    <span className="hidden sm:inline text-sm font-medium text-gray-700 dark:text-gray-300 truncate max-w-24 lg:max-w-none">
                      {admin.nome}
                    </span>
                    <ChevronDown className="h-3 w-3 sm:h-4 sm:w-4" />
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
        
        {/* Mobile Menu */}
        {mobileMenuOpen && (
          <div className="lg:hidden bg-white dark:bg-gray-800 border-t border-gray-200 dark:border-gray-700">
            <div className="px-2 py-3 space-y-1">
              <Button 
                variant="ghost" 
                size="sm"
                className="w-full justify-start text-gray-600 hover:text-blue-600"
                onClick={() => {
                  setLocation("/repositorios");
                  setMobileMenuOpen(false);
                }}
              >
                <Download className="h-4 w-4 mr-3" />
                Repositórios
              </Button>
              
              <Button 
                variant="ghost" 
                size="sm"
                className="w-full justify-start text-gray-600 hover:text-purple-600"
                onClick={() => {
                  setLocation("/analiticas");
                  setMobileMenuOpen(false);
                }}
              >
                <BarChart3 className="h-4 w-4 mr-3" />
                Analíticas
              </Button>
              
              <Button 
                variant="ghost" 
                size="sm"
                className="w-full justify-start text-gray-600 hover:text-green-600"
                onClick={() => {
                  setLocation("/recharge");
                  setMobileMenuOpen(false);
                }}
              >
                <RefreshCw className="h-4 w-4 mr-3" />
                Recarregar
              </Button>
              
              <Button 
                variant="ghost" 
                size="sm"
                className="w-full justify-start text-gray-600 hover:text-blue-600 font-semibold"
                onClick={() => {
                  setLocation("/creditos");
                  setMobileMenuOpen(false);
                }}
              >
                <CreditCard className="h-4 w-4 mr-3" />
                Comprar Créditos
              </Button>
            </div>
          </div>
        )}
      </div>

      <div className="max-w-7xl mx-auto px-2 sm:px-4 lg:px-8 py-4 sm:py-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-6">
          {/* Sidebar */}
          <div className="lg:col-span-3">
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
          <div className="lg:col-span-9 space-y-4 lg:space-y-6">
            {/* Personal Statistics with Hierarchy */}
            <Card>
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-xs sm:text-sm font-medium text-gray-600 uppercase tracking-wide">
                    ESTATÍSTICAS PESSOAIS
                  </CardTitle>
                  <Button variant="ghost" size="sm" className="h-8 w-8 p-1">
                    <BarChart3 className="h-3 w-3 sm:h-4 sm:w-4" />
                  </Button>
                </div>
              </CardHeader>
              <CardContent className="pt-0 space-y-4">
                {/* Status e Progresso */}
                <div className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-800 rounded-lg">
                  <div className="text-sm font-medium">Status Atual:</div>
                  <Badge 
                    variant={admin.cargo === 'dono' ? 'destructive' : admin.cargo === 'admin' ? 'default' : admin.cargo === 'revenda_master' ? 'secondary' : 'outline'}
                    className="text-xs"
                  >
                    {admin.cargo === 'dono' ? '👑 DONO' : 
                     admin.cargo === 'admin' ? '🛡️ ADMIN' : 
                     admin.cargo === 'revenda_master' ? '⭐ REVENDA MASTER' : 
                     '📊 REVENDA'}
                  </Badge>
                </div>

                {/* Progresso para Revenda Master */}
                {admin.cargo === 'revenda' && (
                  <div className="space-y-2 p-3 bg-yellow-50 dark:bg-yellow-900/20 rounded-lg">
                    <div className="flex justify-between text-sm">
                      <span>Progresso para Revenda Master:</span>
                      <span>{admin.recargasMes || 0}/10 créditos</span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2">
                      <div 
                        className="bg-yellow-500 h-2 rounded-full transition-all duration-300" 
                        style={{ width: `${Math.min(((admin.recargasMes || 0) / 10) * 100, 100)}%` }}
                      ></div>
                    </div>
                    <p className="text-xs text-gray-600">
                      Recarregue 10 créditos este mês para ser promovido!
                    </p>
                  </div>
                )}

                {/* Estatísticas básicas */}
                <div className="grid grid-cols-2 gap-3 sm:gap-6">
                  <div className="text-center p-3 sm:p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
                    <div className="flex items-center justify-center space-x-1 sm:space-x-2 mb-1 sm:mb-2">
                      <div className="w-1.5 h-1.5 sm:w-2 sm:h-2 bg-blue-500 rounded-full"></div>
                      <p className="text-xl sm:text-2xl font-bold text-blue-700 dark:text-blue-300">{admin.creditos}</p>
                    </div>
                    <p className="text-xs sm:text-sm text-gray-600 dark:text-gray-400">Créditos Disponíveis</p>
                  </div>
                  
                  <div className="text-center p-3 sm:p-4 bg-green-50 dark:bg-green-900/20 rounded-lg">
                    <div className="flex items-center justify-center space-x-1 sm:space-x-2 mb-1 sm:mb-2">
                      <div className="w-1.5 h-1.5 sm:w-2 sm:h-2 bg-green-500 rounded-full"></div>
                      <p className="text-xl sm:text-2xl font-bold text-green-700 dark:text-green-300">{dailyCnhs}</p>
                    </div>
                    <p className="text-xs sm:text-sm text-gray-600 dark:text-gray-400">CNHs Criadas Hoje</p>
                  </div>
                </div>

                {/* Estatísticas de gamificação */}
                <div className="grid grid-cols-2 gap-3 sm:gap-6 pt-2 border-t">
                  <div className="text-center p-3 sm:p-4 bg-purple-50 dark:bg-purple-900/20 rounded-lg">
                    <div className="flex items-center justify-center space-x-1 sm:space-x-2 mb-1 sm:mb-2">
                      <div className="w-1.5 h-1.5 sm:w-2 sm:h-2 bg-purple-500 rounded-full"></div>
                      <p className="text-lg sm:text-xl font-bold text-purple-700 dark:text-purple-300">{admin.totalRecargas || 0}</p>
                    </div>
                    <p className="text-xs sm:text-sm text-gray-600 dark:text-gray-400">Total Recargas</p>
                  </div>
                  
                  <div className="text-center p-3 sm:p-4 bg-orange-50 dark:bg-orange-900/20 rounded-lg">
                    <div className="flex items-center justify-center space-x-1 sm:space-x-2 mb-1 sm:mb-2">
                      <div className="w-1.5 h-1.5 sm:w-2 sm:h-2 bg-orange-500 rounded-full"></div>
                      <p className="text-lg sm:text-xl font-bold text-orange-700 dark:text-orange-300">{admin.metasCumpridas || 0}</p>
                    </div>
                    <p className="text-xs sm:text-sm text-gray-600 dark:text-gray-400">Metas Cumpridas</p>
                  </div>
                </div>

                {/* Bônus próximo */}
                {admin.bonusProximo > 0 && (
                  <div className="bg-yellow-50 dark:bg-yellow-900/20 p-3 rounded-lg text-center">
                    <div className="text-sm font-medium text-yellow-800 dark:text-yellow-200">
                      🎁 Próxima recarga: +{admin.bonusProximo} créditos bônus!
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Account Status */}
            <Card className="border-2 border-blue-200 bg-blue-50 dark:bg-blue-900/20">
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-xs sm:text-sm font-medium text-blue-800 uppercase tracking-wide">
                    STATUS DA CONTA
                  </CardTitle>
                  <div className="flex items-center space-x-1 sm:space-x-2">
                    <div className="w-1.5 h-1.5 sm:w-2 sm:h-2 bg-blue-500 rounded-full animate-pulse"></div>
                    <span className="text-xs text-blue-600 font-medium">ATIVA</span>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="pt-0">
                <div className="space-y-3 sm:space-y-4">
                  <div>
                    <h3 className="text-base sm:text-lg font-bold text-blue-800 dark:text-blue-200">Conta Profissional</h3>
                    <p className="text-xs sm:text-sm text-blue-600 dark:text-blue-300">Sistema de despachante e soluções gráficas</p>
                  </div>
                  
                  <div className="grid grid-cols-2 gap-3 sm:gap-4">
                    <div className="bg-white/50 dark:bg-gray-800/50 p-2 sm:p-3 rounded-lg">
                      <p className="text-xs text-blue-600 dark:text-blue-400 font-medium">CRÉDITOS</p>
                      <p className="text-sm sm:text-base font-bold text-blue-800 dark:text-blue-200">{admin.creditos}</p>
                    </div>
                    <div className="bg-white/50 dark:bg-gray-800/50 p-2 sm:p-3 rounded-lg">
                      <p className="text-xs text-blue-600 dark:text-blue-400 font-medium">RANK</p>
                      <p className="text-sm sm:text-base font-bold text-blue-800 dark:text-blue-200 capitalize">{admin.rank || 'Usuário'}</p>
                    </div>
                  </div>
                  
                  <div className="bg-blue-100 dark:bg-blue-900/40 p-2 sm:p-3 rounded-lg border border-blue-200">
                    <p className="text-xs text-blue-800 dark:text-blue-300 font-medium">
                      💡 Use o sistema responsavelmente. Documentos gerados para fins legítimos apenas.
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Actions */}
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-xs sm:text-sm font-medium text-gray-600 uppercase tracking-wide">
                  AÇÕES RÁPIDAS
                </CardTitle>
              </CardHeader>
              <CardContent className="pt-0">
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2 sm:gap-3">
                  <Button
                    onClick={() => {
                      const userCargo = admin.cargo || 'revenda';
                      const hasCredits = admin.creditos > 0;
                      const hasActivePlan = Boolean(admin.planoAtivo && admin.planoVencimento && new Date(admin.planoVencimento) > new Date());
                      
                      // Check access based on user hierarchy
                      let canAccess = false;
                      if (userCargo === 'dono' || userCargo === 'admin') {
                        canAccess = true; // Admin and owner always can access
                      } else {
                        canAccess = hasCredits || hasActivePlan; // Revenda/revenda_master need credits or plan
                      }
                      
                      if (!canAccess) {
                        toast({
                          title: "Acesso negado",
                          description: userCargo === 'revenda' || userCargo === 'revenda_master' 
                            ? "Você precisa de créditos ou plano ativo para criar CNHs." 
                            : "Você não tem permissão para acessar esta funcionalidade.",
                          variant: "destructive",
                        });
                        return;
                      }
                      setLocation("/criar-cnh-2024");
                    }}
                    className="bg-blue-600 hover:bg-blue-700 text-white justify-start h-10 sm:h-auto text-sm"
                    disabled={(() => {
                      const userCargo = admin.cargo || 'revenda';
                      const hasCredits = admin.creditos > 0;
                      const hasActivePlan = Boolean(admin.planoAtivo && admin.planoVencimento && new Date(admin.planoVencimento) > new Date());
                      
                      if (userCargo === 'dono' || userCargo === 'admin') {
                        return false; // Admin and owner always enabled
                      }
                      return !(hasCredits || hasActivePlan); // Disable for revenda/revenda_master without credits/plan
                    })()}
                  >
                    <Car className="h-3 w-3 sm:h-4 sm:w-4 mr-2" />
                    Criar CNH 2024
                  </Button>
                  
                  <Button
                    variant="outline"
                    className="justify-start opacity-60 h-10 sm:h-auto text-sm"
                    disabled
                  >
                    <IdCard className="h-3 w-3 sm:h-4 sm:w-4 mr-2" />
                    Criar CNH 2025 (Em breve)
                  </Button>
                  
                  <Button
                    onClick={() => setLocation("/recharge")}
                    variant="outline"
                    className="justify-start text-green-600 border-green-200 hover:bg-green-50 dark:hover:bg-green-900/20 h-10 sm:h-auto text-sm sm:col-span-2 lg:col-span-1"
                  >
                    <CreditCard className="h-3 w-3 sm:h-4 sm:w-4 mr-2" />
                    <span className="truncate">Recarregar Créditos ({admin.creditos})</span>
                  </Button>
                </div>
              </CardContent>
            </Card>


          </div>
        </div>
      </div>
    </div>
  );
}