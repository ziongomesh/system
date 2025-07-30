import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { FileText, User, Calendar, MapPin } from 'lucide-react';

interface CnhReportData {
  id: number;
  cpf: string;
  nome: string;
  uf: string;
  created_at: string;
  criado_por: string | null;
  admin_rank: string | null;
}

export default function RelatorioCnhs() {
  const { data: cnhData, isLoading } = useQuery<CnhReportData[]>({
    queryKey: ['/api/cnh-criadas'],
  });

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('pt-BR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const getRankBadge = (rank: string | null) => {
    if (!rank) return <Badge variant="outline">Sistema</Badge>;
    
    switch (rank.toLowerCase()) {
      case 'dono':
        return <Badge className="bg-gradient-to-r from-yellow-500 to-yellow-600 text-white">Dono</Badge>;
      case 'admin':
        return <Badge className="bg-gradient-to-r from-blue-500 to-blue-600 text-white">Admin</Badge>;
      case 'revendedor':
        return <Badge className="bg-gradient-to-r from-green-500 to-green-600 text-white">Revendedor</Badge>;
      default:
        return <Badge className="bg-gradient-to-r from-gray-400 to-gray-500 text-white">Usuário</Badge>;
    }
  };

  if (isLoading) {
    return (
      <div className="p-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <FileText className="h-5 w-5" />
              Relatório de CNHs Criadas
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center justify-center py-8">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <FileText className="h-5 w-5" />
            Relatório de CNHs Criadas
          </CardTitle>
          <p className="text-sm text-muted-foreground">
            Histórico completo de CNHs criadas no sistema com informações do criador
          </p>
        </CardHeader>
        <CardContent>
          {cnhData && cnhData.length > 0 ? (
            <div className="rounded-md border">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="w-16">ID</TableHead>
                    <TableHead>CPF</TableHead>
                    <TableHead>Nome</TableHead>
                    <TableHead className="w-16">UF</TableHead>
                    <TableHead>Criado Por</TableHead>
                    <TableHead>Rank</TableHead>
                    <TableHead>Data de Criação</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {cnhData.map((cnh) => (
                    <TableRow key={cnh.id}>
                      <TableCell className="font-mono font-medium">#{cnh.id}</TableCell>
                      <TableCell className="font-mono">{cnh.cpf}</TableCell>
                      <TableCell className="font-medium">{cnh.nome}</TableCell>
                      <TableCell>
                        <Badge variant="outline" className="flex items-center gap-1">
                          <MapPin className="h-3 w-3" />
                          {cnh.uf}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <User className="h-4 w-4 text-muted-foreground" />
                          {cnh.criado_por || 'Sistema'}
                        </div>
                      </TableCell>
                      <TableCell>
                        {getRankBadge(cnh.admin_rank)}
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <Calendar className="h-4 w-4 text-muted-foreground" />
                          {formatDate(cnh.created_at)}
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          ) : (
            <div className="text-center py-8">
              <FileText className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <p className="text-muted-foreground">Nenhuma CNH encontrada</p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Resumo estatístico */}
      {cnhData && cnhData.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center gap-4">
                <FileText className="h-8 w-8 text-blue-600" />
                <div>
                  <p className="text-2xl font-bold">{cnhData.length}</p>
                  <p className="text-sm text-muted-foreground">Total de CNHs</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center gap-4">
                <User className="h-8 w-8 text-green-600" />
                <div>
                  <p className="text-2xl font-bold">
                    {new Set(cnhData.filter(c => c.criado_por).map(c => c.criado_por)).size}
                  </p>
                  <p className="text-sm text-muted-foreground">Criadores Únicos</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center gap-4">
                <Calendar className="h-8 w-8 text-purple-600" />
                <div>
                  <p className="text-2xl font-bold">
                    {cnhData.filter(c => {
                      const today = new Date();
                      const createdDate = new Date(c.created_at);
                      return createdDate.toDateString() === today.toDateString();
                    }).length}
                  </p>
                  <p className="text-sm text-muted-foreground">Criadas Hoje</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}