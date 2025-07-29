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
  BarChart3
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
    nome: 'Data System',
    descricao: 'CNH Digital & Dev Company',
    avatar: 'DS',
    cor: 'bg-blue-500',
    servicos: [
      {
        nome: 'CNH Digital 2024',
        descricao: 'Carteira Nacional de Habilitação modelo 2024',
        disponivel: true,
        creditos: 1,
        rota: '/criar-cnh-2024'
      },
      {
        nome: 'CNH Digital 2022',
        descricao: 'Carteira Nacional de Habilitação modelo 2022',
        disponivel: true,
        creditos: 1,
        rota: '/criar-cnh'
      },
      {
        nome: 'CNH Digital 2025',
        descricao: 'Novo modelo de CNH 2025 com recursos avançados',
        disponivel: false,
        creditos: 1
      },
      {
        nome: 'Carteira de Estudante',
        descricao: 'Carteira de estudante digital personalizada',
        disponivel: false,
        creditos: 2
      }
    ]
  },
  {
    id: 'streaming',
    nome: 'Netflix',
    descricao: 'Streaming service provider',
    avatar: 'N',
    cor: 'bg-red-500',
    servicos: [
      {
        nome: 'Contas Premium',
        descricao: 'Geração de contas Netflix premium',
        disponivel: false,
        creditos: 10
      },
      {
        nome: 'Profiles Manager',
        descricao: 'Gerenciamento de perfis Netflix',
        disponivel: false,
        creditos: 5
      }
    ]
  },
  {
    id: 'ecommerce',
    nome: 'Amazon',
    descricao: 'E-commerce marketplace',
    avatar: 'A',
    cor: 'bg-orange-500',
    servicos: [
      {
        nome: 'Product Listing',
        descricao: 'Listagem automatizada de produtos',
        disponivel: false,
        creditos: 15
      },
      {
        nome: 'Price Monitor',
        descricao: 'Monitoramento de preços em tempo real',
        disponivel: false,
        creditos: 8
      }
    ]
  },
  {
    id: 'private',
    nome: 'Black Sheep',
    descricao: 'Private car',
    avatar: 'B',
    cor: 'bg-black',
    servicos: [
      {
        nome: 'Ride Booking',
        descricao: 'Sistema de reserva de carros privados',
        disponivel: false,
        creditos: 20
      },
      {
        nome: 'Fleet Management',
        descricao: 'Gerenciamento de frota de veículos',
        disponivel: false,
        creditos: 25
      }
    ]
  },
  {
    id: 'supermarket',
    nome: 'Carrefour',
    descricao: 'Supermarket chain headquarters',
    avatar: 'C',
    cor: 'bg-blue-600',
    servicos: [
      {
        nome: 'Inventory System',
        descricao: 'Sistema de controle de estoque',
        disponivel: false,
        creditos: 12
      },
      {
        nome: 'Loyalty Program',
        descricao: 'Programa de fidelidade para clientes',
        disponivel: false,
        creditos: 8
      }
    ]
  },
  {
    id: 'cosmetics',
    nome: 'Lush Cosmetics',
    descricao: 'Beauty & Cosmetics headquarters',
    avatar: 'L',
    cor: 'bg-pink-500',
    servicos: [
      {
        nome: 'Product Catalog',
        descricao: 'Catálogo digital de produtos de beleza',
        disponivel: false,
        creditos: 10
      },
      {
        nome: 'Virtual Try-On',
        descricao: 'Experimentação virtual de cosméticos',
        disponivel: false,
        creditos: 18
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
          <CardHeader>
            <CardTitle className="text-xl font-semibold">SERVIÇOS</CardTitle>
          </CardHeader>
          <CardContent className="space-y-1">
            {categorias.map((categoria) => {
              const isExpanded = expandedCategories.includes(categoria.id);
              
              return (
                <Collapsible key={categoria.id}>
                  <CollapsibleTrigger 
                    className="w-full"
                    onClick={() => toggleCategory(categoria.id)}
                  >
                    <div className="flex items-center gap-3 p-3 hover:bg-gray-50 rounded-lg transition-colors">
                      <Avatar className={`${categoria.cor} h-10 w-10`}>
                        <AvatarFallback className="text-white font-semibold">
                          {categoria.avatar}
                        </AvatarFallback>
                      </Avatar>
                      <div className="flex-1 text-left">
                        <h3 className="font-semibold text-gray-900">{categoria.nome}</h3>
                        <p className="text-sm text-gray-500">{categoria.descricao}</p>
                      </div>
                      {isExpanded ? (
                        <ChevronDown className="h-4 w-4 text-gray-400" />
                      ) : (
                        <ChevronRight className="h-4 w-4 text-gray-400" />
                      )}
                    </div>
                  </CollapsibleTrigger>
                  
                  <CollapsibleContent className="pl-16 pr-4 pb-2">
                    <div className="space-y-2">
                      {categoria.servicos.map((servico, index) => (
                        <div 
                          key={index}
                          className={`flex items-center justify-between p-3 rounded-lg border transition-colors ${
                            servico.disponivel 
                              ? 'bg-green-50 border-green-200 hover:bg-green-100 cursor-pointer' 
                              : 'bg-gray-50 border-gray-200'
                          }`}
                          onClick={() => handleServiceClick(servico)}
                        >
                          <div>
                            <h4 className="font-medium text-gray-900">{servico.nome}</h4>
                            <p className="text-sm text-gray-600">{servico.descricao}</p>
                          </div>
                          <div className="flex items-center gap-2">
                            {servico.disponivel ? (
                              <Badge className="bg-green-100 text-green-800 hover:bg-green-100">
                                {servico.creditos} crédito{servico.creditos > 1 ? 's' : ''}
                              </Badge>
                            ) : (
                              <Badge variant="secondary" className="bg-gray-100 text-gray-600">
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
            
            {/* Ver Todos os Serviços Button */}
            <div className="pt-4 border-t">
              <Button 
                variant="ghost" 
                className="w-full justify-center text-blue-600 hover:text-blue-700 hover:bg-blue-50"
                onClick={() => toast({
                  title: "Todos os serviços",
                  description: "Visualização expandida em desenvolvimento."
                })}
              >
                🔗 Ver Todos os Serviços
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}