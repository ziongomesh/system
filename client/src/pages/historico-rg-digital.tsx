import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { ArrowLeft, Search, User, Edit, Eye, Calendar, MapPin } from "lucide-react";

export default function HistoricoRgDigital() {
  const [, setLocation] = useLocation();
  const [searchTerm, setSearchTerm] = useState("");
  
  const [admin] = useState(() => {
    const storedAdmin = localStorage.getItem('admin');
    return storedAdmin ? JSON.parse(storedAdmin) : null;
  });

  useEffect(() => {
    document.title = "Data Sistemas - Histórico de RGs Digitais";
  }, []);

  const { data: rgsDigitais, isLoading } = useQuery({
    queryKey: ['/api/rg-digital', admin?.id],
    queryFn: () => fetch(`/api/rg-digital/${admin?.id}`, {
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

  const filteredRgs = rgsDigitais?.filter((rg: any) => 
    rg.nomeCompleto.toLowerCase().includes(searchTerm.toLowerCase()) ||
    rg.cpf.includes(searchTerm.replace(/\D/g, ''))
  ) || [];

  const formatCPF = (cpf: string) => {
    return cpf.replace(/(\d{3})(\d{3})(\d{3})(\d{2})/, "$1.$2.$3-$4");
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('pt-BR');
  };

  if (isLoading) {
    return (
      <div className="container mx-auto p-6">
        <div className="flex items-center justify-center min-h-[400px]">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
            <p className="text-gray-600">Carregando RGs Digitais...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto p-6 space-y-6">
      <div className="flex items-center gap-4">
        <Button
          variant="outline"
          size="sm"
          onClick={() => setLocation("/dashboard")}
        >
          <ArrowLeft className="h-4 w-4 mr-2" />
          Voltar
        </Button>
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-gray-100">
            RGs Digitais Criados
          </h1>
          <p className="text-gray-600 dark:text-gray-400">
            Visualize e gerencie seus RGs Digitais
          </p>
        </div>
      </div>

      {/* Busca */}
      <Card>
        <CardContent className="p-4">
          <div className="flex gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
              <Input
                placeholder="Buscar por nome ou CPF..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
            <Button onClick={() => setLocation('/rg-digital')}>
              <User className="h-4 w-4 mr-2" />
              Novo RG Digital
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Lista de RGs */}
      {filteredRgs.length === 0 ? (
        <Card>
          <CardContent className="p-8 text-center">
            <User className="h-16 w-16 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 dark:text-gray-100 mb-2">
              {searchTerm ? "Nenhum RG encontrado" : "Nenhum RG Digital criado"}
            </h3>
            <p className="text-gray-600 dark:text-gray-400 mb-4">
              {searchTerm 
                ? "Tente ajustar sua busca ou limpar o filtro."
                : "Crie seu primeiro RG Digital para começar."
              }
            </p>
            {!searchTerm && (
              <Button onClick={() => setLocation('/rg-digital')}>
                <User className="h-4 w-4 mr-2" />
                Criar RG Digital
              </Button>
            )}
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4">
          {filteredRgs.map((rg: any) => (
            <Card key={rg.id} className="hover:shadow-md transition-shadow">
              <CardHeader className="pb-3">
                <div className="flex items-start justify-between">
                  <div className="space-y-1">
                    <CardTitle className="text-lg">{rg.nomeCompleto}</CardTitle>
                    <CardDescription className="flex items-center gap-4">
                      <span>CPF: {formatCPF(rg.cpf)}</span>
                      {rg.nomeSocial && (
                        <span>Nome Social: {rg.nomeSocial}</span>
                      )}
                    </CardDescription>
                  </div>
                  <Badge variant="default" className="shrink-0">
                    {rg.uf}
                  </Badge>
                </div>
              </CardHeader>
              <CardContent className="pt-0">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
                  <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
                    <Calendar className="h-4 w-4" />
                    <span>Nascimento: {formatDate(rg.dataNascimento)}</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
                    <MapPin className="h-4 w-4" />
                    <span>Natural de: {rg.naturalidade}</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
                    <User className="h-4 w-4" />
                    <span>Gênero: {rg.genero}</span>
                  </div>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4 text-sm">
                  <div>
                    <span className="font-medium">Órgão Expedidor:</span> {rg.orgaoExpedidor}
                  </div>
                  <div>
                    <span className="font-medium">Local:</span> {rg.local}
                  </div>
                  <div>
                    <span className="font-medium">Emissão:</span> {formatDate(rg.dataEmissao)}
                  </div>
                  <div>
                    <span className="font-medium">Validade:</span> {formatDate(rg.validade)}
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setLocation(`/rg-digital?edit=${rg.cpf}`)}
                  >
                    <Edit className="h-4 w-4 mr-1" />
                    Editar
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      // Implementar visualização/preview do RG
                      console.log('Visualizar RG:', rg.cpf);
                    }}
                  >
                    <Eye className="h-4 w-4 mr-1" />
                    Visualizar
                  </Button>
                  <div className="ml-auto text-xs text-gray-500">
                    Criado em {formatDate(rg.createdAt)}
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Estatísticas */}
      {filteredRgs.length > 0 && (
        <Card>
          <CardContent className="p-4">
            <div className="text-center text-sm text-gray-600 dark:text-gray-400">
              {searchTerm ? (
                <span>
                  Mostrando {filteredRgs.length} de {rgsDigitais?.length || 0} RGs
                </span>
              ) : (
                <span>
                  Total de {rgsDigitais?.length || 0} RG{(rgsDigitais?.length || 0) !== 1 ? 's' : ''} Digital{(rgsDigitais?.length || 0) !== 1 ? 'is' : ''} criado{(rgsDigitais?.length || 0) !== 1 ? 's' : ''}
                </span>
              )}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}