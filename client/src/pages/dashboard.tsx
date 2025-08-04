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
  Calendar,
  KeyRound
} from "lucide-react";
import { getQueryFn } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import Logo from "@/components/logo";
import { ThemeToggle } from "@/components/theme-toggle";
import NewsCarousel from "@/components/news-carousel";
import { useActivityTracker } from "@/hooks/use-activity-tracker";
import { useCreditNotifications } from "@/hooks/use-credit-notifications";
import CreditRechargeNotification from "@/components/credit-recharge-notification";
import ChangePasswordDialog from "@/components/change-password-dialog";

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