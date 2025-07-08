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
  Calendar
} from "lucide-react";
import { getQueryFn } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import Logo from "@/components/logo";
import { ThemeToggle } from "@/components/theme-toggle";
import NewsCarousel from "@/components/news-carousel";

interface Admin {
  id: number;
  nome: string;
  key: string;
  creditos: number;
  rank: string;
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
  const [previousOnlineUsers, setPreviousOnlineUsers] = useState<Admin[]>([]);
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
    setAdmin(JSON.parse(storedAdmin));
  }, [setLocation]);

  const { data: allAdmins } = useQuery({
    queryKey: ['/api/admins'],
    queryFn: getQueryFn({ on401: "returnNull" }),
    enabled: !!admin
  });

  const { data: onlineAdmins } = useQuery({
    queryKey: ['/api/admins/online'],
    queryFn: getQueryFn({ on401: "returnNull" }),
    enabled: !!admin,
    refetchInterval: 3000, // Atualizar a cada 3 segundos para tempo real
  });

  // Sistema de notificação para usuários online em tempo real
  useEffect(() => {
    if (onlineAdmins && previousOnlineUsers.length > 0) {
      const newUsers = onlineAdmins.filter(user => 
        !previousOnlineUsers.find(prev => prev.id === user.id) && 
        user.id !== admin?.id
      );
      
      newUsers.forEach(user => {
        const rankText = user.rank === 'dono' ? '👑 Dono' : user.rank === 'admin' ? 'Administrador' : 'Usuário';
        toast({
          title: `🟢 ${rankText} está online`,
          description: `${user.nome} entrou no sistema agora`,
          duration: 6000,
        });
      });
    }
    
    if (onlineAdmins) {
      setPreviousOnlineUsers(onlineAdmins);
    }
  }, [onlineAdmins, previousOnlineUsers, admin?.id, toast]);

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
              <ThemeToggle />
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
                    : "bg-gradient-to-r from-blue-500 to-cyan-500"
                }`}>
                  {admin.rank === "dono" && "👑 "}
                  {admin.rank === "dono" ? "Dono" : admin.rank === "admin" ? "Admin" : "Usuário"}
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

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main Actions */}
          <div className="lg:col-span-2">
            <Card>
              <CardHeader>
                <CardTitle>Serviços</CardTitle>
                <CardDescription>
                  Escolha um serviço para continuar
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                {/* Título da Seção */}
                <div className="border-b pb-3">
                  <h3 className="font-semibold text-gray-900 dark:text-white">DOCUMENTOS DIGITAIS</h3>
                </div>
                
                {/* Grid de Serviços */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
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
                    className="h-32 flex-col space-y-3 opacity-50 cursor-not-allowed"
                    disabled={true}
                  >
                    <User className="h-8 w-8" />
                    <span className="text-lg font-semibold">Criar RG Digital</span>
                    <span className="text-xs opacity-75">Indisponível</span>
                  </Button>
                </div>

                {/* Separador */}
                <div className="border-b pb-3 pt-3">
                  <h3 className="font-semibold text-gray-900 dark:text-white">GERENCIAR</h3>
                </div>

                {/* Grid de Gerenciamento */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <Button 
                    variant="outline" 
                    className="h-24 flex-col space-y-2"
                    onClick={() => setLocation("/repositories")}
                  >
                    <FileText className="h-6 w-6" />
                    <span className="text-base font-semibold">Repositórios</span>
                    <span className="text-xs opacity-75">Ver CNHs criadas</span>
                  </Button>

                  <Button 
                    variant="outline" 
                    className="h-24 flex-col space-y-2"
                    onClick={() => setLocation("/credits")}
                  >
                    <RefreshCw className="h-6 w-6" />
                    <span className="text-base font-semibold">Recarregar Saldo</span>
                    <span className="text-xs opacity-75">Gerenciar créditos</span>
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Usuários Online */}
          <Card className="lg:col-span-2">
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <div className="h-3 w-3 bg-green-500 rounded-full animate-pulse"></div>
                <span>Usuários Online</span>
                <Badge variant="outline" className="ml-2">
                  {(onlineAdmins || []).length} online
                </Badge>
              </CardTitle>
              <CardDescription>
                Usuários ativos no sistema - atualização em tempo real
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {(onlineAdmins || []).length > 1 && (onlineAdmins || []).map((onlineAdmin: Admin) => (
                  <div 
                    key={onlineAdmin.id} 
                    className={`flex items-center space-x-3 p-3 rounded-lg transition-all ${
                      onlineAdmin.id === admin.id ? 'bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800' : 'bg-gray-50 dark:bg-gray-800/50'
                    } ${
                      onlineAdmin.rank === 'dono' || onlineAdmin.rank === 'admin' ? 'relative overflow-hidden' : ''
                    }`}
                  >
                    {/* Banner Fluorescente */}
                    {onlineAdmin.rank === 'dono' && (
                      <div className="absolute inset-0 bg-gradient-to-r from-yellow-400/30 via-orange-400/30 to-red-400/30 animate-pulse"></div>
                    )}
                    {onlineAdmin.rank === 'admin' && (
                      <div className="absolute inset-0 bg-gradient-to-r from-cyan-400/20 via-purple-400/20 to-pink-400/20 animate-pulse"></div>
                    )}
                    
                    <div className="relative flex items-center space-x-3 w-full">
                      <div className="relative">
                        <Avatar className="h-10 w-10">
                          {onlineAdmin.profilePhoto ? (
                            <AvatarImage src={`/uploads/${onlineAdmin.profilePhoto}`} alt={onlineAdmin.nome} />
                          ) : (
                            <AvatarFallback className={`text-white text-sm ${
                              onlineAdmin.rank === 'dono' 
                                ? 'bg-gradient-to-r from-yellow-400 to-orange-500' 
                                : onlineAdmin.rank === 'admin' 
                                ? 'bg-gradient-to-r from-purple-500 to-pink-500' 
                                : 'bg-blue-500'
                            }`}>
                              {onlineAdmin.nome.split(' ').map(n => n[0]).join('').toUpperCase()}
                            </AvatarFallback>
                          )}
                        </Avatar>
                        <div className="absolute -bottom-1 -right-1 h-4 w-4 bg-green-500 border-2 border-white dark:border-gray-800 rounded-full"></div>
                      </div>
                      
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center space-x-2">
                          <p className="text-sm font-medium truncate">
                            {onlineAdmin.nome}
                          </p>
                          {onlineAdmin.rank === 'dono' && (
                            <Badge className="bg-gradient-to-r from-yellow-400 to-orange-500 text-white border-0 animate-pulse text-xs shadow-lg">
                              👑 DONO
                            </Badge>
                          )}
                          {onlineAdmin.rank === 'admin' && (
                            <Badge className="bg-gradient-to-r from-purple-500 to-pink-500 text-white border-0 animate-pulse text-xs">
                              ADMIN
                            </Badge>
                          )}
                          {onlineAdmin.id === admin.id && (
                            <Badge variant="outline" className="text-xs">Você</Badge>
                          )}
                        </div>
                        <p className="text-xs text-muted-foreground">
                          {onlineAdmin.creditos} créditos • Online agora
                        </p>
                      </div>
                    </div>
                  </div>
                ))}
                {(onlineAdmins || []).length === 1 && onlineAdmins[0]?.id === admin?.id && (
                  <div className="col-span-full p-6 text-center">
                    <div className="flex items-center justify-center space-x-3 p-4 rounded-lg bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800">
                      <div className="relative">
                        <Avatar className="h-12 w-12">
                          {admin.profilePhoto ? (
                            <AvatarImage src={`/uploads/${admin.profilePhoto}`} alt={admin.nome} />
                          ) : (
                            <AvatarFallback className={`text-white ${
                              admin.rank === 'dono' 
                                ? 'bg-gradient-to-r from-yellow-400 to-orange-500' 
                                : admin.rank === 'admin' 
                                ? 'bg-gradient-to-r from-purple-500 to-pink-500' 
                                : 'bg-blue-500'
                            }`}>
                              {admin.nome.split(' ').map(n => n[0]).join('').toUpperCase()}
                            </AvatarFallback>
                          )}
                        </Avatar>
                        <div className="absolute -bottom-1 -right-1 h-4 w-4 bg-green-500 border-2 border-white dark:border-gray-800 rounded-full"></div>
                      </div>
                      
                      <div className="text-center">
                        <div className="flex items-center justify-center space-x-2 mb-1">
                          <p className="text-sm font-medium">
                            {admin.nome}
                          </p>
                          {admin.rank === 'dono' && (
                            <Badge className="bg-gradient-to-r from-yellow-400 to-orange-500 text-white border-0 text-xs">
                              👑 DONO
                            </Badge>
                          )}
                          {admin.rank === 'admin' && (
                            <Badge className="bg-gradient-to-r from-purple-500 to-pink-500 text-white border-0 text-xs">
                              ADMIN
                            </Badge>
                          )}
                        </div>
                        <p className="text-xs text-muted-foreground">
                          Você está online • {admin.creditos} créditos
                        </p>
                      </div>
                    </div>
                  </div>
                )}
                {(onlineAdmins || []).length === 0 && (
                  <div className="col-span-full text-center py-8 text-muted-foreground">
                    Nenhum usuário online no momento
                  </div>
                )}
                {(onlineAdmins || []).length === 1 && onlineAdmins[0]?.id === admin?.id && (
                  <div className="col-span-full text-center py-4 text-sm text-muted-foreground">
                    Somente você está online agora
                  </div>
                )}
              </div>
            </CardContent>
          </Card>


        </div>
      </div>
    </div>
  );
}