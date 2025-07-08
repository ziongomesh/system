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
    <div className="min-h-screen relative overflow-hidden">
      {/* Background Banner */}
      <div className="absolute inset-0 bg-gradient-to-br from-blue-600 via-purple-600 to-indigo-800 dark:from-slate-900 dark:via-purple-900 dark:to-indigo-900" />
      
      {/* Animated Background Elements */}
      <div className="absolute inset-0">
        <div className="absolute top-0 left-0 w-72 h-72 bg-white/10 rounded-full blur-3xl animate-pulse"></div>
        <div className="absolute top-0 right-0 w-96 h-96 bg-purple-300/20 rounded-full blur-3xl animate-pulse" style={{animationDelay: '1s'}}></div>
        <div className="absolute bottom-0 left-1/3 w-80 h-80 bg-blue-300/20 rounded-full blur-3xl animate-pulse" style={{animationDelay: '2s'}}></div>
      </div>
      
      {/* Geometric Pattern Overlay */}
      <div className="absolute inset-0 opacity-10">
        <svg className="w-full h-full" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <pattern id="grid" width="60" height="60" patternUnits="userSpaceOnUse">
              <path d="M 60 0 L 0 0 0 60" fill="none" stroke="white" strokeWidth="1"/>
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#grid)" />
        </svg>
      </div>
      
      {/* Gradient Overlay */}
      <div className="absolute inset-0 bg-gradient-to-t from-black/20 via-transparent to-black/10" />
      
      {/* Header */}
      <div className="absolute top-6 left-6 right-6 z-10">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="flex items-center space-x-3 bg-white/20 backdrop-blur-md rounded-xl px-4 py-3 border border-white/20">
              <Shield className="h-6 w-6 text-white" />
              <span className="font-bold text-white text-lg tracking-wide">DATA SYSTEM</span>
            </div>
          </div>
          <div className="bg-white/20 backdrop-blur-md rounded-xl p-1 border border-white/20">
            <ThemeToggle />
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="min-h-screen flex items-center justify-center px-6 pt-24 pb-12">
        <div className="w-full max-w-lg relative">
          {/* Enhanced Glow Effect */}
          <div className="absolute -inset-4 bg-gradient-to-r from-white/30 to-white/10 rounded-3xl blur-xl"></div>
          
          {/* Login Card */}
          <Card className="relative bg-white/95 backdrop-blur-2xl border-white/20 shadow-2xl shadow-black/20">
            <CardHeader className="text-center space-y-8 pb-8">
              {/* Logo Section */}
              <div className="flex justify-center">
                <div className="relative">
                  <div className="absolute -inset-3 bg-gradient-to-r from-blue-400 to-purple-500 rounded-full blur-lg opacity-50 animate-pulse"></div>
                  <div className="relative bg-gradient-to-r from-blue-500 to-purple-600 p-5 rounded-full shadow-xl">
                    <Logo size={40} className="text-white" />
                  </div>
                </div>
              </div>
              
              {/* Welcome Banner */}
              <div className="bg-gradient-to-r from-blue-50 to-purple-50 rounded-2xl p-6 space-y-4">
                <CardTitle className="text-4xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                  Bem-vindo!
                </CardTitle>
                <CardDescription className="text-slate-700 text-lg font-medium">
                  Acesse o DATA SYSTEM com sua chave de segurança
                </CardDescription>
                <div className="flex items-center justify-center space-x-2 text-sm text-slate-500">
                  <Shield className="h-4 w-4" />
                  <span>Sistema protegido por criptografia</span>
                </div>
              </div>
            </CardHeader>
            
            <CardContent className="space-y-6 pb-8">
              <form onSubmit={handleSubmit} className="space-y-6">
                {/* Key Input */}
                <div className="space-y-3">
                  <Label 
                    htmlFor="key" 
                    className="text-sm font-semibold text-slate-800 flex items-center gap-2"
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
                    className="h-14 bg-slate-50 border-slate-300 focus:border-blue-500 focus:ring-blue-500/20 placeholder:text-slate-400 text-lg font-medium shadow-sm"
                  />
                </div>

                {/* Submit Button */}
                <Button 
                  type="submit" 
                  className="w-full h-14 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white font-bold text-lg shadow-xl hover:shadow-2xl transition-all duration-300 transform hover:scale-[1.02] hover:-translate-y-1"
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
              <div className="text-center pt-6 border-t border-slate-200">
                <div className="flex items-center justify-center space-x-4 text-sm text-slate-600">
                  <div className="flex items-center space-x-1">
                    <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
                    <span>Sistema Online</span>
                  </div>
                  <span>•</span>
                  <span>DATA SYSTEM © 2024 - 2025</span>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}