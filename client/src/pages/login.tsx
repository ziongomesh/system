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
import { ModeToggle } from "@/components/mode-toggle";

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
      try {
        const response = await apiRequest('POST', '/api/admins/login', data);
        
        if (!response.ok) {
          const errorData = await response.json();
          throw new Error(errorData.message || 'Erro no login');
        }
        
        const result = await response.json();
        return result;
      } catch (error: any) {
        throw new Error(error.message || 'Erro de conexão');
      }
    },
    onSuccess: (data) => {
      if (data && data.admin) {
        localStorage.setItem('admin', JSON.stringify(data.admin));
        toast({
          title: "Acesso autorizado",
          description: `Bem-vindo ao sistema, ${data.admin.nome}`,
        });
        setLocation("/dashboard");
      } else {
        throw new Error('Dados de login inválidos');
      }
    },
    onError: (error: any) => {
      toast({
        title: "Acesso negado",
        description: error.message || "Credenciais inválidas",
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
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center p-4">
      {/* Mode Toggle */}
      <div className="absolute top-4 right-4 z-20">
        <ModeToggle />
      </div>
      
      {/* Subtle background pattern */}
      <div className="absolute inset-0 bg-white dark:bg-gray-900">
        <div className="absolute inset-0" style={{
          backgroundImage: `radial-gradient(circle at 25px 25px, #f3f4f6 2px, transparent 0)`,
          backgroundSize: '50px 50px'
        }}></div>
      </div>

      {/* Clean Login Container */}
      <div className="w-full max-w-lg mx-auto relative z-10">
        {/* Header Section */}
        <div className="text-center mb-8">
          <div className="flex justify-center mb-6">
            <div className="bg-gradient-to-r from-purple-600 to-blue-600 p-4 rounded-2xl shadow-lg">
              <Logo className="text-white" size="lg" />
            </div>
          </div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
            {isRegister ? "Criar Nova Conta" : "DATA SYSTEM"}
          </h1>
          <p className="text-gray-600 dark:text-gray-400 text-base">
            {isRegister ? "Preencha os dados abaixo para começar" : "Plataforma completa de CNH digital"}
          </p>
        </div>

        {/* Main Card */}
        <Card className="bg-white dark:bg-gray-800 shadow-xl border-0 rounded-3xl p-8">

          <CardContent className="p-0">
            <form onSubmit={handleSubmit} className="space-y-6">
              {isRegister && (
                <>
                  <div className="space-y-3">
                    <Label htmlFor="nome" className="text-base font-medium text-gray-800">
                      Nome Completo
                    </Label>
                    <div className="relative">
                      <Input
                        id="nome"
                        type="text"
                        value={nome}
                        onChange={(e) => setNome(e.target.value)}
                        className="h-14 text-base border-2 border-gray-200 rounded-2xl px-4 focus:border-purple-500 focus:ring-0 transition-all placeholder:text-gray-400"
                        placeholder="Digite seu nome completo"
                        required={isRegister}
                      />
                      <div className="absolute inset-y-0 right-0 pr-4 flex items-center pointer-events-none">
                        <User className="h-5 w-5 text-gray-400" />
                      </div>
                    </div>
                  </div>

                  <div className="space-y-3">
                    <Label htmlFor="email" className="text-base font-medium text-gray-800">
                      Email
                    </Label>
                    <div className="relative">
                      <Input
                        id="email"
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        className="h-14 text-base border-2 border-gray-200 rounded-2xl px-4 focus:border-purple-500 focus:ring-0 transition-all placeholder:text-gray-400"
                        placeholder="Digite seu email"
                        required={isRegister}
                      />
                      <div className="absolute inset-y-0 right-0 pr-4 flex items-center pointer-events-none">
                        <User className="h-5 w-5 text-gray-400" />
                      </div>
                    </div>
                  </div>
                </>
              )}

              {!isRegister && (
                <div className="space-y-3">
                  <Label htmlFor="email-login" className="text-base font-medium text-gray-800">
                    Email
                  </Label>
                  <div className="relative">
                    <Input
                      id="email-login"
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="h-14 text-base border-2 border-gray-200 rounded-2xl px-4 focus:border-purple-500 focus:ring-0 transition-all placeholder:text-gray-400"
                      placeholder="Digite seu email"
                      required
                    />
                    <div className="absolute inset-y-0 right-0 pr-4 flex items-center pointer-events-none">
                      <User className="h-5 w-5 text-gray-400" />
                    </div>
                  </div>
                </div>
              )}

              <div className="space-y-3">
                <Label htmlFor="senha" className="text-base font-medium text-gray-800">
                  Senha
                </Label>
                <div className="relative">
                  <Input
                    id="senha"
                    type="password"
                    value={senha}
                    onChange={(e) => setSenha(e.target.value)}
                    className="h-14 text-base border-2 border-gray-200 rounded-2xl px-4 focus:border-purple-500 focus:ring-0 transition-all placeholder:text-gray-400"
                    placeholder={isRegister ? "Mínimo 6 caracteres" : "Digite sua senha"}
                    required
                  />
                  <div className="absolute inset-y-0 right-0 pr-4 flex items-center pointer-events-none">
                    <Lock className="h-5 w-5 text-gray-400" />
                  </div>
                </div>
                {isRegister && (
                  <div className="bg-blue-50 border border-blue-200 p-4 rounded-xl">
                    <p className="text-sm text-blue-700">
                      Use letras, números e símbolos para maior segurança
                    </p>
                  </div>
                )}
              </div>

              <Button 
                type="submit" 
                className="w-full h-14 bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700 text-white font-semibold text-base rounded-2xl transition-all duration-200 shadow-lg hover:shadow-xl hover:scale-[1.02]"
                disabled={isRegister ? registerMutation.isPending : loginMutation.isPending}
              >
                {(isRegister ? registerMutation.isPending : loginMutation.isPending) ? (
                  <div className="flex items-center gap-3">
                    <div className="h-5 w-5 animate-spin rounded-full border-2 border-white border-t-transparent"></div>
                    {isRegister ? "Criando conta..." : "Entrando..."}
                  </div>
                ) : (
                  isRegister ? "Criar Conta" : "Entrar"
                )}
              </Button>
            </form>
            
            {/* Toggle Login/Register */}
            <div className="mt-8 text-center pt-6 border-t border-gray-100">
              <p className="text-gray-600 mb-3">
                {isRegister ? "Já possui uma conta?" : "Ainda não tem conta?"}
              </p>
              <Button
                variant="link"
                onClick={() => {
                  setIsRegister(!isRegister);
                  setNome("");
                  setEmail("");
                  setSenha("");
                }}
                className="text-purple-600 hover:text-purple-700 font-semibold text-base p-0 h-auto"
              >
                {isRegister ? "Fazer login" : "Criar nova conta"}
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Footer */}
      <div className="absolute bottom-6 left-1/2 transform -translate-x-1/2 z-10">
        <div className="flex items-center justify-center space-x-4 text-sm text-gray-500">
          <span>© 2024 DATA SYSTEM</span>
          <div className="flex items-center space-x-2">
            <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
            <span className="text-green-600 font-medium">Sistema Online</span>
          </div>
        </div>
      </div>
    </div>
  );
}