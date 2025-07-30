import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { ArrowLeft, Search, Lock, Download, FileText, Star } from "lucide-react";
import Logo from "@/components/logo";
import { getQueryFn } from "@/lib/queryClient";

interface Admin {
  id: number;
  nome: string;
  email: string;
  creditos: number;
  cargo: string;
}

interface AccessValidation {
  hasAccess: boolean;
  message: string;
}

interface Repository {
  id: number;
  nome: string;
  descricao: string;
  categoria: string;
  preco: number;
  avaliacoes: number;
  tags: string[];
}

export default function Repositorios() {
  const [admin, setAdmin] = useState<Admin | null>(null);
  const [, setLocation] = useLocation();
  const [searchTerm, setSearchTerm] = useState("");

  useEffect(() => {
    const storedAdmin = localStorage.getItem('admin');
    if (!storedAdmin) {
      setLocation("/login");
      return;
    }
    setAdmin(JSON.parse(storedAdmin));
  }, [setLocation]);

  // Validate access with server verification
  const { data: accessValidation, isLoading: validatingAccess } = useQuery<AccessValidation>({
    queryKey: [`/api/admin/validate-access/${admin?.id}`],
    queryFn: getQueryFn({ on401: "returnNull" }),
    enabled: !!admin?.id,
    retry: 1,
    refetchOnMount: true,
    refetchInterval: 2000,
    refetchIntervalInBackground: true
  });

  // Show loading while validating access
  if (!admin || validatingAccess) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <Logo className="h-12 w-12 mx-auto mb-4 animate-spin" />
          <p className="text-gray-600">Validating access...</p>
        </div>
      </div>
    );
  }

  // Show access denied if validation fails
  if (accessValidation && !accessValidation.hasAccess) {
    return (
      <div className="min-h-screen bg-gray-50">
        <div className="bg-white shadow-sm border-b">
          <div className="max-w-7xl mx-auto px-6 py-4">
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
                <h1 className="text-xl font-bold text-gray-900">Acesso Negado</h1>
              </div>
            </div>
          </div>
        </div>

        <div className="max-w-4xl mx-auto px-6 py-12">
          <div className="text-center mb-8">
            <div className="mx-auto w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mb-4">
              <Lock className="h-8 w-8 text-red-600" />
            </div>
            <h2 className="text-2xl font-bold text-gray-900 mb-4">
              Acesso aos Repositórios Negado
            </h2>
            <p className="text-gray-600 mb-8">
              {accessValidation?.message || 'Você não tem permissão para acessar esta área'}
            </p>
          </div>

          <Card className="max-w-md mx-auto">
            <CardContent className="p-6 text-center">
              <h3 className="font-semibold text-gray-900 mb-2">Como obter acesso?</h3>
              <p className="text-sm text-gray-600 mb-4">
                Para acessar os repositórios, você precisa ter créditos disponíveis em sua conta.
              </p>
              <Button 
                onClick={() => setLocation('/creditos')}
                className="w-full"
              >
                Comprar Créditos
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  // Mock repository data for demonstration
  const repositories: Repository[] = [
    {
      id: 1,
      nome: "CNH Digital Premium",
      descricao: "Template premium para carteira de motorista digital com validação completa",
      categoria: "CNH",
      preco: 15,
      avaliacoes: 4.9,
      tags: ["Premium", "Validação", "QR Code"]
    },
    {
      id: 2,
      nome: "RG Nacional",
      descricao: "Modelo atualizado do RG seguindo padrões nacionais",
      categoria: "RG",
      preco: 10,
      avaliacoes: 4.7,
      tags: ["Oficial", "Biometria", "Seguro"]
    },
    {
      id: 3,
      nome: "CPF Validado",
      descricao: "Template de CPF com verificação automática",
      categoria: "CPF",
      preco: 8,
      avaliacoes: 4.8,
      tags: ["Automático", "Validação", "Rápido"]
    }
  ];

  const filteredRepos = repositories.filter(repo =>
    repo.nome.toLowerCase().includes(searchTerm.toLowerCase()) ||
    repo.categoria.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-6 py-4">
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
              <h1 className="text-xl font-bold text-gray-900">Repositórios</h1>
            </div>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-7xl mx-auto px-6 py-8">
        {/* Search and Filters */}
        <div className="mb-8">
          <div className="flex flex-col sm:flex-row gap-4 mb-6">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
              <Input
                placeholder="Buscar repositórios..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
          </div>

          <div className="flex items-center justify-between">
            <p className="text-sm text-gray-600">
              {filteredRepos.length} repositório(s) disponível(is)
            </p>
            <div className="flex items-center gap-2">
              <span className="text-sm text-gray-600">Seus créditos:</span>
              <Badge variant="secondary" className="bg-green-100 text-green-700">
                {admin.creditos}
              </Badge>
            </div>
          </div>
        </div>

        {/* Repository Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredRepos.map((repo) => (
            <Card key={repo.id} className="hover:shadow-lg transition-shadow">
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div>
                    <CardTitle className="text-lg">{repo.nome}</CardTitle>
                    <Badge variant="outline" className="mt-1">
                      {repo.categoria}
                    </Badge>
                  </div>
                  <div className="flex items-center gap-1">
                    <Star className="h-4 w-4 text-yellow-400 fill-current" />
                    <span className="text-sm text-gray-600">{repo.avaliacoes}</span>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <CardDescription className="mb-4">
                  {repo.descricao}
                </CardDescription>
                
                <div className="flex flex-wrap gap-1 mb-4">
                  {repo.tags.map((tag) => (
                    <Badge key={tag} variant="secondary" className="text-xs">
                      {tag}
                    </Badge>
                  ))}
                </div>

                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="text-lg font-bold text-blue-600">
                      {repo.preco} créditos
                    </span>
                  </div>
                  <Button
                    size="sm"
                    disabled={admin.creditos < repo.preco}
                    className="gap-2"
                  >
                    <Download className="h-4 w-4" />
                    {admin.creditos >= repo.preco ? 'Baixar' : 'Sem créditos'}
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {filteredRepos.length === 0 && (
          <div className="text-center py-12">
            <FileText className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">
              Nenhum repositório encontrado
            </h3>
            <p className="text-gray-600">
              Tente ajustar seus filtros de busca
            </p>
          </div>
        )}
      </div>
    </div>
  );
}