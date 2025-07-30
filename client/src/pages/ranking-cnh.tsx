import { useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Trophy, Medal, Award, ArrowLeft } from "lucide-react";
import { getQueryFn } from "@/lib/queryClient";
import { Button } from "@/components/ui/button";
import { useLocation } from "wouter";
import Sidebar from "@/components/sidebar";

interface RankingAdmin {
  id: number;
  nome: string;
  rank: string;
  cnhCount: number;
  profilePhoto?: string;
  position: number;
}

export default function RankingCnh() {
  const [, setLocation] = useLocation();
  
  useEffect(() => {
    document.title = "Ranking de Serviços";
  }, []);

  const { data: ranking = [], isLoading } = useQuery({
    queryKey: ['/api/ranking/cnh'],
    queryFn: getQueryFn(),
  });

  const getMedalIcon = (position: number) => {
    switch (position) {
      case 1:
        return <Trophy className="w-8 h-8 text-yellow-500" />;
      case 2:
        return <Medal className="w-8 h-8 text-gray-400" />;
      case 3:
        return <Award className="w-8 h-8 text-amber-600" />;
      default:
        return <div className="w-8 h-8 flex items-center justify-center bg-gray-100 dark:bg-gray-800 rounded-full text-sm font-bold">{position}</div>;
    }
  };

  const getMedalBadge = (position: number) => {
    switch (position) {
      case 1:
        return <Badge className="bg-gradient-to-r from-yellow-400 to-yellow-600 text-white">🥇 OURO</Badge>;
      case 2:
        return <Badge className="bg-gradient-to-r from-gray-300 to-gray-500 text-white">🥈 PRATA</Badge>;
      case 3:
        return <Badge className="bg-gradient-to-r from-amber-400 to-amber-600 text-white">🥉 BRONZE</Badge>;
      default:
        return null;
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

  if (isLoading) {
    return (
      <div className="flex h-screen bg-gray-50 dark:bg-gray-900">
        <Sidebar />
        <div className="flex-1 p-8">
          <div className="text-center">Carregando ranking...</div>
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
                <Trophy className="w-8 h-8 text-yellow-500" />
                <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
                  Ranking de Serviços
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
              Top administradores por quantidade de CNHs criadas
            </p>
          </div>

          <div className="space-y-4">
            {ranking.length === 0 ? (
              <Card>
                <CardContent className="p-8 text-center">
                  <Trophy className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                  <p className="text-gray-500">Nenhuma CNH criada ainda</p>
                </CardContent>
              </Card>
            ) : (
              ranking.map((admin: RankingAdmin) => (
                <Card key={admin.id} className={`transition-all duration-200 hover:shadow-lg ${
                  admin.position <= 3 ? 'ring-2 ring-yellow-200 dark:ring-yellow-800' : ''
                }`}>
                  <CardContent className="p-6">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-4">
                        <div className="flex items-center gap-3">
                          {getMedalIcon(admin.position)}
                          <div className="text-2xl font-bold text-gray-500">
                            #{admin.position}
                          </div>
                        </div>
                        
                        <Avatar className="w-12 h-12">
                          {admin.profilePhoto ? (
                            <AvatarImage src={`/${admin.profilePhoto}`} alt={admin.nome} />
                          ) : (
                            <AvatarFallback className="bg-gradient-to-br from-blue-500 to-purple-600 text-white font-bold">
                              {admin.nome.charAt(0)}
                            </AvatarFallback>
                          )}
                        </Avatar>
                        
                        <div>
                          <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                            {admin.nome}
                          </h3>
                          <div className="flex items-center gap-2 mt-1">
                            {getRankBadge(admin.rank)}
                            {getMedalBadge(admin.position)}
                          </div>
                        </div>
                      </div>
                      
                      <div className="text-right">
                        <div className="text-3xl font-bold text-blue-600 dark:text-blue-400">
                          {admin.cnhCount}
                        </div>
                        <div className="text-sm text-gray-500">
                          CNH{admin.cnhCount !== 1 ? 's' : ''} criada{admin.cnhCount !== 1 ? 's' : ''}
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}