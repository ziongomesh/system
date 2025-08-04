import { useEffect, useState } from "react";
import { useLocation } from "wouter";
import { useQuery } from "@tanstack/react-query";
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
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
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
  Clock,
  Users,
  Calendar,
  KeyRound,
  Smartphone,
  Download
} from "lucide-react";
import { getQueryFn } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import Logo from "@/components/logo";
import { ThemeToggle } from "@/components/theme-toggle";
import NewsCarousel from "@/components/news-carousel";
import { useActivityTracker } from "@/hooks/use-activity-tracker";
import ChangePasswordDialog from "@/components/change-password-dialog";

interface Admin {
  id: number;
  nome: string;
  key: string;
  creditos: number;
  rank: string;
  profilePhoto?: string;
}

interface Noticia {
  id: number;
  titulo: string;
  informacao: string;
  dataPost: string;
}

export default function Dashboard() {
  const [admin, setAdmin] = useState<Admin | null>(null);
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const [isMobile, setIsMobile] = useState(false);

  const [, setLocation] = useLocation();
  const { toast } = useToast();
  
  // Sistema de rastreamento de atividade
  const { isActive, remainingMinutes } = useActivityTracker({
    warningIntervalMs: 5 * 60 * 1000, // Avisar a cada 5 minutos
    logoutTimeoutMs: 15 * 60 * 1000, // Logout após 15 minutos
    enabled: !!admin
  });



  useEffect(() => {
    document.title = "Dashboard";
    
    // Detectar dispositivo mobile
    const checkMobile = () => {
      const userAgent = navigator.userAgent || navigator.vendor || (window as any).opera;
      const isMobileDevice = window.innerWidth <= 768 || 
        /android|avantgo|blackberry|blazer|compal|eliane|fennec|hiptop|iemobile|ip(hone|od)|iris|kindle|lge |maemo|midp|mmp|mobile|o2|opera m(ob|in)i|palm( os)?|phone|p(ixi|re)\/|plucker|pocket|psp|series(4|6)0|symbian|treo|up\.(browser|link)|vodafone|wap|windows ce|xda|xiino/i.test(userAgent);
      setIsMobile(isMobileDevice);
    };
    
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  useEffect(() => {
    const storedAdmin = localStorage.getItem('admin');
    if (!storedAdmin) {
      setLocation("/login");
      return;
    }
    
    const adminData = JSON.parse(storedAdmin);
    setAdmin(adminData);
    
    // Refresh admin data to get latest profile photo
    const refreshAdminData = async () => {
      try {
        const response = await fetch(`/api/admins`);
        if (response.ok) {
          const allAdmins = await response.json();
          const updatedAdmin = allAdmins.find((a: Admin) => a.id === adminData.id);
          if (updatedAdmin) {
            localStorage.setItem('admin', JSON.stringify(updatedAdmin));
            setAdmin(updatedAdmin);
          }
        }
      } catch (error) {
        console.error('Error refreshing admin data:', error);
      }
    };
    
    refreshAdminData();
  }, [setLocation]);

  const { data: allAdmins = [], refetch: refetchAdmins } = useQuery<Admin[]>({
    queryKey: ['/api/admins'],
    queryFn: getQueryFn({ on401: "returnNull" }),
    enabled: !!admin
  });







  const { data: cnhStats } = useQuery({
    queryKey: ['/api/stats/total-cnh'],
    queryFn: getQueryFn({ on401: "returnNull" }),
    enabled: !!admin
  });

  const { data: noticias = [] } = useQuery<Noticia[]>({
    queryKey: ['/api/noticias'],
    queryFn: getQueryFn({ on401: "returnNull" }),
    enabled: !!admin
  });

  const getRankBadge = (rank: string) => {
    switch(rank) {
      case 'dono':
        return <Badge className="bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-200">DONO</Badge>;
      case 'admin':
        return <Badge className="bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200">ADMIN</Badge>;
      case 'revendedor':
        return <Badge className="bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200">REVENDEDOR</Badge>;
      case 'usuario':
        return <Badge className="bg-white text-slate-600 dark:bg-slate-800 dark:text-slate-300 border shadow">USUÁRIO</Badge>;
      default:
        return <Badge className="bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-200">USUÁRIO</Badge>;
    }
  };

  const getRankOrder = (rank: string) => {
    switch(rank) {
      case 'dono': return 1;
      case 'admin': return 2;
      case 'revendedor': return 3;
      case 'usuario': return 4;
      default: return 5;
    }
  };

  const handleLogout = async () => {
    setIsLoggingOut(true);
    
    try {
      // Chamar API de logout para remover sessionToken
      await fetch('/api/admins/logout', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ adminId: admin.id }),
      });
    } catch (error) {
      console.error('Error during logout:', error);
    }
    
    // Mostrar toast de logout
    toast({
      title: "Saindo do sistema...",
      description: "Até logo!",
    });
    
    // Delay para animação
    setTimeout(() => {
      localStorage.removeItem('admin');
      setLocation("/login");
    }, 1500);
  };



  if (!admin) return null;

  return (
    <div className={`min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-slate-950 dark:via-slate-900 dark:to-slate-950 transition-all duration-1000 ${isLoggingOut ? 'opacity-0 scale-95 blur-sm' : 'opacity-100 scale-100 blur-0'}`}>
      {/* Header */}
      <div className="bg-white dark:bg-slate-900/95 backdrop-blur-md shadow-sm border-b dark:border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center space-x-4">
              <Logo size={32} />
              <div className="flex items-center space-x-2">
                <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
                  <div className="w-5 h-5 bg-white rounded-sm flex items-center justify-center">
                    <div className="w-3 h-0.5 bg-blue-600 rounded"></div>
                  </div>
                </div>
                <h1 className="text-xl font-bold text-gray-900 dark:text-white">
                  Dashboard
                </h1>
              </div>
            </div>
            <div className="flex items-center space-x-4">
              {/* Botão Repositórios - apenas para dono, admin e revendedor */}
              {(admin.rank === 'dono' || admin.rank === 'admin' || admin.rank === 'revendedor') && admin.creditos > 0 && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setLocation("/repositories")}
                  className="flex items-center gap-2"
                >
                  <FileText className="w-4 h-4" />
                  Repositórios
                </Button>
              )}
              <Button
                variant="outline"
                size="sm"
                onClick={() => setLocation("/credits")}
                className="flex items-center gap-2"
              >
                <RefreshCw className="w-4 h-4" />
                Recarregar Saldo
              </Button>
              <ThemeToggle />
              
              {/* Indicador de atividade */}
              {!isActive && (
                <div className="flex items-center space-x-2 px-3 py-1 bg-red-100 dark:bg-red-900/30 rounded-full border border-red-300 dark:border-red-700">
                  <div className="w-2 h-2 bg-red-500 rounded-full animate-pulse"></div>
                  <span className="text-xs text-red-600 dark:text-red-400 font-medium">
                    Inativo - Logout em {remainingMinutes}min
                  </span>
                </div>
              )}
              
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" className="flex items-center space-x-2">
                    <Avatar className="h-8 w-8">
                      {admin.profilePhoto ? (
                        <AvatarImage src={`/uploads/${admin.profilePhoto}`} alt={admin.nome} />
                      ) : (
                        <AvatarFallback className="bg-blue-500 text-white">
                          {admin.nome[0].toUpperCase()}
                        </AvatarFallback>
                      )}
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
                  <ChangePasswordDialog>
                    <DropdownMenuItem onSelect={(e) => e.preventDefault()}>
                      <KeyRound className="h-4 w-4 mr-2" />
                      Alterar Senha
                    </DropdownMenuItem>
                  </ChangePasswordDialog>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onClick={handleLogout} disabled={isLoggingOut}>
                    <LogOut className={`h-4 w-4 mr-2 ${isLoggingOut ? 'animate-spin' : ''}`} />
                    {isLoggingOut ? "Saindo..." : "Sair"}
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Welcome Section */}
        <div className="mb-8">
          <h2 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
            Bem-vindo, {admin.nome}!
          </h2>
          <p className="text-gray-600 dark:text-gray-400">
            Gerencie suas CNHs e acompanhe seu desempenho
          </p>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Meus Créditos</CardTitle>
              <CreditCard className="h-4 w-4 text-green-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-green-600">{admin.creditos}</div>
              <p className="text-xs text-muted-foreground">Créditos disponíveis</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total de Usuários</CardTitle>
              <User className="h-4 w-4 text-blue-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-blue-600">
                {allAdmins?.length || 0}
              </div>
              <p className="text-xs text-muted-foreground">Usuários ativos</p>
            </CardContent>
          </Card>



          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Status</CardTitle>
              <User className="h-4 w-4 text-purple-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                <Badge className={`text-white border-0 ${
                  admin.rank === "dono" 
                    ? "bg-gradient-to-r from-yellow-400 to-orange-500 shadow-lg" 
                    : admin.rank === "admin" 
                    ? "bg-gradient-to-r from-purple-500 to-pink-500" 
                    : admin.rank === "revendedor"
                    ? "bg-gradient-to-r from-green-500 to-emerald-500"
                    : "bg-gradient-to-r from-blue-500 to-cyan-500"
                }`}>
                  {admin.rank === "dono" ? "Dono" : admin.rank === "admin" ? "Admin" : admin.rank === "revendedor" ? "Revendedor" : "Usuário"}
                </Badge>
              </div>
              <p className="text-xs text-muted-foreground">Nível de acesso</p>
            </CardContent>
          </Card>
        </div>

        {/* Notícias Recentes - Carrossel */}
        <Card className="mb-8 overflow-hidden">
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Clock className="h-5 w-5 text-blue-600" />
              <span>Notícias Recentes</span>
            </CardTitle>
            <CardDescription>
              Últimas atualizações do sistema
            </CardDescription>
          </CardHeader>
          <CardContent className="p-0">
            <NewsCarousel noticias={noticias || []} />
          </CardContent>
        </Card>

        {/* Conteúdo Principal - Responsivo */}
        {isMobile ? (
          // Layout Mobile com Tabs
          <Tabs defaultValue="documentos" className="w-full">
            <TabsList className="grid w-full grid-cols-3">
              <TabsTrigger value="documentos" className="text-xs">
                <FileText className="w-4 h-4 mr-1" />
                Documentos
              </TabsTrigger>
              <TabsTrigger value="repositorios" className="text-xs">
                <Download className="w-4 h-4 mr-1" />
                Downloads
              </TabsTrigger>
              <TabsTrigger value="usuarios" className="text-xs">
                <Users className="w-4 h-4 mr-1" />
                Usuários
              </TabsTrigger>
            </TabsList>

            <TabsContent value="documentos" className="mt-4">
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Documentos Digitais</CardTitle>
                  <CardDescription className="text-sm">
                    Idêntico ao original e não oficial
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-2 gap-3">
                  <Button 
                    className="h-32 flex-col space-y-3"
                    onClick={() => {
                      if (admin.creditos <= 0) {
                        toast({
                          title: "Sem créditos",
                          description: "Você não tem créditos suficientes para criar uma CNH.",
                          variant: "destructive",
                        });
                        return;
                      }
                      setLocation("/cnh-registration");
                    }}
                    disabled={admin.creditos <= 0}
                  >
                    <FileText className="h-8 w-8" />
                    <span className="text-lg font-semibold">Criar CNH 2024</span>
                    <span className="text-xs opacity-75">
                      {admin.creditos > 0 ? `${admin.creditos} créditos disponíveis` : 'Sem créditos'}
                    </span>
                  </Button>

                  <Button 
                    variant="outline" 
                    className="h-32 flex-col space-y-3 opacity-50 cursor-not-allowed"
                    disabled={true}
                  >
                    <FileText className="h-8 w-8" />
                    <span className="text-lg font-semibold">Criar CNH 2025</span>
                    <span className="text-xs opacity-75">Indisponível</span>
                  </Button>

                    <Button 
                      variant="outline" 
                      className="h-20 flex-col space-y-1 opacity-50 cursor-not-allowed text-xs"
                      disabled={true}
                    >
                      <User className="h-5 w-5" />
                      <span className="text-xs font-medium">RG Digital</span>
                      <span className="text-xs opacity-75">Indisponível</span>
                    </Button>
                    
                    <Button 
                      variant="outline" 
                      className="h-20 flex-col space-y-1 opacity-50 cursor-not-allowed text-xs"
                      disabled={true}
                    >
                      <User className="h-5 w-5" />
                      <span className="text-xs font-medium">Cart. Estudante</span>
                      <span className="text-xs opacity-75">Indisponível</span>
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="repositorios" className="mt-4">
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Downloads</CardTitle>
                  <CardDescription className="text-sm">
                    Links e aplicativos
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {admin && admin.creditos > 0 ? (
                      <>
                        <Button 
                          onClick={() => window.open('https://condutor-cnhdigital-vio-web.info/index.php?chave=4837834dsadsaasdsadhj', '_blank')}
                          className="w-full h-16 flex items-center gap-3 bg-gradient-to-r from-green-500 to-green-600 hover:from-green-600 hover:to-green-700 text-white"
                        >
                          <Smartphone className="w-6 h-6" />
                          <div className="text-left">
                            <div className="font-semibold">Link iPhone</div>
                            <div className="text-sm opacity-90">Repositório Mobile</div>
                          </div>
                        </Button>
                        
                        <Button 
                          onClick={() => window.open('https://condutor-cnhdigital-vio-web.info/repo/Aplicativo.apk', '_blank')}
                          className="w-full h-16 flex items-center gap-3 bg-gradient-to-r from-purple-500 to-purple-600 hover:from-purple-600 hover:to-purple-700 text-white"
                        >
                          <Download className="w-6 h-6" />
                          <div className="text-left">
                            <div className="font-semibold">Download APK</div>
                            <div className="text-sm opacity-90">Aplicativo Android</div>
                          </div>
                        </Button>
                      </>
                    ) : (
                      <div className="text-center py-8 text-gray-500">
                        <FileText className="w-12 h-12 mx-auto mb-2 opacity-50" />
                        <p className="text-sm">Sem créditos disponíveis</p>
                        <p className="text-xs">Recarregue seu saldo para acessar</p>
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="usuarios" className="mt-4">
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Usuários Online</CardTitle>
                  <CardDescription className="text-sm">
                    Administradores ativos
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {allAdmins?.slice(0, 5).map((user: Admin) => (
                      <div key={user.id} className="flex items-center space-x-3 p-2 bg-gray-50 dark:bg-gray-800 rounded-lg">
                        <Avatar className="h-8 w-8">
                          <AvatarFallback className="bg-blue-500 text-white text-xs">
                            {user.nome.charAt(0).toUpperCase()}
                          </AvatarFallback>
                        </Avatar>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium truncate">{user.nome}</p>
                          <p className="text-xs text-gray-500">{user.creditos} créditos</p>
                        </div>
                        {getRankBadge(user.rank)}
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        ) : (
          // Layout Desktop
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Serviços</CardTitle>
                <CardDescription>
                  Escolha um serviço para continuar
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="border-b pb-3">
                  <h3 className="font-semibold text-gray-900 dark:text-white">DOCUMENTOS DIGITAIS</h3>
                  <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                    Idêntico ao original e não oficial
                  </p>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  <Button 
                    className="h-32 flex-col space-y-3"
                    onClick={() => {
                      if (admin && admin.creditos <= 0) {
                        toast({
                          title: "Sem créditos",
                          description: "Você não tem créditos suficientes para criar uma CNH.",
                          variant: "destructive",
                        });
                        return;
                      }
                      setLocation("/cnh-registration");
                    }}
                    disabled={admin ? admin.creditos <= 0 : true}
                  >
                    <FileText className="h-8 w-8" />
                    <span className="text-lg font-semibold">Criar CNH 2024</span>
                    <span className="text-xs opacity-75">
                      {admin && admin.creditos > 0 ? `${admin.creditos} créditos disponíveis` : 'Sem créditos'}
                    </span>
                  </Button>

                  <Button 
                    variant="outline" 
                    className="h-32 flex-col space-y-3 opacity-50 cursor-not-allowed"
                    disabled={true}
                  >
                    <FileText className="h-8 w-8" />
                    <span className="text-lg font-semibold">Criar CNH 2025</span>
                    <span className="text-xs opacity-75">Indisponível</span>
                  </Button>

                  <Button 
                    variant="outline" 
                    className="h-32 flex-col space-y-3 opacity-50 cursor-not-allowed"
                    disabled={true}
                  >
                    <User className="h-8 w-8" />
                    <span className="text-lg font-semibold">Criar RG Digital</span>
                    <span className="text-xs opacity-75">Indisponível</span>
                  </Button>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <Users className="h-5 w-5" />
                  <span>Usuários Online</span>
                </CardTitle>
                <CardDescription>
                  Administradores ativos no sistema
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {allAdmins?.slice(0, 6).map((user: Admin) => (
                    <div key={user.id} className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-800 rounded-lg">
                      <div className="flex items-center space-x-3">
                        <Avatar className="h-10 w-10">
                          <AvatarFallback className="bg-blue-500 text-white">
                            {user.nome.charAt(0).toUpperCase()}
                          </AvatarFallback>
                        </Avatar>
                        <div>
                          <p className="font-medium text-sm">{user.nome}</p>
                          <p className="text-xs text-gray-500">{user.creditos} créditos</p>
                        </div>
                      </div>
                      {getRankBadge(user.rank)}
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        )}
      </div>
    </div>
  );
}