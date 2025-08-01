import { useEffect, useState } from "react";
import { useLocation } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { useWebSocket } from "@/hooks/useWebSocket";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { 
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator
} from "@/components/ui/dropdown-menu";
import { 
  CreditCard, 
  FileText, 
  User, 
  Trophy, 
  Plus,
  LogOut,
  Settings,
  ChevronDown,
  RefreshCw,
  Package,
  TrendingUp,
  BarChart3,
  Users,
  Menu
} from "lucide-react";
import { getQueryFn } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import Logo from "@/components/logo";
import { ThemeToggle } from "@/components/theme-toggle";
import NewsCarousel from "@/components/news-carousel";
import Sidebar from "@/components/sidebar";

interface Admin {
  id: number;
  nome: string;
  email: string;
  key: string;
  creditos: number;
  rank: string;
  profilePhoto?: string;
  cnhCount?: number;
}

interface Noticia {
  id: number;
  titulo: string;
  informacao: string;
  dataPost: string;
}

interface Stats {
  totalCnh: number;
  topRanking: Admin[];
}

export default function Dashboard() {
  const [admin, setAdmin] = useState<Admin | null>(null);
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  
  // WebSocket for real-time updates
  const { isConnected } = useWebSocket();
  const [, setLocation] = useLocation();
  const { toast } = useToast();

  useEffect(() => {
    document.title = "Dashboard";
  }, []);

  useEffect(() => {
    const storedAdmin = localStorage.getItem('admin');
    if (!storedAdmin) {
      setLocation("/login");
      return;
    }
    
    try {
      const adminData = JSON.parse(storedAdmin);
      setAdmin(adminData);
    } catch (error) {
      console.error('Error parsing admin data:', error);
      setLocation("/login");
    }
  }, [setLocation]);

  // Fetch fresh admin data to get current credits
  const { data: freshAdmin } = useQuery<Admin>({
    queryKey: ['/api/admin', admin?.id],
    queryFn: () => fetch(`/api/admin/${admin?.id}`).then(res => res.json()),
    enabled: !!admin?.id,
    refetchInterval: 30000, // Refresh every 30 seconds
  });

  // Use fresh admin data if available, otherwise use cached data
  const currentAdmin = freshAdmin || admin;

  // Fetch dashboard statistics
  const { data: stats } = useQuery<Stats>({
    queryKey: ['/api/stats/dashboard'],
    queryFn: () => fetch('/api/stats/dashboard').then(res => res.json()),
    enabled: !!admin,
  });

  const { data: noticias = [] } = useQuery<Noticia[]>({
    queryKey: ['/api/noticias'],
    queryFn: () => fetch('/api/noticias').then(res => res.json()),
    enabled: !!admin,
  });

  const handleLogout = async () => {
    setIsLoggingOut(true);
    try {
      // Clear session on server
      const sessionToken = localStorage.getItem('sessionToken');
      if (sessionToken) {
        await fetch('/api/auth/logout', {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${sessionToken}`,
            'Content-Type': 'application/json'
          }
        });
      }
    } catch (error) {
      console.error('Error during logout:', error);
    } finally {
      localStorage.removeItem('admin');
      localStorage.removeItem('sessionToken');
      setLocation("/login");
      setIsLoggingOut(false);
    }
  };

  const getRankBadge = (rank: string) => {
    switch(rank) {
      case 'dono':
        return <Badge className="bg-gradient-to-r from-purple-600 to-purple-800 text-white">👑 DONO</Badge>;
      case 'admin':
        return <Badge className="bg-gradient-to-r from-blue-600 to-blue-800 text-white">⚡ ADMIN</Badge>;
      case 'revendedor':
        return <Badge className="bg-gradient-to-r from-green-600 to-green-800 text-white">💼 REVENDEDOR</Badge>;
      default:
        return null;
    }
  };

  const getMedalBadge = (position: number) => {
    switch (position) {
      case 1:
        return <Badge className="bg-gradient-to-r from-yellow-400 to-yellow-600 text-white ml-2">🥇 OURO</Badge>;
      case 2:
        return <Badge className="bg-gradient-to-r from-gray-300 to-gray-500 text-white ml-2">🥈 PRATA</Badge>;
      case 3:
        return <Badge className="bg-gradient-to-r from-amber-400 to-amber-600 text-white ml-2">🥉 BRONZE</Badge>;
      default:
        return null;
    }
  };

  if (!admin) {
    return <div className="flex h-screen items-center justify-center">Carregando...</div>;
  }

  return (
    <div className="flex h-screen bg-gray-50 dark:bg-gray-900">
      {/* Mobile Sidebar Overlay */}
      {sidebarOpen && (
        <div 
          className="fixed inset-0 bg-black bg-opacity-50 z-40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Desktop Sidebar */}
      <div className="hidden lg:block">
        <Sidebar />
      </div>

      {/* Mobile Sidebar */}
      <div className={`fixed inset-y-0 left-0 z-50 w-64 bg-white dark:bg-gray-800 shadow-xl transform transition-transform duration-300 ease-in-out lg:hidden ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'}`}>
        <Sidebar onClose={() => setSidebarOpen(false)} isMobile={true} />
      </div>
      
      <div className="flex-1 lg:ml-0 overflow-auto">
        {/* Header Responsivo */}
        <header className="bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 px-3 py-2 lg:px-6 lg:py-4 sticky top-0 z-40">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 lg:gap-4">
              {/* Menu Hamburger para Mobile */}
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setSidebarOpen(true)}
                className="lg:hidden p-1"
              >
                <Menu className="w-5 h-5" />
              </Button>
              
              <Logo className="w-6 h-6 lg:w-10 lg:h-10" />
              <div>
                <h1 className="text-lg lg:text-2xl font-bold text-gray-900 dark:text-white">Dashboard</h1>
                <p className="text-xs lg:text-sm text-gray-600 dark:text-gray-400 hidden sm:block">
                  Bem-vindo, {admin.nome}
                </p>
              </div>
            </div>
            
            <div className="flex items-center gap-1 lg:gap-4">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setLocation("/creditos")}
                className="flex items-center gap-1 mobile-btn-xs lg:mobile-btn-sm text-xs lg:text-sm px-2 lg:px-3"
              >
                <CreditCard className="w-3 h-3 lg:w-4 lg:h-4" />
                <span className="hidden sm:inline">Créditos</span>
              </Button>
              
              <Button
                variant="outline"
                size="sm"
                onClick={() => setLocation("/repositorios")}
                className="flex items-center gap-1 mobile-btn-xs lg:mobile-btn-sm text-xs lg:text-sm px-2 lg:px-3"
              >
                <Package className="w-3 h-3 lg:w-4 lg:h-4" />
                <span className="hidden sm:inline">Repos</span>
              </Button>
              
              <div className="hidden lg:block">
                <ThemeToggle />
              </div>
              
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" className="flex items-center gap-1 lg:gap-2 px-2 lg:px-3">
                    <Avatar className="w-6 h-6 lg:w-8 lg:h-8">
                      {admin.profilePhoto ? (
                        <AvatarImage src={`/${admin.profilePhoto}`} alt={admin.nome} />
                      ) : (
                        <AvatarFallback className="bg-gradient-to-br from-blue-500 to-purple-600 text-white font-bold text-xs lg:text-sm">
                          {admin.nome.charAt(0)}
                        </AvatarFallback>
                      )}
                    </Avatar>
                    <div className="text-left hidden lg:block">
                      <div className="text-sm font-medium">{currentAdmin?.nome || admin.nome}</div>
                      <div className="text-xs text-gray-500">{currentAdmin?.creditos || admin.creditos} créditos</div>
                    </div>
                    <ChevronDown className="w-3 h-3 lg:w-4 lg:h-4" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-56">
                  <DropdownMenuItem onClick={() => setLocation("/perfil")}>
                    <User className="w-4 h-4 mr-2" />
                    Alterar Perfil
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem 
                    onClick={handleLogout}
                    disabled={isLoggingOut}
                    className="text-red-600 dark:text-red-400"
                  >
                    <LogOut className="w-4 h-4 mr-2" />
                    {isLoggingOut ? "Saindo..." : "Sair"}
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </div>
        </header>
        
        {/* Main Content */}
        <main className="p-2 lg:p-6">
          <div className="max-w-7xl mx-auto space-y-3 lg:space-y-6">
            {/* News Carousel */}
            {noticias.length > 0 && (
              <Card className="mobile-card">
                <CardHeader className="p-3 lg:p-6">
                  <CardTitle className="flex items-center gap-2 text-base lg:text-lg">
                    <TrendingUp className="w-4 h-4 lg:w-5 lg:h-5" />
                    Notícias
                  </CardTitle>
                </CardHeader>
                <CardContent className="p-3 lg:p-6 pt-0">
                  <NewsCarousel noticias={noticias} />
                </CardContent>
              </Card>
            )}
            
            {/* Stats Cards */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-2 lg:gap-6">
              <Card className="stats-card-mobile">
                <CardHeader className="pb-1 p-2 lg:p-6 lg:pb-2">
                  <CardTitle className="text-xs lg:text-sm font-medium text-gray-600 dark:text-gray-400">
                    CNHs
                  </CardTitle>
                </CardHeader>
                <CardContent className="p-2 lg:p-6 pt-0">
                  <div className="text-lg lg:text-2xl font-bold text-blue-600">
                    {stats?.totalCnh || 0}
                  </div>
                  <p className="text-xs text-gray-500 mt-1 hidden lg:block">
                    No sistema
                  </p>
                </CardContent>
              </Card>
              
              <Card className="stats-card-mobile border-green-200 dark:border-green-800 bg-gradient-to-br from-green-50 to-emerald-50 dark:from-green-900/20 dark:to-emerald-900/20">
                <CardHeader className="pb-1 p-2 lg:p-6 lg:pb-2">
                  <CardTitle className="text-xs lg:text-sm font-medium text-green-700 dark:text-green-400 flex items-center gap-1 lg:gap-2">
                    <CreditCard className="w-3 h-3 lg:w-4 lg:h-4" />
                    Créditos
                  </CardTitle>
                </CardHeader>
                <CardContent className="p-2 lg:p-6 pt-0">
                  <div className="text-xl lg:text-4xl font-bold text-green-600 dark:text-green-400">
                    {currentAdmin?.creditos || 0}
                  </div>
                  <p className="text-xs text-green-600 dark:text-green-500 mt-1 hidden lg:block font-medium">
                    Disponível
                  </p>
                </CardContent>
              </Card>
              
              <Card className="stats-card-mobile">
                <CardHeader className="pb-1 p-2 lg:p-6 lg:pb-2">
                  <CardTitle className="text-xs lg:text-sm font-medium text-gray-600 dark:text-gray-400">
                    Rank
                  </CardTitle>
                </CardHeader>
                <CardContent className="p-2 lg:p-6 pt-0">
                  <div className="flex items-center gap-1 justify-center lg:justify-start">
                    {currentAdmin ? getRankBadge(currentAdmin.rank) : '-'}
                  </div>
                  <p className="text-xs text-gray-500 mt-1 hidden lg:block">
                    Nível
                  </p>
                </CardContent>
              </Card>
              
              <Card className="stats-card-mobile">
                <CardHeader className="pb-1 p-2 lg:p-6 lg:pb-2">
                  <CardTitle className="text-xs lg:text-sm font-medium text-gray-600 dark:text-gray-400">
                    Minhas CNHs
                  </CardTitle>
                </CardHeader>
                <CardContent className="p-2 lg:p-6 pt-0">
                  <div className="text-lg lg:text-2xl font-bold text-purple-600">
                    {stats?.topRanking?.find((u: Admin) => u.id === currentAdmin?.id)?.cnhCount || 0}
                  </div>
                  <p className="text-xs text-gray-500 mt-1 hidden lg:block">
                    Criadas
                  </p>
                </CardContent>
              </Card>
            </div>
            
            {/* Top Serviços Section */}
            <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <BarChart3 className="w-5 h-5 text-blue-500" />
                    Top Serviços
                  </CardTitle>
                  <CardDescription>
                    Serviços mais utilizados no sistema
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className="text-lg font-bold text-gray-500 w-8">
                          #1
                        </div>
                        <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center">
                          <FileText className="w-5 h-5 text-white" />
                        </div>
                        <div>
                          <div className="font-medium text-gray-900 dark:text-white">
                            CNH 2024
                          </div>
                          <div className="text-xs text-gray-500">
                            Mais popular
                          </div>
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="text-lg font-bold text-blue-600">
                          87%
                        </div>
                        <div className="text-xs text-gray-500">
                          dos usos
                        </div>
                      </div>
                    </div>
                    
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className="text-lg font-bold text-gray-500 w-8">
                          #2
                        </div>
                        <div className="w-10 h-10 bg-gradient-to-br from-purple-500 to-pink-600 rounded-full flex items-center justify-center">
                          <FileText className="w-5 h-5 text-white" />
                        </div>
                        <div>
                          <div className="font-medium text-gray-900 dark:text-white">
                            CNH 2025
                          </div>
                          <div className="text-xs text-gray-500">
                            Nova versão
                          </div>
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="text-lg font-bold text-purple-600">
                          8%
                        </div>
                        <div className="text-xs text-gray-500">
                          dos usos
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className="text-lg font-bold text-gray-500 w-8">
                          #3
                        </div>
                        <div className="w-10 h-10 bg-gradient-to-br from-green-500 to-blue-600 rounded-full flex items-center justify-center">
                          <FileText className="w-5 h-5 text-white" />
                        </div>
                        <div>
                          <div className="font-medium text-gray-900 dark:text-white">
                            CNH 2022
                          </div>
                          <div className="text-xs text-gray-500">
                            Versão clássica
                          </div>
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="text-lg font-bold text-green-600">
                          5%
                        </div>
                        <div className="text-xs text-gray-500">
                          dos usos
                        </div>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            
            {/* Quick Actions */}
            <Card>
              <CardHeader>
                <CardTitle>Ações Rápidas</CardTitle>
                <CardDescription>
                  Acesso rápido às principais funcionalidades
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <Button
                    variant="outline"
                    className="h-auto p-4 flex flex-col items-center gap-3"
                    onClick={() => setLocation("/cnh-criadas")}
                  >
                    <FileText className="w-8 h-8 text-green-600" />
                    <div className="text-center">
                      <div className="font-medium">Ver CNHs</div>
                      <div className="text-xs text-gray-500">Documentos criados</div>
                    </div>
                  </Button>
                  
                  <Button
                    variant="outline"
                    className="h-auto p-4 flex flex-col items-center gap-3"
                    onClick={() => setLocation("/top-servicos")}
                  >
                    <BarChart3 className="w-8 h-8 text-purple-600" />
                    <div className="text-center">
                      <div className="font-medium">Top Serviços</div>
                      <div className="text-xs text-gray-500">Serviços populares</div>
                    </div>
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        </main>
      </div>
    </div>
  );
}