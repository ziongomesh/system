import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { ArrowLeft, FileText, Calendar, User, X } from "lucide-react";
import { useLocation } from "wouter";
import { formatDistanceToNow } from "date-fns";
import { ptBR } from "date-fns/locale";
import { useState } from "react";
import CnhForm from "@/components/cnh-form";

type CnhData = {
  id: number;
  cpf: string;
  nome: string;
  foto1?: string;
  createdAt: string;
};

export default function CnhsCriadas() {
  const [, setLocation] = useLocation();
  const [editingCnh, setEditingCnh] = useState<CnhData | null>(null);
  const queryClient = useQueryClient();
  
  // Get admin from localStorage like dashboard does
  const storedAdmin = localStorage.getItem('admin');
  const admin = storedAdmin ? JSON.parse(storedAdmin) : null;

  const { data: cnhs, isLoading, error } = useQuery({
    queryKey: ['/api/admins', admin?.id, 'cnhs'],
    queryFn: async () => {
      if (!admin?.id) return [];
      const response = await fetch(`/api/admins/${admin.id}/cnhs`);
      if (!response.ok) throw new Error('Failed to fetch CNHs');
      return response.json() as CnhData[];
    },
    enabled: !!admin?.id
  });

  const formatDate = (dateString: string) => {
    try {
      const date = new Date(dateString);
      return formatDistanceToNow(date, { 
        addSuffix: true, 
        locale: ptBR 
      });
    } catch {
      return 'Data inválida';
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background p-4">
        <div className="mx-auto max-w-4xl">
          <div className="mb-6 flex items-center gap-4">
            <Button 
              variant="ghost" 
              size="sm"
              onClick={() => setLocation("/dashboard")}
            >
              <ArrowLeft className="h-4 w-4 mr-2" />
              Voltar
            </Button>
            <h1 className="text-2xl font-bold">CNHs Criadas</h1>
          </div>
          
          <div className="text-center py-8">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto"></div>
            <p className="mt-4 text-muted-foreground">Carregando CNHs...</p>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-background p-4">
        <div className="mx-auto max-w-4xl">
          <div className="mb-6 flex items-center gap-4">
            <Button 
              variant="ghost" 
              size="sm"
              onClick={() => setLocation("/dashboard")}
            >
              <ArrowLeft className="h-4 w-4 mr-2" />
              Voltar
            </Button>
            <h1 className="text-2xl font-bold">CNHs Criadas</h1>
          </div>
          
          <div className="text-center py-8">
            <p className="text-destructive">Erro ao carregar CNHs criadas</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background p-4">
      <div className="mx-auto max-w-4xl">
        {/* Header */}
        <div className="mb-6 flex items-center gap-4">
          <Button 
            variant="ghost" 
            size="sm"
            onClick={() => setLocation("/dashboard")}
          >
            <ArrowLeft className="h-4 w-4 mr-2" />
            Voltar
          </Button>
          <h1 className="text-2xl font-bold">CNHs Criadas</h1>
        </div>

        {/* CNHs List */}
        {!cnhs || cnhs.length === 0 ? (
          <Card>
            <CardContent className="py-8">
              <div className="text-center">
                <FileText className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                <p className="text-lg font-medium mb-2">Nenhuma CNH criada</p>
                <p className="text-muted-foreground mb-4">Você ainda não criou nenhuma CNH</p>
                <Button onClick={() => setLocation("/cnh-registration")}>
                  Criar primeira CNH
                </Button>
              </div>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-4">
            <p className="text-muted-foreground">
              {cnhs.length} CNH{cnhs.length !== 1 ? 's' : ''} criada{cnhs.length !== 1 ? 's' : ''}
            </p>
            
            {cnhs.map((cnh) => (
              <Card key={cnh.id} className="hover:shadow-md transition-shadow">
                <CardContent className="p-4">
                  {/* Mobile Layout */}
                  <div className="block sm:hidden">
                    <div className="flex items-start gap-3">
                      {/* Photo */}
                      <div className="w-12 h-12 bg-muted rounded-lg flex items-center justify-center flex-shrink-0">
                        {cnh.foto1 ? (
                          <img 
                            src={`/${cnh.foto1}`} 
                            alt="Foto CNH"
                            className="w-full h-full object-cover rounded-lg"
                            onError={(e) => {
                              const target = e.target as HTMLImageElement;
                              target.style.display = 'none';
                              target.nextElementSibling?.classList.remove('hidden');
                            }}
                          />
                        ) : null}
                        <User className="h-4 w-4 text-muted-foreground" />
                      </div>
                      
                      {/* Info and Button */}
                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between gap-2">
                          <div className="flex-1 min-w-0">
                            <h3 className="font-medium text-sm truncate">{cnh.nome}</h3>
                            <p className="text-xs text-muted-foreground">
                              CPF: {cnh.cpf.replace(/(\d{3})(\d{3})(\d{3})(\d{2})/, '$1.$2.$3-$4')}
                            </p>
                            <div className="flex items-center gap-1 mt-1">
                              <Calendar className="h-3 w-3 text-muted-foreground" />
                              <span className="text-xs text-muted-foreground">
                                {formatDate(cnh.createdAt)}
                              </span>
                            </div>
                          </div>
                          
                          <div className="flex flex-col gap-1">
                            <Button 
                              size="sm" 
                              variant="outline"
                              className="flex-shrink-0 text-xs px-2 py-1 h-6"
                              onClick={() => setEditingCnh(cnh)}
                            >
                              Editar
                            </Button>
                            <Button 
                              size="sm" 
                              variant="secondary"
                              className="flex-shrink-0 text-xs px-2 py-1 h-6"
                              onClick={async () => {
                                const cpfClean = cnh.cpf.replace(/[^\d]/g, '');
                                
                                // Tentar abrir PDF primeiro
                                try {
                                  const response = await fetch(`/uploads/${cpfClean}.pdf`, { method: 'HEAD' });
                                  if (response.ok) {
                                    window.open(`/uploads/${cpfClean}.pdf`, '_blank');
                                  } else {
                                    // PDF não existe, tentar gerar
                                    const generateResponse = await fetch(`/api/cnhs/${cnh.id}/generate-pdf`, { method: 'POST' });
                                    if (generateResponse.ok) {
                                      window.open(`/uploads/${cpfClean}.pdf`, '_blank');
                                    } else {
                                      alert('Erro: PDF não encontrado e não foi possível gerar automaticamente.');
                                    }
                                  }
                                } catch (error) {
                                  alert('Erro ao tentar acessar o PDF.');
                                }
                              }}
                            >
                              PDF
                            </Button>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Desktop Layout */}
                  <div className="hidden sm:flex items-center gap-4">
                    {/* Photo placeholder */}
                    <div className="w-16 h-16 bg-muted rounded-lg flex items-center justify-center flex-shrink-0">
                      {cnh.foto1 ? (
                        <img 
                          src={`/${cnh.foto1}`} 
                          alt="Foto CNH"
                          className="w-full h-full object-cover rounded-lg"
                          onError={(e) => {
                            const target = e.target as HTMLImageElement;
                            target.style.display = 'none';
                            target.nextElementSibling?.classList.remove('hidden');
                          }}
                        />
                      ) : null}
                      <User className="h-6 w-6 text-muted-foreground" />
                    </div>
                    
                    {/* Info */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <h3 className="font-medium truncate">{cnh.nome}</h3>
                          <p className="text-sm text-muted-foreground">
                            CPF: {cnh.cpf.replace(/(\d{3})(\d{3})(\d{3})(\d{2})/, '$1.$2.$3-$4')}
                          </p>
                          <div className="flex items-center gap-1 mt-1">
                            <Calendar className="h-3 w-3 text-muted-foreground" />
                            <span className="text-xs text-muted-foreground">
                              {formatDate(cnh.createdAt)}
                            </span>
                          </div>
                        </div>
                        
                        <div className="flex gap-2">
                          <Button 
                            size="sm" 
                            variant="outline"
                            onClick={() => setEditingCnh(cnh)}
                          >
                            Editar
                          </Button>
                          <Button 
                            size="sm" 
                            variant="secondary"
                            onClick={async () => {
                              const cpfClean = cnh.cpf.replace(/[^\d]/g, '');
                              
                              // Tentar abrir PDF primeiro
                              try {
                                const response = await fetch(`/uploads/${cpfClean}.pdf`, { method: 'HEAD' });
                                if (response.ok) {
                                  window.open(`/uploads/${cpfClean}.pdf`, '_blank');
                                } else {
                                  // PDF não existe, tentar gerar
                                  const generateResponse = await fetch(`/api/cnhs/${cnh.id}/generate-pdf`, { method: 'POST' });
                                  if (generateResponse.ok) {
                                    window.open(`/uploads/${cpfClean}.pdf`, '_blank');
                                  } else {
                                    alert('Erro: PDF não encontrado e não foi possível gerar automaticamente.');
                                  }
                                }
                              } catch (error) {
                                alert('Erro ao tentar acessar o PDF.');
                              }
                            }}
                          >
                            Baixar PDF
                          </Button>
                        </div>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}

        {/* Modal de Edição */}
        {editingCnh && (
          <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
            <div className="bg-background rounded-lg max-w-6xl w-full max-h-[90vh] overflow-y-auto">
              <div className="p-6">
                <div className="flex items-center justify-between mb-6">
                  <h2 className="text-2xl font-bold">Editar CNH - {editingCnh.nome}</h2>
                  <Button 
                    variant="ghost" 
                    size="sm"
                    onClick={() => setEditingCnh(null)}
                  >
                    <X className="h-4 w-4" />
                  </Button>
                </div>
                
                <CnhForm 
                  editingData={editingCnh}
                  onSuccess={() => {
                    setEditingCnh(null);
                    queryClient.invalidateQueries({ queryKey: ['/api/admins', admin?.id, 'cnhs'] });
                  }}
                  onCancel={() => setEditingCnh(null)}
                />
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}