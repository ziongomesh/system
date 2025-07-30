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
  Users,
  Calendar
} from "lucide-react";
import { getQueryFn } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import Logo from "@/components/logo";
import { ThemeToggle } from "@/components/theme-toggle";
import NewsCarousel from "@/components/news-carousel";
import { useActivityTracker } from "@/hooks/use-activity-tracker";
import { useCreditNotifications } from "@/hooks/use-credit-notifications";
import CreditRechargeNotification from "@/components/credit-recharge-notification";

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
  
  // Sistema de rastreamento de atividade
  const { isActive, remainingMinutes } = useActivityTracker({
    warningIntervalMs: 5 * 60 * 1000, // Avisar a cada 5 minutos
    logoutTimeoutMs: 15 * 60 * 1000, // Logout após 15 minutos
    enabled: !!admin
  });

  // Sistema de notificações de recarga de crédito
  const { notifications, showNotification, removeNotification } = useCreditNotifications();

  useEffect(() => {
    document.title = "Dashboard";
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

  const { data: allAdmins = [], refetch: refetchAdmins } = useQuery({
    queryKey: ['/api/admins'],
    queryFn: getQueryFn({ on401: "returnNull" }),
    enabled: !!admin
  });

  // Monitorar mudanças de crédito para notificações
  useEffect(() => {
    if (allAdmins.length === 0) return;

    const previousCredits = JSON.parse(localStorage.getItem('previousCredits') || '{}');
    const currentCredits: { [key: number]: number } = {};

    allAdmins.forEach((admin: Admin) => {
      currentCredits[admin.id] = admin.creditos;
      
      // Verificar se houve aumento de créditos
      if (previousCredits[admin.id] !== undefined && 
          admin.creditos > previousCredits[admin.id]) {
        const difference = admin.creditos - previousCredits[admin.id];
        showNotification(admin.nome, difference);
      }
    });

    localStorage.setItem('previousCredits', JSON.stringify(currentCredits));
  }, [allAdmins, showNotification]);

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
      {/* Header Responsivo */}
      <div className="bg-white dark:bg-slate-900/95 backdrop-blur-md shadow-sm border-b dark:border-slate-800">
        <div className="max-w-7xl mx-auto px-2 sm:px-4 lg:px-8">
          <div className="flex flex-col sm:flex-row justify-between items-center py-3 sm:py-0 sm:h-16 gap-2 sm:gap-0 header-mobile">
            <div className="flex items-center space-x-4">
              <Logo size={32} />
              <div className="flex items-center space-x-2">
                <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
                  <div className="w-5 h-5 bg-white rounded-sm flex items-center justify-center">
                    <div className="w-3 h-0.5 bg-blue-600 rounded"></div>
                  </div>
                </div>
                <h1 className="text-lg sm:text-xl font-bold text-gray-900 dark:text-white">
                  Dashboard
                </h1>
              </div>
            </div>
            <div className="flex flex-col sm:flex-row items-center gap-2 sm:gap-4">
              {/* Botão Repositórios - apenas para dono, admin e revendedor */}
              {(admin.rank === 'dono' || admin.rank === 'admin' || admin.rank === 'revendedor') && (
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

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Main Actions - Serviços */}
          <div>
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
                  <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                    Idêntico ao original e não oficial
                  </p>
                </div>
                
                {/* Grid de Serviços */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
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
                    className="h-32 flex-col space-y-3"
                    onClick={() => setLocation("/cnh-criadas")}
                  >
                    <FileText className="h-8 w-8" />
                    <span className="text-lg font-semibold">CNH Criadas</span>
                    <span className="text-xs opacity-75">Visualizar e editar</span>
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
                  
                  <Button 
                    variant="outline" 
                    className="h-32 flex-col space-y-3 opacity-50 cursor-not-allowed"
                    disabled={true}
                  >
                    <User className="h-8 w-8" />
                    <span className="text-lg font-semibold">Cart. Estudante</span>
                    <span className="text-xs opacity-75">Indisponível</span>
                  </Button>
                  
                  <Button 
                    variant="outline" 
                    className="h-32 flex-col space-y-3 opacity-50 cursor-not-allowed"
                    disabled={true}
                  >
                    <User className="h-8 w-8" />
                    <span className="text-lg font-semibold">Bot SMS</span>
                    <span className="text-xs opacity-75">Indisponível</span>
                  </Button>
                  
                  <Button 
                    variant="outline" 
                    className="h-32 flex-col space-y-3 opacity-50 cursor-not-allowed"
                    disabled={true}
                  >
                    <FileText className="h-8 w-8" />
                    <span className="text-lg font-semibold">Bot Email</span>
                    <span className="text-xs opacity-75">Indisponível</span>
                  </Button>
                </div>


              </CardContent>
            </Card>
          </div>

          {/* Status de Todos os Usuários */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Users className="h-5 w-5" />
                <span>Status de usuários online</span>
                <Badge variant="outline" className="ml-2">
                  {(onlineAdmins || []).length} ons
                </Badge>
              </CardTitle>
              <CardDescription>
                Em tempo real
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className={`grid grid-cols-1 gap-2 w-full ${(allAdmins || []).length > 5 ? 'max-h-80 overflow-y-auto pr-2 users-scroll' : ''}`}>
                {(allAdmins || [])
                  .sort((a, b) => {
                    // Criar uma ordenação combinada: rank + status online
                    const rankOrder = { dono: 1, admin: 2, revendedor: 3, usuario: 4 };
                    const aOnline = (onlineAdmins || []).some(online => online.id === a.id);
                    const bOnline = (onlineAdmins || []).some(online => online.id === b.id);
                    
                    // Criar um valor de ordenação que combina rank e status online
                    // Online: rank * 10, Offline: rank * 10 + 5
                    const aOrder = (rankOrder[a.rank] || 4) * 10 + (aOnline ? 0 : 5);
                    const bOrder = (rankOrder[b.rank] || 4) * 10 + (bOnline ? 0 : 5);
                    
                    return aOrder - bOrder;
                  })
                  .map((adminUser: Admin) => {
                  const isOnline = (onlineAdmins || []).some(online => online.id === adminUser.id);
                  const isCurrentUser = adminUser.id === admin?.id;
                  
                  return (
                    <div 
                      key={adminUser.id} 
                      className={`flex items-center rounded-lg transition-all w-full max-w-none min-h-[64px] h-16 ${
                        isOnline ? 'bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800' : 
                        'bg-gray-50 dark:bg-gray-800/50 border border-gray-200 dark:border-gray-700'
                      } ${
                        adminUser.rank === 'dono' || adminUser.rank === 'admin' || adminUser.rank === 'revendedor' ? 'relative overflow-hidden' : ''
                      }`}
                    >
                      {/* Banner Fluorescente apenas para online */}
                      {isOnline && adminUser.rank === 'dono' && (
                        <div className="absolute inset-0 bg-gradient-to-r from-yellow-400/30 via-orange-400/30 to-red-400/30 animate-pulse"></div>
                      )}
                      {isOnline && adminUser.rank === 'admin' && (
                        <div className="absolute inset-0 bg-gradient-to-r from-cyan-400/20 via-purple-400/20 to-pink-400/20 animate-pulse"></div>
                      )}
                      {isOnline && adminUser.rank === 'revendedor' && (
                        <div className="absolute inset-0 bg-gradient-to-r from-green-400/20 via-emerald-400/20 to-teal-400/20 animate-pulse"></div>
                      )}
                      
                      <div className="relative flex items-center w-full px-3">
                        <div className="relative flex-shrink-0">
                          <Avatar className="h-10 w-10">
                            {adminUser.profilePhoto ? (
                              <AvatarImage src={`/uploads/${adminUser.profilePhoto}`} alt={adminUser.nome} />
                            ) : (
                              <AvatarFallback className={`text-white text-sm font-semibold flex items-center justify-center ${
                                adminUser.rank === 'dono' 
                                  ? 'bg-gradient-to-r from-yellow-400 to-orange-500' 
                                  : adminUser.rank === 'admin' 
                                  ? 'bg-gradient-to-r from-purple-500 to-pink-500' 
                                  : adminUser.rank === 'revendedor'
                                  ? 'bg-gradient-to-r from-green-500 to-emerald-500'
                                  : 'bg-blue-500'
                              }`}>
                                {adminUser.nome[0].toUpperCase()}
                              </AvatarFallback>
                            )}
                          </Avatar>
                          {/* Status indicator */}
                          <div className={`absolute -bottom-1 -right-1 h-4 w-4 border-2 border-white dark:border-gray-800 rounded-full ${
                            isOnline ? 'bg-green-500' : 'bg-gray-400'
                          }`}></div>
                        </div>
                        
                        <div className="flex-1 ml-3 min-w-0">
                          <div className="flex items-center justify-between">
                            <div className="flex items-center space-x-2 min-w-0">
                              <p className="text-sm font-medium truncate">
                                {adminUser.nome}
                              </p>
                              {adminUser.rank === 'dono' && (
                                <Badge className="text-xs bg-gradient-to-r from-yellow-400 to-orange-500 text-white border-0 flex-shrink-0">
                                  DONO
                                </Badge>
                              )}
                              {adminUser.rank === 'admin' && (
                                <Badge className="text-xs bg-gradient-to-r from-purple-500 to-pink-500 text-white border-0 flex-shrink-0">
                                  ADMIN
                                </Badge>
                              )}
                              {adminUser.rank === 'revendedor' && (
                                <Badge className="text-xs bg-gradient-to-r from-green-500 to-emerald-500 text-white border-0 flex-shrink-0">
                                  REVENDEDOR
                                </Badge>
                              )}
                              {adminUser.rank === 'usuario' && (
                                <Badge className="text-xs bg-white/80 text-blue-600 border border-blue-200 flex-shrink-0 shadow-sm">
                                  USUÁRIO
                                </Badge>
                              )}
                            </div>
                            <p className={`text-xs font-medium flex-shrink-0 ${
                              isOnline ? 'text-green-600 dark:text-green-400' : 'text-gray-500 dark:text-gray-400'
                            }`}>
                              {isOnline ? 'Ativo agora' : 'Inativo'}
                            </p>
                          </div>
                          <p className="text-xs text-muted-foreground mt-1">
                            {adminUser.creditos} créditos
                          </p>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Notificações de Recarga de Crédito */}
      {notifications.map((notification) => (
        <CreditRechargeNotification
          key={notification.id}
          userName={notification.userName}
          amount={notification.amount}
          onComplete={() => removeNotification(notification.id)}
        />
      ))}
    </div>
  );
}