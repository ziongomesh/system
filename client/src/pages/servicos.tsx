import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { 
  ArrowLeft,
  FileText,
  Brain,
  Settings,
  Sun,
  Moon
} from "lucide-react";
import Logo from "@/components/logo";
import { useTheme } from "@/components/theme-provider";

interface Service {
  id: string;
  name: string;
  description: string;
  status: 'available' | 'coming-soon';
  count: number;
  route?: string;
  color: string;
  icon: string;
}

export default function Servicos() {
  const [, setLocation] = useLocation();
  const [admin, setAdmin] = useState<any>(null);
  const { theme, toggleTheme } = useTheme();

  useEffect(() => {
    const storedAdmin = localStorage.getItem('admin');
    if (storedAdmin) {
      setAdmin(JSON.parse(storedAdmin));
    }
  }, []);

  const services: Service[] = [
    {
      id: 'documentacoes',
      name: 'Documentações',
      description: 'Gere documentações com personagem segurando o documento específico',
      status: 'available',
      count: 2,
      route: '/repositorios',
      color: 'bg-blue-500',
      icon: 'DS'
    },
    {
      id: 'gerador-ia',
      name: 'Gerador IA',
      description: 'Ferramentas de inteligência artificial avançadas',
      status: 'coming-soon',
      count: 0,
      color: 'bg-purple-500',
      icon: 'AI'
    },
    {
      id: 'ferramentas',
      name: 'Ferramentas',
      description: 'Utilitários e ferramentas de produtividade',
      status: 'coming-soon',
      count: 0,
      color: 'bg-green-500',
      icon: 'FT'
    }
  ];

  const handleServiceAccess = (service: Service) => {
    if (service.status === 'available' && service.route) {
      setLocation(service.route);
    }
  };

  const availableServices = services.filter(s => s.status === 'available').length;
  const comingSoonServices = services.filter(s => s.status === 'coming-soon').length;
  const totalCategories = services.length;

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
                onClick={() => setLocation("/dashboard")}
                className="hover:bg-gray-100 dark:hover:bg-gray-700"
              >
                <ArrowLeft className="h-4 w-4 mr-2" />
                Voltar
              </Button>
              
              <div className="flex items-center gap-3">
                <Settings className="h-6 w-6 text-blue-500" />
                <h1 className="text-xl font-bold text-gray-900 dark:text-gray-100">Catálogo de Serviços</h1>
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
      <div className="max-w-4xl mx-auto px-6 py-6">
        {/* Header Section */}
        <div className="text-center mb-8">
          <div className="bg-blue-50 dark:bg-blue-900/20 p-6 rounded-lg mb-6">
            <Settings className="h-12 w-12 text-blue-500 mx-auto mb-3" />
            <h2 className="text-2xl font-bold text-gray-900 dark:text-gray-100 mb-2">Catálogo de Serviços</h2>
            <p className="text-gray-600 dark:text-gray-400">Ferramentas profissionais para despachantes e soluções gráficas</p>
          </div>

          {/* Quick Stats */}
          <div className="flex items-center justify-center gap-12 mb-8">
            <div className="text-center">
              <p className="text-2xl font-bold text-blue-600 dark:text-blue-400">{availableServices}</p>
              <p className="text-sm text-gray-500 dark:text-gray-400">Disponíveis</p>
            </div>
            <div className="text-center">
              <p className="text-2xl font-bold text-orange-600 dark:text-orange-400">{comingSoonServices}</p>
              <p className="text-sm text-gray-500 dark:text-gray-400">Em breve</p>
            </div>
            <div className="text-center">
              <p className="text-2xl font-bold text-purple-600 dark:text-purple-400">{totalCategories}</p>
              <p className="text-sm text-gray-500 dark:text-gray-400">Categorias</p>
            </div>
          </div>
        </div>

        {/* Services List */}
        <div className="space-y-4">
          {services.map((service) => (
            <Card 
              key={service.id}
              className={`transition-all duration-200 bg-white dark:bg-gray-800 ${
                service.status === 'available' 
                  ? 'hover:shadow-md cursor-pointer border-gray-200 dark:border-gray-700' 
                  : 'border-gray-200 dark:border-gray-700 opacity-75'
              }`}
              onClick={() => handleServiceAccess(service)}
            >
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <div className={`w-12 h-12 ${service.color} rounded-lg flex items-center justify-center`}>
                      {service.id === 'documentacoes' ? (
                        <FileText className="h-6 w-6 text-white" />
                      ) : service.id === 'gerador-ia' ? (
                        <Brain className="h-6 w-6 text-white" />
                      ) : (
                        <Settings className="h-6 w-6 text-white" />
                      )}
                    </div>
                    <div>
                      <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100">{service.name}</h3>
                      <p className="text-sm text-gray-500 dark:text-gray-400">{service.description}</p>
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-4">
                    <div className="text-right">
                      <Badge 
                        className={
                          service.status === 'available' 
                            ? 'bg-green-100 dark:bg-green-900 text-green-700 dark:text-green-300' 
                            : 'bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-400'
                        }
                      >
                        {service.status === 'available' ? `${service.count} disponíveis` : 'Em breve'}
                      </Badge>
                    </div>
                    <Button
                      variant={service.status === 'available' ? 'default' : 'secondary'}
                      disabled={service.status !== 'available'}
                      className={
                        service.status === 'available'
                          ? 'bg-blue-600 hover:bg-blue-700 text-white dark:bg-blue-700 dark:hover:bg-blue-600'
                          : 'bg-gray-200 dark:bg-gray-700 text-gray-500 dark:text-gray-400 cursor-not-allowed'
                      }
                    >
                      {service.status === 'available' ? 'Acessar' : 'Em breve'}
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Action Buttons */}
        <div className="mt-8 space-y-3">
          <Button 
            variant="outline" 
            className="w-full justify-start"
            onClick={() => setLocation("/repositorios")}
          >
            <FileText className="h-4 w-4 mr-2" />
            Ver Todos os Serviços
          </Button>
          
          <Button 
            variant="outline" 
            className="w-full justify-start"
            onClick={() => setLocation("/historico-servicos")}
          >
            <FileText className="h-4 w-4 mr-2" />
            Histórico de Serviços
          </Button>
          
          <Button 
            variant="outline" 
            className="w-full justify-start"
            onClick={() => setLocation("/repositorios")}
          >
            <Settings className="h-4 w-4 mr-2" />
            Repositórios
          </Button>
        </div>

        {/* Footer */}
        <div className="mt-8 text-center">
          <p className="text-xs text-gray-500 dark:text-gray-400">
            Catálogo em desenvolvimento contínuo • Novos serviços adicionados regularmente
          </p>
        </div>
      </div>
    </div>
  );
}