import { useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { History, Clock, User, ArrowLeft } from "lucide-react";
import { getQueryFn } from "@/lib/queryClient";
import { formatDistanceToNow } from "date-fns";
import { ptBR } from "date-fns/locale";
import { Button } from "@/components/ui/button";
import { useLocation } from "wouter";
import Sidebar from "@/components/sidebar";

interface ServiceHistory {
  id: number;
  adminId: number;
  adminName: string;
  adminRank: string;
  serviceName: string;
  displayName: string;
  usedAt: string;
  profilePhoto?: string;
}

export default function HistoricoServicos() {
  const [, setLocation] = useLocation();
  
  useEffect(() => {
    document.title = "Histórico de Serviços";
  }, []);

  const { data: history = [], isLoading } = useQuery<ServiceHistory[]>({
    queryKey: ['/api/history/services'],
    queryFn: getQueryFn('/api/history/services'),
  });

  const getServiceIcon = (serviceName: string) => {
    switch (serviceName) {
      case 'cnh_2022':
      case 'cnh_2024':
      case 'cnh_2025':
        return '🆔';
      case 'carteira_estudante':
        return '🎓';
      default:
        return '📄';
    }
  };

  const getRankBadge = (rank: string) => {
    switch(rank) {
      case 'dono':
        return <Badge className="bg-gradient-to-r from-purple-600 to-purple-800 text-white">👑 DONO</Badge>;
      case 'admin':
        return <Badge className="bg-gradient-to-r from-blue-600 to-blue-800 text-white">⚡ ADMIN</Badge>;
      case 'revendedor':
        return <Badge className="bg-gradient-to-r from-green-600 to-green-800 text-white">💼 REVENDEDOR</Badge>;
      default:
        return null;
    }
  };

  const formatTimeAgo = (dateString: string) => {
    return formatDistanceToNow(new Date(dateString), { 
      addSuffix: true, 
      locale: ptBR 
    });
  };

  if (isLoading) {
    return (
      <div className="flex h-screen bg-gray-50 dark:bg-gray-900">
        <Sidebar />
        <div className="flex-1 p-8">
          <div className="text-center">Carregando histórico...</div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-screen bg-gray-50 dark:bg-gray-900">
      <Sidebar />
      
      <div className="flex-1 p-8 overflow-auto">
        <div className="max-w-4xl mx-auto">
          <div className="mb-8">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-3">
                <History className="w-8 h-8 text-blue-600" />
                <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
                  Histórico de Serviços
                </h1>
              </div>
              <Button
                variant="outline"
                onClick={() => setLocation("/dashboard")}
                className="bg-white/10 dark:bg-slate-800/50 border-blue-200 dark:border-slate-600 text-blue-600 dark:text-blue-400 hover:bg-blue-50 dark:hover:bg-slate-700"
              >
                <ArrowLeft className="w-4 h-4 mr-2" />
                Voltar ao Dashboard
              </Button>
            </div>
            <p className="text-gray-600 dark:text-gray-400">
              Registro de todos os serviços utilizados no sistema
            </p>
          </div>

          {history.length === 0 ? (
            <Card>
              <CardContent className="p-8 text-center">
                <History className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                <p className="text-gray-500">Nenhum serviço utilizado ainda</p>
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-4">
              {history.map((item: ServiceHistory) => (
                <Card key={item.id} className="hover:shadow-lg transition-all duration-200">
                  <CardContent className="p-6">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-4">
                        <div className="w-12 h-12 rounded-lg bg-gradient-to-r from-blue-500 to-blue-700 flex items-center justify-center text-white text-xl">
                          {getServiceIcon(item.serviceName)}
                        </div>
                        
                        <div>
                          <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                            {item.displayName}
                          </h3>
                          <div className="flex items-center gap-2 mt-1">
                            <Clock className="w-4 h-4 text-gray-500" />
                            <span className="text-sm text-gray-500">
                              {formatTimeAgo(item.usedAt)}
                            </span>
                          </div>
                        </div>
                      </div>
                      
                      <div className="flex items-center gap-3">
                        <div className="text-right">
                          <div className="flex items-center gap-2 mb-1">
                            <User className="w-4 h-4 text-gray-500" />
                            <span className="text-sm font-medium text-gray-900 dark:text-white">
                              {item.adminName}
                            </span>
                          </div>
                          {getRankBadge(item.adminRank)}
                        </div>
                        
                        <Avatar className="w-10 h-10">
                          {item.profilePhoto ? (
                            <AvatarImage src={`/${item.profilePhoto}`} alt={item.adminName} />
                          ) : (
                            <AvatarFallback className="bg-gradient-to-br from-blue-500 to-purple-600 text-white font-bold">
                              {item.adminName.charAt(0)}
                            </AvatarFallback>
                          )}
                        </Avatar>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}