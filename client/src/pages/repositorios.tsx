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
      id: 'cnh-2024',
      name: 'CNH Digital 2024',
      description: 'Carteira Nacional de Habilitação modelo 2024 com recursos avançados e design atualizado',
      version: 'v2.1.0',
      status: 'available',
      route: '/criar-cnh-2024',
      category: 'Documentação Oficial',
      lastUpdate: '29 Jul 2025',
      downloads: 1247,
      stars: 98,
      features: [
        'Geração de matrizes em alta qualidade',
        'QR Code único integrado',
        'Editor visual interativo',
        'Fonte personalizada oficial',
        'Validação de dados completa',
        'Export em PDF e PNG'
      ]
    },
    {
      id: 'cnh-2022',
      name: 'CNH Digital 2022',
      description: 'Versão clássica da Carteira Nacional de Habilitação com layout tradicional',
      version: 'v1.8.5',
      status: 'coming-soon',
      category: 'Documentação Oficial',
      lastUpdate: '15 Jul 2025',
      downloads: 892,
      stars: 76,
      features: [
        'Layout tradicional CNH',
        'Compatibilidade total',
        'Processamento rápido',
        'Múltiplos formatos',
        'Sistema de validação',
        'Backup automático'
      ]
    },
    {
      id: 'cnh-2025',
      name: 'CNH Digital 2025',
      description: 'Próxima geração da CNH com tecnologia avançada e recursos inovadores',
      version: 'v3.0.0-beta',
      status: 'coming-soon',
      category: 'Documentação Oficial',
      lastUpdate: 'Em desenvolvimento',
      downloads: 0,
      stars: 124,
      features: [
        'Design completamente renovado',
        'Inteligência artificial integrada',
        'Verificação biométrica',
        'Blockchain para autenticidade',
        'APIs de terceiros',
        'Cloud sync automático'
      ]
    },
    {
      id: 'carteira-estudante',
      name: 'Carteira de Estudante',
      description: 'Carteira estudantil digital personalizada com validação institucional',
      version: 'v1.2.0',
      status: 'coming-soon',
      category: 'Documentação Educacional',
      lastUpdate: 'Em desenvolvimento',
      downloads: 0,
      stars: 43,
      features: [
        'Validação institucional',
        'Design personalizável',
        'QR Code de verificação',
        'Integração com universidades',
        'Múltiplos templates',
        'Sistema anti-fraude'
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
            <p className="text-lg font-bold text-green-600 dark:text-green-400">{availableRepos}</p>
            <p className="text-xs text-gray-500 dark:text-gray-400">Disponível</p>
          </div>
          <div className="text-center">
            <p className="text-lg font-bold text-orange-600 dark:text-orange-400">{comingSoonRepos}</p>
            <p className="text-xs text-gray-500 dark:text-gray-400">Em breve</p>
          </div>
          <div className="text-center">
            <p className="text-lg font-bold text-blue-600 dark:text-blue-400">{repositories.length}</p>
            <p className="text-xs text-gray-500 dark:text-gray-400">Total</p>
          </div>
        </div>

        {/* Repositories List */}
        <div className="space-y-3">
          {repositories.map((repo) => (
            <Card 
              key={repo.id}
              className={`transition-all duration-200 bg-white dark:bg-gray-800 ${
                repo.status === 'available' 
                  ? 'border-green-200 dark:border-green-800 hover:border-green-300 dark:hover:border-green-700 hover:shadow-sm cursor-pointer' 
                  : 'border-gray-200 dark:border-gray-700 opacity-70'
              }`}
              onClick={() => handleRepositoryAccess(repo)}
            >
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className={`p-2 rounded ${
                      repo.status === 'available' ? 'bg-green-100 dark:bg-green-900' : 'bg-gray-100 dark:bg-gray-700'
                    }`}>
                      {repo.status === 'available' ? (
                        <FileText className="h-4 w-4 text-green-600 dark:text-green-400" />
                      ) : (
                        <Lock className="h-4 w-4 text-gray-500 dark:text-gray-400" />
                      )}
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
                            ? 'bg-green-100 dark:bg-green-900 text-green-700 dark:text-green-300 text-xs' 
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
                          ? 'bg-green-600 hover:bg-green-700 text-white dark:bg-green-700 dark:hover:bg-green-600'
                          : 'bg-gray-200 dark:bg-gray-700 text-gray-500 dark:text-gray-400 cursor-not-allowed'
                      }
                    >
                      {repo.status === 'available' ? 'Acessar' : 'Bloqueado'}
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