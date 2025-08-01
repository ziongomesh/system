import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useToast } from "@/hooks/use-toast";
import { LogIn, User, Info } from "lucide-react";
import Logo from "@/components/logo";
import { ThemeToggle } from "@/components/theme-toggle";

export default function Login() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  
  // Login state
  const [loginKey, setLoginKey] = useState("");
  const [isLoggingIn, setIsLoggingIn] = useState(false);

  useEffect(() => {
    document.title = "DATA SYSTEM";
  }, []);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!loginKey) {
      toast({
        title: "Erro",
        description: "Por favor, digite sua chave de acesso",
        variant: "destructive",
      });
      return;
    }
    
    setIsLoggingIn(true);

    try {
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          key: loginKey
        }),
      });

      const data = await response.json();

      if (response.ok) {
        toast({
          title: "Login realizado com sucesso!",
          description: `Bem-vindo, ${data.nome}`,
        });
        
        setLocation("/dashboard");
      } else {
        toast({
          title: "Erro no login",
          description: data.error || "Chave de acesso inválida",
          variant: "destructive",
        });
      }
    } catch (error) {
      console.error('Login error:', error);
      toast({
        title: "Erro de conexão",
        description: "Não foi possível conectar ao servidor",
        variant: "destructive",
      });
    } finally {
      setIsLoggingIn(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900 flex items-center justify-center p-4">
      <div className="absolute top-4 right-4">
        <ThemeToggle />
      </div>
      
      <div className="w-full max-w-md">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="flex justify-center mb-4">
            <Logo className="w-16 h-16" />
          </div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
            DATA SYSTEM
          </h1>
          <p className="text-gray-600 dark:text-gray-400 mt-2">
            Sistema de Documentação Digital
          </p>
        </div>

        <Card className="w-full shadow-2xl border-0 bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm">
          <Tabs defaultValue="login" className="w-full">
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="login" className="flex items-center gap-2">
                <LogIn className="w-4 h-4" />
                Entrar
              </TabsTrigger>
              <TabsTrigger value="info" className="flex items-center gap-2">
                <Info className="w-4 h-4" />
                Obter Acesso
              </TabsTrigger>
            </TabsList>
            
            {/* Login Tab */}
            <TabsContent value="login">
              <CardHeader>
                <CardTitle className="text-center">Fazer Login</CardTitle>
                <CardDescription className="text-center">
                  Digite sua chave de acesso para acessar o sistema
                </CardDescription>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleLogin} className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="login-key" className="flex items-center gap-2">
                      <User className="w-4 h-4" />
                      Chave de Acesso
                    </Label>
                    <Input
                      id="login-key"
                      type="text"
                      placeholder="Digite sua chave de acesso"
                      value={loginKey}
                      onChange={(e) => setLoginKey(e.target.value)}
                      required
                      className="h-12"
                    />
                  </div>
                  
                  <Button 
                    type="submit" 
                    className="w-full h-12 text-lg"
                    disabled={isLoggingIn}
                  >
                    {isLoggingIn ? "Entrando..." : "Entrar"}
                  </Button>
                </form>

                <div className="mt-4 p-3 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
                  <p className="text-sm text-blue-700 dark:text-blue-300">
                    <strong>Chaves de teste disponíveis:</strong><br />
                    • 020202 (Ventura Garcia)<br />
                    • 102030 (Garcia Original)<br />
                    • 273285 (Gomesh)
                  </p>
                </div>
              </CardContent>
            </TabsContent>
            
            {/* Info Tab - How to get access */}
            <TabsContent value="info">
              <CardHeader>
                <CardTitle className="text-center">Obter Acesso</CardTitle>
                <CardDescription className="text-center">
                  O sistema utiliza chaves de acesso. Entre em contato com o administrador para obter sua chave.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="text-center p-8">
                  <User className="w-16 h-16 mx-auto mb-4 text-gray-400" />
                  <p className="text-gray-600 dark:text-gray-400 mb-4">
                    Para obter acesso ao sistema, solicite sua chave de acesso ao administrador.
                  </p>
                  <Button 
                    onClick={() => {
                      // Switch to login tab
                      const loginTab = document.querySelector('[value="login"]') as HTMLElement;
                      loginTab?.click();
                    }}
                    variant="outline" 
                    className="w-full"
                  >
                    Já tenho uma chave
                  </Button>
                </div>
              </CardContent>
            </TabsContent>
          </Tabs>
        </Card>
        
        <div className="text-center mt-6 text-sm text-gray-500 dark:text-gray-400">
          <p>© 2025 DATA SYSTEM - Todos os direitos reservados</p>
        </div>
      </div>
    </div>
  );
}