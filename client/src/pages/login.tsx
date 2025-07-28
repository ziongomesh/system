import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { Shield, Lock, User, Key } from "lucide-react";
import Logo from "@/components/logo";

export default function Login() {
  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");
  const [isRegister, setIsRegister] = useState(false);
  const [nome, setNome] = useState("");
  const [, setLocation] = useLocation();
  const { toast } = useToast();

  useEffect(() => {
    document.title = "DATA SYSTEM";
  }, []);

  const loginMutation = useMutation({
    mutationFn: async (data: { email: string; senha: string }) => {
      console.log('Frontend - Attempting login with:', { email: data.email, senhaLength: data.senha.length });
      const response = await apiRequest('POST', '/api/admins/login', data);
      const result = await response.json();
      console.log('Frontend - Login response:', result);
      return result;
    },
    onSuccess: (data) => {
      console.log('Frontend - Login successful:', data);
      localStorage.setItem('admin', JSON.stringify(data.admin));
      toast({
        title: "Login realizado com sucesso!",
        description: `Bem-vindo, ${data.admin.nome}!`,
      });
      setLocation("/dashboard");
    },
    onError: (error: any) => {
      console.error('Frontend - Login error:', error);
      toast({
        title: "Erro no login",
        description: error.message || "Email ou senha inválidos. Tente novamente.",
        variant: "destructive",
      });
    }
  });

  const registerMutation = useMutation({
    mutationFn: async (data: { nome: string; email: string; senha: string }) => {
      const response = await apiRequest('POST', '/api/admins/register', data);
      return response.json();
    },
    onSuccess: (data) => {
      toast({
        title: "Cadastro realizado com sucesso!",
        description: `Bem-vindo, ${data.admin.nome}! Você pode fazer login agora.`,
      });
      setIsRegister(false);
      setNome("");
      setEmail("");
      setSenha("");
    },
    onError: (error: any) => {
      toast({
        title: "Erro no cadastro",
        description: error.message || "Erro ao cadastrar usuário.",
        variant: "destructive",
      });
    }
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (isRegister) {
      // Validação para registro
      if (!nome.trim() || !email.trim() || !senha.trim()) {
        toast({
          title: "Campos obrigatórios",
          description: "Preencha todos os campos.",
          variant: "destructive",
        });
        return;
      }
      
      // Validação de senha melhorada
      if (senha.length < 6) {
        toast({
          title: "Senha muito curta",
          description: "A senha deve ter pelo menos 6 caracteres.",
          variant: "destructive",
        });
        return;
      }
      
      // Verificar se a senha contém apenas números
      if (/^\d+$/.test(senha)) {
        toast({
          title: "Senha inválida",
          description: "A senha não pode conter apenas números. Use letras e/ou caracteres especiais.",
          variant: "destructive",
        });
        return;
      }
      
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        toast({
          title: "Email inválido",
          description: "Digite um email válido.",
          variant: "destructive",
        });
        return;
      }
      
      registerMutation.mutate({ nome, email, senha });
    } else {
      // Validação para login
      if (!email.trim() || !senha.trim()) {
        toast({
          title: "Campos obrigatórios",
          description: "Digite seu email e senha.",
          variant: "destructive",
        });
        return;
      }
      
      loginMutation.mutate({ email, senha });
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 relative overflow-hidden flex items-center justify-center p-4">
      {/* Animated Background Elements */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        {/* Geometric shapes */}
        <div className="absolute top-20 left-10 w-32 h-32 bg-purple-500/10 rounded-full blur-xl"></div>
        <div className="absolute top-40 right-20 w-48 h-48 bg-blue-500/10 rounded-full blur-xl"></div>
        <div className="absolute bottom-20 left-20 w-40 h-40 bg-indigo-500/10 rounded-full blur-xl"></div>
        
        {/* Floating elements */}
        {[...Array(8)].map((_, i) => (
          <div
            key={i}
            className={`absolute w-2 h-2 bg-white/20 rounded-full animate-pulse`}
            style={{
              left: `${Math.random() * 100}%`,
              top: `${Math.random() * 100}%`,
              animationDelay: `${Math.random() * 2}s`,
            }}
          />
        ))}
      </div>

      {/* Modern Login Card */}
      <div className="w-full max-w-md mx-auto">
        <Card className="bg-white/95 backdrop-blur-sm shadow-2xl border-0 rounded-2xl overflow-hidden">
          {/* Header com gradiente */}
          <div className="bg-gradient-to-r from-purple-600 to-blue-600 p-6 text-center">
            <div className="mb-4">
              <Logo className="mx-auto mb-3" size="lg" />
            </div>
            <CardTitle className="text-2xl font-bold text-white mb-2">
              {isRegister ? "Criar Conta" : "DATA SYSTEM"}
            </CardTitle>
            <CardDescription className="text-purple-100">
              {isRegister ? "Registre-se para começar" : "Plataforma completa de CNH digital"}
            </CardDescription>
          </div>

          <CardContent className="p-6">
            <form onSubmit={handleSubmit} className="space-y-5">
              {isRegister && (
                <>
                  <div className="space-y-2">
                    <Label htmlFor="nome" className="text-sm font-semibold text-gray-700">
                      Nome Completo
                    </Label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                        <User className="h-5 w-5 text-purple-400" />
                      </div>
                      <Input
                        id="nome"
                        type="text"
                        value={nome}
                        onChange={(e) => setNome(e.target.value)}
                        className="pl-12 h-12 border-2 border-gray-200 rounded-xl focus:border-purple-500 focus:ring-purple-500/20 transition-all"
                        placeholder="Digite seu nome completo"
                        required={isRegister}
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="email" className="text-sm font-semibold text-gray-700">
                      Email
                    </Label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                        <User className="h-5 w-5 text-purple-400" />
                      </div>
                      <Input
                        id="email"
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        className="pl-12 h-12 border-2 border-gray-200 rounded-xl focus:border-purple-500 focus:ring-purple-500/20 transition-all"
                        placeholder="Digite seu email"
                        required={isRegister}
                      />
                    </div>
                  </div>
                </>
              )}

              {!isRegister && (
                <div className="space-y-2">
                  <Label htmlFor="email-login" className="text-sm font-semibold text-gray-700">
                    Email
                  </Label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                      <User className="h-5 w-5 text-purple-400" />
                    </div>
                    <Input
                      id="email-login"
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="pl-12 h-12 border-2 border-gray-200 rounded-xl focus:border-purple-500 focus:ring-purple-500/20 transition-all"
                      placeholder="Digite seu email"
                      required
                    />
                  </div>
                </div>
              )}

              <div className="space-y-2">
                <Label htmlFor="senha" className="text-sm font-semibold text-gray-700">
                  Senha
                </Label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                    <Lock className="h-5 w-5 text-purple-400" />
                  </div>
                  <Input
                    id="senha"
                    type="password"
                    value={senha}
                    onChange={(e) => setSenha(e.target.value)}
                    className="pl-12 h-12 border-2 border-gray-200 rounded-xl focus:border-purple-500 focus:ring-purple-500/20 transition-all"
                    placeholder={isRegister ? "Mín. 6 caracteres (letras/símbolos)" : "Digite sua senha"}
                    required
                  />
                </div>
                {isRegister && (
                  <div className="bg-purple-50 p-3 rounded-lg">
                    <p className="text-xs text-purple-700">
                      💡 Recomendado: Use letras, números e símbolos. Não apenas números.
                    </p>
                  </div>
                )}
              </div>

              <Button 
                type="submit" 
                className="w-full h-12 bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700 text-white font-semibold rounded-xl transition-all duration-200 shadow-lg hover:shadow-xl"
                disabled={isRegister ? registerMutation.isPending : loginMutation.isPending}
              >
                {(isRegister ? registerMutation.isPending : loginMutation.isPending) ? (
                  <div className="flex items-center gap-2">
                    <div className="h-5 w-5 animate-spin rounded-full border-2 border-white border-t-transparent"></div>
                    {isRegister ? "Cadastrando..." : "Entrando..."}
                  </div>
                ) : (
                  isRegister ? "Criar Conta" : "Entrar"
                )}
              </Button>
            </form>
            
            {/* Toggle Login/Register */}
            <div className="mt-6 text-center">
              <Button
                variant="link"
                onClick={() => {
                  setIsRegister(!isRegister);
                  setNome("");
                  setEmail("");
                  setSenha("");
                }}
                className="text-purple-600 hover:text-purple-700 font-medium"
              >
                {isRegister ? "Já tem conta? Fazer login" : "Não tem conta? Registre-se"}
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Footer */}
      <div className="absolute bottom-6 left-1/2 transform -translate-x-1/2">
        <div className="flex items-center justify-center space-x-4 text-sm text-white/70">
          <span>© 2024 DATA SYSTEM</span>
          <div className="flex items-center space-x-1">
            <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
            <span className="text-green-400">Online</span>
          </div>
        </div>
      </div>
    </div>
  );
}