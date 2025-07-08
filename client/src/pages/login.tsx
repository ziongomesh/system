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
import { Shield, Lock, User } from "lucide-react";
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
    <div className="min-h-screen flex bg-slate-900">
      {/* Left Side - Login Form */}
      <div className="w-full lg:w-2/5 flex flex-col justify-center px-8 py-12 lg:px-12 bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 relative overflow-hidden">
        {/* Background overlay pattern */}
        <div className="absolute inset-0 opacity-5">
          <div className="absolute inset-0" style={{
            backgroundImage: `radial-gradient(circle at 25% 25%, #3b82f6 0%, transparent 50%), 
                             radial-gradient(circle at 75% 75%, #8b5cf6 0%, transparent 50%)`
          }}></div>
        </div>
        
        {/* Header */}
        <div className="relative z-10 mb-12">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="flex items-center space-x-3">
                <div className="bg-gradient-to-r from-blue-500 to-purple-600 p-2 rounded-lg">
                  <Shield className="h-5 w-5 text-white" />
                </div>
                <span className="font-bold text-white text-xl">DATA SYSTEM</span>
              </div>
            </div>
            <ThemeToggle />
          </div>
        </div>

        {/* Login Form */}
        <div className="relative z-10 max-w-sm w-full">
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-white mb-3">Acessar sua conta</h1>
            <p className="text-slate-400 text-sm">
              Não possui uma conta? <button 
                className="text-blue-400 hover:text-blue-300 font-medium underline" 
                onClick={() => alert('Planos disponíveis:\n\n🥉 Bronze - Em breve\n🥈 Prata - Em breve\n🥇 Ouro - Em breve')}
              >
                Assine um plano!
              </button>
            </p>
          </div>
          
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Username Input */}
            <div className="space-y-2">
              <div className="relative">
                <User className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-slate-400" />
                <Input
                  id="username"
                  type="text"
                  placeholder="E-mail ou usuário"
                  disabled
                  className="h-14 pl-12 bg-slate-800/60 border-slate-600/50 text-slate-400 placeholder:text-slate-500 rounded-lg"
                />
              </div>
            </div>

            {/* Password Input */}
            <div className="space-y-2">
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-slate-400" />
                <Input
                  id="key"
                  type="password"
                  placeholder="Senha"
                  value={key}
                  onChange={(e) => setKey(e.target.value)}
                  className="h-14 pl-12 bg-slate-800/60 border-slate-600/50 text-white placeholder:text-slate-500 focus:border-blue-400 focus:ring-1 focus:ring-blue-400/20 rounded-lg"
                />
              </div>
            </div>

            {/* Remember and Forgot */}
            <div className="flex items-center justify-between text-sm">
              <label className="flex items-center text-slate-400 cursor-pointer">
                <input type="checkbox" className="mr-2 rounded bg-slate-700 border-slate-600 text-blue-500 focus:ring-blue-500" />
                Lembrar-me
              </label>
              <button type="button" className="text-blue-400 hover:text-blue-300 hover:underline">
                Esqueceu sua senha?
              </button>
            </div>

            {/* Submit Button */}
            <Button 
              type="submit" 
              className="w-full h-14 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white font-semibold text-lg rounded-lg shadow-lg hover:shadow-xl transition-all duration-200 transform hover:scale-[1.01]"
              disabled={loginMutation.isPending}
            >
              {loginMutation.isPending ? (
                <div className="flex items-center gap-2">
                  <div className="h-5 w-5 animate-spin rounded-full border-2 border-white border-t-transparent"></div>
                  Entrando...
                </div>
              ) : (
                "Entrar"
              )}
            </Button>
          </form>
          
          {/* Footer */}
          <div className="mt-8 text-center text-xs text-slate-500">
            <div className="flex items-center justify-center space-x-2">
              <span>DATA SYSTEM © 2024 - 2025</span>
              <div className="flex items-center space-x-2">
                <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
                <span className="text-green-400">Online</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Right Side - Background Image */}
      <div className="hidden lg:block lg:w-3/5 relative overflow-hidden">
        <div 
          className="absolute inset-0 bg-cover bg-center bg-no-repeat transform scale-110"
          style={{
            backgroundImage: 'url(/images/futuristic-city.svg)'
          }}
        />
        <div className="absolute inset-0 bg-gradient-to-l from-slate-900/30 via-transparent to-slate-900/10" />
        
        {/* Floating elements overlay */}
        <div className="absolute inset-0">
          <div className="absolute top-1/4 right-1/4 w-32 h-32 bg-blue-500/10 rounded-full blur-xl animate-pulse"></div>
          <div className="absolute bottom-1/3 left-1/4 w-24 h-24 bg-purple-500/10 rounded-full blur-xl animate-pulse" style={{animationDelay: '1s'}}></div>
        </div>
      </div>
    </div>
  );
}