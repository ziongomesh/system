import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ArrowLeft, GraduationCap, User, Calendar, School, FileText, Eye, Edit, Trash2, Search, Filter, Download, MoreVertical, Clock, Hash, BookOpen, Mail, Phone, MapPin, Shield, KeyRound, EyeOff } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { Input } from "@/components/ui/input";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu";
import Logo from "@/components/logo";

interface CarteiraEstudante {
  id: number;
  nome: string;
  cpf: string;
  rg: string;
  dataNascimento: string;
  faculdade: string;
  graduacao: string;
  senha: string;
  perfilImagem?: string;
  createdAt: string;
}

export default function HistoricoCarteiraEstudante() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [searchTerm, setSearchTerm] = useState("");
  const [showPasswords, setShowPasswords] = useState<{[key: number]: boolean}>({});
  const [admin, setAdmin] = useState(() => {
    const storedAdmin = localStorage.getItem('admin');
    return storedAdmin ? JSON.parse(storedAdmin) : null;
  });

  useEffect(() => {
    document.title = "Histórico - Carteira Estudantil | Data Sistemas";
  }, []);

  // Toggle para mostrar/ocultar senha específica
  const togglePasswordVisibility = (id: number) => {
    setShowPasswords(prev => ({
      ...prev,
      [id]: !prev[id]
    }));
  };

  // Mutation para exclusão
  const deleteMutation = useMutation({
    mutationFn: async (carteiraId: number) => {
      const response = await fetch(`/api/carteira-estudante/${carteiraId}`, {
        method: 'DELETE',
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        throw new Error(`Erro ao excluir: ${response.status}`);
      }
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/carteira-estudante', admin?.id] });
      toast({
        title: "✅ Excluído com sucesso!",
        description: "Carteira de estudante foi removida do sistema.",
        className: "bg-gradient-to-r from-emerald-500 to-teal-600 text-white border-0",
      });
    },
    onError: (error) => {
      console.error('Erro ao excluir carteira de estudante:', error);
      toast({
        title: "Erro",
        description: "Erro ao excluir carteira de estudante. Tente novamente.",
        variant: "destructive",
      });
    }
  });

  const { data: carteiras = [], isLoading, error } = useQuery<CarteiraEstudante[]>({
    queryKey: ['/api/carteira-estudante', admin?.id],
    queryFn: () => fetch(`/api/carteira-estudante/${admin?.id}`, {
      credentials: 'include',
      headers: {
        'Content-Type': 'application/json',
      }
    }).then(res => {
      if (!res.ok) {
        throw new Error(`HTTP ${res.status}`);
      }
      return res.json();
    }),
    enabled: !!admin,
  });

  const filteredCarteiras = carteiras.filter(carteira =>
    carteira.nome.toLowerCase().includes(searchTerm.toLowerCase()) ||
    carteira.cpf.includes(searchTerm) ||
    carteira.faculdade.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleDeleteCarteira = (carteiraId: number, carteiraNome: string) => {
    if (confirm(`Tem certeza que deseja excluir a carteira de estudante de ${carteiraNome}? Esta ação é irreversível.`)) {
      deleteMutation.mutate(carteiraId);
    }
  };

const formatDate = (dateString: string) => {
  const date = new Date(dateString.includes('T') ? dateString : `${dateString}T00:00:00`);
  return date.toLocaleDateString('pt-BR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    timeZone: 'UTC'
  });
};

const formatCPF = (cpf: string) => {
  return cpf.replace(/(\d{3})(\d{3})(\d{3})(\d{2})/, '$1.$2.$3-$4');
};

// APENAS UMA DECLARAÇÃO desta função
const formatBirthDate = (dateString: string) => {
  // Método seguro: extrai diretamente do formato YYYY-MM-DD
  const [year, month, day] = dateString.split('T')[0].split('-');
  return `${day.padStart(2, '0')}/${month.padStart(2, '0')}/${year}`;
};

  // Copiar senha para área de transferência
  const copyPasswordToClipboard = (senha: string, nome: string) => {
    navigator.clipboard.writeText(senha).then(() => {
      toast({
        title: "✅ Senha copiada!",
        description: `Senha de ${nome} copiada para área de transferência.`,
        className: "bg-gradient-to-r from-emerald-500 to-teal-600 text-white border-0",
      });
    }).catch(err => {
      toast({
        title: "Erro ao copiar",
        description: "Não foi possível copiar a senha.",
        variant: "destructive",
      });
    });
  };

  if (!admin) {
    setLocation("/login");
    return null;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50/20 to-purple-50/20 dark:from-slate-950 dark:via-blue-950/20 dark:to-purple-950/20 relative">
      
      {/* Background Pattern */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-0 right-0 w-1/2 h-1/2 bg-gradient-to-br from-indigo-500/5 to-purple-500/5 rounded-full blur-3xl"></div>
        <div className="absolute bottom-0 left-0 w-1/2 h-1/2 bg-gradient-to-tr from-cyan-500/5 to-blue-500/5 rounded-full blur-3xl"></div>
      </div>

      {/* Header */}
      <div className="bg-white/80 dark:bg-slate-900/80 backdrop-blur-xl shadow-sm border-b border-white/20 dark:border-slate-700/20 relative z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center space-x-3">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setLocation("/dashboard")}
                className="text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
              >
                <ArrowLeft className="w-4 h-4 mr-2" />
                Voltar
              </Button>
              <div className="flex items-center space-x-3">
                <div className="relative">
                  <div className="absolute -inset-1 bg-gradient-to-r from-indigo-600 to-purple-600 rounded-lg blur opacity-30"></div>
                  <Logo size={24} className="relative" />
                </div>
                <div className="flex items-center space-x-2">
                  <GraduationCap className="h-6 w-6 text-emerald-600" />
                  <h1 className="text-xl font-bold text-slate-900 dark:text-white">
                    Histórico - Carteira Estudantil
                  </h1>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 relative z-10">
        {/* Stats Card */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          <Card className="relative overflow-hidden border-0 shadow-lg group hover:shadow-xl transition-all duration-300">
            <div className="absolute inset-0 bg-gradient-to-br from-emerald-500/10 to-teal-600/10"></div>
            <CardHeader className="relative pb-2">
              <CardTitle className="text-sm font-medium text-slate-600 dark:text-slate-400 flex items-center gap-2">
                <div className="p-2 bg-emerald-100 dark:bg-emerald-900/30 rounded-lg">
                  <GraduationCap className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
                </div>
                Total de Carteiras
              </CardTitle>
            </CardHeader>
            <CardContent className="relative">
              <div className="text-3xl font-bold text-slate-900 dark:text-white mb-1">
                {carteiras.length}
                <span className="text-sm text-slate-500 dark:text-slate-400 ml-2">
                  carteira{carteiras.length !== 1 ? 's' : ''}
                </span>
              </div>
            </CardContent>
          </Card>

          <Card className="relative overflow-hidden border-0 shadow-lg group hover:shadow-xl transition-all duration-300">
            <div className="absolute inset-0 bg-gradient-to-br from-blue-500/10 to-indigo-600/10"></div>
            <CardHeader className="relative pb-2">
              <CardTitle className="text-sm font-medium text-slate-600 dark:text-slate-400 flex items-center gap-2">
                <div className="p-2 bg-blue-100 dark:bg-blue-900/30 rounded-lg">
                  <School className="h-4 w-4 text-blue-600 dark:text-blue-400" />
                </div>
                Faculdades
              </CardTitle>
            </CardHeader>
            <CardContent className="relative">
              <div className="text-3xl font-bold text-slate-900 dark:text-white mb-1">
                {new Set(carteiras.map(c => c.faculdade)).size}
                <span className="text-sm text-slate-500 dark:text-slate-400 ml-2">
                  diferente{carteiras.length !== 1 ? 's' : ''}
                </span>
              </div>
            </CardContent>
          </Card>

          <Card className="relative overflow-hidden border-0 shadow-lg group hover:shadow-xl transition-all duration-300">
            <div className="absolute inset-0 bg-gradient-to-br from-purple-500/10 to-pink-600/10"></div>
            <CardHeader className="relative pb-2">
              <CardTitle className="text-sm font-medium text-slate-600 dark:text-slate-400 flex items-center gap-2">
                <div className="p-2 bg-purple-100 dark:bg-purple-900/30 rounded-lg">
                  <BookOpen className="h-4 w-4 text-purple-600 dark:text-purple-400" />
                </div>
                Curso
              </CardTitle>
            </CardHeader>
            <CardContent className="relative">
              <div className="text-3xl font-bold text-slate-900 dark:text-white mb-1">
                {new Set(carteiras.map(c => c.graduacao)).size}
                <span className="text-sm text-slate-500 dark:text-slate-400 ml-2">
                  diferente{carteiras.length !== 1 ? 's' : ''}
                </span>
              </div>
            </CardContent>
          </Card>

          <Card className="relative overflow-hidden border-0 shadow-lg group hover:shadow-xl transition-all duration-300">
            <div className="absolute inset-0 bg-gradient-to-br from-amber-500/10 to-orange-600/10"></div>
            <CardHeader className="relative pb-2">
              <CardTitle className="text-sm font-medium text-slate-600 dark:text-slate-400 flex items-center gap-2">
                <div className="p-2 bg-amber-100 dark:bg-amber-900/30 rounded-lg">
                  <KeyRound className="h-4 w-4 text-amber-600 dark:text-amber-400" />
                </div>
                Senhas
              </CardTitle>
            </CardHeader>
            <CardContent className="relative">
              <div className="text-3xl font-bold text-slate-900 dark:text-white mb-1">
                {carteiras.length}
                <span className="text-sm text-slate-500 dark:text-slate-400 ml-2">
                  registradas
                </span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 rounded-full bg-amber-500"></div>
                <p className="text-sm text-slate-600 dark:text-slate-400">
                  Todas disponíveis para visualização
                </p>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Search and Actions Bar */}
        <Card className="mb-8 bg-white/60 dark:bg-slate-900/60 backdrop-blur-sm border border-slate-200/50 dark:border-slate-700/50">
          <CardContent className="p-6">
            <div className="flex flex-col md:flex-row gap-4 items-center justify-between">
              <div className="relative flex-1 w-full md:w-auto">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-slate-400" />
                <Input
                  placeholder="Buscar por nome, CPF ou faculdade..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10 w-full md:w-96 bg-white/50 dark:bg-slate-800/50 border-slate-200/50 dark:border-slate-700/50"
                />
              </div>
              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  className="border-slate-200/50 dark:border-slate-700/50"
                >
                  <Filter className="h-4 w-4 mr-2" />
                  Filtrar
                </Button>
                <Button
                  onClick={() => setLocation("/carteira-estudante")}
                  className="bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-600 hover:to-teal-700 text-white"
                >
                  <GraduationCap className="h-4 w-4 mr-2" />
                  Nova Carteira
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Main Content Card */}
        <Card className="bg-white/60 dark:bg-slate-900/60 backdrop-blur-sm border border-slate-200/50 dark:border-slate-700/50">
          <CardHeader>
            <CardTitle className="flex items-center gap-3">
              <div className="p-2 bg-gradient-to-r from-emerald-500 to-teal-500 rounded-lg">
                <GraduationCap className="h-5 w-5 text-white" />
              </div>
              <div>
                <span className="text-slate-900 dark:text-white">Carteiras Estudantis Criadas</span>
                <CardDescription className="text-slate-600 dark:text-slate-400">
                  {filteredCarteiras.length} de {carteiras.length} carteiras encontradas
                </CardDescription>
              </div>
            </CardTitle>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="flex justify-center py-12">
                <div className="animate-spin rounded-full h-12 w-12 border-2 border-slate-200 dark:border-slate-700 border-t-indigo-600 dark:border-t-indigo-500"></div>
              </div>
            ) : error ? (
              <div className="text-center py-12">
                <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-r from-rose-500 to-pink-500 rounded-2xl mb-4">
                  <Shield className="w-8 h-8 text-white" />
                </div>
                <h3 className="text-lg font-semibold text-slate-900 dark:text-white mb-2">
                  Erro ao carregar
                </h3>
                <p className="text-slate-600 dark:text-slate-400 mb-4">
                  Não foi possível carregar o histórico de carteiras.
                </p>
                <Button
                  variant="outline"
                  onClick={() => queryClient.invalidateQueries({ queryKey: ['/api/carteira-estudante', admin?.id] })}
                >
                  Tentar novamente
                </Button>
              </div>
            ) : filteredCarteiras.length === 0 ? (
              <div className="text-center py-12">
                <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-r from-slate-400 to-slate-500 rounded-2xl mb-4">
                  <GraduationCap className="w-8 h-8 text-white" />
                </div>
                <h3 className="text-lg font-semibold text-slate-900 dark:text-white mb-2">
                  Nenhuma carteira encontrada
                </h3>
                <p className="text-slate-600 dark:text-slate-400 mb-4">
                  {searchTerm ? "Tente ajustar sua busca." : "Comece criando sua primeira carteira estudantil."}
                </p>
                <Button
                  onClick={() => setLocation("/carteira-estudante")}
                  className="bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-600 hover:to-teal-700 text-white"
                >
                  <GraduationCap className="h-4 w-4 mr-2" />
                  Criar Carteira
                </Button>
              </div>
            ) : (
              <div className="space-y-4">
                {filteredCarteiras.map((carteira) => (
                  <Card 
                    key={carteira.id}
                    className="overflow-hidden border border-slate-200/50 dark:border-slate-700/50 hover:border-emerald-300 dark:hover:border-emerald-500 transition-all duration-300 group"
                  >
                    <CardContent className="p-0">
                      <div className="p-6">
                        <div className="flex flex-col lg:flex-row gap-6">
                          {/* Left Column - Avatar and Quick Info */}
                          <div className="flex flex-col items-center lg:items-start gap-4">
                            <div className="relative">
                              <div className="absolute -inset-1 bg-gradient-to-r from-emerald-500 to-teal-500 rounded-full blur opacity-20 group-hover:opacity-30 transition-opacity"></div>
                              <Avatar className="h-24 w-24 border-4 border-white dark:border-slate-800 relative">
                                <AvatarImage 
                                  src={carteira.perfilImagem ? `/uploads/${carteira.perfilImagem}` : ''} 
                                  alt={carteira.nome}
                                />
                                <AvatarFallback className="bg-gradient-to-br from-emerald-500 to-teal-600 text-white text-xl">
                                  {carteira.nome.charAt(0).toUpperCase()}
                                </AvatarFallback>
                              </Avatar>
                              <div className="absolute -bottom-2 -right-2 p-1.5 bg-gradient-to-r from-emerald-500 to-teal-500 rounded-full border-2 border-white dark:border-slate-800">
                                <GraduationCap className="h-4 w-4 text-white" />
                              </div>
                            </div>
                            
                            <div className="text-center lg:text-left">
                              <Badge className="bg-gradient-to-r from-emerald-500 to-teal-500 text-white border-0">
                                <Clock className="h-3 w-3 mr-1" />
                                Ativa
                              </Badge>
                            </div>
                          </div>

                          {/* Right Column - Details */}
                          <div className="flex-1">
                            {/* Header */}
                            <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 mb-6">
                              <div>
                                <h3 className="text-xl font-semibold text-slate-900 dark:text-white mb-2">
                                  {carteira.nome}
                                </h3>
                                <div className="flex items-center gap-4 flex-wrap">
                                  <div className="flex items-center gap-2 text-sm text-slate-600 dark:text-slate-400">
                                    <Hash className="h-4 w-4" />
                                    <span>CPF: {formatCPF(carteira.cpf)}</span>
                                  </div>
                                  <div className="flex items-center gap-2 text-sm text-slate-600 dark:text-slate-400">
                                    <FileText className="h-4 w-4" />
                                    <span>RG: {carteira.rg}</span>
                                  </div>
                                </div>
                              </div>

                              <div className="flex items-center gap-2">
                                <Button
                                  variant="outline"
                                  size="sm"
                                  className="border-emerald-200 dark:border-emerald-800 text-emerald-600 dark:text-emerald-400 hover:bg-emerald-50 dark:hover:bg-emerald-900/30"
                                  onClick={() => {
                                    setLocation(`/carteira-estudante?edit=${carteira.cpf}`);
                                  }}
                                >
                                  <Edit className="h-4 w-4 mr-2" />
                                  Editar
                                </Button>
                                <DropdownMenu>
                                  <DropdownMenuTrigger asChild>
                                    <Button variant="ghost" size="icon">
                                      <MoreVertical className="h-4 w-4" />
                                    </Button>
                                  </DropdownMenuTrigger>
                                  <DropdownMenuContent align="end" className="w-48">
                                    <DropdownMenuItem onClick={() => {
                                      // TODO: Implement view details
                                      toast({
                                        title: "Visualizar",
                                        description: "Visualizando detalhes da carteira...",
                                      });
                                    }}>
                                      <Eye className="h-4 w-4 mr-2" />
                                      Visualizar
                                    </DropdownMenuItem>
                                    <DropdownMenuItem onClick={() => {
                                      // TODO: Implement export
                                      toast({
                                        title: "Exportar",
                                        description: "Exportando dados da carteira...",
                                      });
                                    }}>
                                      <Download className="h-4 w-4 mr-2" />
                                      Exportar
                                    </DropdownMenuItem>
                                    <DropdownMenuSeparator />
                                    <DropdownMenuItem 
                                      onClick={() => handleDeleteCarteira(carteira.id, carteira.nome)}
                                      className="text-red-600 dark:text-red-400"
                                    >
                                      <Trash2 className="h-4 w-4 mr-2" />
                                      Excluir
                                    </DropdownMenuItem>
                                  </DropdownMenuContent>
                                </DropdownMenu>
                              </div>
                            </div>

                            {/* Details Grid */}
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
                              <div className="flex items-center gap-3 p-3 bg-slate-50 dark:bg-slate-800/50 rounded-lg">
                                <div className="p-2 bg-emerald-100 dark:bg-emerald-900/30 rounded-lg">
                                  <School className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
                                </div>
                                <div>
                                  <p className="text-xs text-slate-500 dark:text-slate-400">Faculdade</p>
                                  <p className="text-sm font-medium text-slate-900 dark:text-white">{carteira.faculdade}</p>
                                </div>
                              </div>

                              <div className="flex items-center gap-3 p-3 bg-slate-50 dark:bg-slate-800/50 rounded-lg">
                                <div className="p-2 bg-blue-100 dark:bg-blue-900/30 rounded-lg">
                                  <BookOpen className="h-4 w-4 text-blue-600 dark:text-blue-400" />
                                </div>
                                <div>
                                  <p className="text-xs text-slate-500 dark:text-slate-400">Curso</p>
                                  <p className="text-sm font-medium text-slate-900 dark:text-white">{carteira.graduacao}</p>
                                </div>
                              </div>

                              <div className="flex items-center gap-3 p-3 bg-slate-50 dark:bg-slate-800/50 rounded-lg">
                                <div className="p-2 bg-purple-100 dark:bg-purple-900/30 rounded-lg">
                                  <Calendar className="h-4 w-4 text-purple-600 dark:text-purple-400" />
                                </div>
                                <div>
                                  <p className="text-xs text-slate-500 dark:text-slate-400">Nascimento</p>
                                  <p className="text-sm font-medium text-slate-900 dark:text-white">
                                     {formatBirthDate(carteira.dataNascimento)}
                                  </p>
                                </div>
                              </div>

                              {/* Campo de Senha com Visualização */}
                              <div className="flex items-center gap-3 p-3 bg-amber-50 dark:bg-amber-900/10 rounded-lg">
                                <div className="p-2 bg-amber-100 dark:bg-amber-900/30 rounded-lg">
                                  <KeyRound className="h-4 w-4 text-amber-600 dark:text-amber-400" />
                                </div>
                                <div className="flex-1">
                                  <p className="text-xs text-slate-500 dark:text-slate-400">Senha</p>
                                  <div className="flex items-center gap-2">
                                    <div className="relative flex-1">
                                      <input
                                        type={showPasswords[carteira.id] ? "text" : "password"}
                                        value={carteira.senha || 'Não informada'}
                                        readOnly
                                        className="w-full bg-transparent border-none text-sm font-medium text-slate-900 dark:text-white focus:outline-none"
                                      />
                                    </div>
                                    <Button
                                      type="button"
                                      variant="ghost"
                                      size="icon"
                                      className="h-6 w-6 hover:bg-amber-100 dark:hover:bg-amber-900/30"
                                      onClick={() => togglePasswordVisibility(carteira.id)}
                                    >
                                      {showPasswords[carteira.id] ? (
                                        <EyeOff className="h-3 w-3 text-amber-600 dark:text-amber-400" />
                                      ) : (
                                        <Eye className="h-3 w-3 text-amber-600 dark:text-amber-400" />
                                      )}
                                    </Button>
                                    <Button
                                      type="button"
                                      variant="ghost"
                                      size="icon"
                                      className="h-6 w-6 hover:bg-amber-100 dark:hover:bg-amber-900/30"
                                      onClick={() => copyPasswordToClipboard(carteira.senha, carteira.nome)}
                                      title="Copiar senha"
                                    >
                                      <svg className="h-3 w-3 text-amber-600 dark:text-amber-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 5H6a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2v-1M8 5a2 2 0 002 2h2a2 2 0 002-2M8 5a2 2 0 012-2h2a2 2 0 012 2m0 0h2a2 2 0 012 2v3m2 4H10m0 0l3-3m-3 3l3 3" />
                                      </svg>
                                    </Button>
                                  </div>
                                </div>
                              </div>
                            </div>

                            {/* Footer */}
                            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pt-4 border-t border-slate-200 dark:border-slate-700">
                              <div className="flex items-center gap-2">
                                <div className="flex items-center gap-2 text-sm text-slate-600 dark:text-slate-400">
                                  <Clock className="h-4 w-4" />
                                  <span>Criada em {formatDate(carteira.createdAt)}</span>
                                </div>
                              </div>
                              <div className="flex items-center gap-2">
                                <div className="flex items-center gap-2 text-sm">
                                  <div className="flex items-center gap-1">
                                    <div className="w-2 h-2 rounded-full bg-emerald-500"></div>
                                    <span className="text-slate-600 dark:text-slate-400">Válido por 45 dias</span>
                                  </div>
                                </div>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Info Banner */}
        <div className="mt-8 bg-gradient-to-r from-emerald-500/10 to-teal-500/10 backdrop-blur-sm rounded-2xl p-6 border border-emerald-500/20">
          <div className="flex items-center gap-3 mb-4">
            <div className="p-2 bg-white/20 rounded-lg">
              <KeyRound className="h-5 w-5 text-emerald-600 dark:text-emerald-400" />
            </div>
            <div>
              <h3 className="font-semibold text-slate-900 dark:text-white">Informações de Acesso</h3>
              <p className="text-sm text-slate-600 dark:text-slate-400">
                As senhas dos estudantes estão visíveis para facilitar o acesso ao aplicativo da carteira estudantil.
              </p>
            </div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-emerald-500"></div>
              <span className="text-slate-700 dark:text-slate-300">Clique no ícone 👁️ para ver senha</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-emerald-500"></div>
              <span className="text-slate-700 dark:text-slate-300">Clique no ícone ⎘ para copiar</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-emerald-500"></div>
              <span className="text-slate-700 dark:text-slate-300">Senhas ficam salvas por 45 dias</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}