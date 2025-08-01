import { useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Trophy, Lock, Shield, Clock, ArrowLeft } from "lucide-react";
import { useLocation } from "wouter";
import Sidebar from "@/components/sidebar";

export default function RankingCnh() {
  const [, setLocation] = useLocation();
  
  useEffect(() => {
    document.title = "Top Usuários - Acesso Restrito";
  }, []);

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
                  Top Usuários
                </h1>
                <Badge variant="secondary" className="bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200">
                  <Lock className="w-3 h-3 mr-1" />
                  Acesso Restrito
                </Badge>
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
              Ranking de usuários por atividade no sistema
            </p>
          </div>

          {/* Access Restricted Card */}
          <Card className="border-red-200 dark:border-red-800">
            <CardHeader className="text-center pb-4">
              <div className="mx-auto w-16 h-16 bg-red-100 dark:bg-red-900 rounded-full flex items-center justify-center mb-4">
                <Shield className="w-8 h-8 text-red-600 dark:text-red-400" />
              </div>
              <CardTitle className="text-red-800 dark:text-red-200">
                Acesso Temporariamente Restrito
              </CardTitle>
              <CardDescription className="text-red-600 dark:text-red-400">
                Esta funcionalidade está temporariamente bloqueada para manutenção
              </CardDescription>
            </CardHeader>
            <CardContent className="text-center">
              <div className="bg-red-50 dark:bg-red-900/20 p-4 rounded-lg mb-4">
                <Clock className="w-6 h-6 text-red-600 dark:text-red-400 mx-auto mb-2" />
                <p className="text-sm text-red-700 dark:text-red-300">
                  O ranking de usuários está em desenvolvimento e será liberado em breve
                </p>
              </div>
              <Button disabled variant="outline" className="w-full">
                <Lock className="w-4 h-4 mr-2" />
                Funcionalidade Bloqueada
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}