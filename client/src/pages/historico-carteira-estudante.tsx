import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { 
  ArrowLeft, 
  GraduationCap, 
  User, 
  Calendar,
  School,
  FileText,
  Eye,
  Edit
} from "lucide-react";
import { getQueryFn } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";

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
  const [admin, setAdmin] = useState(() => {
    const storedAdmin = localStorage.getItem('admin');
    return storedAdmin ? JSON.parse(storedAdmin) : null;
  });

  useEffect(() => {
    document.title = "Data Sistemas - Histórico de Carteiras de Estudante";
  }, []);

  const { data: carteiras = [], isLoading, error } = useQuery<CarteiraEstudante[]>({
    queryKey: ['/api/carteira-estudante/historico', admin?.id],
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

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('pt-BR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const formatCPF = (cpf: string) => {
    return cpf.replace(/(\d{3})(\d{3})(\d{3})(\d{2})/, '$1.$2.$3-$4');
  };

  if (!admin) {
    setLocation("/login");
    return null;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 to-emerald-100 dark:from-slate-950 dark:via-slate-900 dark:to-slate-950">
      <div className="container mx-auto px-4 py-8">
        <div className="flex items-center justify-between mb-8">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setLocation("/dashboard")}
            className="text-green-600 hover:text-green-700"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Voltar ao Dashboard
          </Button>
        </div>

        <Card className="max-w-6xl mx-auto">
          <CardHeader className="text-center">
            <div className="flex justify-center mb-4">
              <div className="bg-green-100 p-4 rounded-full">
                <GraduationCap className="text-green-600 w-8 h-8" />
              </div>
            </div>
            <CardTitle className="text-2xl text-green-700">Histórico de Carteiras de Estudante</CardTitle>
            <CardDescription>
              Visualize todas as carteiras de estudante que você criou
            </CardDescription>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="flex justify-center py-8">
                <div className="animate-spin rounded-full h-8 w-8 border-2 border-green-600 border-t-transparent"></div>
              </div>
            ) : error ? (
              <div className="text-center py-8">
                <p className="text-red-600">Erro ao carregar histórico</p>
              </div>
            ) : carteiras.length === 0 ? (
              <div className="text-center py-8">
                <GraduationCap className="w-16 h-16 mx-auto text-gray-300 mb-4" />
                <p className="text-gray-500">Nenhuma carteira de estudante foi criada ainda.</p>
                <Button 
                  className="mt-4"
                  onClick={() => setLocation("/carteira-estudante")}
                >
                  <GraduationCap className="w-4 h-4 mr-2" />
                  Criar Primeira Carteira
                </Button>
              </div>
            ) : (
              <div className="grid gap-4">
                {carteiras.map((carteira) => (
                  <Card key={carteira.id} className="border-l-4 border-l-green-500">
                    <CardContent className="p-4 sm:p-6">
                      <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-4">
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-3 mb-3">
                            <div className="bg-green-100 p-2 rounded-full flex-shrink-0">
                              <GraduationCap className="w-5 h-5 text-green-600" />
                            </div>
                            <div className="min-w-0">
                              <h3 className="font-semibold text-lg truncate">{carteira.nome}</h3>
                              <p className="text-sm text-gray-500 truncate">CPF: {formatCPF(carteira.cpf)}</p>
                            </div>
                          </div>
                          
                          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                            <div className="flex items-center gap-2 text-sm min-w-0">
                              <School className="w-4 h-4 text-blue-500 flex-shrink-0" />
                              <span className="font-medium flex-shrink-0">Faculdade:</span>
                              <span className="truncate">{carteira.faculdade}</span>
                            </div>
                            
                            <div className="flex items-center gap-2 text-sm min-w-0">
                              <FileText className="w-4 h-4 text-purple-500 flex-shrink-0" />
                              <span className="font-medium flex-shrink-0">Curso:</span>
                              <span className="truncate">{carteira.graduacao}</span>
                            </div>
                            
                            <div className="flex items-center gap-2 text-sm min-w-0">
                              <Calendar className="w-4 h-4 text-orange-500 flex-shrink-0" />
                              <span className="font-medium flex-shrink-0">Criada:</span>
                              <span className="truncate text-xs sm:text-sm">{formatDate(carteira.createdAt)}</span>
                            </div>
                          </div>
                        </div>
                        
                        <div className="flex items-center gap-2 flex-wrap lg:flex-nowrap lg:ml-4">
                          <Badge variant="default" className="bg-green-600 flex-shrink-0">
                            Ativa
                          </Badge>
                          
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => {
                              // Navegar para a página de edição com o CPF da carteira
                              setLocation(`/carteira-estudante?edit=${carteira.cpf}`);
                            }}
                            className="text-blue-600 hover:text-blue-700 flex-shrink-0"
                          >
                            <Edit className="w-4 h-4 mr-1" />
                            Editar
                          </Button>
                          
                          <Dialog>
                            <DialogTrigger asChild>
                              <Button variant="outline" size="sm">
                                <Eye className="w-4 h-4 mr-1" />
                                Ver Detalhes
                              </Button>
                            </DialogTrigger>
                            <DialogContent className="sm:max-w-md">
                              <DialogHeader>
                                <DialogTitle className="flex items-center gap-2">
                                  <GraduationCap className="h-5 w-5 text-green-600" />
                                  Detalhes da Carteira
                                </DialogTitle>
                                <DialogDescription>
                                  Informações completas da carteira de estudante
                                </DialogDescription>
                              </DialogHeader>
                              
                              <div className="space-y-4">
                                <div className="bg-gray-50 dark:bg-gray-800 p-4 rounded-lg space-y-3">
                                  <div className="grid grid-cols-2 gap-2 text-sm">
                                    <span className="font-medium">Nome:</span>
                                    <span>{carteira.nome}</span>
                                  </div>
                                  <div className="grid grid-cols-2 gap-2 text-sm">
                                    <span className="font-medium">CPF:</span>
                                    <span className="font-mono">{formatCPF(carteira.cpf)}</span>
                                  </div>
                                  <div className="grid grid-cols-2 gap-2 text-sm">
                                    <span className="font-medium">RG:</span>
                                    <span className="font-mono">{carteira.rg}</span>
                                  </div>
                                  <div className="grid grid-cols-2 gap-2 text-sm">
                                    <span className="font-medium">Data Nasc:</span>
                                    <span>{new Date(carteira.dataNascimento).toLocaleDateString('pt-BR')}</span>
                                  </div>
                                  <div className="grid grid-cols-2 gap-2 text-sm">
                                    <span className="font-medium">Senha:</span>
                                    <span className="font-mono text-green-600 font-bold">{carteira.senha}</span>
                                  </div>
                                  <div className="col-span-2 text-sm">
                                    <span className="font-medium">Faculdade:</span>
                                    <p className="mt-1">{carteira.faculdade}</p>
                                  </div>
                                  <div className="col-span-2 text-sm">
                                    <span className="font-medium">Graduação:</span>
                                    <p className="mt-1">{carteira.graduacao}</p>
                                  </div>
                                </div>
                                
                                <div className="text-center">
                                  <p className="text-xs text-gray-500">
                                    Criada em {formatDate(carteira.createdAt)}
                                  </p>
                                </div>
                              </div>
                            </DialogContent>
                          </Dialog>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}