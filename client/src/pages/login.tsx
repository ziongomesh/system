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

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [pin, setPin] = useState("");
  const [isRegister, setIsRegister] = useState(false);
  const [showPinVerification, setShowPinVerification] = useState(false);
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

      // Armazenar dados temporários do admin para verificação PIN
      setTempAdminData(data.admin);
      
      // Mostrar tela de verificação PIN
      setShowPinVerification(true);
      
      toast({
        title: "✅ Login realizado!",
        description: "Agora digite seu PIN para confirmar o acesso.",
        className: "bg-blue-600 text-white border-blue-600",
      });
    },
    onError: () => {
      toast({
        title: "Erro no login",
        description: "Email ou senha inválidos. Tente novamente.",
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
      
      if (data.success) {
        // Finalizar login após verificação PIN
        localStorage.setItem('admin', JSON.stringify(data.admin));
        
        toast({
          title: "✅ Acesso autorizado!",
          description: `Bem-vindo ao sistema, ${data.admin.nome}!`,
          className: "bg-green-600 text-white border-green-600",
        });
        setLocation("/dashboard");
      } else {
        setPinError(true);
        toast({
          title: "PIN incorreto",
          description: data.message || "PIN inválido. Tente novamente.",
          variant: "destructive",
        });
      }
    },
    onError: () => {
      setPinError(true);
      toast({
        title: "Erro na verificação",
        description: "Erro ao verificar PIN. Tente novamente.",
        variant: "destructive",
      });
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
      setPin("");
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
    if (!/[A-Z]/.test(password)) {
      return { isValid: false, message: "Senha deve conter pelo menos uma letra maiúscula" };
    }
    if (!/[a-z]/.test(password)) {
      return { isValid: false, message: "Senha deve conter pelo menos uma letra minúscula" };
    }
    if (!/\d/.test(password)) {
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
    } else {
      // Validação para login com senha (primeira etapa)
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

  // Função para verificar PIN (segunda etapa)
  const handlePinVerification = (e: React.FormEvent) => {
    e.preventDefault();

    if (!pin.trim()) {
      toast({
        title: "PIN obrigatório",
        description: "Digite seu PIN de 6 dígitos.",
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
    
    console.log('Verificando PIN:', { email: email ? '[PRESENTE]' : '[AUSENTE]', pin: pin ? '[PRESENTE]' : '[AUSENTE]' });
    pinVerificationMutation.mutate({ email, pin });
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
              {isRegister ? "Criar Conta" : showPinVerification ? "Verificação de Segurança" : "Acesso ao Sistema"}
            </CardTitle>
            <CardDescription>
              {isRegister ? "Registre-se para começar" : showPinVerification ? "Digite seu PIN para confirmar o acesso" : "Digite sua chave para continuar"}
            </CardDescription>
          </CardHeader>
          <CardContent className="pt-4">
            {showPinVerification ? (
              /* Tela de Verificação PIN */
              <div className="space-y-4">
                <div className="text-center">
                  <div className="mx-auto flex items-center justify-center w-12 h-12 rounded-full bg-blue-100 dark:bg-blue-900 mb-4">
                    <Key className="w-6 h-6 text-blue-600 dark:text-blue-400" />
                  </div>
                  <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
                    Verificação de Segurança
                  </h3>
                  <p className="text-sm text-gray-600 dark:text-gray-300">
                    Digite seu PIN de 6 dígitos para confirmar o acesso
                  </p>
                </div>

                <form onSubmit={handlePinVerification} className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="pin-verification" className="text-sm font-medium">
                      PIN de Segurança
                    </Label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                        <Key className="h-4 w-4 text-gray-400" />
                      </div>
                      <Input
                        id="pin-verification"
                        type="password"
                        value={pin}
                        onChange={(e) => {
                          const value = e.target.value.replace(/\D/g, '');
                          if (value.length <= 6) {
                            setPin(value);
                            setPinError(false);
                          }
                        }}
                        className={`pl-9 text-center text-lg tracking-widest ${pinError ? 'border-red-500' : ''}`}
                        placeholder="••••••"
                        maxLength={6}
                        autoFocus
                        required
                      />
                    </div>
                    {pinError && (
                      <p className="text-sm text-red-600 dark:text-red-400">
                        PIN incorreto. Tente novamente.
                      </p>
                    )}
                  </div>

                  <div className="flex space-x-3">
                    <Button
                      type="button"
                      variant="outline"
                      className="flex-1"
                      onClick={() => {
                        setShowPinVerification(false);
                        setPin('');
                        setPinError(false);
                      }}
                    >
                      Voltar
                    </Button>
                    <Button 
                      type="submit" 
                      className="flex-1"
                      disabled={pinVerificationMutation.isPending || pin.length !== 6}
                    >
                      {pinVerificationMutation.isPending ? (
                        <div className="flex items-center gap-2">
                          <div className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent"></div>
                          Verificando...
                        </div>
                      ) : (
                        'Confirmar'
                      )}
                    </Button>
                  </div>
                </form>
              </div>
            ) : (
              /* Tela de Login Normal */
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
                      required
                    />
                  </div>
                  {isRegister && (
                    <div className="text-xs text-muted-foreground mt-1">
                      Senha deve conter: 8+ caracteres, maiúscula, minúscula, número e símbolo (@$!%*?&)
                    </div>
                  )}
                </div>

                {isRegister && (
                  <div className="space-y-2">
                    <Label htmlFor="pin" className="text-sm font-medium">
                      PIN de Segurança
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
                        placeholder="Digite 6 dígitos para seu PIN..."
                        maxLength={6}
                        required={isRegister}
                      />
                    </div>
                    <div className="text-xs text-muted-foreground mt-1">
                      PIN de 6 dígitos usado para autenticação adicional
                    </div>
                  </div>
                )}

                <Button 
                  type="submit" 
                  className="w-full"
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
            )}
            
            {/* Toggle Login/Register */}
            {!showPinVerification && (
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
            )}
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
        </div>

        {/* Theme Toggle */}
        <div className="absolute top-4 right-4">
          <ThemeToggle />
        </div>
      </div>
    </div>
  );
}