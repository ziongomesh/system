import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { 
  ArrowLeft,
  Car,
  IdCard,
  Clock,
  Play,
  Star,
  Sun,
  Moon,
  Shield,
  AlertTriangle,
  Lock
} from "lucide-react";
import Logo from "@/components/logo";
import { useTheme } from "@/components/theme-provider";
import { getQueryFn } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

interface AccessValidation {
  hasAccess: boolean;
  cnhCount: number;
  hasCredits: boolean;
  hasActivePlan: boolean;
  message: string;
}

export default function Repositorios() {
  const [, setLocation] = useLocation();
  const [admin, setAdmin] = useState<any>(null);
  const { theme, setTheme } = useTheme();
  const { toast } = useToast();

  const toggleTheme = () => {
    setTheme(theme === "light" ? "dark" : "light");
  };

  useEffect(() => {
    document.title = "Repositórios - Data System";
    
    const storedAdmin = localStorage.getItem('admin');
    if (!storedAdmin) {
      setLocation('/login');
      return;
    }
    setAdmin(JSON.parse(storedAdmin));
  }, [setLocation]);

  // Sistema de atualização automática dos dados do usuário
  const { data: userData } = useQuery({
    queryKey: [`/api/admins/${admin?.id}`],
    queryFn: getQueryFn({ on401: "returnNull" }),
    enabled: !!admin && !!admin.id,
    refetchInterval: 3000, // Atualiza a cada 3 segundos
  });

  // Efeito para atualizar dados automaticamente quando userData muda
  useEffect(() => {
    if (userData && userData !== admin && JSON.stringify(userData) !== JSON.stringify(admin)) {
      console.log('Atualizando dados do usuário automaticamente na página repositórios:', userData);
      setAdmin(userData);
      localStorage.setItem('admin', JSON.stringify(userData));
    }
  }, [userData, admin]);

  // Validate access with server verification
  const { data: accessValidation, isLoading: validatingAccess, error: accessError } = useQuery<AccessValidation>({
    queryKey: [`/api/admin/validate-access/${admin?.id}`],
    queryFn: getQueryFn({ on401: "returnNull" }),
    enabled: !!admin?.id,
    retry: 1,
    refetchOnMount: true,
    refetchInterval: 2000, // Atualiza a cada 2 segundos
    refetchIntervalInBackground: true
  });

  // Show loading while validating access
  if (!admin || validatingAccess) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center">
        <div className="text-center">
          <Logo className="h-12 w-12 mx-auto mb-4 animate-spin" />
          <p className="text-gray-600 dark:text-gray-400">Validating access...</p>
        </div>
      </div>
    );
  }

  // Show access denied if validation fails
  if (accessError || (accessValidation && !accessValidation.hasAccess)) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
        <div className="bg-white dark:bg-gray-800 shadow-sm border-b dark:border-gray-700">
          <div className="max-w-7xl mx-auto px-6 py-4">
            <div className="flex items-center gap-4">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setLocation('/dashboard')}
                className="hover:bg-gray-100 dark:hover:bg-gray-700"
              >
                <ArrowLeft className="h-4 w-4 mr-2" />
                Voltar
              </Button>
              <div className="flex items-center gap-3">
                <Logo className="h-6 w-6" />
                <h1 className="text-xl font-bold text-gray-900 dark:text-gray-100">Acesso Negado</h1>
              </div>
            </div>
          </div>
        </div>

        <div className="max-w-4xl mx-auto px-6 py-12">
          <div className="text-center mb-8">
            <div className="mx-auto w-16 h-16 bg-red-100 dark:bg-red-900/20 rounded-full flex items-center justify-center mb-4">
              <Lock className="h-8 w-8 text-red-600 dark:text-red-400" />
            </div>
            <h2 className="text-2xl font-bold text-gray-900 dark:text-gray-100 mb-4">
              Acesso aos Repositórios Negado
            </h2>
            <p className="text-gray-600 dark:text-gray-400 mb-8">
              {accessValidation?.message || 'Você não tem permissão para acessar esta área'}
            </p>
          </div>

          <Alert className="max-w-2xl mx-auto">
            <AlertTriangle className="h-4 w-4" />
            <AlertTitle>Requisitos para Acesso</AlertTitle>
            <AlertDescription className="mt-2 space-y-2">
              <p><strong>Sistema de Proteção Anti-Cópia Ativado</strong></p>
              <p>Para acessar os repositórios, você precisa:</p>
              <ul className="list-disc list-inside ml-4 space-y-1">
                <li>O sistema precisa ter pelo menos um registro na plataforma</li>
                <li>Revenda/Revenda Master: precisa ter créditos ou plano ativo</li>
                <li>Apenas usuários autorizados têm acesso aos repositórios</li>
              </ul>
              <div className="mt-4 space-y-2">
                <p><strong>Status do Sistema:</strong></p>
                <p>• Registros no sistema: {accessValidation?.cnhCount || 0}</p>
                <p>• Seus créditos: {accessValidation?.hasCredits ? '✓ Disponíveis' : '✗ Nenhum'}</p>
                <p>• Plano ativo: {accessValidation?.hasActivePlan ? '✓ Ativo' : '✗ Inativo'}</p>
              </div>
            </AlertDescription>
          </Alert>

          <div className="text-center mt-8 space-x-4">
            <Button 
              onClick={() => setLocation('/criar-cnh-2024')}
              className="bg-blue-600 hover:bg-blue-700"
            >
              Fazer Primeiro Registro
            </Button>
            <Button 
              variant="outline"
              onClick={() => setLocation('/creditos')}
            >
              Comprar Créditos
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      {/* Header */}
      <div className="bg-white dark:bg-gray-800 shadow-sm border-b dark:border-gray-700">
        <div className="max-w-7xl mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setLocation('/dashboard')}
                className="hover:bg-gray-100 dark:hover:bg-gray-700"
              >
                <ArrowLeft className="h-4 w-4 mr-2" />
                Voltar
              </Button>
              
              <div className="flex items-center gap-3">
                <Logo className="h-6 w-6" />
                <h1 className="text-xl font-bold text-gray-900 dark:text-gray-100">Documentações</h1>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <Button
                variant="ghost"
                size="sm"
                onClick={toggleTheme}
                className="hover:bg-gray-100 dark:hover:bg-gray-800"
              >
                {theme === "light" ? (
                  <Moon className="h-4 w-4" />
                ) : (
                  <Sun className="h-4 w-4" />
                )}
              </Button>
              <Badge variant="outline" className="text-green-700 border-green-200 bg-green-50 dark:text-green-300 dark:border-green-800 dark:bg-green-950">
                {admin?.creditos || 0} créditos
              </Badge>
              <div className="text-right">
                <p className="text-sm font-medium text-gray-900 dark:text-gray-100">{admin?.nome}</p>
                <p className="text-xs text-gray-500 dark:text-gray-400">Administrador</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-4xl mx-auto px-6 py-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {/* CNH 2024 - Available */}
          <Card className="border-green-200 bg-green-50 dark:bg-green-900/20 hover:shadow-lg transition-shadow">
            <CardContent className="p-6">
              <div className="flex items-center space-x-4 mb-4">
                <div className="w-12 h-12 bg-blue-500 rounded-lg flex items-center justify-center">
                  <Car className="h-6 w-6 text-white" />
                </div>
                <div>
                  <h3 className="font-bold text-lg">CNH 2024</h3>
                  <p className="text-sm text-gray-600">Carteira Nacional de Habilitação</p>
                </div>
              </div>
              
              <div className="flex items-center justify-between mb-3">
                <Badge className="bg-green-100 text-green-700 font-medium">
                  Disponível
                </Badge>
                <div className="flex items-center space-x-1 text-yellow-500">
                  <Star className="h-4 w-4 fill-current" />
                  <Star className="h-4 w-4 fill-current" />
                  <Star className="h-4 w-4 fill-current" />
                  <Star className="h-4 w-4 fill-current" />
                  <Star className="h-4 w-4 fill-current" />
                </div>
              </div>
              
              <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">
                Sistema completo para geração de CNH 2024 com editor visual e salvamento automático.
              </p>
              
              <Button 
                onClick={() => setLocation('/criar-cnh-2024')}
                className="w-full bg-blue-600 hover:bg-blue-700"
              >
                <Play className="h-4 w-4 mr-2" />
                Criar CNH 2024
              </Button>
            </CardContent>
          </Card>

          {/* Coming Soon Items */}
          {[
            { 
              name: "CNH 2022", 
              desc: "Carteira Nacional de Habilitação", 
              color: "bg-purple-500", 
              icon: <Car className="h-6 w-6 text-white" />
            },
            { 
              name: "CNH 2025", 
              desc: "Carteira Nacional de Habilitação", 
              color: "bg-indigo-500", 
              icon: <Car className="h-6 w-6 text-white" />
            },
            { 
              name: "Carteira de Estudante", 
              desc: "Documento estudantil oficial", 
              color: "bg-emerald-500", 
              icon: <IdCard className="h-6 w-6 text-white" />
            }
          ].map((item, index) => (
            <Card key={index} className="border-gray-200 bg-gray-50 dark:bg-gray-800/50 opacity-75">
              <CardContent className="p-6">
                <div className="flex items-center space-x-4 mb-4">
                  <div className={`w-12 h-12 ${item.color} rounded-lg flex items-center justify-center`}>
                    {item.icon}
                  </div>
                  <div>
                    <h3 className="font-bold text-lg text-gray-700 dark:text-gray-300">{item.name}</h3>
                    <p className="text-sm text-gray-500">{item.desc}</p>
                  </div>
                </div>
                
                <div className="flex items-center justify-between mb-3">
                  <Badge variant="secondary" className="bg-gray-100 text-gray-600">
                    Em Breve
                  </Badge>
                  <div className="flex items-center space-x-1 text-gray-400">
                    <Star className="h-4 w-4" />
                    <Star className="h-4 w-4" />
                    <Star className="h-4 w-4" />
                    <Star className="h-4 w-4" />
                    <Star className="h-4 w-4" />
                  </div>
                </div>
                
                <p className="text-sm text-gray-500 mb-4">
                  Sistema em desenvolvimento. Disponível em breve para nossos usuários.
                </p>
                
                <Button 
                  disabled 
                  variant="outline" 
                  className="w-full opacity-50"
                >
                  <Clock className="h-4 w-4 mr-2" />
                  Em Desenvolvimento
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Footer */}
        <div className="mt-8 text-center">
          <p className="text-xs text-gray-500 dark:text-gray-400">
            Documentações em desenvolvimento contínuo • Atualizações regulares
          </p>
        </div>
      </div>
    </div>
  );
}