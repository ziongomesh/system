import { useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { ScrollArea } from "@/components/ui/scroll-area";
import { useWebSocket } from "@/hooks/useWebSocket";
import { BarChart3, TrendingUp, Users, Crown, Trophy, Medal, Award } from "lucide-react";

interface WeeklyService {
  serviceName: string;
  serviceType: string;
  weeklyCount: number;
  displayName: string;
  lastUsed: string;
}

interface TopRevendedor {
  adminId: number;
  adminName: string;
  totalServices: number;
  weeklyServices: number;
  position: number;
}

export default function TopServicos() {
  const { isConnected } = useWebSocket();

  useEffect(() => {
    document.title = "Top Serviços";
  }, []);

  const { data: weeklyServices = [], isLoading: servicesLoading } = useQuery<WeeklyService[]>({
    queryKey: ["/api/top-services/weekly"],
  });

  const { data: topRevendedores = [], isLoading: revendedoresLoading } = useQuery<TopRevendedor[]>({
    queryKey: ["/api/top-revendedores"],
  });

  const getMedalIcon = (position: number) => {
    switch (position) {
      case 1:
        return <Crown className="w-5 h-5 text-yellow-500" />;
      case 2:
        return <Trophy className="w-5 h-5 text-gray-400" />;
      case 3:
        return <Medal className="w-5 h-5 text-amber-600" />;
      default:
        return <Award className="w-5 h-5 text-blue-500" />;
    }
  };

  const getServiceTypeColor = (serviceType: string) => {
    switch (serviceType) {
      case 'cnh_digital':
        return 'bg-blue-500';
      case 'ferramentas':
        return 'bg-green-500';
      case 'carteira_estudante':
        return 'bg-purple-500';
      default:
        return 'bg-gray-500';
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950 p-3 sm:p-6">
      <div className="max-w-7xl mx-auto space-y-4 sm:space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
              <BarChart3 className="w-6 h-6 sm:w-8 sm:h-8" />
              Top Serviços
            </h1>
            <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
              Análise semanal dos serviços mais utilizados e ranking de revendedores
            </p>
          </div>
          
          <div className="flex items-center gap-2">
            <Badge variant={isConnected ? "default" : "secondary"} className="text-xs">
              {isConnected ? "🟢 Online" : "🔴 Offline"}
            </Badge>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6">
          {/* Top Serviços da Semana */}
          <Card>
            <CardHeader className="p-4 sm:p-6">
              <CardTitle className="flex items-center gap-2 text-lg sm:text-xl">
                <TrendingUp className="w-5 h-5" />
                Serviços Mais Usados (Última Semana)
              </CardTitle>
              <CardDescription className="text-sm">
                Ranking dos serviços com mais utilização nos últimos 7 dias
              </CardDescription>
            </CardHeader>
            
            <CardContent className="p-4 sm:p-6 pt-0">
              {servicesLoading ? (
                <div className="space-y-3">
                  {[...Array(5)].map((_, i) => (
                    <div key={i} className="flex items-center space-x-3">
                      <div className="w-8 h-8 bg-gray-200 dark:bg-gray-700 rounded animate-pulse" />
                      <div className="flex-1 space-y-1">
                        <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded animate-pulse" />
                        <div className="h-3 bg-gray-200 dark:bg-gray-700 rounded w-3/4 animate-pulse" />
                      </div>
                    </div>
                  ))}
                </div>
              ) : weeklyServices.length === 0 ? (
                <div className="text-center py-8 text-gray-500 dark:text-gray-400">
                  <BarChart3 className="w-12 h-12 mx-auto mb-3 opacity-50" />
                  <p>Nenhum serviço utilizado esta semana</p>
                </div>
              ) : (
                <ScrollArea className="h-[400px]">
                  <div className="space-y-3">
                    {weeklyServices.map((service, index) => (
                      <div key={`${service.serviceName}-${index}`} className="flex items-center justify-between p-3 border border-gray-200 dark:border-gray-700 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors">
                        <div className="flex items-center space-x-3">
                          <div className="relative">
                            <div className={`w-3 h-3 rounded-full ${getServiceTypeColor(service.serviceType)}`} />
                            <Badge variant="outline" className="absolute -top-2 -right-2 text-xs px-1 py-0 h-5">
                              {index + 1}
                            </Badge>
                          </div>
                          <div>
                            <p className="font-medium text-gray-900 dark:text-white text-sm sm:text-base">
                              {service.displayName || service.serviceName}
                            </p>
                            <p className="text-xs text-gray-500 dark:text-gray-400">
                              Tipo: {service.serviceType}
                            </p>
                          </div>
                        </div>
                        <div className="text-right">
                          <p className="font-bold text-blue-600 dark:text-blue-400 text-sm sm:text-base">
                            {service.weeklyCount}
                          </p>
                          <p className="text-xs text-gray-500 dark:text-gray-400">
                            utilizações
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </ScrollArea>
              )}
            </CardContent>
          </Card>

          {/* Top Revendedores */}
          <Card>
            <CardHeader className="p-4 sm:p-6">
              <CardTitle className="flex items-center gap-2 text-lg sm:text-xl">
                <Users className="w-5 h-5" />
                Top Revendedores (Última Semana)
              </CardTitle>
              <CardDescription className="text-sm">
                Ranking dos revendedores mais ativos nos últimos 7 dias
              </CardDescription>
            </CardHeader>
            
            <CardContent className="p-4 sm:p-6 pt-0">
              {revendedoresLoading ? (
                <div className="space-y-3">
                  {[...Array(5)].map((_, i) => (
                    <div key={i} className="flex items-center space-x-3">
                      <div className="w-8 h-8 bg-gray-200 dark:bg-gray-700 rounded animate-pulse" />
                      <div className="flex-1 space-y-1">
                        <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded animate-pulse" />
                        <div className="h-3 bg-gray-200 dark:bg-gray-700 rounded w-2/3 animate-pulse" />
                      </div>
                    </div>
                  ))}
                </div>
              ) : topRevendedores.length === 0 ? (
                <div className="text-center py-8 text-gray-500 dark:text-gray-400">
                  <Users className="w-12 h-12 mx-auto mb-3 opacity-50" />
                  <p>Nenhuma atividade de revendedores esta semana</p>
                </div>
              ) : (
                <ScrollArea className="h-[400px]">
                  <div className="space-y-3">
                    {topRevendedores.map((revendedor, index) => (
                      <div key={revendedor.adminId} className="flex items-center justify-between p-3 border border-gray-200 dark:border-gray-700 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors">
                        <div className="flex items-center space-x-3">
                          <div className="flex items-center justify-center">
                            {getMedalIcon(revendedor.position)}
                          </div>
                          <div>
                            <p className="font-medium text-gray-900 dark:text-white text-sm sm:text-base">
                              {revendedor.adminName}
                            </p>
                            <p className="text-xs text-gray-500 dark:text-gray-400">
                              Total: {revendedor.totalServices} serviços
                            </p>
                          </div>
                        </div>
                        <div className="text-right">
                          <p className="font-bold text-green-600 dark:text-green-400 text-sm sm:text-base">
                            {revendedor.weeklyServices}
                          </p>
                          <p className="text-xs text-gray-500 dark:text-gray-400">
                            esta semana
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </ScrollArea>
              )}
            </CardContent>
          </Card>
        </div>

        {/* SQL Queries Info */}
        <Card>
          <CardHeader className="p-4 sm:p-6">
            <CardTitle className="flex items-center gap-2 text-lg sm:text-xl">
              <BarChart3 className="w-5 h-5" />
              Consultas SQL Utilizadas
            </CardTitle>
            <CardDescription className="text-sm">
              Queries utilizadas para gerar os relatórios de top serviços e revendedores
            </CardDescription>
          </CardHeader>
          
          <CardContent className="p-4 sm:p-6 pt-0 space-y-4">
            <div>
              <h4 className="font-semibold text-gray-900 dark:text-white mb-2">Top Serviços Semanais:</h4>
              <div className="bg-gray-100 dark:bg-gray-800 p-3 rounded-lg text-sm font-mono overflow-x-auto">
                <pre className="text-gray-700 dark:text-gray-300">{`SELECT 
  service_name,
  service_type,
  COUNT(*) as weeklyCount,
  MAX(used_at) as lastUsed
FROM service_usage 
WHERE used_at >= (NOW() - INTERVAL '7 days')
GROUP BY service_name, service_type
ORDER BY weeklyCount DESC
LIMIT 10`}</pre>
              </div>
            </div>
            
            <Separator />
            
            <div>
              <h4 className="font-semibold text-gray-900 dark:text-white mb-2">Top Revendedores Semanais:</h4>
              <div className="bg-gray-100 dark:bg-gray-800 p-3 rounded-lg text-sm font-mono overflow-x-auto">
                <pre className="text-gray-700 dark:text-gray-300">{`SELECT 
  admin_id,
  admin_name,
  COUNT(*) as totalServices,
  COUNT(CASE WHEN used_at >= (NOW() - INTERVAL '7 days') THEN 1 END) as weeklyServices
FROM service_usage 
GROUP BY admin_id, admin_name
ORDER BY weeklyServices DESC, totalServices DESC
LIMIT 10`}</pre>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}