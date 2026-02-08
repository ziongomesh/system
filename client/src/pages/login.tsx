import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { useMutation } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { User, Lock, Sun, Moon } from "lucide-react";
import { useTheme } from "next-themes";

// Componente independente para o toggle de tema
function ThemeToggleLogin() {
  const [isDark, setIsDark] = useState(false);

  useEffect(() => {
    const currentTheme = document.documentElement.classList.contains("dark");
    setIsDark(currentTheme);
  }, []);

  const handleToggle = () => {
    const root = document.documentElement;

    if (isDark) {
      root.classList.remove("dark");
      root.classList.add("light");
      localStorage.setItem("data-system-theme", "light");
      setIsDark(false);
    } else {
      root.classList.remove("light");
      root.classList.add("dark");
      localStorage.setItem("data-system-theme", "dark");
      setIsDark(true);
    }
  };

  return (
    <div className="flex items-center justify-center space-x-2">
      <Sun
        className={`h-5 w-5 ${!isDark ? "text-yellow-500" : "text-gray-400"}`}
      />

      <button
        onClick={handleToggle}
        className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none cursor-pointer ${
          isDark ? "bg-blue-600" : "bg-gray-200"
        }`}
      >
        <span
          className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
            isDark ? "translate-x-6" : "translate-x-1"
          }`}
        />
      </button>

      <Moon
        className={`h-5 w-5 ${isDark ? "text-blue-500" : "text-gray-400"}`}
      />
    </div>
  );
}

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [rememberMe, setRememberMe] = useState(false);
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const { theme, setTheme } = useTheme();

  useEffect(() => {
    document.title = "Data Sistemas";

    // Verificar se já está logado
    const storedAdmin = localStorage.getItem("admin");
    if (storedAdmin) {
      try {
        const admin = JSON.parse(storedAdmin);
        if (admin.sessionToken) {
          setLocation("/dashboard");
          return;
        }
      } catch (error) {
        localStorage.removeItem("admin");
      }
    }
  }, [setLocation]);

  const loginMutation = useMutation({
    mutationFn: async (data: { email: string; password: string }) => {
      const response = await apiRequest("POST", "/api/admins/login", data);
      return response.json();
    },
    onSuccess: (data) => {
      localStorage.setItem("admin", JSON.stringify(data.admin));
      localStorage.removeItem("tempCnhData");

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
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!email.trim() || !password.trim()) {
      toast({
        title: "Campos obrigatórios",
        description: "Digite seu email e senha.",
        variant: "destructive",
      });
      return;
    }

    loginMutation.mutate({ email, password });
  };

  return (
    <div className="min-h-screen flex">
      {/* Left Side - Login Form */}
      <div className="flex-1 flex items-center justify-center bg-white dark:bg-gray-900 px-8 py-12">
        <div className="w-full max-w-md">
          {/* Logo e Título */}
          <div className="mb-12">
            <div className="flex items-center mb-6">
              <div className="w-10 h-10 bg-gradient-to-r from-blue-600 to-purple-600 rounded-lg flex items-center justify-center mr-3">
                <div className="w-6 h-6 bg-white rounded-sm flex items-center justify-center">
                  <div className="w-4 h-4 bg-gradient-to-r from-blue-600 to-purple-600 rounded-sm"></div>
                </div>
              </div>
              <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
                Data Sistemas
              </h1>
            </div>
            <p className="text-sm text-blue-600 dark:text-blue-400 font-medium text-center">
              Inovando e Recriando o Futuro Digital
            </p>
          </div>

          {/* Título da Seção */}
          <div className="mb-8">
            <h2 className="text-2xl font-semibold text-gray-900 dark:text-white mb-3">
              Acessar sua conta
            </h2>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                  <User className="h-5 w-5 text-gray-400" />
                </div>
                <Input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="pl-12 h-12 bg-gray-50 dark:bg-gray-800 border-gray-200 dark:border-gray-700 rounded-lg text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400"
                  placeholder="E-mail ou usuário"
                  required
                />
              </div>
            </div>

            <div>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                  <Lock className="h-5 w-5 text-gray-400" />
                </div>
                <Input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="pl-12 h-12 bg-gray-50 dark:bg-gray-800 border-gray-200 dark:border-gray-700 rounded-lg text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400"
                  placeholder="Senha"
                  required
                />
              </div>
            </div>

            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <Checkbox
                  id="remember"
                  checked={rememberMe}
                  onCheckedChange={(checked) => setRememberMe(checked as boolean)}
                  className="data-[state=checked]:bg-blue-600 data-[state=checked]:border-blue-600"
                />
                <label
                  htmlFor="remember"
                  className="text-sm text-gray-600 dark:text-gray-400 cursor-pointer"
                >
                  Lembrar-me
                </label>
              </div>
              <button
                type="button"
                className="text-sm text-blue-600 dark:text-blue-400 hover:underline"
              >
                Esqueceu sua senha?
              </button>
            </div>

            <Button
              type="submit"
              className="w-full h-12 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white font-medium rounded-lg shadow-lg"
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
          <div className="mt-12 text-center">
            <p className="text-sm text-gray-500 dark:text-gray-400 mb-6">
              Data Sistemas © 2026.
            </p>

            {/* Theme Toggle */}
            <ThemeToggleLogin />
          </div>
        </div>
      </div>
    </div>
  );
}
