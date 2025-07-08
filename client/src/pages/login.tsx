import { useState } from "react";
import { useLocation } from "wouter";
import { useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { ThemeToggle } from "@/components/theme-toggle";
import { Shield, Lock } from "lucide-react";
import Logo from "@/components/logo";

export default function Login() {
  const [key, setKey] = useState("");
  const [, setLocation] = useLocation();
  const { toast } = useToast();

  const loginMutation = useMutation({
    mutationFn: async (adminKey: string) => {
      const response = await apiRequest('POST', '/api/admins/login', { key: adminKey });
      return response.json();
    },
    onSuccess: (data) => {
      localStorage.setItem('admin', JSON.stringify(data.admin));
      toast({
        title: "Login realizado com sucesso!",
        description: `Bem-vindo, ${data.admin.nome}!`,
      });
      setLocation("/dashboard");
    },
    onError: () => {
      toast({
        title: "Erro no login",
        description: "Chave inválida. Tente novamente.",
        variant: "destructive",
      });
    }
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!key.trim()) {
      toast({
        title: "Campo obrigatório",
        description: "Digite sua chave de acesso.",
        variant: "destructive",
      });
      return;
    }
    loginMutation.mutate(key);
  };

  return (
    <div className="min-h-screen relative overflow-hidden bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100 dark:from-slate-900 dark:via-slate-800 dark:to-slate-900">
      {/* Background Pattern */}
      <div className="absolute inset-0 bg-grid-slate-100 dark:bg-grid-slate-700 bg-[size:20px_20px] opacity-40" />
      <div className="absolute inset-0 bg-gradient-to-t from-white/50 to-transparent dark:from-slate-900/50" />
      
      {/* Header */}
      <div className="absolute top-4 left-4 right-4 z-10">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="flex items-center space-x-2 bg-white/70 dark:bg-slate-800/70 backdrop-blur-sm rounded-lg px-3 py-2 border border-slate-200/50 dark:border-slate-700/50">
              <Shield className="h-5 w-5 text-blue-600 dark:text-blue-400" />
              <span className="font-semibold text-slate-700 dark:text-slate-300">DATA SYSTEM</span>
            </div>
          </div>
          <ThemeToggle />
        </div>
      </div>

      {/* Main Content */}
      <div className="min-h-screen flex items-center justify-center px-4 pt-20 pb-8">
        <div className="w-full max-w-md relative">
          {/* Glow Effect */}
          <div className="absolute -inset-1 bg-gradient-to-r from-blue-600 to-purple-600 rounded-2xl blur opacity-25 dark:opacity-40"></div>
          
          {/* Login Card */}
          <Card className="relative bg-white/80 dark:bg-slate-800/90 backdrop-blur-xl border-slate-200/50 dark:border-slate-700/50 shadow-2xl">
            <CardHeader className="text-center space-y-6 pb-8">
              {/* Logo Section */}
              <div className="flex justify-center">
                <div className="relative">
                  <div className="absolute -inset-2 bg-gradient-to-r from-blue-600 to-purple-600 rounded-full blur opacity-30"></div>
                  <div className="relative bg-gradient-to-r from-blue-600 to-purple-600 p-4 rounded-full">
                    <Logo size={32} className="text-white" />
                  </div>
                </div>
              </div>
              
              {/* Title */}
              <div className="space-y-3">
                <CardTitle className="text-3xl font-bold bg-gradient-to-r from-slate-900 to-slate-600 dark:from-white dark:to-slate-300 bg-clip-text text-transparent">
                  Acessar sua conta
                </CardTitle>
                <CardDescription className="text-slate-600 dark:text-slate-400 text-base">
                  Digite sua chave de acesso para continuar
                </CardDescription>
              </div>
            </CardHeader>
            
            <CardContent className="space-y-6 pb-8">
              <form onSubmit={handleSubmit} className="space-y-6">
                {/* Key Input */}
                <div className="space-y-3">
                  <Label 
                    htmlFor="key" 
                    className="text-sm font-medium text-slate-700 dark:text-slate-300 flex items-center gap-2"
                  >
                    <Lock className="h-4 w-4" />
                    Chave de acesso
                  </Label>
                  <Input
                    id="key"
                    type="password"
                    placeholder="Digite sua chave"
                    value={key}
                    onChange={(e) => setKey(e.target.value)}
                    className="h-12 bg-slate-50/50 dark:bg-slate-700/50 border-slate-300/50 dark:border-slate-600/50 focus:border-blue-500 dark:focus:border-blue-400 focus:ring-blue-500/20 placeholder:text-slate-400 dark:placeholder:text-slate-500"
                  />
                </div>

                {/* Submit Button */}
                <Button 
                  type="submit" 
                  className="w-full h-12 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white font-semibold shadow-lg hover:shadow-xl transition-all duration-200 transform hover:scale-[1.02]"
                  disabled={loginMutation.isPending}
                >
                  {loginMutation.isPending ? (
                    <div className="flex items-center gap-2">
                      <div className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent"></div>
                      Entrando...
                    </div>
                  ) : (
                    "Entrar"
                  )}
                </Button>
              </form>
              
              {/* Footer Info */}
              <div className="text-center pt-4 border-t border-slate-200/50 dark:border-slate-700/50">
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  DATA SYSTEM © 2024 - 2025
                </p>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}