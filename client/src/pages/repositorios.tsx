import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { 
  ArrowLeft,
  FileText,
  Lock,
  Download,
  Eye,
  Calendar,
  Settings,
  Users,
  GitBranch,
  Star,
  Sun,
  Moon
} from "lucide-react";
import Logo from "@/components/logo";
import { useTheme } from "@/components/theme-provider";

interface Repository {
  id: string;
  name: string;
  description: string;
  version: string;
  status: 'available' | 'coming-soon';
  route?: string;
  features: string[];
  lastUpdate: string;
  downloads: number;
  stars: number;
  category: string;
}

export default function Repositorios() {
  const [, setLocation] = useLocation();
  const [admin, setAdmin] = useState<any>(null);
  const { theme, toggleTheme } = useTheme();

  useEffect(() => {
    document.title = "Repositórios - Data System";
    
    const storedAdmin = localStorage.getItem('admin');
    if (storedAdmin) {
      setAdmin(JSON.parse(storedAdmin));
    }
  }, []);

  const repositories: Repository[] = [
    {
      id: 'data-system',
      name: 'Data System',
      description: 'CNH Digital & Dev Company',
      version: 'v2.1.0',
      status: 'available',
      route: '/criar-cnh-2024',
      category: 'Documentação Digital',
      lastUpdate: '29 Jul 2025',
      downloads: 1247,
      stars: 98,
      features: [
        'Geração de CNH 2024',
        'Editor visual avançado',
        'QR Code integrado',
        'Export PDF/PNG',
        'Validação completa',
        'Fonte personalizada'
      ]
    },
    {
      id: 'netflix',
      name: 'Netflix',
      description: 'Streaming service provider',
      version: 'v1.8.5',
      status: 'coming-soon',
      category: 'Entretenimento Digital',
      lastUpdate: 'Em breve',
      downloads: 892,
      stars: 76,
      features: [
        'Contas premium',
        'Streaming 4K',
        'Múltiplos perfis',
        'Download offline',
        'Catálogo global',
        'Suporte multiplataforma'
      ]
    },
    {
      id: 'amazon',
      name: 'Amazon',
      description: 'E-commerce marketplace',
      version: 'v3.0.0',
      status: 'coming-soon',
      category: 'E-commerce',
      lastUpdate: 'Em breve',
      downloads: 1543,
      stars: 124,
      features: [
        'Marketplace completo',
        'Prime delivery',
        'AWS integration',
        'Global shipping',
        'Secure payments',
        'Review system'
      ]
    },
    {
      id: 'black-sheep',
      name: 'Black Sheep',
      description: 'Private car',
      version: 'v1.2.0',
      status: 'coming-soon',
      category: 'Transporte Privado',
      lastUpdate: 'Em desenvolvimento',
      downloads: 234,
      stars: 43,
      features: [
        'Carros executivos',
        'Motoristas profissionais',
        'Reserva antecipada',
        'Pagamento integrado',
        'Tracking em tempo real',
        'Suporte 24/7'
      ]
    },
    {
      id: 'carrefour',
      name: 'Carrefour',
      description: 'Supermarket chain headquarters',
      version: 'v2.5.0',
      status: 'coming-soon',
      category: 'Varejo & Supermercados',
      lastUpdate: 'Em desenvolvimento',
      downloads: 567,
      stars: 89,
      features: [
        'Sistema de vendas',
        'Gestão de estoque',
        'Programa fidelidade',
        'Delivery integrado',
        'Pagamentos digitais',
        'Analytics avançado'
      ]
    },
    {
      id: 'lush-cosmetics',
      name: 'Lush Cosmetics',
      description: 'Beauty & Cosmetics headquarters',
      version: 'v1.7.0',
      status: 'coming-soon',
      category: 'Beleza & Cosméticos',
      lastUpdate: 'Em desenvolvimento',
      downloads: 345,
      stars: 67,
      features: [
        'Catálogo de produtos',
        'Ingredients naturais',
        'Skincare personalizado',
        'Sustainability tracking',
        'Beauty consultancy',
        'Recipe creator'
      ]
    }
  ];

  const handleRepositoryAccess = (repo: Repository) => {
    if (repo.status === 'available' && repo.route) {
      setLocation(repo.route);
    } else {
      // Show coming soon message
      console.log(`${repo.name} em breve`);
    }
  };

  const availableRepos = repositories.filter(r => r.status === 'available').length;
  const comingSoonRepos = repositories.filter(r => r.status === 'coming-soon').length;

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
                className="hover:bg-gray-100"
              >
                <ArrowLeft className="h-4 w-4 mr-2" />
                Voltar
              </Button>
              
              <div className="flex items-center gap-3">
                <Logo className="h-6 w-6" />
                <h1 className="text-xl font-bold text-gray-900 dark:text-gray-100">Repositórios</h1>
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
        {/* Quick Stats */}
        <div className="flex items-center justify-center gap-8 mb-6">
          <div className="text-center">
            <p className="text-lg font-bold text-blue-600 dark:text-blue-400">{availableRepos}</p>
            <p className="text-xs text-gray-500 dark:text-gray-400">Disponível</p>
          </div>
          <div className="text-center">
            <p className="text-lg font-bold text-orange-600 dark:text-orange-400">{comingSoonRepos}</p>
            <p className="text-xs text-gray-500 dark:text-gray-400">Em breve</p>
          </div>
          <div className="text-center">
            <p className="text-lg font-bold text-purple-600 dark:text-purple-400">{repositories.length}</p>
            <p className="text-xs text-gray-500 dark:text-gray-400">Categorias</p>
          </div>
        </div>

        {/* Repositories List */}
        <div className="space-y-3">
          {repositories.map((repo) => (
            <Card 
              key={repo.id}
              className={`transition-all duration-200 bg-white dark:bg-gray-800 border-l-4 ${
                repo.status === 'available' 
                  ? 'border-l-blue-500 hover:shadow-sm cursor-pointer border-gray-200 dark:border-gray-700' 
                  : 'border-l-gray-300 dark:border-l-gray-600 border-gray-200 dark:border-gray-700 opacity-70'
              }`}
              onClick={() => handleRepositoryAccess(repo)}
            >
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className={`w-10 h-10 rounded-full flex items-center justify-center text-white font-bold text-sm ${
                      repo.id === 'data-system' ? 'bg-blue-500' :
                      repo.id === 'netflix' ? 'bg-red-500' :
                      repo.id === 'amazon' ? 'bg-orange-500' :
                      repo.id === 'black-sheep' ? 'bg-black' :
                      repo.id === 'carrefour' ? 'bg-blue-600' :
                      repo.id === 'lush-cosmetics' ? 'bg-pink-500' : 'bg-gray-500'
                    }`}>
                      {repo.id === 'data-system' ? 'DS' :
                       repo.id === 'netflix' ? 'N' :
                       repo.id === 'amazon' ? 'A' :
                       repo.id === 'black-sheep' ? 'B' :
                       repo.id === 'carrefour' ? 'C' :
                       repo.id === 'lush-cosmetics' ? 'L' : '?'}
                    </div>
                    <div>
                      <h3 className="font-semibold text-gray-900 dark:text-gray-100">{repo.name}</h3>
                      <p className="text-xs text-gray-500 dark:text-gray-400">{repo.description}</p>
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-3">
                    <div className="text-right">
                      <Badge 
                        size="sm"
                        className={
                          repo.status === 'available' 
                            ? 'bg-blue-100 dark:bg-blue-900 text-blue-700 dark:text-blue-300 text-xs' 
                            : 'bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-400 text-xs'
                        }
                      >
                        {repo.status === 'available' ? 'Disponível' : 'Em breve'}
                      </Badge>
                      <p className="text-xs text-gray-400 dark:text-gray-500 mt-1">{repo.version}</p>
                    </div>
                    <Button
                      size="sm"
                      variant={repo.status === 'available' ? 'default' : 'secondary'}
                      disabled={repo.status !== 'available'}
                      className={
                        repo.status === 'available'
                          ? 'bg-blue-600 hover:bg-blue-700 text-white dark:bg-blue-700 dark:hover:bg-blue-600'
                          : 'bg-gray-200 dark:bg-gray-700 text-gray-500 dark:text-gray-400 cursor-not-allowed'
                      }
                    >
                      {repo.status === 'available' ? 'Acessar' : 'Em breve'}
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Footer */}
        <div className="mt-8 text-center">
          <p className="text-xs text-gray-500 dark:text-gray-400">
            Repositórios em desenvolvimento contínuo • Atualizações regulares
          </p>
        </div>
      </div>
    </div>
  );
}