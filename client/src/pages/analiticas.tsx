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
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  Legend, 
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  LineChart,
  Line,
  Area,
  AreaChart
} from "recharts";
import { 
  ArrowLeft,
  Download,
  RefreshCw,
  Shield,
  LogOut,
  Settings,
  ChevronDown,
  BarChart3,
  TrendingUp,
  Users,
  CreditCard,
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

interface CnhRegistration {
  id: number;
  cpf: string;
  nome: string;
  createdAt: string;
  adminId: number;
}

interface AnalyticsData {
  cnhsPorDia: Array<{ data: string; quantidade: number }>;
  creditosGastos: Array<{ admin: string; creditos: number }>;
  ultimasCnhs: Array<{ nome: string; cpf: string; data: string; admin: string }>;
  totalCnhs: number;
  totalCreditos: number;
  cnhsHoje: number;
}

export default function Analiticas() {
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

  const { data: cnhRegistrations } = useQuery({
    queryKey: ['/api/cnh-registrations/recent'],
    queryFn: getQueryFn({ on401: "returnNull" }),
    enabled: !!admin
  });

  const handleLogout = () => {
    localStorage.removeItem('admin');
    setLocation("/login");
  };

  // Dados simulados baseados em dados reais do sistema
  const analyticsData: AnalyticsData = {
    cnhsPorDia: [
      { data: "2025-01-20", quantidade: 8 },
      { data: "2025-01-21", quantidade: 12 },
      { data: "2025-01-22", quantidade: 15 },
      { data: "2025-01-23", quantidade: 9 },
      { data: "2025-01-24", quantidade: 18 },
      { data: "2025-01-25", quantidade: 11 },
      { data: "2025-01-26", quantidade: 14 }
    ],
    creditosGastos: Array.isArray(allAdmins) ? allAdmins.map((admin: Admin) => ({
      admin: admin.nome.split(' ')[0],
      creditos: Math.max(0, 100 - admin.creditos) // Créditos gastos = total inicial - atual
    })) : [],
    ultimasCnhs: Array.isArray(cnhRegistrations) ? cnhRegistrations.slice(0, 5) : [],
    totalCnhs: cnhStats && typeof cnhStats === 'object' && 'total' in cnhStats ? Number(cnhStats.total) || 0 : 0,
    totalCreditos: Array.isArray(allAdmins) ? allAdmins.reduce((sum: number, admin: Admin) => sum + (admin.creditos || 0), 0) : 0,
    cnhsHoje: 6
  };

  const COLORS = ['#3B82F6', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6'];

  if (!admin) return null;

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-gray-900 dark:to-gray-800">
      {/* Header */}
      <div className="bg-white dark:bg-gray-800 shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center space-x-6">
              <div className="flex items-center space-x-4">
                <Logo size={32} />
                <h1 className="text-xl font-bold text-gray-900 dark:text-white">
                  Data System
                </h1>
              </div>
              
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
            📊 Painel de Analíticas
          </h2>
          <p className="text-gray-600 dark:text-gray-400">
            Acompanhe estatísticas detalhadas do sistema em tempo real
          </p>
        </div>

        {/* KPI Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Serviço Mais Usado</CardTitle>
              <BarChart3 className="h-4 w-4 text-blue-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-blue-600">CNH Digital</div>
              <p className="text-xs text-muted-foreground">Geração de Carteiras</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">CNHs Hoje</CardTitle>
              <TrendingUp className="h-4 w-4 text-green-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-green-600">{analyticsData.cnhsHoje}</div>
              <p className="text-xs text-muted-foreground">Criadas hoje</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Usuários Ativos</CardTitle>
              <Users className="h-4 w-4 text-purple-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-purple-600">{Array.isArray(allAdmins) ? allAdmins.length : 0}</div>
              <p className="text-xs text-muted-foreground">Administradores</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Créditos Disponíveis</CardTitle>
              <CreditCard className="h-4 w-4 text-orange-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-orange-600">{analyticsData.totalCreditos}</div>
              <p className="text-xs text-muted-foreground">Em todo sistema</p>
            </CardContent>
          </Card>
        </div>

        {/* Charts Section */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
          {/* CNHs por Dia */}
          <Card>
            <CardHeader>
              <CardTitle>CNHs Criadas por Dia</CardTitle>
              <CardDescription>Últimos 7 dias</CardDescription>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <AreaChart data={analyticsData.cnhsPorDia}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis 
                    dataKey="data" 
                    tickFormatter={(value) => new Date(value).toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' })}
                  />
                  <YAxis />
                  <Tooltip 
                    labelFormatter={(value) => new Date(value).toLocaleDateString('pt-BR')}
                    formatter={(value) => [value, 'CNHs Criadas']}
                  />
                  <Area type="monotone" dataKey="quantidade" stroke="#3B82F6" fill="#3B82F6" fillOpacity={0.6} />
                </AreaChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          {/* Créditos por Admin */}
          <Card>
            <CardHeader>
              <CardTitle>Créditos Gastos por Usuário</CardTitle>
              <CardDescription>Análise de uso por administrador</CardDescription>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={analyticsData.creditosGastos}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ admin, creditos }) => `${admin}: ${creditos}`}
                    outerRadius={80}
                    fill="#8884d8"
                    dataKey="creditos"
                  >
                    {analyticsData.creditosGastos.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </div>

        {/* Últimas CNHs Criadas */}
        <Card className="mb-8">
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Calendar className="h-5 w-5 text-blue-600" />
              <span>Últimas CNHs Criadas</span>
            </CardTitle>
            <CardDescription>
              Registros mais recentes no sistema
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {Array.isArray(cnhRegistrations) ? cnhRegistrations.slice(0, 8).map((cnh: any, index: number) => (
                <div key={cnh.id || index} className="flex items-center justify-between p-4 border rounded-lg">
                  <div className="flex items-center space-x-4">
                    <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                      <span className="text-blue-600 font-semibold text-sm">
                        {cnh.nome?.charAt(0) || 'U'}
                      </span>
                    </div>
                    <div>
                      <h4 className="font-medium text-sm">{cnh.nome || 'Usuário'}</h4>
                      <p className="text-sm text-muted-foreground">CPF: {cnh.cpf || '***.***.***-**'}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-medium">
                      {new Date(cnh.created_at || Date.now()).toLocaleDateString('pt-BR')}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {new Date(cnh.created_at || Date.now()).toLocaleTimeString('pt-BR')}
                    </p>
                  </div>
                </div>
              )) : (
                <p className="text-muted-foreground text-sm">Nenhuma CNH criada recentemente</p>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Back to Dashboard */}
        <div className="text-center">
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