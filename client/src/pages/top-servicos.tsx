import { useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { BarChart3, TrendingUp, Activity } from "lucide-react";
import { getQueryFn } from "@/lib/queryClient";
import Sidebar from "@/components/sidebar";

interface TopService {
  serviceName: string;
  displayName: string;
  usageCount: number;
  percentage: number;
}

export default function TopServicos() {
  useEffect(() => {
    document.title = "Top Serviços";
  }, []);

  const { data: topServices = [], isLoading } = useQuery({
    queryKey: ['/api/stats/top-services'],
    queryFn: getQueryFn(),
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

  const getServiceColor = (index: number) => {
    const colors = [
      'from-blue-500 to-blue-700',
      'from-green-500 to-green-700',
      'from-purple-500 to-purple-700',
      'from-orange-500 to-orange-700',
      'from-red-500 to-red-700',
    ];
    return colors[index % colors.length];
  };

  if (isLoading) {
    return (
      <div className="flex h-screen bg-gray-50 dark:bg-gray-900">
        <Sidebar />
        <div className="flex-1 p-8">
          <div className="text-center">Carregando estatísticas...</div>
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
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white flex items-center gap-3">
              <BarChart3 className="w-8 h-8 text-blue-600" />
              Top Serviços Mais Usados
            </h1>
            <p className="text-gray-600 dark:text-gray-400 mt-2">
              Estatísticas de uso dos serviços do sistema
            </p>
          </div>

          {topServices.length === 0 ? (
            <Card>
              <CardContent className="p-8 text-center">
                <Activity className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                <p className="text-gray-500">Nenhum serviço utilizado ainda</p>
              </CardContent>
            </Card>
          ) : (
            <div className="grid gap-6">
              {topServices.map((service: TopService, index: number) => (
                <Card key={service.serviceName} className="hover:shadow-lg transition-all duration-200">
                  <CardContent className="p-6">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-4">
                        <div className={`w-12 h-12 rounded-lg bg-gradient-to-r ${getServiceColor(index)} flex items-center justify-center text-white text-xl`}>
                          {getServiceIcon(service.serviceName)}
                        </div>
                        
                        <div>
                          <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                            {service.displayName}
                          </h3>
                          <div className="flex items-center gap-2 mt-1">
                            <Badge variant="secondary">#{index + 1}</Badge>
                            <span className="text-sm text-gray-500">
                              {service.percentage.toFixed(1)}% do total
                            </span>
                          </div>
                        </div>
                      </div>
                      
                      <div className="text-right">
                        <div className="text-3xl font-bold text-blue-600 dark:text-blue-400">
                          {service.usageCount}
                        </div>
                        <div className="text-sm text-gray-500 flex items-center gap-1">
                          <TrendingUp className="w-4 h-4" />
                          uso{service.usageCount !== 1 ? 's' : ''}
                        </div>
                      </div>
                    </div>
                    
                    {/* Progress bar */}
                    <div className="mt-4">
                      <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                        <div 
                          className={`h-2 rounded-full bg-gradient-to-r ${getServiceColor(index)} transition-all duration-500`}
                          style={{ width: `${service.percentage}%` }}
                        />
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