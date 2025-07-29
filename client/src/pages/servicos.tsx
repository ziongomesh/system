import { useEffect, useState } from "react";
import { useLocation } from "wouter";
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
  Crown,
  Shield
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

const servicos = {
  documentacoes: [
    {
      id: 1,
      nome: "CNH DIGITAL (2022)",
      descricao: "Geração de Carteira Nacional de Habilitação modelo 2022",
      icone: <FileText className="h-6 w-6" />,
      cor: "bg-blue-500",
      disponivel: true,
      creditos: 1
    },
    {
      id: 2,
      nome: "CNH DIGITAL (2024)",
      descricao: "Carteira Nacional de Habilitação modelo 2024 atualizado",
      icone: <FileText className="h-6 w-6" />,
      cor: "bg-green-500",
      disponivel: true,
      creditos: 1
    },
    {
      id: 3,
      nome: "CNH DIGITAL (2025)",
      descricao: "Novo modelo de CNH 2025 com recursos avançados",
      icone: <FileText className="h-6 w-6" />,
      cor: "bg-purple-500",
      disponivel: false,
      creditos: 1
    },
    {
      id: 4,
      nome: "CART ESTUDANTE",
      descricao: "Carteira de Estudante digital personalizada",
      icone: <CreditCard className="h-6 w-6" />,
      cor: "bg-orange-500",
      disponivel: false,
      creditos: 1
    }
  ],
  graficas: [
    {
      id: 5,
      nome: "Documentação Gráfica",
      descricao: "Criação de documentos gráficos personalizados",
      icone: <Palette className="h-6 w-6" />,
      cor: "bg-pink-500",
      disponivel: false,
      creditos: 2
    },
    {
      id: 6,
      nome: "Gerador de Bico por IA",
      descricao: "Geração automática de assinaturas usando inteligência artificial",
      icone: <Sparkles className="h-6 w-6" />,
      cor: "bg-indigo-500",
      disponivel: true,
      creditos: 1
    }
  ],
  ferramentas: [
    {
      id: 7,
      nome: "Bot SMS",
      descricao: "Automação de envio de mensagens SMS",
      icone: <MessageSquare className="h-6 w-6" />,
      cor: "bg-cyan-500",
      disponivel: false,
      creditos: 3
    },
    {
      id: 8,
      nome: "Bot Email",
      descricao: "Sistema automatizado de envio de emails",
      icone: <Mail className="h-6 w-6" />,
      cor: "bg-red-500",
      disponivel: false,
      creditos: 2
    }
  ]
};

export default function Servicos() {
  const [admin, setAdmin] = useState<Admin | null>(null);
  const [, setLocation] = useLocation();
  const { toast } = useToast();

  useEffect(() => {
    const storedAdmin = localStorage.getItem('admin');
    if (storedAdmin) {
      setAdmin(JSON.parse(storedAdmin));
    } else {
      setLocation('/login');
    }
  }, [setLocation]);

  const handleLogout = () => {
    localStorage.removeItem('admin');
    toast({
      title: "Logout realizado",
      description: "Você foi desconectado com sucesso",
    });
    setLocation('/login');
  };

  const handleServicoClick = (servico: any) => {
    if (!servico.disponivel) {
      toast({
        title: "Serviço indisponível",
        description: "Este serviço estará disponível em breve",
        variant: "destructive",
      });
      return;
    }

    if (servico.nome === "CNH DIGITAL (2024)") {
      setLocation('/criar-cnh-2024');
    } else if (servico.nome === "Gerador de Bico por IA") {
      toast({
        title: "Recurso integrado",
        description: "Este recurso está disponível na criação de CNH",
      });
    } else {
      toast({
        title: "Em desenvolvimento",
        description: "Este serviço estará disponível em breve",
      });
    }
  };

  if (!admin) return null;

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-gray-900 dark:to-gray-800">
      {/* Header */}
      <div className="bg-white dark:bg-gray-800 shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center space-x-4">
              <Button 
                variant="ghost" 
                size="sm"
                onClick={() => setLocation("/dashboard")}
              >
                <ArrowLeft className="h-4 w-4 mr-2" />
                Voltar ao Dashboard
              </Button>
              <Logo size={24} />
              <div className="flex items-center space-x-2">
                <Settings className="h-6 w-6 text-blue-600" />
                <h1 className="text-xl font-bold text-gray-900 dark:text-white">
                  Serviços Disponíveis
                </h1>
              </div>
            </div>
            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-2">
                <span className="text-sm text-gray-600 dark:text-gray-400">
                  Créditos: {admin.creditos}
                </span>
              </div>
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
        {/* Page Header */}
        <div className="text-center mb-8">
          <h2 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
            🛠️ Catálogo de Serviços
          </h2>
          <p className="text-gray-600 dark:text-gray-400">
            Explore todos os serviços disponíveis na plataforma
          </p>
        </div>

        {/* Documentações */}
        <div className="mb-12">
          <div className="flex items-center space-x-2 mb-6">
            <FileText className="h-6 w-6 text-blue-600" />
            <h3 className="text-2xl font-bold text-gray-900 dark:text-white">Documentações</h3>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {servicos.documentacoes.map((servico) => (
              <Card 
                key={servico.id}
                className={`cursor-pointer transition-all hover:shadow-lg ${
                  servico.disponivel ? 'hover:scale-105' : 'opacity-60'
                }`}
                onClick={() => handleServicoClick(servico)}
              >
                <CardHeader className="text-center pb-4">
                  <div className={`w-16 h-16 ${servico.cor} rounded-full flex items-center justify-center mx-auto mb-4 text-white`}>
                    {servico.icone}
                  </div>
                  <CardTitle className="text-lg">{servico.nome}</CardTitle>
                  <CardDescription className="text-sm">
                    {servico.descricao}
                  </CardDescription>
                </CardHeader>
                <CardContent className="text-center">
                  <div className="flex items-center justify-between">
                    <Badge variant={servico.disponivel ? "default" : "secondary"}>
                      {servico.disponivel ? "Disponível" : "Em Breve"}
                    </Badge>
                    <span className="text-sm font-medium text-gray-600">
                      {servico.creditos} crédito{servico.creditos > 1 ? 's' : ''}
                    </span>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>

        {/* Documentação Gráfica */}
        <div className="mb-12">
          <div className="flex items-center space-x-2 mb-6">
            <Palette className="h-6 w-6 text-pink-600" />
            <h3 className="text-2xl font-bold text-gray-900 dark:text-white">Documentação Gráfica</h3>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {servicos.graficas.map((servico) => (
              <Card 
                key={servico.id}
                className={`cursor-pointer transition-all hover:shadow-lg ${
                  servico.disponivel ? 'hover:scale-105' : 'opacity-60'
                }`}
                onClick={() => handleServicoClick(servico)}
              >
                <CardHeader className="text-center pb-4">
                  <div className={`w-16 h-16 ${servico.cor} rounded-full flex items-center justify-center mx-auto mb-4 text-white`}>
                    {servico.icone}
                  </div>
                  <CardTitle className="text-lg">{servico.nome}</CardTitle>
                  <CardDescription className="text-sm">
                    {servico.descricao}
                  </CardDescription>
                </CardHeader>
                <CardContent className="text-center">
                  <div className="flex items-center justify-between">
                    <Badge variant={servico.disponivel ? "default" : "secondary"}>
                      {servico.disponivel ? "Disponível" : "Em Breve"}
                    </Badge>
                    <span className="text-sm font-medium text-gray-600">
                      {servico.creditos} crédito{servico.creditos > 1 ? 's' : ''}
                    </span>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>

        {/* Ferramentas */}
        <div className="mb-12">
          <div className="flex items-center space-x-2 mb-6">
            <Bot className="h-6 w-6 text-cyan-600" />
            <h3 className="text-2xl font-bold text-gray-900 dark:text-white">Ferramentas</h3>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {servicos.ferramentas.map((servico) => (
              <Card 
                key={servico.id}
                className={`cursor-pointer transition-all hover:shadow-lg ${
                  servico.disponivel ? 'hover:scale-105' : 'opacity-60'
                }`}
                onClick={() => handleServicoClick(servico)}
              >
                <CardHeader className="text-center pb-4">
                  <div className={`w-16 h-16 ${servico.cor} rounded-full flex items-center justify-center mx-auto mb-4 text-white`}>
                    {servico.icone}
                  </div>
                  <CardTitle className="text-lg">{servico.nome}</CardTitle>
                  <CardDescription className="text-sm">
                    {servico.descricao}
                  </CardDescription>
                </CardHeader>
                <CardContent className="text-center">
                  <div className="flex items-center justify-between">
                    <Badge variant={servico.disponivel ? "default" : "secondary"}>
                      {servico.disponivel ? "Disponível" : "Em Breve"}
                    </Badge>
                    <span className="text-sm font-medium text-gray-600">
                      {servico.creditos} crédito{servico.creditos > 1 ? 's' : ''}
                    </span>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>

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