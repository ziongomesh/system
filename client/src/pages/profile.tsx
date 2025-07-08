import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Separator } from "@/components/ui/separator";
import { ArrowLeft, Save, LogOut, Shield, Key, Lock, User } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import Logo from "@/components/logo";
import { PasswordChangeDialog } from "@/components/password-change-dialog";
import { ThemeToggle } from "@/components/theme-toggle";

interface Admin {
  id: number;
  nome: string;
  key: string;
  creditos: number;
  rank: number;
}

export default function Profile() {
  const [admin, setAdmin] = useState<Admin | null>(null);
  const [newKey, setNewKey] = useState("");
  const [confirmKey, setConfirmKey] = useState("");
  const [passwordDialogOpen, setPasswordDialogOpen] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const [, setLocation] = useLocation();
  const { toast } = useToast();

  useEffect(() => {
    document.title = "Perfil";
    const storedAdmin = localStorage.getItem('admin');
    if (!storedAdmin) {
      setLocation("/login");
      return;
    }
    setAdmin(JSON.parse(storedAdmin));
  }, [setLocation]);

  const updateKeyMutation = useMutation({
    mutationFn: async (data: { newKey: string }) => {
      if (!admin) throw new Error('Admin não encontrado');
      console.log('Updating admin key for ID:', admin.id, 'with new key:', data.newKey);
      
      const response = await fetch(`/api/admins/${admin.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ key: data.newKey })
      });
      
      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`${response.status}: ${errorText}`);
      }
      
      const result = await response.json();
      
      console.log('Update response:', result);
      return result;
    },
    onSuccess: (data) => {
      console.log('Update successful, response data:', data);
      const updatedAdmin = { ...admin!, key: newKey };
      localStorage.setItem('admin', JSON.stringify(updatedAdmin));
      setAdmin(updatedAdmin);
      setNewKey("");
      setConfirmKey("");
      toast({
        title: "Chave atualizada!",
        description: "Sua nova chave foi salva com sucesso.",
      });
    },
    onError: (error: any) => {
      console.error('Update failed:', error);
      toast({
        title: "Erro",
        description: error.message || "Não foi possível atualizar a chave.",
        variant: "destructive",
      });
    }
  });

  const handleUpdateKey = (e: React.FormEvent) => {
    e.preventDefault();
    
    console.log('Attempting to update key. New key:', newKey, 'Confirm key:', confirmKey);
    
    if (!newKey.trim()) {
      toast({
        title: "Campo obrigatório",
        description: "Digite uma nova chave.",
        variant: "destructive",
      });
      return;
    }

    if (newKey !== confirmKey) {
      toast({
        title: "Chaves não coincidem",
        description: "A confirmação deve ser igual à nova chave.",
        variant: "destructive",
      });
      return;
    }

    if (newKey.length < 4) {
      toast({
        title: "Chave muito curta",
        description: "A chave deve ter pelo menos 4 caracteres.",
        variant: "destructive",
      });
      return;
    }

    // Check if key contains only numbers
    if (!/^[0-9]+$/.test(newKey)) {
      toast({
        title: "Formato inválido",
        description: "A chave deve conter apenas números.",
        variant: "destructive",
      });
      return;
    }

    console.log('Validation passed, calling mutation...');
    updateKeyMutation.mutate({ newKey });
  };

  const handleLogout = () => {
    setIsLoggingOut(true);
    
    // Mostrar toast de logout
    toast({
      title: "Saindo do sistema...",
      description: "Até logo!",
    });
    
    // Delay para animação
    setTimeout(() => {
      localStorage.removeItem('admin');
      setLocation("/login");
    }, 1500);
  };

  if (!admin) return null;

  return (
    <div className={`min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-slate-950 dark:via-slate-900 dark:to-slate-950 transition-all duration-1000 ${isLoggingOut ? 'opacity-0 scale-95 blur-sm' : 'opacity-100 scale-100 blur-0'}`}>
      {/* Header */}
      <div className="bg-white dark:bg-slate-900/95 backdrop-blur-md shadow-sm border-b dark:border-slate-800">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center space-x-4">
              <Button 
                variant="ghost" 
                size="sm"
                onClick={() => setLocation("/dashboard")}
              >
                <ArrowLeft className="h-4 w-4 mr-2" />
                Voltar
              </Button>
              <Logo size={24} />
              <div className="flex items-center space-x-2">
                <User className="h-6 w-6 text-blue-600" />
                <h1 className="text-xl font-bold text-gray-900 dark:text-white">
                  Meu Perfil
                </h1>
              </div>
            </div>
            <ThemeToggle />
          </div>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Profile Info */}
          <div className="lg:col-span-1">
            <Card>
              <CardHeader className="text-center">
                <Avatar className="h-20 w-20 mx-auto mb-4">
                  <AvatarFallback className="bg-blue-500 text-white text-lg">
                    {admin.nome.split(' ').map(n => n[0]).join('').toUpperCase()}
                  </AvatarFallback>
                </Avatar>
                <CardTitle>{admin.nome}</CardTitle>
                <CardDescription>Administrador do Sistema</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">ID:</span>
                  <span className="font-medium">#{admin.id}</span>
                </div>
                
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">Créditos:</span>
                  <Badge variant="outline" className="text-green-600">
                    {admin.creditos}
                  </Badge>
                </div>
                
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">Rank:</span>
                  <Badge variant={admin.rank === 0 ? "default" : "secondary"}>
                    <Shield className="h-3 w-3 mr-1" />
                    {admin.rank === 0 ? "Admin" : `Rank ${admin.rank}`}
                  </Badge>
                </div>

                <Separator />
                
                <Button 
                  variant="destructive" 
                  className="w-full"
                  onClick={handleLogout}
                  disabled={isLoggingOut}
                >
                  <LogOut className={`h-4 w-4 mr-2 ${isLoggingOut ? 'animate-spin' : ''}`} />
                  {isLoggingOut ? "Saindo..." : "Sair do Sistema"}
                </Button>
              </CardContent>
            </Card>
          </div>

          {/* Change Password */}
          <div className="lg:col-span-2">
            <Card className="mb-6">
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <Lock className="h-5 w-5" />
                  <span>Alterar Senha</span>
                </CardTitle>
                <CardDescription>
                  Altere sua senha para manter sua conta segura
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Button 
                  onClick={() => setPasswordDialogOpen(true)}
                  className="w-full"
                >
                  <Lock className="h-4 w-4 mr-2" />
                  Alterar Senha
                </Button>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <Key className="h-5 w-5" />
                  <span>Alterar Chave de Acesso</span>
                </CardTitle>
                <CardDescription>
                  Atualize sua chave de acesso para maior segurança
                </CardDescription>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleUpdateKey} className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="current-key">Chave Atual</Label>
                    <Input
                      id="current-key"
                      type="password"
                      value="••••••••"
                      disabled
                      className="bg-muted"
                    />
                    <p className="text-xs text-muted-foreground">
                      Sua chave atual está protegida
                    </p>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="new-key">Nova Chave</Label>
                    <Input
                      id="new-key"
                      type="password"
                      placeholder="Digite sua nova chave (apenas números)"
                      value={newKey}
                      onChange={(e) => {
                        // Only allow numbers
                        const value = e.target.value.replace(/[^0-9]/g, '');
                        setNewKey(value);
                      }}
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="confirm-key">Confirmar Nova Chave</Label>
                    <Input
                      id="confirm-key"
                      type="password"
                      placeholder="Confirme sua nova chave (apenas números)"
                      value={confirmKey}
                      onChange={(e) => {
                        // Only allow numbers
                        const value = e.target.value.replace(/[^0-9]/g, '');
                        setConfirmKey(value);
                      }}
                    />
                  </div>

                  <div className="bg-blue-50 dark:bg-slate-800/50 border dark:border-slate-700 p-4 rounded-lg">
                    <h4 className="font-medium text-blue-900 dark:text-blue-100 mb-2">
                      Dicas de Segurança
                    </h4>
                    <ul className="text-sm text-blue-700 dark:text-blue-200 space-y-1">
                      <li>• Use pelo menos 4 números</li>
                      <li>• Apenas números são permitidos</li>
                      <li>• Não compartilhe sua chave</li>
                      <li>• Altere regularmente</li>
                    </ul>
                  </div>

                  <Button 
                    type="submit" 
                    className="w-full"
                    disabled={updateKeyMutation.isPending}
                  >
                    <Save className="h-4 w-4 mr-2" />
                    {updateKeyMutation.isPending ? "Salvando..." : "Salvar Nova Chave"}
                  </Button>
                </form>
              </CardContent>
            </Card>

            {/* Additional Info */}
            <Card className="mt-6">
              <CardHeader>
                <CardTitle>Informações da Conta</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label className="text-sm text-muted-foreground">Total de CNHs</Label>
                    <p className="text-2xl font-bold text-blue-600">{admin.creditos}</p>
                  </div>
                  <div>
                    <Label className="text-sm text-muted-foreground">Nível de Acesso</Label>
                    <p className="text-2xl font-bold text-purple-600">
                      {admin.rank === 0 ? "Admin" : `Rank ${admin.rank}`}
                    </p>
                  </div>
                </div>
                
                <Separator />
                
                <div className="text-center text-sm text-muted-foreground">
                  Conta criada e gerenciada pelo sistema CNH
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
      
      <PasswordChangeDialog
        open={passwordDialogOpen}
        onOpenChange={setPasswordDialogOpen}
        adminId={admin.id}
      />
    </div>
  );
}