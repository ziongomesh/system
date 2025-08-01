import { useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Mail, Lock, Settings, Clock, Shield } from "lucide-react";
import Sidebar from "@/components/sidebar";
import Header from "@/components/header";

export default function BotEmail() {
  useEffect(() => {
    document.title = "Bot Email - Acesso Restrito";
  }, []);

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950 flex">
      <Sidebar />
      
      <div className="flex-1 flex flex-col">
        <Header />
        
        <main className="p-6">
          <div className="max-w-7xl mx-auto space-y-6">
            <div className="mb-6">
              <div className="flex items-center gap-3 mb-2">
                <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Bot Email</h1>
                <Badge variant="secondary" className="bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200">
                  <Lock className="w-3 h-3 mr-1" />
                  Acesso Restrito
                </Badge>
              </div>
              <p className="text-gray-600 dark:text-gray-400">
                Sistema automatizado de envio de emails com anexos e templates personalizados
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
                    O Bot Email está em desenvolvimento e será liberado em breve
                  </p>
                </div>
                <Button disabled variant="outline" className="w-full">
                  <Lock className="w-4 h-4 mr-2" />
                  Funcionalidade Bloqueada
                </Button>
              </CardContent>
            </Card>
          </div>
        </main>
      </div>
    </div>
  );
}