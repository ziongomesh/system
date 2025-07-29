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
  Star
} from "lucide-react";
import Logo from "@/components/logo";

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
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-blue-50">
      {/* Header */}
      <div className="bg-white shadow-sm border-b">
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
                <Logo className="h-8 w-8" />
                <div>
                  <h1 className="text-2xl font-bold text-gray-900">Repositórios</h1>
                  <p className="text-sm text-gray-600">Catálogo de aplicações disponíveis</p>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <Badge variant="outline" className="text-green-700 border-green-200 bg-green-50">
                {admin?.creditos || 0} créditos
              </Badge>
              <div className="text-right">
                <p className="text-sm font-medium text-gray-900">{admin?.nome}</p>
                <p className="text-xs text-gray-500">Administrador</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-7xl mx-auto px-6 py-8">
        {/* Statistics Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-green-100 rounded-lg">
                  <Download className="h-5 w-5 text-green-600" />
                </div>
                <div>
                  <p className="text-2xl font-bold text-gray-900">{availableRepos}</p>
                  <p className="text-sm text-gray-500">Disponíveis</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-orange-100 rounded-lg">
                  <Lock className="h-5 w-5 text-orange-600" />
                </div>
                <div>
                  <p className="text-2xl font-bold text-gray-900">{comingSoonRepos}</p>
                  <p className="text-sm text-gray-500">Em breve</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-blue-100 rounded-lg">
                  <GitBranch className="h-5 w-5 text-blue-600" />
                </div>
                <div>
                  <p className="text-2xl font-bold text-gray-900">{repositories.length}</p>
                  <p className="text-sm text-gray-500">Total de Apps</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-purple-100 rounded-lg">
                  <Star className="h-5 w-5 text-purple-600" />
                </div>
                <div>
                  <p className="text-2xl font-bold text-gray-900">
                    {repositories.reduce((acc, repo) => acc + repo.stars, 0)}
                  </p>
                  <p className="text-sm text-gray-500">Stars Total</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Repositories Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2 gap-6">
          {repositories.map((repo) => (
            <Card 
              key={repo.id}
              className={`transition-all duration-200 hover:shadow-lg ${
                repo.status === 'available' 
                  ? 'border-green-200 hover:border-green-300 cursor-pointer' 
                  : 'border-gray-200 opacity-75'
              }`}
              onClick={() => handleRepositoryAccess(repo)}
            >
              <CardHeader className="pb-4">
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-3">
                    <div className={`p-3 rounded-lg ${
                      repo.status === 'available' ? 'bg-green-100' : 'bg-gray-100'
                    }`}>
                      {repo.status === 'available' ? (
                        <FileText className={`h-6 w-6 ${
                          repo.status === 'available' ? 'text-green-600' : 'text-gray-500'
                        }`} />
                      ) : (
                        <Lock className="h-6 w-6 text-gray-500" />
                      )}
                    </div>
                    <div>
                      <CardTitle className="text-lg font-semibold">{repo.name}</CardTitle>
                      <CardDescription className="text-sm">{repo.category}</CardDescription>
                    </div>
                  </div>
                  
                  <div className="flex flex-col items-end gap-2">
                    <Badge 
                      className={
                        repo.status === 'available' 
                          ? 'bg-green-100 text-green-800 hover:bg-green-100' 
                          : 'bg-gray-100 text-gray-600'
                      }
                    >
                      {repo.status === 'available' ? 'Disponível' : 'Em breve'}
                    </Badge>
                    <span className="text-xs text-gray-500">{repo.version}</span>
                  </div>
                </div>
              </CardHeader>

              <CardContent className="pt-0">
                <p className="text-gray-600 text-sm mb-4">
                  {repo.description}
                </p>

                {/* Features */}
                <div className="mb-4">
                  <h4 className="text-sm font-medium text-gray-900 mb-2">Recursos:</h4>
                  <div className="grid grid-cols-1 gap-1">
                    {repo.features.slice(0, 3).map((feature, index) => (
                      <div key={index} className="flex items-center gap-2">
                        <div className="w-1 h-1 bg-blue-500 rounded-full" />
                        <span className="text-xs text-gray-600">{feature}</span>
                      </div>
                    ))}
                    {repo.features.length > 3 && (
                      <span className="text-xs text-gray-500 ml-3">
                        +{repo.features.length - 3} recursos adicionais
                      </span>
                    )}
                  </div>
                </div>

                {/* Stats */}
                <div className="flex items-center justify-between text-xs text-gray-500 mb-4">
                  <div className="flex items-center gap-4">
                    <span className="flex items-center gap-1">
                      <Download className="h-3 w-3" />
                      {repo.downloads.toLocaleString()}
                    </span>
                    <span className="flex items-center gap-1">
                      <Star className="h-3 w-3" />
                      {repo.stars}
                    </span>
                  </div>
                  <span>Atualizado: {repo.lastUpdate}</span>
                </div>

                {/* Action Button */}
                <Button
                  className={`w-full ${
                    repo.status === 'available'
                      ? 'bg-green-600 hover:bg-green-700 text-white'
                      : 'bg-gray-200 text-gray-500 cursor-not-allowed'
                  }`}
                  disabled={repo.status !== 'available'}
                >
                  {repo.status === 'available' ? (
                    <>
                      <Eye className="h-4 w-4 mr-2" />
                      Acessar Aplicação
                    </>
                  ) : (
                    <>
                      <Lock className="h-4 w-4 mr-2" />
                      Em Breve
                    </>
                  )}
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Footer Info */}
        <div className="mt-12 text-center">
          <Card className="bg-blue-50 border-blue-200">
            <CardContent className="p-6">
              <div className="flex items-center justify-center gap-3 mb-4">
                <Settings className="h-6 w-6 text-blue-600" />
                <h3 className="text-lg font-semibold text-blue-900">
                  Desenvolvimento Contínuo
                </h3>
              </div>
              <p className="text-blue-700 text-sm max-w-2xl mx-auto">
                Nossos repositórios estão em constante evolução. Novos recursos e aplicações 
                são adicionados regularmente para atender às necessidades dos despachantes e 
                profissionais de soluções gráficas.
              </p>
              <div className="flex items-center justify-center gap-6 mt-4 text-xs text-blue-600">
                <span>✓ Atualizações automáticas</span>
                <span>✓ Suporte técnico dedicado</span>
                <span>✓ Novos recursos mensais</span>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}