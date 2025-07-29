import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { useMutation, useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Separator } from "@/components/ui/separator";
import { ArrowLeft, Save, LogOut, Shield, Key, User } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, getQueryFn } from "@/lib/queryClient";
import Logo from "@/components/logo";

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
  const [, setLocation] = useLocation();
  const { toast } = useToast();

  useEffect(() => {
    document.title = "Meu Perfil - Data System";
    const storedAdmin = localStorage.getItem('admin');
    if (!storedAdmin) {
      setLocation("/login");
      return;
    }
    setAdmin(JSON.parse(storedAdmin));
  }, [setLocation]);

  const { data: cnhStats } = useQuery({
    queryKey: ['/api/stats/total-cnh'],
    queryFn: getQueryFn({ on401: "returnNull" }),
    enabled: !!admin
  });

  const updateKeyMutation = useMutation({
    mutationFn: async (data: { newKey: string }) => {
      if (!admin) throw new Error('Admin não encontrado');
      return apiRequest(`/api/admins/${admin.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ key: data.newKey })
      });
    },
    onSuccess: (data) => {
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
    onError: () => {
      toast({
        title: "Erro",
        description: "Não foi possível atualizar a chave.",
        variant: "destructive",
      });
    }
  });

  const handleUpdateKey = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!newKey.trim()) {
      toast({
        title: "Campo obrigatório",
        description: "Digite uma nova chave.",
        variant: "destructive",
      });
      return;
    }

    if (newKey.length < 6) {
      toast({
        title: "Chave muito curta",
        description: "A chave deve ter pelo menos 6 caracteres.",
        variant: "destructive",
      });
      return;
    }

    if (!/^\d+$/.test(newKey)) {
      toast({
        title: "Formato inválido",
        description: "A chave deve conter apenas números.",
        variant: "destructive",
      });
      return;
    }

    if (newKey !== confirmKey) {
      toast({
        title: "Senhas não coincidem",
        description: "A confirmação da chave não confere.",
        variant: "destructive",
      });
      return;
    }

    updateKeyMutation.mutate({ newKey });
  };

  const handleLogout = () => {
    localStorage.removeItem('admin');
    setLocation("/login");
  };

  if (!admin) return null;

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      {/* Header */}
      <div className="bg-white dark:bg-gray-800 shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center space-x-4">
              <Button 
                variant="ghost" 
                size="sm"
                onClick={() => setLocation("/dashboard")}
                className="flex items-center space-x-2 hover:bg-gray-100 dark:hover:bg-gray-700"
              >
                <ArrowLeft className="h-4 w-4" />
                <span>Voltar</span>
              </Button>
              
              <div className="flex items-center space-x-3">
                <User className="h-6 w-6 text-blue-500" />
                <h1 className="text-xl font-bold text-gray-900 dark:text-white">
                  Meu Perfil
                </h1>
              </div>
            </div>
            
            <div className="flex items-center space-x-4">
              <Button
                variant="destructive"
                size="sm"
                onClick={handleLogout}
              >
                <LogOut className="h-4 w-4 mr-2" />
                Sair
              </Button>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Profile Card */}
          <div className="lg:col-span-1">
            <Card>
              <CardContent className="p-6 text-center">
                <div className="w-24 h-24 bg-orange-500 rounded-full flex items-center justify-center mx-auto mb-4 relative">
                  <span className="text-white font-bold text-2xl">
                    {admin.nome.charAt(0).toUpperCase()}
                  </span>
                  <div className="absolute -bottom-2 -right-2 w-8 h-8 bg-blue-500 rounded-full flex items-center justify-center">
                    <span className="text-white text-xs font-bold">✓</span>
                  </div>
                </div>
                
                <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-1">
                  {admin.nome}
                </h2>
                <p className="text-gray-600 dark:text-gray-400 text-sm mb-4">
                  Seu Perfil
                </p>

                <div className="space-y-3 text-left">
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-gray-600 dark:text-gray-400">ID:</span>
                    <span className="font-semibold">#{admin.id}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-gray-600 dark:text-gray-400">Créditos:</span>
                    <Badge className="bg-green-100 text-green-700 font-bold">
                      {admin.creditos}
                    </Badge>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-gray-600 dark:text-gray-400">Rank:</span>
                    <Badge className="bg-yellow-100 text-yellow-700 font-bold">
                      Ouro
                    </Badge>
                  </div>
                </div>

                <Button 
                  onClick={handleLogout}
                  className="w-full mt-6 bg-red-500 hover:bg-red-600 text-white"
                >
                  <LogOut className="h-4 w-4 mr-2" />
                  Sair do Sistema
                </Button>
              </CardContent>
            </Card>
          </div>

          {/* Edit Profile */}
          <div className="lg:col-span-2 space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <Key className="h-5 w-5" />
                  <span>Editar Perfil</span>
                </CardTitle>
                <CardDescription>
                  Atualize sua foto de perfil e senha de acesso
                </CardDescription>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleUpdateKey} className="space-y-4">
                  <div>
                    <Label htmlFor="current-key">Chave Atual</Label>
                    <Input
                      id="current-key"
                      type="password"
                      value="••••••••"
                      disabled
                      className="bg-gray-50 dark:bg-gray-700"
                    />
                    <p className="text-xs text-gray-500 mt-1">
                      Sua chave atual está protegida
                    </p>
                  </div>

                  <div>
                    <Label htmlFor="new-key">Nova Chave</Label>
                    <Input
                      id="new-key"
                      type="password"
                      value={newKey}
                      onChange={(e) => setNewKey(e.target.value)}
                      placeholder="Digite sua nova chave"
                      maxLength={20}
                    />
                  </div>

                  <div>
                    <Label htmlFor="confirm-key">Confirmar Nova Chave</Label>
                    <Input
                      id="confirm-key"
                      type="password"
                      value={confirmKey}
                      onChange={(e) => setConfirmKey(e.target.value)}
                      placeholder="Confirme sua nova chave"
                      maxLength={20}
                    />
                  </div>

                  <div className="bg-blue-50 dark:bg-blue-900/20 p-4 rounded-lg">
                    <h4 className="font-medium text-blue-900 dark:text-blue-300 mb-2">
                      Dicas de Segurança
                    </h4>
                    <ul className="text-xs text-blue-700 dark:text-blue-400 space-y-1">
                      <li>• Use no mínimo 10 caracteres</li>
                      <li>• Letras, números e símbolos são permitidos</li>
                      <li>• Não compartilhe sua chave com ninguém</li>
                      <li>• Altere sua chave com frequência</li>
                    </ul>
                  </div>

                  <Button
                    type="submit"
                    disabled={updateKeyMutation.isPending || !newKey || !confirmKey}
                    className="w-full bg-blue-600 hover:bg-blue-700"
                  >
                    {updateKeyMutation.isPending ? (
                      <>
                        <div className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent mr-2"></div>
                        Salvando...
                      </>
                    ) : (
                      <>
                        <Save className="h-4 w-4 mr-2" />
                        Salvar Nova Chave
                      </>
                    )}
                  </Button>
                </form>
              </CardContent>
            </Card>

            {/* Account Information */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Informações da Conta</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 gap-6">
                  <div className="text-center">
                    <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">
                      Total de CNHs
                    </p>
                    <p className="text-3xl font-bold text-blue-600">
                      {cnhStats?.total || 0}
                    </p>
                  </div>
                  <div className="text-center">
                    <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">
                      Nível de Acesso
                    </p>
                    <p className="text-3xl font-bold text-purple-600">
                      Usuário
                    </p>
                  </div>
                </div>
                <Separator className="my-4" />
                <p className="text-xs text-center text-gray-500 dark:text-gray-400">
                  Conta criada e gerenciada pelo sistema CNH
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}