import { useEffect, useState } from "react";
import { useLocation } from "wouter";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { 
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator
} from "@/components/ui/dropdown-menu";
import { 
  ArrowLeft,
  FileText,
  Settings,
  LogOut,
  ChevronDown,
  Crown,
  Edit,
  Download,
  Calendar,
  User,
  Hash,
  MapPin
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import Logo from "@/components/logo";

interface Admin {
  id: number;
  nome: string;
  email: string;
  creditos: number;
  rank: number;
}

interface CnhRegistration {
  id: number;
  cpf: string;
  nome: string;
  dataNascimento: string;
  dataEmissao: string;
  dataValidade: string;
  categoria: string;
  docIdentidade: string;
  numeroRegistro: string;
  pai: string;
  mae: string;
  obs: string;
  codigo_seguranca: string;
  renach: string;
  createdAt: string;
  uf: string;
  sexo: string;
  hab: string;
  nomePai?: string; // espelho
  nomeMae?: string; // localEmissao
}

export default function HistoricoServicos() {
  const [, setLocation] = useLocation();
  const [admin, setAdmin] = useState<Admin | null>(null);
  const [selectedCnh, setSelectedCnh] = useState<CnhRegistration | null>(null);
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [formData, setFormData] = useState<Partial<CnhRegistration>>({});
  const { toast } = useToast();
  const queryClient = useQueryClient();

  useEffect(() => {
    const adminData = localStorage.getItem('admin');
    if (adminData) {
      setAdmin(JSON.parse(adminData));
    }
  }, []);

  const generateRandomDate = (startYear: number, endYear: number) => {
    const start = new Date(startYear, 0, 1);
    const end = new Date(endYear, 11, 31);
    const randomTime = start.getTime() + Math.random() * (end.getTime() - start.getTime());
    const randomDate = new Date(randomTime);
    
    const day = String(randomDate.getDate()).padStart(2, '0');
    const month = String(randomDate.getMonth() + 1).padStart(2, '0');
    const year = randomDate.getFullYear();
    
    return `${day}/${month}/${year}`;
  };

  // Buscar histórico de CNHs
  const { data: cnhHistory = [], isLoading } = useQuery({
    queryKey: ['/api/cnh-registrations/recent'],
    enabled: !!admin
  });

  // Mutation para atualizar CNH
  const updateCnhMutation = useMutation({
    mutationFn: async (data: { id: number; updates: Partial<CnhRegistration> }) => {
      return await apiRequest(`/api/cnh-registrations/${data.id}`, {
        method: 'PUT',
        body: JSON.stringify(data.updates),
        headers: {
          'Content-Type': 'application/json',
        },
      });
    },
    onSuccess: (response) => {
      toast({
        title: "CNH atualizada com sucesso!",
        description: `Informações atualizadas no banco de dados e PDF com template regenerado automaticamente.`,
      });
      setEditDialogOpen(false);
      queryClient.invalidateQueries({ queryKey: ['/api/cnh-registrations/recent'] });
      
      console.log('✅ CNH atualizada:', response);
      if (response.templatePdf) {
        console.log('✅ PDF com template disponível:', response.templatePdf);
      }
    },
    onError: (error: any) => {
      toast({
        title: "Erro ao atualizar",
        description: error.message || "Erro ao atualizar a CNH.",
        variant: "destructive"
      });
    }
  });

  // Mutation para baixar PDF atualizado
  const downloadPdfMutation = useMutation({
    mutationFn: async (cnhId: number) => {
      const response = await fetch(`/api/cnh-registrations/${cnhId}/pdf`);
      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.message || 'Erro ao gerar PDF');
      }
      return response.blob();
    },
    onSuccess: (blob, cnhId) => {
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.style.display = 'none';
      a.href = url;
      
      // Find the CNH to get the name
      const cnh = cnhHistory.find((c: CnhRegistration) => c.id === cnhId);
      const firstName = cnh?.nome.split(' ')[0] || 'CNH';
      
      // Check if it's a PNG template file
      const isTemplate = blob.type === 'image/png';
      a.download = isTemplate 
        ? `CNH_${firstName}_${cnhId}_Template.png`
        : `CNH_${firstName}_${cnhId}.pdf`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
      
      toast({
        title: "Arquivo baixado com sucesso!",
        description: isTemplate 
          ? `CNH com template salva como CNH_${firstName}_${cnhId}_Template.png`
          : `PDF salvo como CNH_${firstName}_${cnhId}.pdf`,
      });
    },
    onError: (error: any) => {
      console.error('Erro no download:', error);
      toast({
        title: "Erro no download",
        description: error.message || "Erro ao baixar o PDF. Tente novamente.",
        variant: "destructive"
      });
    }
  });

  const handleLogout = () => {
    localStorage.removeItem('admin');
    toast({
      title: "Logout realizado",
      description: "Você foi desconectado com sucesso.",
    });
    setLocation('/login');
  };

  const openEditDialog = (cnh: CnhRegistration) => {
    setSelectedCnh(cnh);
    setFormData(cnh);
    setEditDialogOpen(true);
  };

  const handleFormChange = (field: string, value: string) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleSaveChanges = () => {
    if (!selectedCnh) return;
    
    updateCnhMutation.mutate({
      id: selectedCnh.id,
      updates: formData
    });
  };

  const formatDate = (dateStr: string) => {
    if (!dateStr) return '';
    const date = new Date(dateStr);
    return date.toLocaleDateString('pt-BR');
  };

  const getServiceType = (cnh: CnhRegistration) => {
    // Determinar se é CNH 2024 ou 2022 baseado na data de criação ou outros campos
    const createdDate = new Date(cnh.createdAt);
    const is2024 = createdDate.getFullYear() >= 2024;
    return is2024 ? 'CNH 2024' : 'CNH 2022';
  };

  if (!admin) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 flex items-center justify-center">
        <div className="text-center">
          <p className="text-gray-600 mb-4">Carregando...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 px-6 py-4">
        <div className="flex items-center justify-between max-w-7xl mx-auto">
          <div className="flex items-center gap-4">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setLocation('/dashboard')}
              className="flex items-center gap-2"
            >
              <ArrowLeft className="h-4 w-4" />
              Voltar
            </Button>
            <Logo className="h-8" />
            <h1 className="text-2xl font-bold text-gray-900">Histórico de Serviços</h1>
          </div>

          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2 px-3 py-2 bg-yellow-50 border border-yellow-200 rounded-lg">
              <Crown className="h-4 w-4 text-yellow-600" />
              <span className="text-sm font-medium text-yellow-800">
                {admin.creditos} créditos
              </span>
            </div>

            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" className="flex items-center gap-2">
                  <Avatar className="h-8 w-8">
                    <AvatarFallback className="bg-blue-100 text-blue-600 text-sm font-medium">
                      {admin.nome.split(' ').map(n => n[0]).join('').toUpperCase()}
                    </AvatarFallback>
                  </Avatar>
                  <ChevronDown className="h-4 w-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56">
                <div className="flex flex-col space-y-1 p-2">
                  <p className="text-sm font-medium leading-none">{admin.nome}</p>
                  <p className="text-xs leading-none text-muted-foreground">{admin.email}</p>
                </div>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={() => setLocation('/dashboard')}>
                  <Settings className="mr-2 h-4 w-4" />
                  Dashboard
                </DropdownMenuItem>
                <DropdownMenuItem onClick={handleLogout}>
                  <LogOut className="mr-2 h-4 w-4" />
                  Sair
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-6xl mx-auto px-6 py-8">
        <Card>
          <CardHeader>
            <CardTitle className="text-xl font-semibold">Histórico de Serviços Realizados</CardTitle>
            <CardDescription>Gerencie e edite os serviços que você criou</CardDescription>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="text-center py-8">
                <p className="text-gray-600">Carregando histórico...</p>
              </div>
            ) : cnhHistory.length === 0 ? (
              <div className="text-center py-8">
                <FileText className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                <p className="text-gray-600">Nenhum serviço encontrado</p>
                <p className="text-sm text-gray-500">Crie sua primeira CNH para ver o histórico aqui</p>
              </div>
            ) : (
              <div className="space-y-4">
                {cnhHistory.map((cnh: CnhRegistration) => {
                  const serviceType = getServiceType(cnh);
                  const canEdit = serviceType === 'CNH 2024';
                  
                  return (
                    <div key={cnh.id} className="border rounded-lg p-4 hover:bg-gray-50 transition-colors">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-4">
                          <Avatar className="h-12 w-12 bg-blue-100">
                            <AvatarFallback className="text-blue-600 font-semibold">
                              <FileText className="h-6 w-6" />
                            </AvatarFallback>
                          </Avatar>
                          <div>
                            <div className="flex items-center gap-2 mb-1">
                              <h3 className="font-semibold text-gray-900">{cnh.nome}</h3>
                              <Badge variant={canEdit ? "default" : "secondary"}>
                                {serviceType}
                              </Badge>
                            </div>
                            <div className="flex items-center gap-4 text-sm text-gray-600">
                              <span className="flex items-center gap-1">
                                <Hash className="h-3 w-3" />
                                CPF: {cnh.cpf}
                              </span>
                              <span className="flex items-center gap-1">
                                <Calendar className="h-3 w-3" />
                                {formatDate(cnh.createdAt)}
                              </span>
                              <span className="flex items-center gap-1">
                                <MapPin className="h-3 w-3" />
                                {cnh.categoria}
                              </span>
                            </div>
                          </div>
                        </div>
                        
                        <div className="flex items-center gap-2">
                          {canEdit && (
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => openEditDialog(cnh)}
                              className="flex items-center gap-2"
                            >
                              <Edit className="h-4 w-4" />
                              Editar
                            </Button>
                          )}
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => downloadPdfMutation.mutate(cnh.id)}
                            disabled={downloadPdfMutation.isPending}
                            className="flex items-center gap-2"
                          >
                            <Download className="h-4 w-4" />
                            PDF
                          </Button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Edit Dialog */}
      <Dialog open={editDialogOpen} onOpenChange={setEditDialogOpen}>
        <DialogContent className="max-w-4xl max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Editar CNH 2024</DialogTitle>
            <DialogDescription>
              Edite as informações da CNH. Após salvar, as matrizes e PDF serão regenerados automaticamente.
            </DialogDescription>
          </DialogHeader>
          
          {selectedCnh && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 py-4">
              {/* Dados Pessoais */}
              <div className="space-y-4">
                <h3 className="font-semibold text-lg border-b pb-2">Dados Pessoais</h3>
                
                <div>
                  <Label htmlFor="cpf">CPF (não editável)</Label>
                  <Input
                    id="cpf"
                    value={selectedCnh.cpf}
                    disabled
                    className="bg-gray-100"
                  />
                </div>
                
                <div>
                  <Label htmlFor="nome">Nome Completo</Label>
                  <Input
                    id="nome"
                    value={formData.nome || ''}
                    onChange={(e) => handleFormChange('nome', e.target.value)}
                  />
                </div>
                
                <div>
                  <Label htmlFor="dataNascimento">Data de Nascimento</Label>
                  <div className="flex gap-2">
                    <Input
                      id="dataNascimento"
                      value={formData.dataNascimento || ''}
                      onChange={(e) => handleFormChange('dataNascimento', e.target.value)}
                      placeholder="DD/MM/AAAA"
                      className="flex-1"
                    />
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        const randomDate = generateRandomDate(1970, 2005);
                        handleFormChange('dataNascimento', randomDate);
                      }}
                      className="whitespace-nowrap"
                    >
                      Gerar
                    </Button>
                  </div>
                </div>
                
                <div>
                  <Label htmlFor="sexo">Sexo</Label>
                  <Select value={formData.sexo || ''} onValueChange={(value) => handleFormChange('sexo', value)}>
                    <SelectTrigger>
                      <SelectValue placeholder="Selecione o sexo" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="M">Masculino</SelectItem>
                      <SelectItem value="F">Feminino</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                
                <div>
                  <Label htmlFor="pai">Nome do Pai</Label>
                  <Input
                    id="pai"
                    value={formData.pai || ''}
                    onChange={(e) => handleFormChange('pai', e.target.value)}
                  />
                </div>
                
                <div>
                  <Label htmlFor="mae">Nome da Mãe</Label>
                  <Input
                    id="mae"
                    value={formData.mae || ''}
                    onChange={(e) => handleFormChange('mae', e.target.value)}
                  />
                </div>
              </div>

              {/* Dados da CNH */}
              <div className="space-y-4">
                <h3 className="font-semibold text-lg border-b pb-2">Dados da CNH</h3>
                
                <div>
                  <Label htmlFor="numeroRegistro">Registro CNH</Label>
                  <div className="flex gap-2">
                    <Input
                      id="numeroRegistro"
                      value={formData.numeroRegistro || ''}
                      onChange={(e) => handleFormChange('numeroRegistro', e.target.value)}
                      placeholder="01845240683"
                      className="flex-1"
                    />
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        const randomRegister = Math.floor(Math.random() * 9000000000) + 1000000000;
                        handleFormChange('numeroRegistro', `0${randomRegister}`);
                      }}
                      className="whitespace-nowrap"
                    >
                      Gerar
                    </Button>
                  </div>
                </div>
                
                <div>
                  <Label htmlFor="categoria">Categoria</Label>
                  <Select value={formData.categoria || ''} onValueChange={(value) => handleFormChange('categoria', value)}>
                    <SelectTrigger>
                      <SelectValue placeholder="Selecione a categoria" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="A">A</SelectItem>
                      <SelectItem value="B">B</SelectItem>
                      <SelectItem value="AB">AB</SelectItem>
                      <SelectItem value="C">C</SelectItem>
                      <SelectItem value="D">D</SelectItem>
                      <SelectItem value="E">E</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                
                <div>
                  <Label htmlFor="dataEmissao">Data de Emissão</Label>
                  <div className="flex gap-2">
                    <Input
                      id="dataEmissao"
                      value={formData.dataEmissao || ''}
                      onChange={(e) => handleFormChange('dataEmissao', e.target.value)}
                      placeholder="DD/MM/AAAA"
                      className="flex-1"
                    />
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        const randomDate = generateRandomDate(2020, 2024);
                        handleFormChange('dataEmissao', randomDate);
                      }}
                      className="whitespace-nowrap"
                    >
                      Gerar
                    </Button>
                  </div>
                </div>
                
                <div>
                  <Label htmlFor="dataValidade">Data de Validade</Label>
                  <div className="flex gap-2">
                    <Input
                      id="dataValidade"
                      value={formData.dataValidade || ''}
                      onChange={(e) => handleFormChange('dataValidade', e.target.value)}
                      placeholder="DD/MM/AAAA"
                      className="flex-1"
                    />
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        const randomDate = generateRandomDate(2029, 2034);
                        handleFormChange('dataValidade', randomDate);
                      }}
                      className="whitespace-nowrap"
                    >
                      Gerar
                    </Button>
                  </div>
                </div>
                
                <div>
                  <Label htmlFor="docIdentidade">RG</Label>
                  <div className="flex gap-2">
                    <Input
                      id="docIdentidade"
                      value={formData.docIdentidade || ''}
                      onChange={(e) => handleFormChange('docIdentidade', e.target.value)}
                      placeholder="98470944 SSP/MG"
                      className="flex-1"
                    />
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        const randomRG = Math.floor(Math.random() * 90000000) + 10000000;
                        const estados = ['SSP/MG', 'SSP/SP', 'SSP/RJ', 'SSP/RS', 'SSP/PR', 'SSP/SC'];
                        const randomEstado = estados[Math.floor(Math.random() * estados.length)];
                        handleFormChange('docIdentidade', `${randomRG} ${randomEstado}`);
                      }}
                      className="whitespace-nowrap"
                    >
                      Gerar
                    </Button>
                  </div>
                </div>
                
                <div>
                  <Label htmlFor="hab">Data da 1ª Habilitação</Label>
                  <div className="flex gap-2">
                    <Input
                      id="hab"
                      value={formData.hab || ''}
                      onChange={(e) => handleFormChange('hab', e.target.value)}
                      placeholder="DD/MM/AAAA"
                      className="flex-1"
                    />
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        const randomDate = generateRandomDate(2015, 2023);
                        handleFormChange('hab', randomDate);
                      }}
                      className="whitespace-nowrap"
                    >
                      Gerar
                    </Button>
                  </div>
                </div>
                
                <div>
                  <Label htmlFor="nomePai">Nº do Espelho</Label>
                  <Input
                    id="nomePai"
                    value={formData.nomePai || ''}
                    onChange={(e) => handleFormChange('nomePai', e.target.value)}
                  />
                </div>
                
                <div>
                  <Label htmlFor="nomeMae">Local de Emissão</Label>
                  <Input
                    id="nomeMae"
                    value={formData.nomeMae || ''}
                    onChange={(e) => handleFormChange('nomeMae', e.target.value)}
                  />
                </div>
                
                <div>
                  <Label htmlFor="obs">Observações</Label>
                  <Input
                    id="obs"
                    value={formData.obs || ''}
                    onChange={(e) => handleFormChange('obs', e.target.value)}
                  />
                </div>
                
                <div>
                  <Label htmlFor="codigo_seguranca">Código de Segurança</Label>
                  <Input
                    id="codigo_seguranca"
                    value={formData.codigo_seguranca || ''}
                    onChange={(e) => handleFormChange('codigo_seguranca', e.target.value)}
                  />
                </div>
                
                <div>
                  <Label htmlFor="renach">RENACH</Label>
                  <Input
                    id="renach"
                    value={formData.renach || ''}
                    onChange={(e) => handleFormChange('renach', e.target.value)}
                  />
                </div>
              </div>
            </div>
          )}
          
          <div className="flex justify-end gap-2 pt-4 border-t">
            <Button variant="outline" onClick={() => setEditDialogOpen(false)}>
              Cancelar
            </Button>
            <Button 
              onClick={handleSaveChanges} 
              disabled={updateCnhMutation.isPending}
            >
              {updateCnhMutation.isPending ? 'Salvando...' : 'Salvar Alterações'}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}