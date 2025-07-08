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
    <div className="min-h-screen flex">
      {/* Left Side - Login Form */}
      <div className="w-full lg:w-1/2 flex flex-col justify-center px-6 py-12 lg:px-16 bg-slate-900">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="flex items-center space-x-3 bg-slate-800/50 backdrop-blur-sm rounded-xl px-4 py-3 border border-slate-700/50">
                <Shield className="h-6 w-6 text-blue-400" />
                <span className="font-bold text-white text-lg tracking-wide">DATA SYSTEM</span>
              </div>
            </div>
            <div className="bg-slate-800/50 backdrop-blur-sm rounded-xl p-1 border border-slate-700/50">
              <ThemeToggle />
            </div>
          </div>
        </div>

        {/* Login Form */}
        <div className="max-w-md mx-auto w-full">
          <Card className="bg-slate-800/80 backdrop-blur-xl border-slate-700/50 shadow-2xl">
            <CardHeader className="space-y-6">
              <div className="text-left">
                <CardTitle className="text-2xl font-bold text-white mb-2">
                  Acessar sua conta
                </CardTitle>
                <CardDescription className="text-slate-400">
                  Não possui uma conta? <button className="text-blue-400 hover:text-blue-300 font-medium" onClick={() => alert('Planos disponíveis:\n\n🥉 Bronze - Em breve\n🥈 Prata - Em breve\n🥇 Ouro - Em breve')}>Assine um plano!</button>
                </CardDescription>
              </div>
            </CardHeader>
            
            <CardContent className="space-y-6">
              <form onSubmit={handleSubmit} className="space-y-6">
                {/* Username Input */}
                <div className="space-y-2">
                  <Label htmlFor="username" className="text-sm text-slate-300">
                    E-mail ou usuário
                  </Label>
                  <Input
                    id="username"
                    type="text"
                    placeholder=""
                    disabled
                    className="h-12 bg-slate-700/50 border-slate-600 text-slate-400 placeholder:text-slate-500"
                  />
                </div>

                {/* Password Input */}
                <div className="space-y-2">
                  <Label htmlFor="key" className="text-sm text-slate-300">
                    Senha
                  </Label>
                  <Input
                    id="key"
                    type="password"
                    placeholder=""
                    value={key}
                    onChange={(e) => setKey(e.target.value)}
                    className="h-12 bg-slate-700/50 border-slate-600 text-white placeholder:text-slate-500 focus:border-blue-500 focus:ring-blue-500/20"
                  />
                </div>

                {/* Remember and Forgot */}
                <div className="flex items-center justify-between text-sm">
                  <label className="flex items-center text-slate-400">
                    <input type="checkbox" className="mr-2 rounded bg-slate-700 border-slate-600" />
                    Lembrar-me
                  </label>
                  <button type="button" className="text-blue-400 hover:text-blue-300">
                    Esqueceu sua senha?
                  </button>
                </div>

                {/* Submit Button */}
                <Button 
                  type="submit" 
                  className="w-full h-12 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white font-semibold shadow-lg hover:shadow-xl transition-all duration-200"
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
              
              {/* Footer */}
              <div className="text-center pt-4 text-xs text-slate-500">
                DATA SYSTEM © 2024 - 2025
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Right Side - Background Image */}
      <div className="hidden lg:block lg:w-1/2 relative overflow-hidden">
        <div 
          className="absolute inset-0 bg-cover bg-center bg-no-repeat"
          style={{
            backgroundImage: 'url(/images/futuristic-city.svg)'
          }}
        />
        <div className="absolute inset-0 bg-gradient-to-l from-slate-900/20 to-transparent" />
      </div>
    </div>
  );
}