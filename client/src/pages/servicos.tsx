import { useEffect, useState } from "react";
import { useLocation } from "wouter";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { 
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator
} from "@/components/ui/dropdown-menu";
import { 
  ArrowLeft,
  FileText,
  CreditCard,
  Bot,
  Mail,
  MessageSquare,
  Palette,
  Sparkles,
  Settings,
  LogOut,
  ChevronDown,
  ChevronRight,
  Crown,
  Shield,
  Image,
  Smartphone,
  Globe,
  Database,
  Zap,
  Users,
  BarChart3,
  Lock
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import Logo from "@/components/logo";

interface Admin {
  id: number;
  nome: string;
  email: string;
  creditos: number;
  rank: number;
}

const categorias = [
  {
    id: 'documentacoes',
    nome: 'Documentações',
    descricao: 'Geração de documentos digitais profissionais',
    icone: <FileText className="h-6 w-6" />,
    cor: 'bg-blue-500',
    servicos: [
      {
        nome: 'CNH Digital 2024',
        descricao: 'Carteira Nacional de Habilitação modelo 2024 atualizado',
        disponivel: true,
        creditos: 1,
        rota: '/criar-cnh-2024'
      },
      {
        nome: 'CNH Digital 2022',
        descricao: 'Carteira Nacional de Habilitação modelo clássico',
        disponivel: true,
        creditos: 1,
        rota: '/criar-cnh'
      },
      {
        nome: 'CNH Digital 2025',
        descricao: 'Próxima geração de CNH com recursos avançados',
        disponivel: false,
        creditos: 1
      },
      {
        nome: 'Carteira de Estudante',
        descricao: 'Carteira estudantil digital personalizada',
        disponivel: false,
        creditos: 2
      },
      {
        nome: 'RG Digital',
        descricao: 'Registro Geral digital com QR Code',
        disponivel: false,
        creditos: 1
      },
      {
        nome: 'CPF Digital',
        descricao: 'Cadastro de Pessoa Física em formato digital',
        disponivel: false,
        creditos: 1
      }
    ]
  },
  {
    id: 'gerador-ia',
    nome: 'Gerador IA',
    descricao: 'Ferramentas de inteligência artificial avançadas',
    icone: <Bot className="h-6 w-6" />,
    cor: 'bg-purple-500',
    servicos: [
      {
        nome: 'Gerador de Assinaturas',
        descricao: 'Criação automática de assinaturas personalizadas',
        disponivel: true,
        creditos: 1,
        rota: '/gerar-assinatura'
      },
      {
        nome: 'Gerador de Textos',
        descricao: 'Criação de conteúdo textual com IA',
        disponivel: false,
        creditos: 2
      },
      {
        nome: 'Gerador de Imagens',
        descricao: 'Criação de imagens personalizadas com IA',
        disponivel: false,
        creditos: 3
      },
      {
        nome: 'Assistente Virtual',
        descricao: 'Chatbot inteligente para atendimento',
        disponivel: false,
        creditos: 5
      },
      {
        nome: 'Análise de Documentos',
        descricao: 'Verificação automática de documentos com IA',
        disponivel: false,
        creditos: 2
      }
    ]
  },
  {
    id: 'ferramentas',
    nome: 'Ferramentas',
    descricao: 'Utilitários e ferramentas de produtividade',
    icone: <Settings className="h-6 w-6" />,
    cor: 'bg-green-500',
    servicos: [
      {
        nome: 'Validador de CPF/CNPJ',
        descricao: 'Validação e formatação de documentos',
        disponivel: false,
        creditos: 1
      },
      {
        nome: 'Gerador de QR Code',
        descricao: 'Criação de códigos QR personalizados',
        disponivel: false,
        creditos: 1
      },
      {
        nome: 'Conversor de Formatos',
        descricao: 'Conversão entre diferentes formatos de arquivo',
        disponivel: false,
        creditos: 1
      },
      {
        nome: 'Compressor de Imagens',
        descricao: 'Otimização e compressão de imagens',
        disponivel: false,
        creditos: 1
      },
      {
        nome: 'Editor de PDF',
        descricao: 'Edição e manipulação de arquivos PDF',
        disponivel: false,
        creditos: 2
      },
      {
        nome: 'Calculadora de Preços',
        descricao: 'Calculadora para orçamentos e preços',
        disponivel: false,
        creditos: 1
      }
    ]
  }
];

export default function Servicos() {
  const [, setLocation] = useLocation();
  const [admin, setAdmin] = useState<Admin | null>(null);
  const [expandedCategories, setExpandedCategories] = useState<string[]>([]);
  const { toast } = useToast();

  useEffect(() => {
    const adminData = localStorage.getItem('admin');
    if (adminData) {
      setAdmin(JSON.parse(adminData));
    }
  }, []);

  const handleLogout = () => {
    localStorage.removeItem('admin');
    toast({
      title: "Logout realizado",
      description: "Você foi desconectado com sucesso.",
    });
    setLocation('/login');
  };

  const toggleCategory = (categoryId: string) => {
    setExpandedCategories(prev => 
      prev.includes(categoryId) 
        ? prev.filter(id => id !== categoryId)
        : [...prev, categoryId]
    );
  };

  const handleServiceClick = (servico: any) => {
    if (servico.disponivel && servico.rota) {
      setLocation(servico.rota);
    } else {
      toast({
        title: "Serviço indisponível",
        description: "Este serviço estará disponível em breve.",
        variant: "destructive"
      });
    }
  };

  if (!admin) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 flex items-center justify-center">
        <div className="text-center">
          <p className="text-gray-600 mb-4">Carregando...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 px-6 py-4">
        <div className="flex items-center justify-between max-w-7xl mx-auto">
          <div className="flex items-center gap-4">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setLocation('/dashboard')}
              className="flex items-center gap-2"
            >
              <ArrowLeft className="h-4 w-4" />
              Voltar
            </Button>
            <Logo className="h-8" />
            <h1 className="text-2xl font-bold text-gray-900">Serviços</h1>
          </div>

          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2 px-3 py-2 bg-yellow-50 border border-yellow-200 rounded-lg">
              <Crown className="h-4 w-4 text-yellow-600" />
              <span className="text-sm font-medium text-yellow-800">
                {admin.creditos} créditos
              </span>
            </div>

            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" className="flex items-center gap-2">
                  <Avatar className="h-8 w-8">
                    <AvatarFallback className="bg-blue-100 text-blue-600 text-sm font-medium">
                      {admin.nome.split(' ').map(n => n[0]).join('').toUpperCase()}
                    </AvatarFallback>
                  </Avatar>
                  <ChevronDown className="h-4 w-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56">
                <div className="flex flex-col space-y-1 p-2">
                  <p className="text-sm font-medium leading-none">{admin.nome}</p>
                  <p className="text-xs leading-none text-muted-foreground">{admin.email}</p>
                </div>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={() => setLocation('/dashboard')}>
                  <Settings className="mr-2 h-4 w-4" />
                  Dashboard
                </DropdownMenuItem>
                <DropdownMenuItem onClick={handleLogout}>
                  <LogOut className="mr-2 h-4 w-4" />
                  Sair
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-4xl mx-auto px-6 py-8">
        <Card>
          <CardHeader className="bg-gradient-to-r from-blue-50 to-purple-50 border-b">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-blue-100 rounded-lg">
                <Settings className="h-6 w-6 text-blue-600" />
              </div>
              <div>
                <CardTitle className="text-2xl font-bold text-gray-900">Catálogo de Serviços</CardTitle>
                <CardDescription className="text-gray-600">
                  Ferramentas profissionais para despachantes e soluções gráficas
                </CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent className="space-y-4 p-6">
            {categorias.map((categoria) => {
              const isExpanded = expandedCategories.includes(categoria.id);
              const servicosDisponiveis = categoria.servicos.filter(s => s.disponivel).length;
              
              return (
                <Collapsible key={categoria.id}>
                  <CollapsibleTrigger 
                    className="w-full"
                    onClick={() => toggleCategory(categoria.id)}
                  >
                    <div className="flex items-center gap-4 p-4 hover:bg-gray-50 rounded-lg transition-colors border border-gray-200">
                      <div className={`${categoria.cor} p-3 rounded-lg text-white`}>
                        {categoria.icone}
                      </div>
                      <div className="flex-1 text-left">
                        <h3 className="font-semibold text-gray-900 text-lg">{categoria.nome}</h3>
                        <p className="text-sm text-gray-600">{categoria.descricao}</p>
                      </div>
                      <div className="flex items-center gap-2">
                        <Badge variant="outline" className="text-xs">
                          {servicosDisponiveis > 0 ? `${servicosDisponiveis} disponível${servicosDisponiveis > 1 ? 'is' : ''}` : 'Em breve'}
                        </Badge>
                        {isExpanded ? (
                          <ChevronDown className="h-5 w-5 text-gray-400" />
                        ) : (
                          <ChevronRight className="h-5 w-5 text-gray-400" />
                        )}
                      </div>
                    </div>
                  </CollapsibleTrigger>
                  
                  <CollapsibleContent className="pl-4 pr-4 pb-4">
                    <div className="space-y-3 mt-3">
                      {categoria.servicos.map((servico, index) => (
                        <div 
                          key={index}
                          className={`flex items-center justify-between p-4 rounded-lg border transition-all duration-200 ${
                            servico.disponivel 
                              ? 'bg-white border-green-200 hover:border-green-300 hover:shadow-sm cursor-pointer' 
                              : 'bg-gray-50 border-gray-200 opacity-75'
                          }`}
                          onClick={() => handleServiceClick(servico)}
                        >
                          <div className="flex items-center gap-3">
                            {!servico.disponivel && (
                              <div className="p-1 bg-gray-200 rounded">
                                <Lock className="h-3 w-3 text-gray-500" />
                              </div>
                            )}
                            <div>
                              <h4 className="font-semibold text-gray-900">{servico.nome}</h4>
                              <p className="text-sm text-gray-600">{servico.descricao}</p>
                            </div>
                          </div>
                          <div className="flex items-center gap-3">
                            {servico.disponivel ? (
                              <>
                                <Badge className="bg-green-100 text-green-800 hover:bg-green-100 font-medium">
                                  {servico.creditos} crédito{servico.creditos > 1 ? 's' : ''}
                                </Badge>
                                <Button size="sm" className="bg-green-600 hover:bg-green-700">
                                  Acessar
                                </Button>
                              </>
                            ) : (
                              <Badge variant="secondary" className="bg-gray-200 text-gray-600 font-medium">
                                Em breve
                              </Badge>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  </CollapsibleContent>
                </Collapsible>
              );
            })}
            
            {/* Estatísticas dos Serviços */}
            <div className="pt-6 border-t">
              <div className="grid grid-cols-3 gap-4 text-center">
                <div className="p-3 bg-blue-50 rounded-lg">
                  <div className="text-2xl font-bold text-blue-600">
                    {categorias.reduce((acc, cat) => acc + cat.servicos.filter(s => s.disponivel).length, 0)}
                  </div>
                  <div className="text-xs text-gray-600">Disponíveis</div>
                </div>
                <div className="p-3 bg-orange-50 rounded-lg">
                  <div className="text-2xl font-bold text-orange-600">
                    {categorias.reduce((acc, cat) => acc + cat.servicos.filter(s => !s.disponivel).length, 0)}
                  </div>
                  <div className="text-xs text-gray-600">Em breve</div>
                </div>
                <div className="p-3 bg-purple-50 rounded-lg">
                  <div className="text-2xl font-bold text-purple-600">
                    {categorias.length}
                  </div>
                  <div className="text-xs text-gray-600">Categorias</div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}