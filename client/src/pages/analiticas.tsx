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
  cargo: string;
}

interface PixPayment {
  id: number;
  transactionId: string;
  amount: number;
  status: string;
  createdAt: string;
  adminId: number;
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

  // Buscar histórico de pagamentos do usuário
  const { data: paymentHistory } = useQuery<PixPayment[]>({
    queryKey: [`/api/stats/payment-history/${admin?.id}`],
    queryFn: getQueryFn({ on401: "returnNull" }),
    enabled: !!admin?.id,
    retry: 1
  });

  const handleLogout = () => {
    localStorage.removeItem('admin');
    setLocation("/login");
  };

  // Calcular dados de analytics com verificações seguras
  const adminsData = Array.isArray(allAdmins) ? allAdmins : [];
  const cnhData = Array.isArray(cnhRegistrations) ? cnhRegistrations : [];
  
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
    creditosGastos: adminsData.map((admin: Admin) => ({
      admin: admin.nome.split(' ')[0],
      creditos: Math.max(0, 100 - admin.creditos) // Créditos gastos = total inicial - atual
    })),
    ultimasCnhs: cnhData.slice(0, 5),
    totalCnhs: cnhStats && typeof cnhStats === 'object' && 'total' in cnhStats ? Number(cnhStats.total) || 0 : 0,
    totalCreditos: adminsData.reduce((sum: number, admin: Admin) => sum + (admin.creditos || 0), 0),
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
              <div className="text-2xl font-bold text-purple-600">{adminsData.length}</div>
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

        {/* Histórico de Recargas Section */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
          {/* Histórico de Recargas */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <CreditCard className="h-5 w-5" />
                Histórico de Seus Gastos
              </CardTitle>
              <CardDescription>
                Suas recargas e quanto você recarregou
              </CardDescription>
            </CardHeader>
            <CardContent>
              {paymentHistory && paymentHistory.length > 0 ? (
                <div className="space-y-3 max-h-80 overflow-y-auto">
                  {paymentHistory.map((payment) => (
                    <div key={payment.id} className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-700 rounded-lg">
                      <div className="flex items-center space-x-3">
                        <div className={`w-3 h-3 rounded-full ${
                          payment.status === 'completed' ? 'bg-green-500' : 
                          payment.status === 'pending' ? 'bg-yellow-500' : 'bg-red-500'
                        }`}></div>
                        <div>
                          <p className="font-medium text-gray-900 dark:text-gray-100">
                            Recarga de Créditos
                          </p>
                          <p className="text-sm text-gray-500 dark:text-gray-400">
                            {new Date(payment.createdAt).toLocaleDateString('pt-BR', {
                              day: '2-digit',
                              month: '2-digit',
                              year: 'numeric',
                              hour: '2-digit',
                              minute: '2-digit'
                            })}
                          </p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="font-bold text-green-600">
                          R$ {(payment.amount / 100).toFixed(2)}
                        </p>
                        <p className="text-xs text-gray-500 capitalize">
                          {payment.status === 'completed' ? 'Concluído' : 
                           payment.status === 'pending' ? 'Pendente' : 'Cancelado'}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8">
                  <CreditCard className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                  <p className="text-gray-500 dark:text-gray-400">
                    Nenhuma recarga encontrada
                  </p>
                  <Button
                    onClick={() => setLocation("/creditos")}
                    className="mt-4"
                    variant="outline"
                  >
                    Fazer sua primeira recarga
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Total de Recargas - Resumo */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <BarChart3 className="h-5 w-5" />
                Resumo de Gastos
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 gap-4">
                <div className="text-center p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
                  <div className="text-2xl font-bold text-blue-600">
                    {paymentHistory?.filter(p => p.status === 'completed').length || 0}
                  </div>
                  <p className="text-sm text-gray-600 dark:text-gray-400">Total de Recargas</p>
                </div>
                <div className="text-center p-4 bg-green-50 dark:bg-green-900/20 rounded-lg">
                  <div className="text-2xl font-bold text-green-600">
                    R$ {(paymentHistory?.filter(p => p.status === 'completed')
                      .reduce((sum, p) => sum + p.amount, 0) / 100 || 0).toFixed(2)}
                  </div>
                  <p className="text-sm text-gray-600 dark:text-gray-400">Total Gasto</p>
                </div>
                <div className="text-center p-4 bg-orange-50 dark:bg-orange-900/20 rounded-lg">
                  <div className="text-2xl font-bold text-orange-600">
                    {admin.creditos}
                  </div>
                  <p className="text-sm text-gray-600 dark:text-gray-400">Créditos Restantes</p>
                </div>
              </div>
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
              {cnhData.length > 0 ? cnhData.slice(0, 8).map((cnh: any, index: number) => (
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