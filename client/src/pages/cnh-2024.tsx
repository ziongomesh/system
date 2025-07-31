import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { useWebSocket } from "@/hooks/useWebSocket";
import { User, IdCard, Camera, PenTool, QrCode, Info, Eye, Plus, Loader2 } from "lucide-react";
// import { CnhPreview } from "@/components/cnh-preview";

export default function CNH2024() {
  const [formData, setFormData] = useState({
    nome: '',
    cpf: '',
    rg: '',
    dataNascimento: '',
    localNascimento: '',
    pai: '',
    mae: '',
    categoria: '',
    dataEmissao: '',
    dataValidade: '',
    dataPrimeiraHab: '',
    numeroRegistro: '',
    espelho: '',
    observacoes: '',
    codigoSeguranca: '',
    renach: '',
    matrizArz: '',
    uf: '',
    foto: null as File | null,
    assinatura: null as File | null
  });
  
  const [fotoPreview, setFotoPreview] = useState<string>('');
  const [assinaturaPreview, setAssinaturaPreview] = useState<string>('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isGeneratingPreview, setIsGeneratingPreview] = useState(false);
  const [showPreview, setShowPreview] = useState(false);
  const [cnhPreview, setCnhPreview] = useState<string>('');
  
  const isConnected = true; // Temporary fix for WebSocket issues
  const { toast } = useToast();

  // Função para determinar as matrizes baseado na categoria
  const getMatrizes = (categoria: string) => {
    switch (categoria) {
      case 'A':
        return { limpa1: 'A', limpa2: 'A' };
      case 'B':
        return { limpa1: 'B', limpa2: 'B' };
      case 'AB':
        return { limpa1: '', limpa2: 'A, B' };
      case 'C':
        return { limpa1: '', limpa2: 'B, C' };
      case 'D':
        return { limpa1: '', limpa2: 'B, C, D' };
      case 'E':
        return { limpa1: '', limpa2: 'B, C, D, DIE' };
      default:
        return { limpa1: '', limpa2: '' };
    }
  };

  // Funções de geração aleatória
  const generateRandomRegistration = () => {
    const numero = Math.floor(Math.random() * 10000000000);
    handleInputChange('numeroRegistro', numero.toString().padStart(11, '0'));
  };

  const generateRandomEspelho = () => {
    const numero = Math.floor(Math.random() * 1000000000);
    handleInputChange('espelho', numero.toString().padStart(9, '0'));
  };

  const generateSecurityCode = () => {
    const numero = Math.floor(Math.random() * 1000000000);
    handleInputChange('codigoSeguranca', numero.toString().padStart(9, '0'));
  };

  const generateMatrizArzRandom = () => {
    const numero = Math.floor(Math.random() * 1000000);
    handleInputChange('matrizArz', numero.toString().padStart(6, '0'));
  };

  const generateRenach = () => {
    const prefixo = formData.uf || 'SP';
    const numero = Math.floor(Math.random() * 100000000);
    handleInputChange('renach', `${prefixo}${numero.toString().padStart(9, '0')}`);
  };

  useEffect(() => {
    document.title = "CNH 2024";
  }, []);

  // Handler para mudanças no formulário
  const handleInputChange = (field: string, value: string | File) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  // Handler para upload de arquivos
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>, type: 'foto' | 'assinatura') => {
    const file = e.target.files?.[0];
    if (file) {
      setFormData(prev => ({
        ...prev,
        [type]: file
      }));
      
      const reader = new FileReader();
      reader.onload = (e) => {
        const result = e.target?.result as string;
        if (type === 'foto') {
          setFotoPreview(result);
        } else {
          setAssinaturaPreview(result);
        }
      };
      reader.readAsDataURL(file);
    }
  };

  // Validação dos campos básicos para preview
  const isPreviewFormValid = () => {
    return formData.nome && formData.cpf && formData.dataNascimento && 
           formData.categoria && formData.foto && formData.assinatura;
  };

  // Validação completa do formulário
  const isFormValid = () => {
    return isPreviewFormValid() && formData.pai && formData.mae && 
           formData.rg && formData.numeroRegistro;
  };

  // Handler para preview
  const handlePreview = async () => {
    if (!isPreviewFormValid()) {
      toast({
        title: "Campos obrigatórios",
        description: "Preencha os campos básicos e adicione foto e assinatura para gerar o preview.",
        variant: "destructive"
      });
      return;
    }

    setIsGeneratingPreview(true);
    
    try {
      const previewFormData = new FormData();
      
      // Adicionar campos básicos para preview
      Object.entries(formData).forEach(([key, value]) => {
        if (value !== null && value !== undefined && value !== '') {
          if (key === 'foto' || key === 'assinatura') {
            previewFormData.append(key, value as File);
          } else {
            previewFormData.append(key, String(value));
          }
        }
      });

      const response = await fetch('/api/cnh-preview', {
        method: 'POST',
        body: previewFormData
      });

      if (!response.ok) {
        throw new Error('Erro ao gerar preview');
      }

      const result = await response.json();
      setCnhPreview(result.previewUrl);
      setShowPreview(true);
      
      toast({
        title: "Preview gerado!",
        description: "Visualize como ficará sua CNH e então clique em 'Criar CNH' para finalizar.",
      });

    } catch (error) {
      console.error('Error generating preview:', error);
      toast({
        title: "Erro",
        description: "Erro ao gerar preview. Tente novamente.",
        variant: "destructive"
      });
    } finally {
      setIsGeneratingPreview(false);
    }
  };

  // Handler para submeter a CNH
  const handleSubmit = async () => {
    if (!isFormValid()) {
      toast({
        title: "Formulário incompleto",
        description: "Preencha todos os campos obrigatórios.",
        variant: "destructive"
      });
      return;
    }

    setIsSubmitting(true);
    
    try {
      const submitFormData = new FormData();
      
      Object.entries(formData).forEach(([key, value]) => {
        if (value !== null && value !== undefined && value !== '') {
          if (key === 'foto' || key === 'assinatura') {
            submitFormData.append(key, value as File);
          } else {
            submitFormData.append(key, String(value));
          }
        }
      });

      const response = await fetch('/api/cnh/create', {
        method: 'POST',
        body: submitFormData
      });

      if (!response.ok) {
        throw new Error('Erro ao criar CNH');
      }

      const result = await response.json();
      
      toast({
        title: "CNH criada com sucesso!",
        description: "Sua CNH foi gerada e está disponível para download.",
      });

      // Reset form
      setFormData({
        nome: '', cpf: '', rg: '', dataNascimento: '', localNascimento: '',
        pai: '', mae: '', categoria: '', dataEmissao: '', dataValidade: '',
        dataPrimeiraHab: '', numeroRegistro: '', espelho: '', observacoes: '',
        codigoSeguranca: '', renach: '', matrizArz: '', uf: '',
        foto: null, assinatura: null
      });
      setFotoPreview('');
      setAssinaturaPreview('');
      setShowPreview(false);
      setCnhPreview('');

    } catch (error) {
      console.error('Error creating CNH:', error);
      toast({
        title: "Erro",
        description: "Erro ao criar CNH. Tente novamente.",
        variant: "destructive"
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-blue-50 dark:from-gray-900 dark:to-blue-900 p-4">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="flex items-center justify-center mb-4">
            <div className="p-3 bg-blue-600 rounded-full mr-4">
              <IdCard className="w-8 h-8 text-white" />
            </div>
            <h1 className="text-3xl font-bold text-blue-800">Sistema CNH</h1>
            <div className="ml-auto">
              <Badge variant={isConnected ? "default" : "secondary"} className="bg-green-500 text-white">
                {isConnected ? "Online" : "Offline"}
              </Badge>
            </div>
          </div>
          <p className="text-gray-600 dark:text-gray-300">Geração de Carteira Nacional de Habilitação</p>
        </div>

        {/* Acesso CNH Card */}
        <Card className="mb-6 bg-blue-50 border-blue-200">
          <CardHeader className="pb-4">
            <CardTitle className="text-lg text-blue-800 flex items-center gap-2">
              <IdCard className="w-5 h-5" />
              Acesso CNH
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label className="text-sm font-medium">CPF</Label>
                <Input 
                  value={formData.cpf}
                  onChange={(e) => handleInputChange('cpf', e.target.value)}
                  placeholder="Digite o CPF"
                  className="mt-1"
                />
              </div>
              <div>
                <Label className="text-sm font-medium">Senha</Label>
                <Input 
                  type="password"
                  placeholder="Digite a senha"
                  className="mt-1"
                />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Main Content - 3 Column Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Column 1 - Dados Pessoais */}
          <Card className="bg-white shadow-sm">
            <CardHeader className="bg-blue-50 pb-3">
              <CardTitle className="text-lg text-blue-800 flex items-center gap-2">
                <User className="w-5 h-5" />
                Dados Pessoais
              </CardTitle>
            </CardHeader>
            <CardContent className="p-4 space-y-4">
              <div className="space-y-3">
                <div>
                  <Label className="text-sm font-medium text-gray-700">Nome Completo</Label>
                  <Input
                    value={formData.nome}
                    onChange={(e) => handleInputChange('nome', e.target.value)}
                    placeholder="Nome completo sem abreviações"
                    className="mt-1 text-sm"
                  />
                </div>
                
                <div>
                  <Label className="text-sm font-medium text-gray-700">Ex: CARLOS DA SILVA SANTOS</Label>
                  <Input disabled className="mt-1 text-sm bg-gray-50" />
                </div>
                
                <div>
                  <Label className="text-sm font-medium text-gray-700">RG</Label>
                  <Input
                    value={formData.rg}
                    onChange={(e) => handleInputChange('rg', e.target.value)}
                    placeholder="00.000.000-0"
                    className="mt-1 text-sm"
                  />
                </div>
                
                <div>
                  <Label className="text-sm font-medium text-gray-700">Data de Nascimento / Local</Label>
                  <Input
                    type="date"
                    value={formData.dataNascimento}
                    onChange={(e) => handleInputChange('dataNascimento', e.target.value)}
                    className="mt-1 text-sm"
                  />
                </div>
                
                <div>
                  <Label className="text-sm font-medium text-gray-700">Ex: FORTALEZA DO SUL, SANTOS-SP</Label>
                  <Input
                    value={formData.localNascimento}
                    onChange={(e) => handleInputChange('localNascimento', e.target.value)}
                    placeholder="Local de nascimento"
                    className="mt-1 text-sm"
                  />
                </div>
                
                <div>
                  <Label className="text-sm font-medium text-gray-700">Nome Pai</Label>
                  <Input
                    value={formData.pai}
                    onChange={(e) => handleInputChange('pai', e.target.value)}
                    placeholder="Ex: FERNÃO DA SILVA SANTOS"
                    className="mt-1 text-sm"
                  />
                </div>
                
                <div className="text-center">
                  <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 bg-gray-50">
                    <Camera className="w-8 h-8 mx-auto text-gray-400 mb-2" />
                    <p className="text-sm text-gray-500">Clique para anexar sua Foto</p>
                    <p className="text-xs text-gray-400 mt-1">Foto 3x4 com rosto em evidência</p>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(e) => handleFileUpload(e, 'foto')}
                      className="hidden"
                      id="foto-upload"
                    />
                    <label htmlFor="foto-upload" className="cursor-pointer">
                      <Button type="button" variant="outline" size="sm" className="mt-2">
                        Anexar Foto
                      </Button>
                    </label>
                    {fotoPreview && (
                      <div className="mt-2">
                        <img src={fotoPreview} alt="Preview" className="w-20 h-20 object-cover rounded border mx-auto" />
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
          
          {/* Column 2 - Dados da CNH */}
          <Card className="bg-white shadow-sm">
            <CardHeader className="bg-blue-50 pb-3">
              <CardTitle className="text-lg text-blue-800 flex items-center gap-2">
                <IdCard className="w-5 h-5" />
                Dados da CNH
              </CardTitle>
            </CardHeader>
            <CardContent className="p-4 space-y-4">
              <div className="space-y-3">
                <div>
                  <Label className="text-sm font-medium text-gray-700">REGISTRO CNH</Label>
                  <div className="flex gap-2">
                    <Input
                      value={formData.numeroRegistro}
                      onChange={(e) => handleInputChange('numeroRegistro', e.target.value)}
                      placeholder="00000000000"
                      className="mt-1 text-sm"
                    />
                    <Button 
                      type="button" 
                      variant="outline" 
                      size="sm"
                      onClick={generateRandomRegistration}
                      className="mt-1"
                    >
                      Gerar
                    </Button>
                  </div>
                </div>
                
                <div>
                  <Label className="text-sm font-medium text-gray-700">NÚMERO LOCAL</Label>
                  <Input disabled className="mt-1 text-sm bg-gray-50" />
                </div>
                
                <div>
                  <Label className="text-sm font-medium text-gray-700">Data de Validade</Label>
                  <Input
                    type="date"
                    value={formData.dataValidade}
                    onChange={(e) => handleInputChange('dataValidade', e.target.value)}
                    className="mt-1 text-sm"
                  />
                </div>
                
                <div>
                  <Label className="text-sm font-medium text-gray-700">Data de Emissão</Label>
                  <Input
                    type="date"
                    value={formData.dataEmissao}
                    onChange={(e) => handleInputChange('dataEmissao', e.target.value)}
                    className="mt-1 text-sm"
                  />
                </div>
                
                <div>
                  <Label className="text-sm font-medium text-gray-700">Categoria da CNH</Label>
                  <Select value={formData.categoria} onValueChange={(value) => handleInputChange('categoria', value)}>
                    <SelectTrigger className="mt-1 text-sm">
                      <SelectValue placeholder="Selecione a categoria" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="A">A - Motocicletas</SelectItem>
                      <SelectItem value="B">B - Automóvel</SelectItem>
                      <SelectItem value="AB">AB</SelectItem>
                      <SelectItem value="C">C - Obrigatório o uso do acelerador à esquerda</SelectItem>
                      <SelectItem value="D">D - Obrigatório o uso de veículo com transmissão automática</SelectItem>
                      <SelectItem value="E">E - Obrigatório o uso de Empunhadura/manopla/pomo no volante</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                
                <div>
                  <Label className="text-sm font-medium text-gray-700">1ª CNH/Vend</Label>
                  <Input
                    type="date"
                    value={formData.dataPrimeiraHab}
                    onChange={(e) => handleInputChange('dataPrimeiraHab', e.target.value)}
                    className="mt-1 text-sm"
                  />
                </div>
                
                <div>
                  <Label className="text-sm font-medium text-gray-700">Sec. de Transito</Label>
                  <Select value={formData.uf} onValueChange={(value) => handleInputChange('uf', value)}>
                    <SelectTrigger className="mt-1 text-sm">
                      <SelectValue placeholder="UF" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="SP">SP</SelectItem>
                      <SelectItem value="RJ">RJ</SelectItem>
                      <SelectItem value="MG">MG</SelectItem>
                      <SelectItem value="RS">RS</SelectItem>
                      <SelectItem value="PR">PR</SelectItem>
                      <SelectItem value="SC">SC</SelectItem>
                      <SelectItem value="BA">BA</SelectItem>
                      <SelectItem value="GO">GO</SelectItem>
                      <SelectItem value="PE">PE</SelectItem>
                      <SelectItem value="CE">CE</SelectItem>
                      <SelectItem value="PB">PB</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                
                <div>
                  <Label className="text-sm font-medium text-gray-700">ESPELHO</Label>
                  <div className="flex gap-2">
                    <Input
                      value={formData.espelho}
                      onChange={(e) => handleInputChange('espelho', e.target.value)}
                      placeholder="000000000"
                      className="mt-1 text-sm"
                    />
                    <Button 
                      type="button" 
                      variant="outline" 
                      size="sm"
                      onClick={generateRandomEspelho}
                      className="mt-1"
                    >
                      Gerar
                    </Button>
                  </div>
                </div>
                
                <div>
                  <Label className="text-sm font-medium text-gray-700">Nome Mãe</Label>
                  <Input
                    value={formData.mae}
                    onChange={(e) => handleInputChange('mae', e.target.value)}
                    placeholder="Ex: FERNANDA CARLA SANTOS"
                    className="mt-1 text-sm"
                  />
                </div>
                
                <div>
                  <Label className="text-sm font-medium text-gray-700">CPF</Label>
                  <Input
                    value={formData.cpf}
                    onChange={(e) => handleInputChange('cpf', e.target.value)}
                    placeholder="000.000.000-00"
                    className="mt-1 text-sm"
                  />
                </div>
                
                <div>
                  <Label className="text-sm font-medium text-gray-700">PGU</Label>
                  <Input disabled className="mt-1 text-sm bg-gray-50" />
                </div>
                
                <div>
                  <Label className="text-sm font-medium text-gray-700">CODIGO DE SEGURANÇA</Label>
                  <div className="flex gap-2">
                    <Input
                      value={formData.codigoSeguranca}
                      onChange={(e) => handleInputChange('codigoSeguranca', e.target.value)}
                      placeholder="000000000"
                      className="mt-1 text-sm"
                    />
                    <Button 
                      type="button" 
                      variant="outline" 
                      size="sm"
                      onClick={generateSecurityCode}
                      className="mt-1"
                    >
                      Gerar
                    </Button>
                  </div>
                </div>
                
                <div>
                  <Label className="text-sm font-medium text-gray-700">RENACH</Label>
                  <div className="flex gap-2">
                    <Input
                      value={formData.renach}
                      onChange={(e) => handleInputChange('renach', e.target.value)}
                      placeholder="SP007210000"
                      className="mt-1 text-sm"
                    />
                    <Button 
                      type="button" 
                      variant="outline" 
                      size="sm"
                      onClick={generateRenach}
                      className="mt-1"
                    >
                      Gerar
                    </Button>
                  </div>
                </div>
                
                <div>
                  <Label className="text-sm font-medium text-gray-700">OBSERVAÇÕES</Label>
                  <Select value={formData.observacoes} onValueChange={(value) => handleInputChange('observacoes', value)}>
                    <SelectTrigger className="mt-1 text-sm">
                      <SelectValue placeholder="Selecione observações" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="EAR; A;">EAR; A;</SelectItem>
                      <SelectItem value="EAR; B;">EAR; B;</SelectItem>
                      <SelectItem value="EAR; C;">EAR; C;</SelectItem>
                      <SelectItem value="EAR; D;">EAR; D;</SelectItem>
                      <SelectItem value="EAR; E;">EAR; E;</SelectItem>
                      <SelectItem value="A; B;">A; B;</SelectItem>
                      <SelectItem value="A; C;">A; C;</SelectItem>
                      <SelectItem value="B; C;">B; C;</SelectItem>
                      <SelectItem value="TAL TAL;">TAL TAL;</SelectItem>
                      <SelectItem value="EAR; A; TAL TAL;">EAR; A; TAL TAL;</SelectItem>
                      <SelectItem value="EAR; B; TAL TAL;">EAR; B; TAL TAL;</SelectItem>
                      <SelectItem value="OBS 99;">OBS 99;</SelectItem>
                      <SelectItem value="MOPP;">MOPP;</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </CardContent>
          </Card>
          
          {/* Column 3 - Informações de QRCode */}
          <Card className="bg-white shadow-sm">
            <CardHeader className="bg-blue-50 pb-3">
              <CardTitle className="text-lg text-blue-800 flex items-center gap-2">
                <QrCode className="w-5 h-5" />
                Informações do QRCode
              </CardTitle>
            </CardHeader>
            <CardContent className="p-4 space-y-4">
              <div className="space-y-3">
                <div>
                  <Label className="text-sm font-medium text-gray-700">ID do Usuário da CNH</Label>
                  <div className="flex gap-2">
                    <Input
                      value={formData.matrizArz}
                      onChange={(e) => handleInputChange('matrizArz', e.target.value)}
                      placeholder="000000"
                      className="mt-1 text-sm"
                    />
                    <Button 
                      type="button" 
                      variant="outline" 
                      size="sm"
                      onClick={generateMatrizArzRandom}
                      className="mt-1"
                    >
                      Gerar Rand
                    </Button>
                  </div>
                </div>
                
                <div>
                  <Label className="text-sm font-medium text-gray-700">OBSERVAÇÕES</Label>
                  <Input disabled className="mt-1 text-sm bg-gray-50" />
                </div>
                
                <div>
                  <Label className="text-sm font-medium text-gray-700">NOME FILIA</Label>
                  <Input disabled className="mt-1 text-sm bg-gray-50" />
                  <p className="text-xs text-gray-500 mt-1">Ex: FRANÇÃO DA SILVA SANTOS</p>
                </div>
                
                <div>
                  <Label className="text-sm font-medium text-gray-700">Nome Mãe</Label>
                  <Input disabled className="mt-1 text-sm bg-gray-50" />
                  <p className="text-xs text-gray-500 mt-1">Ex: FRANÇÃO DA SILVA SANTOS</p>
                </div>
                
                <div className="text-center">
                  <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 bg-gray-50">
                    <PenTool className="w-8 h-8 mx-auto text-gray-400 mb-2" />
                    <p className="text-sm text-gray-500">Assinatura</p>
                    <p className="text-xs text-gray-400 mt-1">Envie sua assinatura</p>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(e) => handleFileUpload(e, 'assinatura')}
                      className="hidden"
                      id="assinatura-upload"
                    />
                    <label htmlFor="assinatura-upload" className="cursor-pointer">
                      <Button type="button" variant="outline" size="sm" className="mt-2">
                        Anexar Assinatura
                      </Button>
                    </label>
                    {assinaturaPreview && (
                      <div className="mt-2">
                        <img src={assinaturaPreview} alt="Preview" className="w-32 h-16 object-cover rounded border mx-auto" />
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
        
        {/* Informações sobre Imagens */}
        <Card className="mt-6 bg-white shadow-sm">
          <CardHeader className="bg-blue-50 pb-3">
            <CardTitle className="text-lg text-blue-800 flex items-center gap-2">
              <Info className="w-5 h-5" />
              Informações sobre Imagens
            </CardTitle>
          </CardHeader>
          <CardContent className="p-4">
            <div className="bg-blue-50 p-4 rounded-lg">
              <p className="text-sm text-blue-800 font-medium">Fotos orientadas têm a assinatura</p>
              <p className="text-xs text-blue-600 mt-2">* Orientação corretas tanto da Foto quanto Carimbo</p>
              <p className="text-xs text-blue-600">* Assinatura centros para foto e Sem fundo branco</p>
            </div>
          </CardContent>
        </Card>

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row gap-4 mt-8 justify-center">
          <Button
            onClick={handlePreview}
            disabled={!isPreviewFormValid() || isGeneratingPreview}
            className="bg-blue-600 hover:bg-blue-700 text-white px-8 py-3"
          >
            {isGeneratingPreview ? (
              <>
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                Gerando Preview...
              </>
            ) : (
              <>
                <Eye className="w-4 h-4 mr-2" />
                Gerar Preview
              </>
            )}
          </Button>

          {showPreview && (
            <Button
              onClick={handleSubmit}
              disabled={!isFormValid() || isSubmitting}
              className="bg-green-600 hover:bg-green-700 text-white px-8 py-3"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Criando CNH...
                </>
              ) : (
                <>
                  <Plus className="w-4 h-4 mr-2" />
                  Criar CNH
                </>
              )}
            </Button>
          )}
        </div>

        {/* Preview Section */}
        {showPreview && cnhPreview && (
          <div className="mt-8">
            <div className="bg-white p-6 rounded-lg shadow-sm border text-center">
              <h3 className="text-lg font-semibold text-blue-800 mb-4">Preview da CNH</h3>
              <img 
                src={cnhPreview} 
                alt="Preview CNH" 
                className="max-w-full h-auto border-2 border-blue-200 rounded-lg shadow-lg mx-auto"
              />
            </div>
          </div>
        )}

        {/* Category Info */}
        {formData.categoria && (
          <div className="mt-6 p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg border border-blue-200 dark:border-blue-800">
            <p className="text-sm font-medium text-blue-800 dark:text-blue-200 mb-2">
              Matrizes que serão geradas:
            </p>
            {(() => {
              const matrizes = getMatrizes(formData.categoria);
              return (
                <div className="text-sm space-y-2">
                  {matrizes.limpa1 && (
                    <div className="flex items-center gap-2">
                      <span className="font-medium text-blue-700 dark:text-blue-300">LIMPA1:</span>
                      <span className="px-2 py-1 bg-blue-100 dark:bg-blue-800 text-blue-800 dark:text-blue-100 rounded">
                        {matrizes.limpa1}
                      </span>
                    </div>
                  )}
                  <div className="flex items-center gap-2">
                    <span className="font-medium text-blue-700 dark:text-blue-300">LIMPA2:</span>
                    <span className="px-2 py-1 bg-blue-100 dark:bg-blue-800 text-blue-800 dark:text-blue-100 rounded">
                      {matrizes.limpa2}
                    </span>
                  </div>
                </div>
              );
            })()}
          </div>
        )}
      </div>
    </div>
  );
}