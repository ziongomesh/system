import { useState, useEffect, useRef } from "react";
import { useLocation } from "wouter";
import { useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Separator } from "@/components/ui/separator";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { ArrowLeft, Save, LogOut, Shield, Key, Lock, User, Edit, Camera } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import Logo from "@/components/logo";
import { ThemeToggle } from "@/components/theme-toggle";

interface Admin {
  id: number;
  nome: string;
  email: string;
  key: string;
  creditos: number;
  rank: string;
  profilePhoto?: string;
}

export default function Profile() {
  const [admin, setAdmin] = useState<Admin | null>(null);
  const [newKey, setNewKey] = useState("");
  const [confirmKey, setConfirmKey] = useState("");
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const [selectedPhoto, setSelectedPhoto] = useState<File | null>(null);
  const [photoPreview, setPhotoPreview] = useState<string | null>(null);
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    document.title = "Perfil";
    const storedAdmin = localStorage.getItem('admin');
    if (!storedAdmin) {
      setLocation("/login");
      return;
    }
    setAdmin(JSON.parse(storedAdmin));
  }, [setLocation]);

  const updateProfileMutation = useMutation({
    mutationFn: async (formData: FormData) => {
      if (!admin) throw new Error('Admin não encontrado');
      
      const response = await fetch(`/api/admins/${admin.id}/profile`, {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Erro ao atualizar perfil');
      }

      return response.json();
    },
    onSuccess: (data) => {
      const updatedAdmin = { ...admin!, ...data.admin };
      setAdmin(updatedAdmin);
      localStorage.setItem('admin', JSON.stringify(updatedAdmin));
      toast({
        title: "Perfil atualizado!",
        description: "Suas informações foram atualizadas com sucesso.",
      });
      setEditDialogOpen(false);
      setNewKey("");
      setConfirmKey("");
      setSelectedPhoto(null);
      setPhotoPreview(null);
    },
    onError: (error: Error) => {
      toast({
        title: "Erro ao atualizar",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const updateKeyMutation = useMutation({
    mutationFn: async (data: { newKey: string }) => {
      if (!admin) throw new Error('Admin não encontrado');
      console.log('Updating admin password for ID:', admin.id);
      
      const response = await fetch(`/api/admins/${admin.id}/change-password`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ newPassword: data.newKey })
      });
      
      if (!response.ok) {
        const errorData = await response.json().catch(() => ({ error: 'Erro desconhecido' }));
        throw new Error(errorData.error || 'Erro ao alterar senha');
      }
      
      const result = await response.json();
      console.log('Update response:', result);
      return result;
    },
    onSuccess: (data) => {
      console.log('Password update successful');
      setNewKey("");
      setConfirmKey("");
      toast({
        title: "Senha atualizada!",
        description: "Sua nova senha foi salva com sucesso.",
      });
    },
    onError: (error: any) => {
      console.error('Update failed:', error);
      toast({
        title: "Erro",
        description: error.message || "Não foi possível atualizar a senha.",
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

    if (newKey.length < 8) {
      toast({
        title: "Senha muito curta",
        description: "A senha deve ter pelo menos 8 caracteres.",
        variant: "destructive",
      });
      return;
    }

    // Validação de senha (letras, números e caracteres especiais)
    if (!/(?=.*[a-zA-Z])/.test(newKey)) {
      toast({
        title: "Senha inválida",
        description: "A senha deve conter pelo menos uma letra",
        variant: "destructive",
      });
      return;
    }

    if (!/(?=.*[0-9])/.test(newKey)) {
      toast({
        title: "Senha inválida",
        description: "A senha deve conter pelo menos um número",
        variant: "destructive",
      });
      return;
    }

    if (!/(?=.*[!@#$%^&*])/.test(newKey)) {
      toast({
        title: "Senha inválida",
        description: "A senha deve conter pelo menos um caractere especial (!@#$%^&*)",
        variant: "destructive",
      });
      return;
    }

    console.log('Validation passed, calling mutation...');
    const formData = new FormData();
    formData.append('key', newKey);
    updateProfileMutation.mutate(formData);
  };

  const handlePhotoSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      setSelectedPhoto(file);
      
      // Create preview URL
      const reader = new FileReader();
      reader.onload = (e) => {
        setPhotoPreview(e.target?.result as string);
      };
      reader.readAsDataURL(file);
      
      toast({
        title: "Foto selecionada",
        description: "Clique em 'Salvar' para confirmar a alteração.",
      });
    }
  };

  const handlePhotoSave = async () => {
    if (!selectedPhoto) return;
    
    const formData = new FormData();
    formData.append('photo', selectedPhoto);
    
    try {
      const response = await fetch(`/api/admins/${admin.id}/profile`, {
        method: 'POST',
        body: formData,
      });

      if (response.ok) {
        toast({
          title: "Foto atualizada!",
          description: "Sua foto de perfil foi salva com sucesso.",
        });
        
        // Refresh the page to show updated photo
        setTimeout(() => {
          window.location.reload();
        }, 1000);
      } else {
        throw new Error('Failed to save photo');
      }
    } catch (error) {
      toast({
        title: "Erro ao salvar",
        description: "Não foi possível salvar a foto. Tente novamente.",
        variant: "destructive",
      });
    }
  };

  const handleUpdateProfile = () => {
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

    if (newKey.length < 8) {
      toast({
        title: "Senha muito curta",
        description: "A senha deve ter pelo menos 8 caracteres.",
        variant: "destructive",
      });
      return;
    }

    // Validação de senha (letras, números e caracteres especiais)
    if (!/(?=.*[a-zA-Z])/.test(newKey)) {
      toast({
        title: "Senha inválida",
        description: "A senha deve conter pelo menos uma letra",
        variant: "destructive",
      });
      return;
    }

    if (!/(?=.*[0-9])/.test(newKey)) {
      toast({
        title: "Senha inválida",
        description: "A senha deve conter pelo menos um número",
        variant: "destructive",
      });
      return;
    }

    if (!/(?=.*[!@#$%^&*])/.test(newKey)) {
      toast({
        title: "Senha inválida",
        description: "A senha deve conter pelo menos um caractere especial (!@#$%^&*)",
        variant: "destructive",
      });
      return;
    }

    const formData = new FormData();
    formData.append('key', newKey);
    updateProfileMutation.mutate(formData);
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
                <div className="relative mx-auto mb-4 w-20 h-20">
                  <Avatar className="h-20 w-20">
                    {admin.profilePhoto ? (
                      <AvatarImage src={`/uploads/${admin.profilePhoto}`} alt={admin.nome} />
                    ) : (
                      <AvatarFallback className={`text-lg font-bold text-white ${
                        admin.rank === 'dono' 
                          ? 'bg-gradient-to-r from-yellow-400 to-orange-500' 
                          : admin.rank === 'admin' 
                          ? 'bg-gradient-to-r from-purple-500 to-pink-500' 
                          : 'bg-gradient-to-r from-blue-500 to-cyan-500'
                      }`}>
                        {admin.nome.charAt(0).toUpperCase()}
                      </AvatarFallback>
                    )}
                  </Avatar>
                  <Button
                    size="sm"
                    className="absolute -bottom-2 -right-2 h-8 w-8 rounded-full bg-blue-600 hover:bg-blue-700"
                    onClick={() => fileInputRef.current?.click()}
                  >
                    <Camera className="h-4 w-4" />
                  </Button>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    onChange={handlePhotoSelect}
                    className="hidden"
                  />
                </div>
                <CardTitle>{admin.nome}</CardTitle>
                <CardDescription>Seu Perfil</CardDescription>
                
                {/* Photo Preview and Save Button */}
                {photoPreview && (
                  <div className="mt-4 p-4 border-2 border-dashed border-blue-300 rounded-lg bg-blue-50 dark:bg-slate-800 dark:border-slate-600">
                    <div className="text-center">
                      <img 
                        src={photoPreview} 
                        alt="Preview" 
                        className="w-16 h-16 rounded-full mx-auto mb-3 object-cover border-2 border-white shadow-lg"
                      />
                      <p className="text-sm text-blue-700 dark:text-blue-300 mb-3">
                        Deseja salvar esta foto?
                      </p>
                      <Button 
                        onClick={handlePhotoSave}
                        className="bg-green-600 hover:bg-green-700 text-white"
                        size="sm"
                      >
                        ✓ Salvar
                      </Button>
                    </div>
                  </div>
                )}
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
                  <Badge className={`text-white border-0 ${
                    admin.rank === "dono" 
                      ? "bg-gradient-to-r from-yellow-400 to-orange-500" 
                      : admin.rank === "admin" 
                      ? "bg-gradient-to-r from-purple-500 to-pink-500" 
                      : "bg-gradient-to-r from-blue-500 to-cyan-500"
                  }`}>
                    <Shield className="h-3 w-3 mr-1" />
                    {admin.rank === "dono" ? "Dono" : admin.rank === "admin" ? "Admin" : "Usuário"}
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

          {/* Edit Profile */}
          <div className="lg:col-span-2">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <Edit className="h-5 w-5" />
                  <span>Editar Perfil</span>
                </CardTitle>
                <CardDescription>
                  Atualize sua foto de perfil e senha de acesso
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
                      {admin.rank === "admin" ? "Admin" : "Usuário"}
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
      
      {/* Edit Profile Dialog */}
      <Dialog open={editDialogOpen} onOpenChange={setEditDialogOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center space-x-2">
              <Edit className="h-5 w-5" />
              <span>Editar Perfil</span>
            </DialogTitle>
            <DialogDescription>
              Altere sua foto de perfil e senha de acesso
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-6">
            {/* Foto de Perfil */}
            <div className="flex flex-col items-center space-y-4">
              <div className="relative">
                <Avatar className="h-20 w-20">
                  {photoPreview ? (
                    <AvatarImage src={photoPreview} alt={admin.nome} />
                  ) : admin.profilePhoto ? (
                    <AvatarImage src={`/uploads/${admin.profilePhoto}`} alt={admin.nome} />
                  ) : (
                    <AvatarFallback className={`text-lg font-bold text-white ${
                      admin.rank === 'dono' 
                        ? 'bg-gradient-to-r from-yellow-400 to-orange-500' 
                        : admin.rank === 'admin' 
                        ? 'bg-gradient-to-r from-purple-500 to-pink-500' 
                        : 'bg-gradient-to-r from-blue-500 to-cyan-500'
                    }`}>
                      {admin.nome.charAt(0).toUpperCase()}
                    </AvatarFallback>
                  )}
                </Avatar>
                <Button
                  size="sm"
                  className="absolute -bottom-2 -right-2 h-8 w-8 rounded-full bg-blue-600 hover:bg-blue-700"
                  onClick={() => fileInputRef.current?.click()}
                >
                  <Camera className="h-4 w-4" />
                </Button>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handlePhotoSelect}
                  className="hidden"
                />
              </div>
              <p className="text-sm text-muted-foreground text-center">
                Clique no ícone da câmera para alterar sua foto
              </p>
              {selectedPhoto && (
                <div className="flex justify-center">
                  <Button
                    onClick={handlePhotoSave}
                    disabled={updateProfileMutation.isPending}
                    className="bg-green-600 hover:bg-green-700 text-white"
                  >
                    {updateProfileMutation.isPending ? (
                      <>
                        <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2"></div>
                        Salvando...
                      </>
                    ) : (
                      <>
                        <Save className="h-4 w-4 mr-2" />
                        Salvar Foto
                      </>
                    )}
                  </Button>
                </div>
              )}
            </div>

            {/* Alteração de Senha */}
            <div className="space-y-4">
              <div>
                <Label htmlFor="new-key">Nova Senha</Label>
                <Input
                  id="new-key"
                  type="password"
                  value={newKey}
                  onChange={(e) => setNewKey(e.target.value)}
                  placeholder="Digite sua nova senha"
                />
              </div>
              
              <div>
                <Label htmlFor="confirm-key">Confirmar Nova Senha</Label>
                <Input
                  id="confirm-key"
                  type="password"
                  value={confirmKey}
                  onChange={(e) => setConfirmKey(e.target.value)}
                  placeholder="Confirme sua nova senha"
                />
              </div>
            </div>

            <div className="flex justify-end space-x-3">
              <Button variant="outline" onClick={() => setEditDialogOpen(false)}>
                Cancelar
              </Button>
              <Button 
                onClick={handleUpdateProfile}
                disabled={updateProfileMutation.isPending}
              >
                {updateProfileMutation.isPending ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2"></div>
                    Salvando...
                  </>
                ) : (
                  <>
                    <Save className="h-4 w-4 mr-2" />
                    Salvar
                  </>
                )}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}