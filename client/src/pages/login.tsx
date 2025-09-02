import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { useMutation } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { User, Lock, Sun, Moon } from "lucide-react";
import { useTheme } from "next-themes";

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isRegister, setIsRegister] = useState(false);
  const [nome, setNome] = useState("");
  const [rememberMe, setRememberMe] = useState(false);
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const { theme, setTheme } = useTheme();

  useEffect(() => {
    document.title = "DATA SYSTEM - Administração 2025";
    
    // Verificar se já está logado
    const storedAdmin = localStorage.getItem('admin');
    if (storedAdmin) {
      try {
        const admin = JSON.parse(storedAdmin);
        if (admin.sessionToken) {
          setLocation("/dashboard");
          return;
        }
      } catch (error) {
        localStorage.removeItem('admin');
      }
    }
  }, [setLocation]);

  const loginMutation = useMutation({
    mutationFn: async (data: { email: string; password: string }) => {
      const response = await apiRequest('POST', '/api/admins/login', data);
      return response.json();
    },
    onSuccess: (data) => {
      localStorage.setItem('admin', JSON.stringify(data.admin));
      localStorage.removeItem('tempCnhData');
      
      toast({
        title: "✅ Login realizado com sucesso!",
        description: `Bem-vindo ao sistema, ${data.admin.nome}!`,
        className: "bg-green-600 text-white border-green-600",
      });
      setLocation("/dashboard");
    },
    onError: () => {
      toast({
        title: "Erro no login",
        description: "Email ou senha inválidos. Tente novamente.",
        variant: "destructive",
      });
    }
  });

  const registerMutation = useMutation({
    mutationFn: async (data: { nome: string; email: string; password: string }) => {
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
      setPassword("");
    },
    onError: (error: any) => {
      toast({
        title: "Erro no cadastro",
        description: error.message || "Erro ao cadastrar usuário.",
        variant: "destructive",
      });
    }
  });

  const validatePassword = (password: string): { isValid: boolean; message: string } => {
    if (password.length < 8) {
      return { isValid: false, message: "Senha deve ter pelo menos 8 caracteres" };
    }
    if (!/(?=.*[a-z])/.test(password)) {
      return { isValid: false, message: "Senha deve conter pelo menos uma letra minúscula" };
    }
    if (!/(?=.*[A-Z])/.test(password)) {
      return { isValid: false, message: "Senha deve conter pelo menos uma letra maiúscula" };
    }
    if (!/(?=.*\d)/.test(password)) {
      return { isValid: false, message: "Senha deve conter pelo menos um número" };
    }
    if (!/(?=.*[@$!%*?&])/.test(password)) {
      return { isValid: false, message: "Senha deve conter pelo menos um caractere especial (@$!%*?&)" };
    }
    return { isValid: true, message: "" };
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (isRegister) {
      if (!nome.trim() || !email.trim() || !password.trim()) {
        toast({
          title: "Campos obrigatórios",
          description: "Preencha todos os campos.",
          variant: "destructive",
        });
        return;
      }
      
      const passwordValidation = validatePassword(password);
      if (!passwordValidation.isValid) {
        toast({
          title: "Senha inválida",
          description: passwordValidation.message,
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
      
      registerMutation.mutate({ nome, email, password });
    } else {
      if (!email.trim() || !password.trim()) {
        toast({
          title: "Campos obrigatórios",
          description: "Digite seu email e senha.",
          variant: "destructive",
        });
        return;
      }
      
      loginMutation.mutate({ email, password });
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-900 px-4 py-8">
      {/* Background Pattern */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-40 -right-40 w-80 h-80 bg-blue-100 dark:bg-blue-900/20 rounded-full blur-3xl opacity-30"></div>
        <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-purple-100 dark:bg-purple-900/20 rounded-full blur-3xl opacity-30"></div>
      </div>

      <div className="w-full max-w-md relative z-10">
        {/* Logo e Título */}
        <div className="text-center mb-8">
          <div className="flex items-center justify-center mb-6">
            <div className="w-12 h-12 bg-gradient-to-r from-blue-600 to-purple-600 rounded-lg flex items-center justify-center">
              <div className="w-8 h-8 bg-white rounded-md flex items-center justify-center">
                <div className="w-6 h-6 bg-gradient-to-r from-blue-600 to-purple-600 rounded-sm"></div>
              </div>
            </div>
            <h1 className="ml-3 text-2xl font-bold text-gray-900 dark:text-white">DATA SYSTEM</h1>
          </div>
          <p className="text-sm text-blue-600 dark:text-blue-400 font-medium">
            Inovando e Recriando o Futuro Digital
          </p>
        </div>

        {/* Card de Login */}
        <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl p-8 border border-gray-200 dark:border-gray-700">
          <div className="mb-6">
            <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">
              {isRegister ? "Criar nova conta" : "Acessar sua conta"}
            </h2>
            <p className="text-sm text-gray-600 dark:text-gray-400">
              {isRegister ? (
                <>Não possui uma conta? <button onClick={() => setIsRegister(false)} className="text-blue-600 dark:text-blue-400 hover:underline">Assine um plano!</button></>
              ) : (
                <>Não possui uma conta? <button onClick={() => setIsRegister(true)} className="text-blue-600 dark:text-blue-400 hover:underline">Assine um plano!</button></>
              )}
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            {isRegister && (
              <div>
                <Label htmlFor="nome" className="text-sm font-medium text-gray-700 dark:text-gray-300">
                  Nome completo
                </Label>
                <div className="mt-1 relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <User className="h-4 w-4 text-gray-400" />
                  </div>
                  <Input
                    id="nome"
                    type="text"
                    value={nome}
                    onChange={(e) => setNome(e.target.value)}
                    className="pl-10 h-12 bg-gray-50 dark:bg-gray-700 border-gray-300 dark:border-gray-600 rounded-lg"
                    placeholder="Nome completo"
                    required={isRegister}
                  />
                </div>
              </div>
            )}

            <div>
              <Label htmlFor="email" className="text-sm font-medium text-gray-700 dark:text-gray-300">
                E-mail ou usuário
              </Label>
              <div className="mt-1 relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <User className="h-4 w-4 text-gray-400" />
                </div>
                <Input
                  id="email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="pl-10 h-12 bg-gray-50 dark:bg-gray-700 border-gray-300 dark:border-gray-600 rounded-lg"
                  placeholder="E-mail ou usuário"
                  required
                />
              </div>
            </div>

            <div>
              <Label htmlFor="password" className="text-sm font-medium text-gray-700 dark:text-gray-300">
                Senha
              </Label>
              <div className="mt-1 relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Lock className="h-4 w-4 text-gray-400" />
                </div>
                <Input
                  id="password"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="pl-10 h-12 bg-gray-50 dark:bg-gray-700 border-gray-300 dark:border-gray-600 rounded-lg"
                  placeholder="Senha"
                  required
                />
              </div>
            </div>

            {!isRegister && (
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <Checkbox 
                    id="remember"
                    checked={rememberMe}
                    onCheckedChange={(checked) => setRememberMe(checked as boolean)}
                  />
                  <Label htmlFor="remember" className="text-sm text-gray-600 dark:text-gray-400">
                    Lembrar-me
                  </Label>
                </div>
                <button type="button" className="text-sm text-blue-600 dark:text-blue-400 hover:underline">
                  Esqueceu sua senha?
                </button>
              </div>
            )}

            <Button 
              type="submit" 
              className="w-full h-12 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white font-medium rounded-lg"
              disabled={isRegister ? registerMutation.isPending : loginMutation.isPending}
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
        </div>

        {/* Footer */}
        <div className="mt-8 text-center">
          <div className="flex items-center justify-center space-x-4 text-sm text-gray-600 dark:text-gray-400 mb-4">
            <span>DATA SYSTEM © 2014 - 2025.</span>
          </div>
          
          {/* Theme Toggle */}
          <div className="flex items-center justify-center space-x-4">
            <button
              onClick={() => setTheme("light")}
              className={`p-2 rounded-lg ${theme === "light" ? "bg-yellow-100 text-yellow-600" : "text-gray-400 hover:text-gray-600"}`}
            >
              <Sun className="h-5 w-5" />
            </button>
            <button
              onClick={() => setTheme("dark")}
              className={`p-2 rounded-lg ${theme === "dark" ? "bg-gray-700 text-blue-400" : "text-gray-400 hover:text-gray-600"}`}
            >
              <Moon className="h-5 w-5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}