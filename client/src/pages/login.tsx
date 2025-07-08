import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { ThemeToggle } from "@/components/theme-toggle";
import { Shield, Lock, User, Key } from "lucide-react";
import Logo from "@/components/logo";
import TurnstileCaptcha from "@/components/turnstile-captcha";

export default function Login() {
  const [key, setKey] = useState("");
  const [captchaToken, setCaptchaToken] = useState<string | null>(null);
  const [isRegister, setIsRegister] = useState(false);
  const [nome, setNome] = useState("");
  const [email, setEmail] = useState("");
  const [, setLocation] = useLocation();
  const { toast } = useToast();

  useEffect(() => {
    document.title = "DATA SYSTEM";
  }, []);

  const loginMutation = useMutation({
    mutationFn: async (data: { key: string; captchaToken: string }) => {
      const response = await apiRequest('POST', '/api/admins/login', data);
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

  const registerMutation = useMutation({
    mutationFn: async (data: { nome: string; email: string; key: string; captchaToken: string }) => {
      const response = await apiRequest('POST', '/api/admins/register', data);
      return response.json();
    },
    onSuccess: (data) => {
      toast({
        title: "Cadastro realizado com sucesso!",
        description: `Bem-vindo, ${data.admin.nome}! Você pode fazer login agora.`,
      });
      setIsRegister(false);
      setCaptchaToken(null);
      setNome("");
      setEmail("");
      setKey("");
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
    
    if (!captchaToken) {
      toast({
        title: "Verificação necessária",
        description: "Complete a verificação de segurança.",
        variant: "destructive",
      });
      return;
    }

    if (isRegister) {
      // Validação para registro
      if (!nome.trim() || !email.trim() || !key.trim()) {
        toast({
          title: "Campos obrigatórios",
          description: "Preencha todos os campos.",
          variant: "destructive",
        });
        return;
      }
      
      if (!/^\d+$/.test(key)) {
        toast({
          title: "Senha inválida",
          description: "A senha deve conter apenas números.",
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
      
      registerMutation.mutate({ nome, email, key, captchaToken });
    } else {
      // Validação para login
      if (!key.trim()) {
        toast({
          title: "Campo obrigatório",
          description: "Digite sua chave de acesso.",
          variant: "destructive",
        });
        return;
      }
      
      loginMutation.mutate({ key, captchaToken });
    }
  };

  const handleCaptchaVerify = (token: string) => {
    setCaptchaToken(token);
  };

  const handleCaptchaError = () => {
    setCaptchaToken(null);
    toast({
      title: "Erro na verificação",
      description: "Falha na verificação de segurança. Tente novamente.",
      variant: "destructive",
    });
  };

  const handleCaptchaExpired = () => {
    setCaptchaToken(null);
    toast({
      title: "Verificação expirada",
      description: "A verificação expirou. Complete novamente.",
      variant: "destructive",
    });
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-gray-900 dark:to-gray-800 p-4">
      <div className="w-full max-w-md">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="flex items-center justify-center space-x-3 mb-4">
            <Logo size={32} />
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white">DATA SYSTEM</h1>
          </div>
          <p className="text-gray-600 dark:text-gray-400">Sistema de Geração de CNH</p>
          <p className="text-sm text-blue-600 dark:text-blue-400 font-medium mt-2">
            "Inovando e Recriando o Futuro Digital"
          </p>
        </div>

        {/* Login/Register Card */}
        <Card className="bg-white dark:bg-gray-800 shadow-xl border-0">
          <CardHeader className="text-center pb-2">
            <CardTitle className="text-xl text-gray-900 dark:text-white">
              {isRegister ? "Criar Conta" : "Acesso ao Sistema"}
            </CardTitle>
            <CardDescription>
              {isRegister ? "Registre-se para começar" : "Digite sua chave para continuar"}
            </CardDescription>
          </CardHeader>
          <CardContent className="pt-4">
            <form onSubmit={handleSubmit} className="space-y-4">
              {isRegister && (
                <>
                  <div className="space-y-2">
                    <Label htmlFor="nome" className="text-sm font-medium">
                      Nome Completo
                    </Label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                        <User className="h-4 w-4 text-gray-400" />
                      </div>
                      <Input
                        id="nome"
                        type="text"
                        value={nome}
                        onChange={(e) => setNome(e.target.value)}
                        className="pl-9"
                        placeholder="Digite seu nome..."
                        required={isRegister}
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="email" className="text-sm font-medium">
                      Email
                    </Label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                        <User className="h-4 w-4 text-gray-400" />
                      </div>
                      <Input
                        id="email"
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        className="pl-9"
                        placeholder="Digite seu email..."
                        required={isRegister}
                      />
                    </div>
                  </div>
                </>
              )}

              <div className="space-y-2">
                <Label htmlFor="key" className="text-sm font-medium">
                  {isRegister ? "Senha (apenas números)" : "Chave de Acesso"}
                </Label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <Key className="h-4 w-4 text-gray-400" />
                  </div>
                  <Input
                    id="key"
                    type="password"
                    value={key}
                    onChange={(e) => {
                      if (isRegister) {
                        // Apenas números para registro
                        const value = e.target.value.replace(/\D/g, '');
                        setKey(value);
                      } else {
                        setKey(e.target.value);
                      }
                    }}
                    className="pl-9"
                    placeholder={isRegister ? "Digite apenas números..." : "Digite sua chave..."}
                    required
                  />
                </div>
              </div>

              {/* Cloudflare Turnstile Captcha */}
              <div className="space-y-2">
                <Label className="text-sm font-medium">Verificação de Segurança</Label>
                <TurnstileCaptcha
                  onVerify={handleCaptchaVerify}
                  onError={handleCaptchaError}
                  onExpired={handleCaptchaExpired}
                />
              </div>

              <Button 
                type="submit" 
                className="w-full"
                disabled={(isRegister ? registerMutation.isPending : loginMutation.isPending) || !captchaToken}
              >
                {(isRegister ? registerMutation.isPending : loginMutation.isPending) ? (
                  <div className="flex items-center gap-2">
                    <div className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent"></div>
                    {isRegister ? "Cadastrando..." : "Entrando..."}
                  </div>
                ) : (
                  isRegister ? "Cadastrar" : "Entrar"
                )}
              </Button>
            </form>
            
            {/* Toggle Login/Register */}
            <div className="mt-4 text-center">
              <Button
                variant="link"
                onClick={() => {
                  setIsRegister(!isRegister);
                  setCaptchaToken(null);
                  setNome("");
                  setEmail("");
                  setKey("");
                }}
                className="text-sm"
              >
                {isRegister ? "Já tem conta? Fazer login" : "Não tem conta? Registre-se"}
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Footer */}
        <div className="mt-8 text-center">
          <div className="flex items-center justify-center space-x-4 text-sm text-gray-600 dark:text-gray-400">
            <span>© 2024 DATA SYSTEM</span>
            <div className="flex items-center space-x-1">
              <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
              <span className="text-green-400">Online</span>
            </div>
          </div>
          <div className="mt-2">
            <ThemeToggle />
          </div>
        </div>
      </div>
    </div>
  );
}