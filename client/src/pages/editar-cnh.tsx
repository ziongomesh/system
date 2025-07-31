import { useEffect, useState } from "react";
import { useParams, useLocation } from "wouter";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { useToast } from "@/hooks/use-toast";
import { useWebSocket } from "@/hooks/useWebSocket";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { 
  Calendar, 
  FileText, 
  User, 
  IdCard, 
  MapPin, 
  Clock, 
  Image, 
  Upload, 
  CheckCircle, 
  Save, 
  Download, 
  Copy, 
  Link as LinkIcon, 
  Edit 
} from "lucide-react";
import { apiRequest } from "@/lib/queryClient";

interface CnhRegistration {
  id: number;
  cpf: string;
  nome: string;
  rg: string;
  uf: string;
  sexo: string;
  dataNascimento: string;
  localNascimento?: string;
  pai?: string;
  mae?: string;
  categoria: string;
  dataEmissao: string;
  dataValidade: string;
  numeroRegistro?: string;
  espelho?: string;
  obs?: string;
  codigo_seguranca?: string;
  renach?: string;
  foto?: string;
  qrcode?: string;
  createdAt: string;
  dataExpiracao?: string;
}

export default function EditarCnh() {
  const { id } = useParams();
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const { isConnected } = useWebSocket();
  const queryClient = useQueryClient();
  
  const [formData, setFormData] = useState<Partial<CnhRegistration>>({});
  const [fotoPreview, setFotoPreview] = useState<string>('');
  const [assinaturaPreview, setAssinaturaPreview] = useState<string>('');
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [pdfUrl, setPdfUrl] = useState<string>('');

  useEffect(() => {
    document.title = "Editar CNH";
  }, []);

  // Buscar dados da CNH
  const { data: cnhData, isLoading } = useQuery<CnhRegistration>({
    queryKey: [`/api/cnh-registrations/${id}`],
    enabled: !!id,
  });

  // Preencher formulário quando dados carregarem
  useEffect(() => {
    if (cnhData) {
      setFormData(cnhData);
      if (cnhData.foto) {
        setFotoPreview(`/uploads/${cnhData.foto}`);
      }
    }
  }, [cnhData]);

  // Mutation para salvar alterações
  const saveMutation = useMutation({
    mutationFn: async (data: FormData) => {
      return await fetch(`/api/cnh-registrations/${id}`, {
        method: 'PUT',
        body: data,
      });
    },
    onSuccess: async (response) => {
      if (!response.ok) {
        throw new Error('Erro ao salvar alterações');
      }
      
      const result = await response.json();
      
      // Invalidar cache
      queryClient.invalidateQueries({ queryKey: ["/api/cnh-registrations"] });
      queryClient.invalidateQueries({ queryKey: [`/api/cnh-registrations/${id}`] });
      
      // Gerar PDF automaticamente
      try {
        const pdfResponse = await fetch(`/api/generate-pdf/${id}`, {
          method: 'POST',
        });
        
        if (pdfResponse.ok) {
          const pdfData = await pdfResponse.json();
          if (pdfData.pdfUrl) {
            setPdfUrl(pdfData.pdfUrl);
            setShowSuccessModal(true);
          }
        }
      } catch (error) {
        console.error('Erro ao gerar PDF:', error);
        toast({
          title: "CNH atualizada com sucesso!",
          description: "As alterações foram salvas, mas houve erro ao gerar o PDF.",
        });
      }
    },
    onError: (error) => {
      console.error('Error updating CNH:', error);
      toast({
        title: "Erro",
        description: "Erro ao salvar alterações. Tente novamente.",
        variant: "destructive"
      });
    },
  });

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleFotoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setFormData(prev => ({ ...prev, foto: file as any }));
      const reader = new FileReader();
      reader.onload = (e) => setFotoPreview(e.target?.result as string);
      reader.readAsDataURL(file);
    }
  };

  const handleAssinaturaChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setFormData(prev => ({ ...prev, assinatura: file as any }));
      const reader = new FileReader();
      reader.onload = (e) => setAssinaturaPreview(e.target?.result as string);
      reader.readAsDataURL(file);
    }
  };

  const generateEspelho = () => {
    const espelho = Math.floor(Math.random() * 900000000) + 100000000;
    handleInputChange('espelho', espelho.toString());
  };

  const generateRegistro = () => {
    const registro = '0' + Math.floor(Math.random() * 90000000000) + 10000000000;
    handleInputChange('numeroRegistro', registro);
  };

  const generateSeguranca = () => {
    const codigo = Math.floor(Math.random() * 90000000000) + 10000000000;
    handleInputChange('codigo_seguranca', codigo.toString());
  };

  const generateRenach = () => {
    const uf = formData.uf || 'SP';
    const numero = Math.floor(Math.random() * 90000000000) + 10000000000;
    handleInputChange('renach', `${uf}${numero}`);
  };

  const handleSubmit = async () => {
    const submitFormData = new FormData();
    
    // Adicionar todos os campos
    Object.entries(formData).forEach(([key, value]) => {
      if (value !== null && value !== undefined && value !== '') {
        if (key === 'foto' || key === 'assinatura') {
          if (value && typeof value === 'object' && 'size' in value) {
            submitFormData.append(key, value as File);
          }
        } else {
          submitFormData.append(key, value.toString());
        }
      }
    });

    saveMutation.mutate(submitFormData);
  };

  const handleDownloadPdf = () => {
    if (pdfUrl) {
      const link = document.createElement('a');
      link.href = pdfUrl;
      link.download = `CNH_DIGITAL_${formData.nome?.replace(/\s+/g, '_').toUpperCase()}.pdf`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    }
  };

  const handleCopyData = () => {
    const dataText = `Nome: ${formData.nome}\nCPF: ${formData.cpf}\nRG: ${formData.rg}\nCategoria: ${formData.categoria}`;
    navigator.clipboard.writeText(dataText);
    toast({
      title: "Dados copiados!",
      description: "Os dados da CNH foram copiados para a área de transferência.",
    });
  };

  const handleCopyLink = () => {
    const qrLink = `https://qrcode-escanerdigital-ops.fun/?cpf=${formData.cpf}`;
    navigator.clipboard.writeText(qrLink);
    toast({
      title: "Link copiado!",
      description: "Link do QR Code copiado para a área de transferência.",
    });
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-950 p-3 sm:p-6">
        <div className="max-w-4xl mx-auto">
          <div className="animate-pulse space-y-4">
            <div className="h-8 bg-gray-200 dark:bg-gray-700 rounded w-1/3"></div>
            <div className="h-64 bg-gray-200 dark:bg-gray-700 rounded"></div>
          </div>
        </div>
      </div>
    );
  }

  if (!cnhData) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-950 p-3 sm:p-6">
        <div className="max-w-4xl mx-auto text-center py-12">
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">CNH não encontrada</h1>
          <Button onClick={() => setLocation("/dashboard")}>
            Voltar ao Dashboard
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950 p-3 sm:p-6">
      <div className="max-w-4xl mx-auto space-y-4 sm:space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
              <Edit className="w-6 h-6 sm:w-8 sm:h-8" />
              Editar CNH
            </h1>
            <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
              Edite qualquer campo e gere um novo PDF automaticamente
            </p>
          </div>
          
          <div className="flex items-center gap-2">
            <Badge variant={isConnected ? "default" : "secondary"} className="text-xs">
              {isConnected ? "🟢 Online" : "🔴 Offline"}
            </Badge>
            <Button 
              variant="outline" 
              size="sm"
              onClick={() => setLocation("/ranking-cnh")}
            >
              Voltar
            </Button>
          </div>
        </div>

        <Card>
          <CardHeader className="p-4 sm:p-6">
            <CardTitle className="flex items-center gap-2 text-lg sm:text-xl">
              <FileText className="w-5 h-5" />
              Informações da CNH
            </CardTitle>
            <CardDescription className="text-sm">
              Edite os campos necessários e salve para gerar um novo PDF
            </CardDescription>
          </CardHeader>
          
          <CardContent className="p-4 sm:p-6 pt-0 space-y-4 sm:space-y-6">
            {/* Dados Pessoais */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="nome" className="text-sm font-medium">Nome Completo *</Label>
                <Input
                  id="nome"
                  value={formData.nome || ''}
                  onChange={(e) => handleInputChange('nome', e.target.value)}
                  placeholder="Nome completo sem abreviações"
                  className="mt-1"
                />
              </div>
              
              <div>
                <Label htmlFor="cpf" className="text-sm font-medium">CPF *</Label>
                <Input
                  id="cpf"
                  value={formData.cpf || ''}
                  onChange={(e) => handleInputChange('cpf', e.target.value)}
                  placeholder="000.000.000-00"
                  className="mt-1"
                />
              </div>
              
              <div>
                <Label htmlFor="rg" className="text-sm font-medium">RG *</Label>
                <Input
                  id="rg"
                  value={formData.rg || ''}
                  onChange={(e) => handleInputChange('rg', e.target.value)}
                  placeholder="00.000.000-0"
                  className="mt-1"
                />
              </div>
              
              <div>
                <Label htmlFor="uf" className="text-sm font-medium">UF *</Label>
                <Select value={formData.uf || ''} onValueChange={(value) => handleInputChange('uf', value)}>
                  <SelectTrigger className="mt-1">
                    <SelectValue placeholder="Selecione o estado" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="SP">São Paulo</SelectItem>
                    <SelectItem value="RJ">Rio de Janeiro</SelectItem>
                    <SelectItem value="MG">Minas Gerais</SelectItem>
                    <SelectItem value="RS">Rio Grande do Sul</SelectItem>
                    <SelectItem value="PR">Paraná</SelectItem>
                    <SelectItem value="SC">Santa Catarina</SelectItem>
                    <SelectItem value="BA">Bahia</SelectItem>
                    <SelectItem value="GO">Goiás</SelectItem>
                    <SelectItem value="PE">Pernambuco</SelectItem>
                    <SelectItem value="CE">Ceará</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <Separator />

            {/* Dados da CNH */}
            <div className="space-y-4">
              <h3 className="text-lg font-semibold flex items-center gap-2">
                <Calendar className="w-5 h-5" />
                Informações da CNH
              </h3>
              
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="categoria" className="text-sm font-medium">Categoria de CNH *</Label>
                  <Select value={formData.categoria || ''} onValueChange={(value) => handleInputChange('categoria', value)}>
                    <SelectTrigger className="mt-1">
                      <SelectValue placeholder="Digite a categoria (ex: A, B...)" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="A">A</SelectItem>
                      <SelectItem value="B">B</SelectItem>
                      <SelectItem value="AB">AB</SelectItem>
                      <SelectItem value="C">C</SelectItem>
                      <SelectItem value="D">D</SelectItem>
                      <SelectItem value="E">E</SelectItem>
                      <SelectItem value="ACC">ACC</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                
                <div>
                  <Label htmlFor="dataNascimento" className="text-sm font-medium">Data de Nascimento *</Label>
                  <Input
                    id="dataNascimento"
                    type="date"
                    value={formData.dataNascimento || ''}
                    onChange={(e) => handleInputChange('dataNascimento', e.target.value)}
                    className="mt-1"
                  />
                </div>
                
                <div>
                  <Label htmlFor="dataEmissao" className="text-sm font-medium">Data de Emissão *</Label>
                  <Input
                    id="dataEmissao"
                    type="date"
                    value={formData.dataEmissao || ''}
                    onChange={(e) => handleInputChange('dataEmissao', e.target.value)}
                    className="mt-1"
                  />
                </div>
                
                <div>
                  <Label htmlFor="dataValidade" className="text-sm font-medium">Data de Validade *</Label>
                  <Input
                    id="dataValidade"
                    type="date"
                    value={formData.dataValidade || ''}
                    onChange={(e) => handleInputChange('dataValidade', e.target.value)}
                    className="mt-1"
                  />
                </div>
              </div>
            </div>

            <Separator />

            {/* Códigos e Identificação */}
            <div className="space-y-4">
              <h3 className="text-lg font-semibold">Códigos de Identificação</h3>
              
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="flex gap-2">
                  <div className="flex-1">
                    <Label htmlFor="espelho" className="text-sm font-medium">Espelho CNH</Label>
                    <Input
                      id="espelho"
                      value={formData.espelho || ''}
                      onChange={(e) => handleInputChange('espelho', e.target.value)}
                      placeholder="000000000"
                      className="mt-1"
                    />
                  </div>
                  <Button 
                    type="button" 
                    variant="outline" 
                    onClick={generateEspelho}
                    className="mt-6 px-3"
                  >
                    Gerar
                  </Button>
                </div>
                
                <div className="flex gap-2">
                  <div className="flex-1">
                    <Label htmlFor="numeroRegistro" className="text-sm font-medium">Número de Registro</Label>
                    <Input
                      id="numeroRegistro"
                      value={formData.numeroRegistro || ''}
                      onChange={(e) => handleInputChange('numeroRegistro', e.target.value)}
                      placeholder="00000000000"
                      className="mt-1"
                    />
                  </div>
                  <Button 
                    type="button" 
                    variant="outline" 
                    onClick={generateRegistro}
                    className="mt-6 px-3"
                  >
                    Gerar
                  </Button>
                </div>
                
                <div className="flex gap-2">
                  <div className="flex-1">
                    <Label htmlFor="codigo_seguranca" className="text-sm font-medium">Código de Segurança</Label>
                    <Input
                      id="codigo_seguranca"
                      value={formData.codigo_seguranca || ''}
                      onChange={(e) => handleInputChange('codigo_seguranca', e.target.value)}
                      placeholder="00000000000"
                      className="mt-1"
                    />
                  </div>
                  <Button 
                    type="button" 
                    variant="outline" 
                    onClick={generateSeguranca}
                    className="mt-6 px-3"
                  >
                    Gerar
                  </Button>
                </div>
                
                <div className="flex gap-2">
                  <div className="flex-1">
                    <Label htmlFor="renach" className="text-sm font-medium">RENACH</Label>
                    <Input
                      id="renach"
                      value={formData.renach || ''}
                      onChange={(e) => handleInputChange('renach', e.target.value)}
                      placeholder="SP00000000000"
                      className="mt-1"
                    />
                  </div>
                  <Button 
                    type="button" 
                    variant="outline" 
                    onClick={generateRenach}
                    className="mt-6 px-3"
                  >
                    Gerar
                  </Button>
                </div>
              </div>
            </div>

            <Separator />

            {/* Observações */}
            <div>
              <Label htmlFor="obs" className="text-sm font-medium">Observações</Label>
              <Textarea
                id="obs"
                value={formData.obs || ''}
                onChange={(e) => handleInputChange('obs', e.target.value)}
                placeholder="EAR; A; B; (sempre termine com ;)"
                className="mt-1 h-20"
              />
            </div>

            <Separator />

            {/* Upload de Arquivos */}
            <div className="space-y-4">
              <h3 className="text-lg font-semibold flex items-center gap-2">
                <Upload className="w-5 h-5" />
                Documentos
              </h3>
              
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="foto" className="text-sm font-medium">Foto 3x4</Label>
                  <Input
                    id="foto"
                    type="file"
                    accept="image/*"
                    onChange={handleFotoChange}
                    className="mt-1"
                  />
                  {fotoPreview && (
                    <div className="mt-2">
                      <img src={fotoPreview} alt="Preview" className="w-20 h-20 object-cover rounded border" />
                    </div>
                  )}
                </div>
                
                <div>
                  <Label htmlFor="assinatura" className="text-sm font-medium">Assinatura</Label>
                  <Input
                    id="assinatura"
                    type="file"
                    accept="image/*"
                    onChange={handleAssinaturaChange}
                    className="mt-1"
                  />
                  {assinaturaPreview && (
                    <div className="mt-2">
                      <img src={assinaturaPreview} alt="Preview" className="w-32 h-16 object-cover rounded border" />
                    </div>
                  )}
                </div>
              </div>
            </div>

            <Separator />

            {/* Submit Button */}
            <div className="flex justify-center pt-4">
              <Button 
                onClick={handleSubmit}
                disabled={saveMutation.isPending}
                className="w-full sm:w-auto px-8"
                size="lg"
              >
                {saveMutation.isPending ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2" />
                    Salvando...
                  </>
                ) : (
                  <>
                    <Save className="w-4 h-4 mr-2" />
                    Salvar Alterações
                  </>
                )}
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Success Modal */}
      <Dialog open={showSuccessModal} onOpenChange={setShowSuccessModal}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <CheckCircle className="w-5 h-5 text-green-500" />
              CNH Atualizada com Sucesso!
            </DialogTitle>
            <DialogDescription>
              As alterações foram salvas e um novo PDF foi gerado automaticamente.
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-3">
            <Button onClick={handleCopyData} variant="outline" className="w-full">
              <Copy className="w-4 h-4 mr-2" />
              Copiar Dados
            </Button>
            
            <Button onClick={handleDownloadPdf} className="w-full">
              <Download className="w-4 h-4 mr-2" />
              Baixar PDF
            </Button>
            
            <Button onClick={handleCopyLink} variant="outline" className="w-full">
              <LinkIcon className="w-4 h-4 mr-2" />
              Copiar Link QR
            </Button>
            
            <Button 
              onClick={() => setLocation("/ranking-cnh")} 
              variant="secondary" 
              className="w-full"
            >
              Voltar ao Ranking
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}