import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";
import { Edit, Download, FileText, User } from "lucide-react";
import { Link } from "wouter";

interface CnhRegistration {
  id: number;
  cpf: string;
  nome: string;
  categoria: string;
  dataEmissao: string;
  dataValidade: string;
  uf: string;
  sexo: string;
  createdAt: string;
  foto?: string;
}

export default function CnhCriadas() {
  const { data: registrations, isLoading } = useQuery({
    queryKey: ["/api/cnh-criadas"],
  });

  const formatDate = (dateString: string) => {
    try {
      return format(new Date(dateString), "dd/MM/yyyy", { locale: ptBR });
    } catch {
      return dateString;
    }
  };

  const formatDateTime = (dateString: string) => {
    try {
      return format(new Date(dateString), "dd/MM/yyyy 'às' HH:mm", { locale: ptBR });
    } catch {
      return dateString;
    }
  };

  const formatCpf = (cpf: string) => {
    if (!cpf) return '';
    const cleanCpf = cpf.replace(/\D/g, '');
    return cleanCpf.replace(/(\d{3})(\d{3})(\d{3})(\d{2})/, '$1.$2.$3-$4');
  };

  const downloadPdf = async (cpf: string) => {
    try {
      const response = await fetch(`/api/download-pdf/${cpf}`);
      if (response.ok) {
        const blob = await response.blob();
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.style.display = 'none';
        a.href = url;
        a.download = `CNH_${cpf}.pdf`;
        document.body.appendChild(a);
        a.click();
        window.URL.revokeObjectURL(url);
        document.body.removeChild(a);
      } else {
        alert('Erro ao baixar PDF');
      }
    } catch (error) {
      console.error('Erro ao baixar PDF:', error);
      alert('Erro ao baixar PDF');
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 dark:from-slate-900 dark:via-slate-800 dark:to-slate-900 p-6">
        <div className="max-w-7xl mx-auto">
          <div className="text-center py-12">
            <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
            <p className="text-gray-600 dark:text-gray-300 mt-4">Carregando CNHs criadas...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 dark:from-slate-900 dark:via-slate-800 dark:to-slate-900 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center gap-3 mb-4">
            <FileText className="h-8 w-8 text-blue-600" />
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
              CNH Criadas
            </h1>
          </div>
          <p className="text-gray-600 dark:text-gray-300">
            Visualize e edite todas as CNHs criadas no sistema
          </p>
        </div>

        {/* Statistics */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
          <Card className="bg-white/80 dark:bg-slate-800/80 backdrop-blur-sm border-blue-200 dark:border-slate-700">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-gray-600 dark:text-gray-300">
                Total de CNHs
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-blue-600">
                {registrations?.length || 0}
              </div>
            </CardContent>
          </Card>

          <Card className="bg-white/80 dark:bg-slate-800/80 backdrop-blur-sm border-green-200 dark:border-slate-700">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-gray-600 dark:text-gray-300">
                Criadas Hoje
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-green-600">
                {registrations?.filter((reg: CnhRegistration) => {
                  const today = new Date().toDateString();
                  const regDate = new Date(reg.createdAt).toDateString();
                  return today === regDate;
                }).length || 0}
              </div>
            </CardContent>
          </Card>

          <Card className="bg-white/80 dark:bg-slate-800/80 backdrop-blur-sm border-purple-200 dark:border-slate-700">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-gray-600 dark:text-gray-300">
                Esta Semana
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-purple-600">
                {registrations?.filter((reg: CnhRegistration) => {
                  const weekAgo = new Date();
                  weekAgo.setDate(weekAgo.getDate() - 7);
                  return new Date(reg.createdAt) >= weekAgo;
                }).length || 0}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* CNH List */}
        <div className="grid gap-4">
          {registrations?.length === 0 ? (
            <Card className="bg-white/80 dark:bg-slate-800/80 backdrop-blur-sm">
              <CardContent className="py-12 text-center">
                <FileText className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
                  Nenhuma CNH encontrada
                </h3>
                <p className="text-gray-500 dark:text-gray-400">
                  Ainda não há CNHs criadas no sistema.
                </p>
              </CardContent>
            </Card>
          ) : (
            registrations?.map((registration: CnhRegistration) => (
              <Card 
                key={registration.id} 
                className="bg-white/80 dark:bg-slate-800/80 backdrop-blur-sm border-gray-200 dark:border-slate-700 hover:shadow-lg transition-all duration-200"
              >
                <CardContent className="p-6">
                  <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
                    {/* Main Info */}
                    <div className="flex items-start gap-4">
                      {/* Photo or Avatar */}
                      <div className="w-16 h-16 rounded-lg overflow-hidden bg-gray-100 dark:bg-slate-700 flex items-center justify-center">
                        {registration.foto ? (
                          <img 
                            src={`/${registration.foto}`} 
                            alt={`Foto de ${registration.nome}`}
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <User className="h-8 w-8 text-gray-400" />
                        )}
                      </div>

                      {/* Details */}
                      <div className="flex-1">
                        <div className="flex items-center gap-3 mb-2">
                          <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                            {registration.nome}
                          </h3>
                          <Badge variant="outline" className="text-xs">
                            {registration.categoria}
                          </Badge>
                          <Badge variant="secondary" className="text-xs">
                            {registration.uf}
                          </Badge>
                        </div>
                        
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-sm text-gray-600 dark:text-gray-300">
                          <div>
                            <span className="font-medium">CPF:</span> {formatCpf(registration.cpf)}
                          </div>
                          <div>
                            <span className="font-medium">Sexo:</span> {registration.sexo}
                          </div>
                          <div>
                            <span className="font-medium">Emissão:</span> {formatDate(registration.dataEmissao)}
                          </div>
                          <div>
                            <span className="font-medium">Validade:</span> {formatDate(registration.dataValidade)}
                          </div>
                        </div>
                        
                        <div className="mt-2 text-xs text-gray-500 dark:text-gray-400">
                          Criada em: {formatDateTime(registration.createdAt)}
                        </div>
                      </div>
                    </div>

                    {/* Actions */}
                    <div className="flex items-center gap-2">
                      <Link href={`/editar-cnh/${registration.id}`}>
                        <Button variant="outline" size="sm" className="gap-2">
                          <Edit className="h-4 w-4" />
                          Editar
                        </Button>
                      </Link>
                      
                      <Button 
                        variant="default" 
                        size="sm" 
                        className="gap-2"
                        onClick={() => downloadPdf(registration.cpf)}
                      >
                        <Download className="h-4 w-4" />
                        PDF
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))
          )}
        </div>
      </div>
    </div>
  );
}