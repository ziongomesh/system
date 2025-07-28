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
  RefreshCw,
  Clock,
  Calendar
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
  dataPost: string;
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
                Data System Dashboard
              </h1>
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

        {/* Notícias Recentes */}
        <Card className="mb-8">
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
                    {new Date(noticia.dataPost).toLocaleDateString('pt-BR')}
                  </div>
                </div>
              )) || (
                <p className="text-muted-foreground text-sm">Nenhuma notícia disponível</p>
              )}
            </div>
          </CardContent>
        </Card>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main Actions */}
          <div className="lg:col-span-2">
            <Card>
              <CardHeader>
                <CardTitle>Ações Principais</CardTitle>
                <CardDescription>
                  Escolha uma ação para continuar
                </CardDescription>
              </CardHeader>
              <CardContent className="grid grid-cols-1 md:grid-cols-4 lg:grid-cols-5 gap-4">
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
                  <Plus className="h-8 w-8" />
                  <span className="text-lg font-semibold">Criar CNH</span>
                  <span className="text-xs opacity-75">
                    {admin.creditos > 0 ? `${admin.creditos} créditos disponíveis` : 'Sem créditos'}
                  </span>
                </Button>

                <Button 
                  variant="outline" 
                  className="h-32 flex-col space-y-3 bg-blue-50 hover:bg-blue-100"
                  onClick={() => {
                    if (admin.creditos <= 0) {
                      toast({
                        title: "Sem créditos",
                        description: "Você não tem créditos suficientes para criar uma CNH D2025.",
                        variant: "destructive",
                      });
                      return;
                    }
                    setLocation("/cnh-d2025");
                  }}
                  disabled={admin.creditos <= 0}
                >
                  <Plus className="h-8 w-8 text-blue-600" />
                  <span className="text-lg font-semibold text-blue-600">Criar CNH D2025</span>
                  <span className="text-xs opacity-75">Novo modelo 2025</span>
                </Button>

                <Button 
                  variant="outline" 
                  className="h-32 flex-col space-y-3 bg-green-50 hover:bg-green-100"
                  onClick={() => {
                    if (admin.creditos <= 0) {
                      toast({
                        title: "Sem créditos",
                        description: "Você não tem créditos suficientes para criar uma Carteira Estudante.",
                        variant: "destructive",
                      });
                      return;
                    }
                    setLocation("/carteira-estudante");
                  }}
                  disabled={admin.creditos <= 0}
                >
                  <User className="h-8 w-8 text-green-600" />
                  <span className="text-lg font-semibold text-green-600">Carteira Estudante</span>
                  <span className="text-xs opacity-75">Documento escolar</span>
                </Button>

                <Button 
                  variant="outline" 
                  className="h-32 flex-col space-y-3"
                  onClick={() => setLocation("/repositories")}
                >
                  <FileText className="h-8 w-8" />
                  <span className="text-lg font-semibold">Repositórios</span>
                  <span className="text-xs opacity-75">Ver CNHs criadas</span>
                </Button>

                <Button 
                  variant="outline" 
                  className="h-32 flex-col space-y-3"
                  onClick={() => setLocation("/credits")}
                >
                  <RefreshCw className="h-8 w-8" />
                  <span className="text-lg font-semibold">Recarregar Saldo</span>
                  <span className="text-xs opacity-75">Gerenciar créditos</span>
                </Button>
              </CardContent>
            </Card>
          </div>

          {/* Top Ranking */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Trophy className="h-5 w-5 text-yellow-600" />
                <span>Top Créditos</span>
              </CardTitle>
              <CardDescription>
                Administradores com mais créditos
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {topAdmins.map((topAdmin: Admin, index: number) => (
                  <div 
                    key={topAdmin.id} 
                    className={`flex items-center space-x-3 p-2 rounded ${
                      topAdmin.id === admin.id ? 'bg-blue-50 dark:bg-blue-900/20' : ''
                    }`}
                  >
                    <div className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold ${
                      index === 0 ? 'bg-yellow-500 text-white' :
                      index === 1 ? 'bg-gray-400 text-white' :
                      index === 2 ? 'bg-amber-600 text-white' :
                      'bg-gray-200 text-gray-700'
                    }`}>
                      {index + 1}
                    </div>
                    <Avatar className="h-8 w-8">
                      <AvatarFallback className="text-xs">
                        {topAdmin.nome.split(' ').map(n => n[0]).join('').toUpperCase()}
                      </AvatarFallback>
                    </Avatar>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium truncate">
                        {topAdmin.nome}
                        {topAdmin.id === admin.id && (
                          <Badge variant="outline" className="ml-2 text-xs">Você</Badge>
                        )}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {topAdmin.creditos} créditos
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}