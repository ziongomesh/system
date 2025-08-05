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
import PinInput from "@/components/pin-input";

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [pin, setPin] = useState("");
  const [isRegister, setIsRegister] = useState(false);
  const [showPinVerification, setShowPinVerification] = useState(false);
  const [isPinLogin, setIsPinLogin] = useState(false);
  const [tempAdminData, setTempAdminData] = useState<any>(null);
  const [nome, setNome] = useState("");
  const [pinError, setPinError] = useState(false);
  const [, setLocation] = useLocation();
  const { toast } = useToast();

  useEffect(() => {
    document.title = "DATA SYSTEM";
    
    // Verificar se já está logado
    const storedAdmin = localStorage.getItem('admin');
    if (storedAdmin) {
      try {
        const admin = JSON.parse(storedAdmin);
        // Verificar se sessionToken existe e não expirou
        if (admin.sessionToken) {
          console.log('Sessão ativa encontrada, redirecionando...');
          setLocation("/dashboard");
          return;
        }
      } catch (error) {
        console.log('Erro ao verificar sessão:', error);
        localStorage.removeItem('admin');
      }
    }
  }, [setLocation]);

  const loginMutation = useMutation({
    mutationFn: async (data: { email: string; password: string }) => {
      console.log('Login mutation - dados enviados:', { email: data.email, password: data.password ? '[PRESENTE]' : '[AUSENTE]' });
      const response = await apiRequest('POST', '/api/admins/login', data);
      return response.json();
    },
    onSuccess: (data) => {
      console.log('=== LOGIN SUCCESS ===');
      console.log('Login data recebido:', data);
      console.log('Admin object:', data.admin);

      // Store admin data without sessionToken (server sends it as cookie)
      localStorage.setItem('admin', JSON.stringify(data.admin));
      
      // Set global session token from cookie (this will be automatic with httpOnly cookie)
      console.log('Login successful - cookie will handle authentication');
      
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

  const pinLoginMutation = useMutation({
    mutationFn: async (data: { email: string; pin: string }) => {
      console.log('PIN login mutation - dados enviados:', { email: data.email, pin: data.pin ? '[PRESENTE]' : '[AUSENTE]' });
      const response = await apiRequest('POST', '/api/admins/verify-pin', data);
      return response.json();
    },
    onSuccess: (data) => {
      console.log('=== PIN LOGIN SUCCESS ===');
      console.log('Dados recebidos completos:', data);
      console.log('data.success:', data.success);
      
      if (data.success) {
        // Store admin data for PIN login
        localStorage.setItem('admin', JSON.stringify(data.admin));
        
        toast({
          title: "✅ Login com PIN realizado com sucesso!",
          description: `Bem-vindo ao sistema, ${data.admin.nome}!`,
          className: "bg-green-600 text-white border-green-600",
        });
        setLocation("/dashboard");
      } else {
        toast({
          title: "PIN incorreto",
          description: data.message || "PIN inválido. Tente novamente.",
          variant: "destructive",
        });
      }
    },
    onError: () => {
      toast({
        title: "Erro no login",
        description: "Erro ao verificar PIN. Tente novamente.",
        variant: "destructive",
      });
    }
  });

  const pinVerificationMutation = useMutation({
    mutationFn: async (data: { email: string; pin: string }) => {
      console.log('PIN verification mutation - dados enviados:', { email: data.email, pin: data.pin ? '[PRESENTE]' : '[AUSENTE]' });
      const response = await apiRequest('POST', '/api/admins/verify-pin', data);
      return response.json();
    },
    onSuccess: (data) => {
      console.log('=== PIN VERIFICATION SUCCESS ===');
      console.log('Dados recebidos completos:', data);
      console.log('data.success:', data.success);
      console.log('data.admin:', data.admin);
      
      // Verificar se login foi bem-sucedido
      if (data.success === false) {
        toast({
          title: "PIN incorreto",
          description: data.message || "PIN incorreto. Tente novamente.",
          variant: "destructive",
        });
        setPinError(true);
        setTimeout(() => setPinError(false), 100);
        return;
      }
      
      // Usar dados retornados pela API de verificação PIN
      console.log('=== SALVANDO ADMIN NO LOCALSTORAGE ===');
      console.log('Admin data recebido:', data.admin);
      console.log('SessionToken recebido:', data.admin.sessionToken);
      console.log('SessionToken length:', data.admin.sessionToken?.length || 0);
      
      localStorage.setItem('admin', JSON.stringify(data.admin));
      
      // Verificar o que foi salvo
      const saved = localStorage.getItem('admin');
      console.log('Admin salvo no localStorage:', saved);
      const parsed = JSON.parse(saved || '{}');
      console.log('SessionToken após parse:', parsed.sessionToken);
      console.log('SessionToken length após parse:', parsed.sessionToken?.length || 0);
      
      toast({
        title: "✅ Login realizado com sucesso!",
        description: `Bem-vindo ao sistema, ${data.admin.nome}!`,
        className: "bg-green-600 text-white border-green-600",
      });
      setLocation("/dashboard");
    },
    onError: (error: any) => {
      toast({
        title: "PIN incorreto",
        description: "PIN incorreto. Tente novamente.",
        variant: "destructive",
      });
      setPinError(true);
      setTimeout(() => setPinError(false), 100);
    }
  });

  const registerMutation = useMutation({
    mutationFn: async (data: { nome: string; email: string; password: string; pin: string }) => {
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

  // Validação de senha forte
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
      // Validação para registro
      if (!nome.trim() || !email.trim() || !password.trim() || !pin.trim()) {
        toast({
          title: "Campos obrigatórios",
          description: "Preencha todos os campos including PIN.",
          variant: "destructive",
        });
        return;
      }
      
      if (pin.length !== 6 || !/^\d{6}$/.test(pin)) {
        toast({
          title: "PIN inválido",
          description: "PIN deve ter exatamente 6 dígitos.",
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
      
      registerMutation.mutate({ nome, email, password, pin });
    } else if (isPinLogin) {
      // Validação para login com PIN
      if (!email.trim() || !pin.trim()) {
        toast({
          title: "Campos obrigatórios",
          description: "Digite seu email e PIN.",
          variant: "destructive",
        });
        return;
      }
      
      if (pin.length !== 6 || !/^\d{6}$/.test(pin)) {
        toast({
          title: "PIN inválido",
          description: "PIN deve ter exatamente 6 dígitos.",
          variant: "destructive",
        });
        return;
      }
      
      console.log('Tentando login com PIN:', { email: email ? '[PRESENTE]' : '[AUSENTE]', pin: pin ? '[PRESENTE]' : '[AUSENTE]' });
      pinLoginMutation.mutate({ email, pin });
    } else {
      // Validação para login com senha
      if (!email.trim() || !password.trim()) {
        toast({
          title: "Campos obrigatórios",
          description: "Digite seu email e senha.",
          variant: "destructive",
        });
        return;
      }
      
      console.log('Tentando login com senha:', { email: email ? '[PRESENTE]' : '[AUSENTE]', password: password ? '[PRESENTE]' : '[AUSENTE]' });
      loginMutation.mutate({ email, password });
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center relative overflow-hidden bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-gray-900 dark:to-gray-800 p-4">
      {/* Animated Background Lines */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        {/* Horizontal Lines */}
        {[...Array(8)].map((_, i) => (
          <div
            key={`h-${i}`}
            className="absolute h-px bg-gradient-to-r from-transparent via-blue-200/30 dark:via-blue-400/20 to-transparent animate-slide-right"
            style={{
              top: `${10 + i * 12}%`,
              left: `-100%`,
              width: '200%',
              animationDelay: `${i * 0.5}s`
            }}
          />
        ))}
        {/* Diagonal Lines */}
        {[...Array(6)].map((_, i) => (
          <div
            key={`d-${i}`}
            className="absolute w-px h-full bg-gradient-to-b from-transparent via-indigo-200/20 dark:via-indigo-400/15 to-transparent animate-float"
            style={{
              left: `${5 + i * 15}%`,
              transform: 'rotate(15deg)',
              animationDelay: `${i * 0.8}s`
            }}
          />
        ))}
      </div>
      

      <div className="w-full max-w-md">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="flex items-center justify-center space-x-3 mb-4">
            <Logo size={32} />
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white">DATA SYSTEM</h1>
          </div>
          <p className="text-sm text-blue-600 dark:text-blue-400 font-medium mt-2">
            Inovando e Recriando o Futuro Digital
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
            {/* Login Method Toggle - Only show when not registering */}
            {!isRegister && (
              <div className="flex bg-gray-100 dark:bg-gray-700 rounded-lg p-1 mb-4">
                <button
                  type="button"
                  onClick={() => setIsPinLogin(false)}
                  className={`flex-1 flex items-center justify-center py-2 px-3 rounded-md text-sm font-medium transition-colors ${
                    !isPinLogin
                      ? 'bg-white dark:bg-gray-600 text-gray-900 dark:text-white shadow-sm'
                      : 'text-gray-600 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white'
                  }`}
                >
                  <Lock className="w-4 h-4 mr-2" />
                  Email/Senha
                </button>
                <button
                  type="button"
                  onClick={() => setIsPinLogin(true)}
                  className={`flex-1 flex items-center justify-center py-2 px-3 rounded-md text-sm font-medium transition-colors ${
                    isPinLogin
                      ? 'bg-white dark:bg-gray-600 text-gray-900 dark:text-white shadow-sm'
                      : 'text-gray-600 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white'
                  }`}
                >
                  <Key className="w-4 h-4 mr-2" />
                  Email/PIN
                </button>
              </div>
            )}
            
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

              {!isRegister && (
                <div className="space-y-2">
                  <Label htmlFor="email-login" className="text-sm font-medium">
                    Email
                  </Label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <User className="h-4 w-4 text-gray-400" />
                    </div>
                    <Input
                      id="email-login"
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="pl-9"
                      placeholder="Digite seu email..."
                      required
                    />
                  </div>
                </div>
              )}

              {/* Password field - show for registration or when not using PIN login */}
              {(isRegister || !isPinLogin) && (
                <div className="space-y-2">
                  <Label htmlFor="password" className="text-sm font-medium">
                    Senha
                  </Label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <Lock className="h-4 w-4 text-gray-400" />
                    </div>
                    <Input
                      id="password"
                      type="password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="pl-9"
                      placeholder={isRegister ? "Mínimo 8 caracteres, números, letras e símbolos..." : "Digite sua senha..."}
                      required={isRegister || !isPinLogin}
                    />
                  </div>
                  {isRegister && (
                    <div className="text-xs text-muted-foreground mt-1">
                      Senha deve conter: 8+ caracteres, maiúscula, minúscula, número e símbolo (@$!%*?&)
                    </div>
                  )}
                </div>
              )}

              {/* PIN field - show for registration or when using PIN login */}
              {(isRegister || isPinLogin) && (
                <div className="space-y-2">
                  <Label htmlFor="pin" className="text-sm font-medium">
                    {isRegister ? "PIN de Segurança" : "PIN"}
                  </Label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <Key className="h-4 w-4 text-gray-400" />
                    </div>
                    <Input
                      id="pin"
                      type="password"
                      value={pin}
                      onChange={(e) => {
                        const value = e.target.value.replace(/\D/g, '');
                        if (value.length <= 6) {
                          setPin(value);
                        }
                      }}
                      className="pl-9"
                      placeholder={isRegister ? "Digite 6 dígitos para seu PIN..." : "Digite seu PIN de 6 dígitos..."}
                      maxLength={6}
                      required={isRegister || isPinLogin}
                    />
                  </div>
                  <div className="text-xs text-muted-foreground mt-1">
                    {isRegister ? "PIN de 6 dígitos usado para autenticação adicional" : "Use seu PIN de 6 dígitos para acessar o sistema"}
                  </div>
                </div>
              )}



              <Button 
                type="submit" 
                className="w-full"
                disabled={isRegister ? registerMutation.isPending : (isPinLogin ? pinLoginMutation.isPending : loginMutation.isPending)}
              >
                {(isRegister ? registerMutation.isPending : (isPinLogin ? pinLoginMutation.isPending : loginMutation.isPending)) ? (
                  <div className="flex items-center gap-2">
                    <div className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent"></div>
                    {isRegister ? "Cadastrando..." : "Entrando..."}
                  </div>
                ) : (
                  isRegister ? "Cadastrar" : (isPinLogin ? "Entrar com PIN" : "Entrar com Senha")
                )}
              </Button>
            </form>
            
            {/* Toggle Login/Register */}
            <div className="mt-4 text-center">
              <Button
                variant="link"
                onClick={() => {
                  setIsRegister(!isRegister);
                  setNome("");
                  setEmail("");
                  setPassword("");
                  setPin("");
                  setShowPinVerification(false);
                  setTempAdminData(null);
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