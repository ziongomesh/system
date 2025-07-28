import { useEffect, useState } from "react";
import { useLocation } from "wouter";
import { useQuery } from "@tanstack/react-query";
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
  CreditCard, 
  FileText, 
  User, 
  Trophy, 
  Plus,
  LogOut,
  Settings,
  ChevronDown,
  Clock,
  Calendar,
  Shield,
  MessageSquare,
  Mail,
  Bot,
  IdCard,
  Car,
  Download,
  RefreshCw
} from "lucide-react";
import { getQueryFn } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import Logo from "@/components/logo";

interface Admin {
  id: number;
  nome: string;
  key: string;
  creditos: number;
  rank: number;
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

  const topAdmins = allAdmins?.sort((a: Admin, b: Admin) => (b.creditos || 0) - (a.creditos || 0)).slice(0, 5) || [];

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
                className="flex items-center space-x-2 text-blue-600 hover:text-blue-700"
                onClick={() => setLocation("/dashboard")}
              >
                <Shield className="h-4 w-4" />
                <span>Dashboard</span>
              </Button>
              
              <Button 
                variant="ghost" 
                className="flex items-center space-x-2 hover:text-blue-600"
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
              <CardTitle className="text-sm font-medium">Meu Ranking</CardTitle>
              <Trophy className="h-4 w-4 text-yellow-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-yellow-600">
                #{topAdmins.findIndex((a: Admin) => a.id === admin.id) + 1 || 'N/A'}
              </div>
              <p className="text-xs text-muted-foreground">Posição no ranking</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Status</CardTitle>
              <User className="h-4 w-4 text-purple-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-purple-600">
                <Badge variant={admin.rank === 0 ? "default" : "secondary"}>
                  {admin.rank === 0 ? "Admin" : `Rank ${admin.rank}`}
                </Badge>
              </div>
              <p className="text-xs text-muted-foreground">Nível de acesso</p>
            </CardContent>
          </Card>
        </div>

        {/* Services Section */}
        <Card className="mb-8">
          <CardHeader>
            <div className="flex items-center space-x-2">
              <Shield className="h-6 w-6 text-blue-600" />
              <div>
                <CardTitle className="text-xl">Serviços</CardTitle>
                <CardDescription>Escolha um serviço para continuar</CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            {/* Documentos Digitais Section */}
            <div className="mb-8">
              <div className="mb-6">
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
                  DOCUMENTOS DIGITAIS
                </h3>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  Sistema de criação e validação de documentos digitais
                </p>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
                {/* Criar CNH 2024 - Ativo */}
                <Card className="group hover:shadow-lg transition-all duration-200 border-2 hover:border-blue-200">
                  <CardContent className="p-6">
                    <div className="text-center">
                      <div className="w-16 h-16 bg-blue-100 rounded-lg flex items-center justify-center mx-auto mb-4 group-hover:bg-blue-200 transition-colors">
                        <Car className="h-8 w-8 text-blue-600" />
                      </div>
                      <h4 className="font-semibold text-lg mb-2">Criar CNH 2024</h4>
                      <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">
                        com créditos disponíveis
                      </p>
                      <Button 
                        className="w-full bg-blue-600 hover:bg-blue-700"
                        onClick={() => {
                          if (admin.creditos <= 0) {
                            toast({
                              title: "Sem créditos",
                              description: "Você não tem créditos suficientes para criar uma CNH 2024.",
                              variant: "destructive",
                            });
                            return;
                          }
                          setLocation("/cnh-registration");
                        }}
                        disabled={admin.creditos <= 0}
                      >
                        <Plus className="h-4 w-4 mr-2" />
                        Criar CNH
                      </Button>
                    </div>
                  </CardContent>
                </Card>

                {/* Criar CNH 2025 - Indisponível */}
                <Card className="group hover:shadow-lg transition-all duration-200 border-2 hover:border-gray-200 opacity-60">
                  <CardContent className="p-6">
                    <div className="text-center">
                      <div className="w-16 h-16 bg-gray-100 rounded-lg flex items-center justify-center mx-auto mb-4">
                        <IdCard className="h-8 w-8 text-gray-400" />
                      </div>
                      <h4 className="font-semibold text-lg mb-2 text-gray-500">Criar CNH 2025</h4>
                      <p className="text-sm text-gray-400 mb-4">
                        Indisponível
                      </p>
                      <Button 
                        variant="outline" 
                        className="w-full" 
                        disabled
                      >
                        Em Breve
                      </Button>
                    </div>
                  </CardContent>
                </Card>

                {/* Criar RG Digital - Indisponível */}
                <Card className="group hover:shadow-lg transition-all duration-200 border-2 hover:border-gray-200 opacity-60">
                  <CardContent className="p-6">
                    <div className="text-center">
                      <div className="w-16 h-16 bg-gray-100 rounded-lg flex items-center justify-center mx-auto mb-4">
                        <FileText className="h-8 w-8 text-gray-400" />
                      </div>
                      <h4 className="font-semibold text-lg mb-2 text-gray-500">Criar RG Digital</h4>
                      <p className="text-sm text-gray-400 mb-4">
                        Indisponível
                      </p>
                      <Button 
                        variant="outline" 
                        className="w-full" 
                        disabled
                      >
                        Em Breve
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              </div>

              {/* Segunda linha de serviços */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {/* Cart. Estudante - Indisponível */}
                <Card className="group hover:shadow-lg transition-all duration-200 border-2 hover:border-gray-200 opacity-60">
                  <CardContent className="p-6">
                    <div className="text-center">
                      <div className="w-16 h-16 bg-gray-100 rounded-lg flex items-center justify-center mx-auto mb-4">
                        <User className="h-8 w-8 text-gray-400" />
                      </div>
                      <h4 className="font-semibold text-lg mb-2 text-gray-500">Cart. Estudante</h4>
                      <p className="text-sm text-gray-400 mb-4">
                        Indisponível
                      </p>
                      <Button 
                        variant="outline" 
                        className="w-full" 
                        disabled
                      >
                        Em Breve
                      </Button>
                    </div>
                  </CardContent>
                </Card>

                {/* Bot SMS - Indisponível */}
                <Card className="group hover:shadow-lg transition-all duration-200 border-2 hover:border-gray-200 opacity-60">
                  <CardContent className="p-6">
                    <div className="text-center">
                      <div className="w-16 h-16 bg-gray-100 rounded-lg flex items-center justify-center mx-auto mb-4">
                        <MessageSquare className="h-8 w-8 text-gray-400" />
                      </div>
                      <h4 className="font-semibold text-lg mb-2 text-gray-500">Bot SMS</h4>
                      <p className="text-sm text-gray-400 mb-4">
                        Indisponível
                      </p>
                      <Button 
                        variant="outline" 
                        className="w-full" 
                        disabled
                      >
                        Em Breve
                      </Button>
                    </div>
                  </CardContent>
                </Card>

                {/* Bot Email - Indisponível */}
                <Card className="group hover:shadow-lg transition-all duration-200 border-2 hover:border-gray-200 opacity-60">
                  <CardContent className="p-6">
                    <div className="text-center">
                      <div className="w-16 h-16 bg-gray-100 rounded-lg flex items-center justify-center mx-auto mb-4">
                        <Mail className="h-8 w-8 text-gray-400" />
                      </div>
                      <h4 className="font-semibold text-lg mb-2 text-gray-500">Bot Email</h4>
                      <p className="text-sm text-gray-400 mb-4">
                        Indisponível
                      </p>
                      <Button 
                        variant="outline" 
                        className="w-full" 
                        disabled
                      >
                        Em Breve
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Notícias e Stats */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
          {/* Notícias Recentes */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Clock className="h-5 w-5 text-blue-600" />
                <span>Notícias Recentes</span>
              </CardTitle>
              <CardDescription>
                Últimas atualizações do sistema
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {noticias?.map((noticia: Noticia) => (
                  <div key={noticia.id} className="border-l-4 border-blue-500 pl-4 py-2">
                    <h4 className="font-medium text-sm">{noticia.titulo}</h4>
                    <p className="text-sm text-muted-foreground mt-1">{noticia.informacao}</p>
                    <div className="flex items-center text-xs text-muted-foreground mt-2">
                      <Calendar className="h-3 w-3 mr-1" />
                      {new Date(noticia.data_post).toLocaleDateString('pt-BR')}
                    </div>
                  </div>
                )) || (
                  <p className="text-muted-foreground text-sm">Nenhuma notícia disponível</p>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Ranking Section */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Trophy className="h-5 w-5 text-yellow-600" />
                <span>Ranking de Usuários</span>
              </CardTitle>
              <CardDescription>
                Top 5 usuários com mais créditos
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {topAdmins.map((topAdmin: Admin, index: number) => (
                  <div key={topAdmin.id} className="flex items-center space-x-3">
                    <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold text-white ${index === 0 ? 'bg-yellow-500' : index === 1 ? 'bg-gray-400' : index === 2 ? 'bg-amber-600' : 'bg-gray-300'}`}>
                      {index + 1}
                    </div>
                    <div className="flex-1">
                      <div className="font-medium text-sm">{topAdmin.nome}</div>
                      <div className="text-xs text-muted-foreground">
                        {topAdmin.creditos || 0} créditos
                      </div>
                    </div>
                    {topAdmin.id === admin.id && (
                      <Badge variant="secondary" className="text-xs">Você</Badge>
                    )}
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Sistema Stats */}
        <Card className="mb-8">
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <FileText className="h-5 w-5 text-blue-600" />
              <span>Estatísticas do Sistema</span>
            </CardTitle>
            <CardDescription>
              Informações gerais da plataforma
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="text-center">
                <div className="text-3xl font-bold text-blue-600 mb-2">
                  {cnhStats?.total || 0}
                </div>
                <p className="text-sm text-muted-foreground">CNHs Criadas</p>
              </div>
              <div className="text-center">
                <div className="text-3xl font-bold text-green-600 mb-2">
                  {allAdmins?.length || 0}
                </div>
                <p className="text-sm text-muted-foreground">Usuários Ativos</p>
              </div>
              <div className="text-center">
                <Badge className="bg-green-100 text-green-800 text-lg px-4 py-2">
                  🟢 Online
                </Badge>
                <p className="text-sm text-muted-foreground mt-2">Status do Sistema</p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Recharge Button */}
        <div className="text-center">
          <Button 
            size="lg" 
            className="bg-gradient-to-r from-green-500 to-blue-600 hover:from-green-600 hover:to-blue-700 text-white px-8 py-3"
            onClick={() => setLocation("/recharge")}
          >
            <CreditCard className="h-5 w-5 mr-2" />
            Recarregar Créditos
          </Button>
        </div>
      </div>
    </div>
  );
}