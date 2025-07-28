import { useEffect, useState } from "react";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { ArrowLeft, Calendar, Construction } from "lucide-react";
import Logo from "@/components/logo";

interface Admin {
  id: number;
  nome: string;
  key: string;
  creditos: number;
  rank: number;
}

export default function CnhD2025() {
  const [admin, setAdmin] = useState<Admin | null>(null);
  const [, setLocation] = useLocation();

  useEffect(() => {
    const storedAdmin = localStorage.getItem('admin');
    if (!storedAdmin) {
      setLocation("/login");
      return;
    }
    setAdmin(JSON.parse(storedAdmin));
  }, [setLocation]);

  if (!admin) return null;

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-gray-900 dark:to-gray-800">
      {/* Header */}
      <div className="bg-white dark:bg-gray-800 shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center space-x-4">
              <Button 
                variant="ghost" 
                size="sm"
                onClick={() => setLocation("/dashboard")}
              >
                <ArrowLeft className="h-4 w-4 mr-2" />
                Voltar ao Dashboard
              </Button>
              <Logo size={24} />
              <h1 className="text-xl font-bold text-gray-900 dark:text-white">
                Data System - Criar CNH D2025
              </h1>
            </div>
            <div className="text-sm text-gray-600 dark:text-gray-400">
              {admin.creditos} créditos disponíveis
            </div>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <Card className="text-center">
          <CardHeader>
            <div className="mx-auto mb-4 p-6 bg-blue-100 rounded-full w-fit">
              <Construction className="h-16 w-16 text-blue-600" />
            </div>
            <CardTitle className="text-2xl text-blue-600">CNH Modelo D2025</CardTitle>
            <CardDescription className="text-lg">
              Nova Carteira Nacional de Habilitação com design atualizado
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="bg-blue-50 p-6 rounded-lg">
              <h3 className="font-semibold text-blue-800 mb-2">Em Desenvolvimento</h3>
              <p className="text-blue-700">
                O novo modelo de CNH D2025 está sendo desenvolvido com as últimas atualizações
                do DENATRAN. Esta funcionalidade estará disponível em breve.
              </p>
            </div>
            
            <div className="flex items-center justify-center space-x-2 text-gray-600">
              <Calendar className="h-5 w-5" />
              <span>Previsão de lançamento: Próximas semanas</span>
            </div>

            <div className="pt-4">
              <Button 
                onClick={() => setLocation("/dashboard")}
                size="lg"
              >
                Voltar ao Dashboard
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}