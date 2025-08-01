import { useEffect, useState } from "react";
import { Link } from "wouter";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { ScrollArea } from "@/components/ui/scroll-area";
import { useToast } from "@/hooks/use-toast";
import { useWebSocket } from "@/hooks/useWebSocket";
import { generateMRZ, getStateFullName } from "@/lib/utils";
import { Calendar, FileText, User, IdCard, MapPin, Clock, Image, Upload, CheckCircle, Camera, PenTool, QrCode, Info, Eye, Plus, Loader2, Home } from "lucide-react";
// CnhPreview removido - usando preview inline

export default function CNH2024() {
  const [formData, setFormData] = useState({
    // Dados Pessoais
    nome: '',
    cpf: '',
    uf: '',
    genero: '',
    dataNascimento: '',
    localNascimento: '',
    foto: null as File | null,
    assinatura: null as File | null,
    
    // Dados da CNH
    numeroRegistro: '',
    categoria: '',
    dataPrimeiraHab: '',
    dataEmissao: '',
    dataValidade: '',
    cidadeEstado: '',
    estadoPorExtenso: '',
    matrizFinal: '',
    matrizArz: '',
    rg: '',
    codigoSeguranca: '',
    renach: '',
    senha: '',
    
    // Informações do QRCode
    espelho: '',
    observacoes: '',
    pai: '',
    mae: '',
    nomePai: '',
    nomeMae: ''
  });
  
  const [fotoPreview, setFotoPreview] = useState<string>('');
  const [assinaturaPreview, setAssinaturaPreview] = useState<string>('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isGeneratingPreview, setIsGeneratingPreview] = useState(false);
  const [showPreview, setShowPreview] = useState(false);
  const [cnhPreview, setCnhPreview] = useState<string>('');
  
  const { isConnected } = useWebSocket();
  const { toast } = useToast();
  
  // Função para formatar CPF
  const formatCPF = (cpf: string) => {
    const numbers = cpf.replace(/\D/g, '');
    return numbers.replace(/(\d{3})(\d{3})(\d{3})(\d{2})/, '$1.$2.$3-$4');
  };

  // Função para gerar RG por UF
  const generateRGByUF = (uf: string) => {
    const rgByUF = {
      'SP': () => Math.floor(Math.random() * 900000000) + 100000000,
      'RJ': () => Math.floor(Math.random() * 90000000) + 10000000,
      'MG': () => Math.floor(Math.random() * 90000000) + 10000000,
      'RS': () => Math.floor(Math.random() * 9000000000) + 1000000000,
      'PR': () => Math.floor(Math.random() * 90000000) + 10000000,
      'SC': () => Math.floor(Math.random() * 90000000) + 10000000,
      'BA': () => Math.floor(Math.random() * 900000000) + 100000000,
      'GO': () => Math.floor(Math.random() * 90000000) + 10000000,
      'PE': () => Math.floor(Math.random() * 90000000) + 10000000,
      'CE': () => Math.floor(Math.random() * 90000000) + 10000000,
      'PB': () => Math.floor(Math.random() * 90000000) + 10000000
    };
    
    const generator = rgByUF[uf as keyof typeof rgByUF];
    return generator ? generator().toString() : Math.floor(Math.random() * 90000000 + 10000000).toString();
  };
  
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

  useEffect(() => {
    document.title = "CNH 2024";
  }, []);

  const generateMatrizArz = (nome: string) => {
    if (!nome.trim()) return '';
    const parts = nome.trim().toUpperCase().split(/\s+/);
    if (parts.length < 2) return '';
    
    const firstName = parts[0];
    const lastName = parts[parts.length - 1];
    return `${firstName}<<${lastName}<<<<`;
  };

  const calculateDatesFromBirth = (birthDate: string) => {
    if (!birthDate) return {};
    
    const birth = new Date(birthDate);
    const age = new Date().getFullYear() - birth.getFullYear();
    
    // Data da primeira habilitação (18 anos após nascimento)
    const firstHab = new Date(birth);
    firstHab.setFullYear(birth.getFullYear() + 18);
    
    // Data de emissão (data atual ou próxima da atual)
    const emission = new Date();
    
    // Data de validade (5 anos após emissão)
    const validity = new Date(emission);
    validity.setFullYear(emission.getFullYear() + 5);
    
    return {
      dataPrimeiraHab: firstHab.toISOString().split('T')[0],
      dataEmissao: emission.toISOString().split('T')[0],
      dataValidade: validity.toISOString().split('T')[0]
    };
  };

  const getCidadeEstadoByUF = (uf: string) => {
    const cities = {
      'SP': 'SÃO PAULO, SP',
      'RJ': 'RIO DE JANEIRO, RJ', 
      'MG': 'BELO HORIZONTE, MG',
      'RS': 'PORTO ALEGRE, RS',
      'PR': 'CURITIBA, PR',
      'SC': 'FLORIANÓPOLIS, SC',
      'BA': 'SALVADOR, BA',
      'GO': 'GOIÂNIA, GO',
      'PE': 'RECIFE, PE',
      'CE': 'FORTALEZA, CE',
      'PB': 'JOÃO PESSOA, PB'
    };
    return cities[uf as keyof typeof cities] || '';
  };

  // Campos que devem ser convertidos para maiúsculas
  const camposMaiusculas = [
    'nome', 'rg', 'nomePai', 'nomeMae', 'cidadeEstado', 'estadoPorExtenso', 'localEmissao', 'matrizFinal'
  ];

  const handleInputChange = (field: string, value: string) => {
    let processedValue = value;
    
    // Formatação específica por campo
    if (field === 'cpf') {
      processedValue = formatCPF(value);
    }
    
    // Converter para maiúsculas campos de texto específicos
    if (camposMaiusculas.includes(field)) {
      processedValue = value.toUpperCase();
    }
    
    setFormData(prev => ({ ...prev, [field]: processedValue }));
  };

  const handleFotoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setFormData(prev => ({ ...prev, foto: file }));
      const reader = new FileReader();
      reader.onload = (e) => setFotoPreview(e.target?.result as string);
      reader.readAsDataURL(file);
    }
  };

  const handleAssinaturaChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setFormData(prev => ({ ...prev, assinatura: file }));
      const reader = new FileReader();
      reader.onload = (e) => setAssinaturaPreview(e.target?.result as string);
      reader.readAsDataURL(file);
    }
  };

  const generateEspelho = () => {
    const espelho = Math.floor(Math.random() * 9000000000) + 1000000000;
    const formatted = espelho.toString().substring(0, 10); // Max 10 caracteres
    handleInputChange('espelho', formatted);
  };

  const generateRegistro = () => {
    const registro = '0' + Math.floor(Math.random() * 90000000000) + 10000000000;
    handleInputChange('numeroRegistro', registro);
  };

  const generateSeguranca = () => {
    const codigo = Math.floor(Math.random() * 90000000000) + 10000000000;
    const formatted = codigo.toString().substring(0, 11); // Max 11 caracteres
    handleInputChange('codigoSeguranca', formatted);
  };

  const generateRenach = () => {
    const uf = formData.uf || 'SP';
    const numero = Math.floor(Math.random() * 900000000) + 100000000; // 9 dígitos
    const formatted = `${uf}${numero.toString().substring(0, 9)}`; // Max formato SP007210567
    handleInputChange('renach', formatted);
  };

  const isFormValid = () => {
    const requiredFields = ['nome', 'cpf', 'rg', 'dataNascimento', 'pai', 'mae', 'categoria', 'dataEmissao', 'dataValidade', 'uf'];
    return requiredFields.every(field => formData[field as keyof typeof formData]) && formData.foto && formData.assinatura;
  };

  const isPreviewFormValid = () => {
    const requiredFields = ['nome', 'cpf', 'categoria', 'uf'];
    return requiredFields.every(field => formData[field as keyof typeof formData]) && formData.foto && formData.assinatura;
  };

  // Função para upload de arquivo
  const handleFileUpload = (field: 'foto' | 'assinatura') => (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setFormData(prev => ({ ...prev, [field]: file }));
      
      // Create preview
      const reader = new FileReader();
      reader.onload = (e) => {
        const result = e.target?.result as string;
        if (field === 'foto') {
          setFotoPreview(result);
        } else if (field === 'assinatura') {
          setAssinaturaPreview(result);
        }
      };
      reader.readAsDataURL(file);
    }
  };

  // Função para gerar senha
  const generateSenha = () => {
    const senha = Math.floor(Math.random() * 100000000).toString().padStart(8, '0');
    handleInputChange('senha', senha);
  };

  const handleGeneratePreview = async () => {
    if (!isPreviewFormValid()) {
      toast({
        title: "Campos obrigatórios",
        description: "Preencha pelo menos nome, CPF, categoria, UF e adicione foto e assinatura para gerar preview.",
        variant: "destructive"
      });
      return;
    }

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

      // Simular preview CNH (aqui você pode implementar a lógica real de preview)
      setShowPreview(true);
      setCnhPreview('data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg=='); // placeholder
      
      toast({
        title: "Preview gerado!",
        description: "Visualize sua CNH antes de criar definitivamente.",
      });

    } catch (error) {
      console.error('Error generating preview:', error);
      toast({
        title: "Erro",
        description: "Erro ao gerar preview. Tente novamente.",
        variant: "destructive"
      });
    }
  };

  const handleSubmit = async () => {
    if (!isFormValid()) {
      toast({
        title: "Campos obrigatórios",
        description: "Preencha todos os campos obrigatórios e adicione foto e assinatura.",
        variant: "destructive"
      });
      return;
    }

    setIsSubmitting(true);
    
    try {
      const submitFormData = new FormData();
      
      // Adicionar todos os campos
      Object.entries(formData).forEach(([key, value]) => {
        if (value !== null && value !== undefined && value !== '') {
          if (key === 'foto' || key === 'assinatura') {
            submitFormData.append(key, value as File);
          } else {
            submitFormData.append(key, value.toString());
          }
        }
      });

      const response = await fetch('/api/cnh-registrations', {
        method: 'POST',
        body: submitFormData
      });

      if (!response.ok) {
        throw new Error('Erro ao criar CNH');
      }

      const result = await response.json();
      
      toast({
        title: "CNH criada com sucesso!",
        description: `CNH para ${formData.nome} foi criada e salva no sistema.`,
      });

      // Reset form
      setFormData({
        // Dados Pessoais
        nome: '',
        cpf: '',
        uf: '',
        genero: '',
        dataNascimento: '',
        localNascimento: '',
        foto: null,
        assinatura: null,
        
        // Dados da CNH
        numeroRegistro: '',
        categoria: '',
        dataPrimeiraHab: '',
        dataEmissao: '',
        dataValidade: '',
        cidadeEstado: '',
        estadoPorExtenso: '',
        matrizFinal: '',
        rg: '',
        codigoSeguranca: '',
        renach: '',
        
        // Informações do QRCode
        espelho: '',
        observacoes: '',
        nomePai: '',
        nomeMae: '',
        matrizArz: '',
        senha: '',
        pai: '',
        mae: ''
      });
      setFotoPreview('');
      setShowPreview(false);
      setCnhPreview('');

    } catch (error) {
      console.error('Error submitting form:', error);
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
          <div className="flex items-center justify-between mb-4 max-w-4xl mx-auto">
            <Link href="/dashboard">
              <Button variant="outline" size="sm" className="flex items-center gap-2">
                <Home className="w-4 h-4" />
                Dashboard
              </Button>
            </Link>
            <div className="flex items-center">
              <div className="p-3 bg-blue-600 rounded-full mr-4">
                <IdCard className="w-8 h-8 text-white" />
              </div>
              <h1 className="text-3xl font-bold text-blue-800">Sistema CNH</h1>
            </div>
            <Badge variant={isConnected ? "default" : "secondary"} className="bg-green-500 text-white">
              {isConnected ? "Online" : "Offline"}
            </Badge>
          </div>
          <p className="text-gray-600 dark:text-gray-300">Geração de Carteira Nacional de Habilitação</p>
          
          {/* Aviso sobre expiração e custo */}
          <div className="mt-4 mx-auto max-w-2xl">
            <div className="bg-yellow-50 border-l-4 border-yellow-400 p-4 rounded-lg shadow-sm">
              <div className="flex items-start">
                <div className="flex-shrink-0">
                  <svg className="h-5 w-5 text-yellow-400" viewBox="0 0 20 20" fill="currentColor">
                    <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                  </svg>
                </div>
                <div className="ml-3">
                  <p className="text-sm font-medium text-yellow-800">
                    <strong>Importante:</strong> A CNH gerada expira em 45 dias e custa 1 crédito para criar.
                  </p>
                </div>
              </div>
            </div>
          </div>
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
                      onChange={handleFileUpload('foto')}
                      className="hidden"
                      id="foto-upload"
                    />
                    <label htmlFor="foto-upload" className="cursor-pointer">
                      <Button type="button" variant="outline" size="sm" className="mt-2">
                        Anexar Foto
                      </Button>
                    </label>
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
                  <div className="flex items-center justify-between">
                    <Label className="text-sm font-medium text-gray-700">REGISTRO CNH</Label>
                    <div 
                      className="relative group cursor-help text-blue-600 text-xs"
                      title="Passe o mouse para ver onde fica"
                    >
                      <span className="text-blue-600 hover:text-blue-800">Onde fica?</span>
                      <div className="absolute right-0 top-6 w-80 bg-white border border-gray-200 rounded-lg shadow-lg p-3 z-50 opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none group-hover:pointer-events-auto">
                        <p className="text-sm font-medium mb-2">Número de Registro da CNH:</p>
                        <p className="text-xs text-gray-600 mb-2">É o número que aparece na parte superior da CNH, identificado como "Registro"</p>
                        <img 
                          src="/attached_assets/image_1754064082639.png" 
                          alt="Exemplo do registro da CNH" 
                          className="w-full max-h-32 object-contain border rounded"
                        />
                        <p className="text-xs text-gray-500 mt-1">Exemplo: 00397731618</p>
                      </div>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <Input
                      value={formData.numeroRegistro}
                      onChange={(e) => handleInputChange('numeroRegistro', e.target.value)}
                      placeholder="00397731618"
                      className="mt-1 text-sm"
                    />
                    <Button 
                      type="button" 
                      variant="outline" 
                      size="sm"
                      onClick={generateRegistro}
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
                  <div className="flex items-center justify-between">
                    <Label className="text-sm font-medium text-gray-700">Estado por Extenso</Label>
                    <div 
                      className="relative group cursor-help text-blue-600 text-xs"
                      title="Passe o mouse para ver onde fica"
                    >
                      <span className="text-blue-600 hover:text-blue-800">Onde fica?</span>
                      <div className="absolute right-0 top-6 w-80 bg-white border border-gray-200 rounded-lg shadow-lg p-3 z-50 opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none group-hover:pointer-events-auto">
                        <p className="text-sm font-medium mb-2">Estado por Extenso:</p>
                        <p className="text-xs text-gray-600 mb-2">Nome completo do estado onde a CNH foi emitida</p>
                        <img 
                          src="/attached_assets/estado_extenso_melhor_1754065751422.png" 
                          alt="Exemplo do estado por extenso" 
                          className="w-full max-h-32 object-contain border rounded"
                        />
                        <p className="text-xs text-gray-500 mt-1">Exemplo: SANTA CATARINA</p>
                      </div>
                    </div>
                  </div>
                  <Input
                    value={formData.estadoPorExtenso}
                    onChange={(e) => handleInputChange('estadoPorExtenso', e.target.value)}
                    placeholder="Ex: SANTA CATARINA"
                    className="mt-1 text-sm"
                  />
                </div>
                
                <div>
                  <div className="flex items-center justify-between">
                    <Label className="text-sm font-medium text-gray-700">Informações do Qrcode</Label>
                    <div 
                      className="relative group cursor-help text-blue-600 text-xs"
                      title="Passe o mouse para ver onde fica"
                    >
                      <span className="text-blue-600 hover:text-blue-800">Onde fica?</span>
                      <div className="absolute right-0 top-6 w-80 bg-white border border-gray-200 rounded-lg shadow-lg p-3 z-50 opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none group-hover:pointer-events-auto">
                        <p className="text-sm font-medium mb-2">Matriz Final (MRZ):</p>
                        <p className="text-xs text-gray-600 mb-2">É o código que aparece na parte inferior da CNH, com três linhas de texto codificado</p>
                        <img 
                          src="/attached_assets/image_1754064082639.png" 
                          alt="Exemplo da matriz final da CNH" 
                          className="w-full max-h-32 object-contain border rounded"
                        />
                        <p className="text-xs text-gray-500 mt-1">Exemplo: FELIPE&lt;&lt;DA&lt;&lt;SILVA&lt;&lt;&lt;&lt;&lt;</p>
                      </div>
                    </div>
                  </div>
                  <Input
                    value={formData.matrizFinal}
                    onChange={(e) => handleInputChange('matrizFinal', e.target.value)}
                    placeholder="FELIPE<<DA<<SILVA<<<<<"
                    className="mt-1 text-sm font-mono"
                  />
                  <p className="text-xs text-gray-500 mt-1">RG *</p>
                </div>
                
                <div>
                  <div className="flex items-center justify-between">
                    <Label className="text-sm font-medium text-gray-700">ESPELHO</Label>
                    <div 
                      className="relative group cursor-help text-blue-600 text-xs"
                      title="Passe o mouse para ver onde fica"
                    >
                      <span className="text-blue-600 hover:text-blue-800">Onde fica?</span>
                      <div className="absolute right-0 top-6 w-80 bg-white border border-gray-200 rounded-lg shadow-lg p-3 z-50 opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none group-hover:pointer-events-auto">
                        <p className="text-sm font-medium mb-2">Número do Espelho da CNH:</p>
                        <p className="text-xs text-gray-600 mb-2">É o número que aparece na lateral esquerda da CNH, escrito verticalmente</p>
                        <img 
                          src="/attached_assets/image_1754064101545.png" 
                          alt="Exemplo do número do espelho da CNH" 
                          className="w-full max-h-32 object-contain border rounded"
                        />
                        <p className="text-xs text-gray-500 mt-1">Exemplo: 2185186246</p>
                      </div>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <Input
                      value={formData.espelho}
                      onChange={(e) => handleInputChange('espelho', e.target.value)}
                      placeholder="2185186246"
                      className="mt-1 text-sm"
                    />
                    <Button 
                      type="button" 
                      variant="outline" 
                      size="sm"
                      onClick={generateEspelho}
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
                      onClick={generateSeguranca}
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
                  <Label className="text-sm font-medium text-gray-700">SENHA</Label>
                  <div className="flex gap-2">
                    <Input
                      value={formData.senha}
                      onChange={(e) => handleInputChange('senha', e.target.value)}
                      placeholder="12345678"
                      maxLength={8}
                      className="mt-1 text-sm"
                    />
                    <Button 
                      type="button" 
                      variant="outline" 
                      size="sm"
                      onClick={generateSenha}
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
                      onChange={handleFileUpload('assinatura')}
                      className="hidden"
                      id="assinatura-upload"
                    />
                    <label htmlFor="assinatura-upload" className="cursor-pointer">
                      <Button type="button" variant="outline" size="sm" className="mt-2">
                        Anexar Assinatura
                      </Button>
                    </label>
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
            onClick={handleGeneratePreview}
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
            {/* Preview da CNH */}
            <Card className="w-full max-w-2xl mx-auto">
              <CardContent className="p-6">
                <div className="text-center space-y-4">
                  <h3 className="text-lg font-semibold text-blue-800">Preview da CNH</h3>
                  
                  <div className="flex justify-center">
                    <img 
                      src={cnhPreview} 
                      alt="Preview CNH" 
                      className="max-w-full h-auto border-2 border-blue-200 rounded-lg shadow-lg"
                    />
                  </div>
                </div>
              </CardContent>
            </Card>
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

        {/* Main Form Card */}
        <Card className="max-w-7xl mx-auto bg-white shadow-lg mt-6">
          <CardHeader>
            <CardTitle className="text-2xl font-bold text-blue-800 text-center">
              Formulário CNH 2024
            </CardTitle>
          </CardHeader>
          <CardContent className="p-6">
            <div className="space-y-6">

            <Separator />

            {/* Códigos e Identificação */}
            <div className="space-y-4">
              <h3 className="text-lg font-semibold flex items-center gap-2 text-blue-800 dark:text-blue-200">
                <FileText className="w-5 h-5 text-blue-600" />
                Códigos de Identificação
              </h3>
              
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="flex gap-2">
                  <div className="flex-1">
                    <Label htmlFor="espelho" className="text-sm font-medium">Espelho CNH</Label>
                    <Input
                      id="espelho"
                      value={formData.espelho}
                      onChange={(e) => handleInputChange('espelho', e.target.value)}
                      placeholder="2185186246"
                      maxLength={10}
                      className="mt-1"
                    />
                  </div>
                  <Button 
                    type="button" 
                    variant="outline" 
                    onClick={generateEspelho}
                    className="mt-6 px-3 border-blue-300 text-blue-600 hover:bg-blue-50"
                  >
                    Gerar
                  </Button>
                </div>
                
                <div className="flex gap-2">
                  <div className="flex-1">
                    <Label htmlFor="numeroRegistro" className="text-sm font-medium">Número de Registro</Label>
                    <Input
                      id="numeroRegistro"
                      value={formData.numeroRegistro}
                      onChange={(e) => handleInputChange('numeroRegistro', e.target.value)}
                      placeholder="00000000000"
                      className="mt-1"
                    />
                  </div>
                  <Button 
                    type="button" 
                    variant="outline" 
                    onClick={generateRegistro}
                    className="mt-6 px-3 border-blue-300 text-blue-600 hover:bg-blue-50"
                  >
                    Gerar
                  </Button>
                </div>
                
                <div className="flex gap-2">
                  <div className="flex-1">
                    <div className="flex items-center justify-between">
                      <Label htmlFor="codigoSeguranca" className="text-sm font-medium">Código de Segurança</Label>
                      <div 
                        className="relative group cursor-help text-blue-600 text-xs"
                        title="Passe o mouse para ver onde fica"
                      >
                        <span className="text-blue-600 hover:text-blue-800">Onde fica?</span>
                        <div className="absolute right-0 top-6 w-80 bg-white border border-gray-200 rounded-lg shadow-lg p-3 z-50 opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none group-hover:pointer-events-auto">
                          <p className="text-sm font-medium mb-2">Código de Segurança:</p>
                          <p className="text-xs text-gray-600 mb-2">É o código numérico que aparece na lateral direita da CNH, destacado com bordas</p>
                          <img 
                            src="/attached_assets/codigo_seguranca_exemplo_1754065676087.png" 
                            alt="Exemplo do código de segurança da CNH" 
                            className="w-full max-h-32 object-contain border rounded"
                          />
                          <p className="text-xs text-gray-500 mt-1">Exemplo: 96972197651</p>
                        </div>
                      </div>
                    </div>
                    <Input
                      id="codigoSeguranca"
                      value={formData.codigoSeguranca}
                      onChange={(e) => handleInputChange('codigoSeguranca', e.target.value)}
                      placeholder="96972197651"
                      maxLength={11}
                      className="mt-1"
                    />
                  </div>
                  <Button 
                    type="button" 
                    variant="outline" 
                    onClick={generateSeguranca}
                    className="mt-6 px-3 border-blue-300 text-blue-600 hover:bg-blue-50"
                  >
                    Gerar
                  </Button>
                </div>
                
                <div className="flex gap-2">
                  <div className="flex-1">
                    <div className="flex items-center justify-between">
                      <Label htmlFor="renach" className="text-sm font-medium">RENACH</Label>
                      <div 
                        className="relative group cursor-help text-blue-600 text-xs"
                        title="Passe o mouse para ver onde fica"
                      >
                        <span className="text-blue-600 hover:text-blue-800">Onde fica?</span>
                        <div className="absolute right-0 top-6 w-80 bg-white border border-gray-200 rounded-lg shadow-lg p-3 z-50 opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none group-hover:pointer-events-auto">
                          <p className="text-sm font-medium mb-2">Código RENACH:</p>
                          <p className="text-xs text-gray-600 mb-2">É o código RENACH que aparece na lateral direita da CNH, destacado com bordas</p>
                          <img 
                            src="/attached_assets/renach_exemplo_1754065695051.png" 
                            alt="Exemplo do RENACH da CNH" 
                            className="w-full max-h-32 object-contain border rounded"
                          />
                          <p className="text-xs text-gray-500 mt-1">Exemplo: SP007210567</p>
                        </div>
                      </div>
                    </div>
                    <Input
                      id="renach"
                      value={formData.renach}
                      onChange={(e) => handleInputChange('renach', e.target.value)}
                      placeholder="SP007210567"
                      maxLength={11}
                      className="mt-1"
                    />
                  </div>
                  <Button 
                    type="button" 
                    variant="outline" 
                    onClick={generateRenach}
                    className="mt-6 px-3 border-blue-300 text-blue-600 hover:bg-blue-50"
                  >
                    Gerar
                  </Button>
                </div>
              </div>
            </div>

            <Separator />

            {/* QR Code e Assinatura */}
            <div className="space-y-4">
              <h3 className="text-lg font-semibold flex items-center gap-2 text-blue-800 dark:text-blue-200">
                <QrCode className="w-5 h-5 text-blue-600" />
                Informações do QRCode
              </h3>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <Label htmlFor="matrizArz" className="text-sm font-medium">Matriz ARZ</Label>
                  <Textarea
                    id="matrizArz"
                    value={formData.matrizArz}
                    onChange={(e) => handleInputChange('matrizArz', e.target.value)}
                    placeholder="Informações da matriz ARZ..."
                    className="mt-1 h-32"
                  />
                </div>
                
                <div>
                  <Label className="text-sm font-medium">Upload de Assinatura</Label>
                  <div className="mt-1">
                    <Input
                      type="file"
                      accept="image/*"
                      onChange={handleFileUpload('assinatura')}
                      className="cursor-pointer"
                    />
                  </div>
                  {assinaturaPreview && (
                    <div className="mt-2">
                      <img src={assinaturaPreview} alt="Preview" className="w-32 h-16 object-cover rounded border" />
                    </div>
                  )}
                </div>
              </div>
            </div>

            <Separator />

            {/* Preview Button */}
            <div className="flex justify-center pt-4">
              <Button 
                onClick={handleGeneratePreview}
                disabled={!isPreviewFormValid()}
                className="w-full sm:w-auto px-8 bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 text-white shadow-lg"
                size="lg"
              >
                <Image className="w-4 h-4 mr-2" />
                Gerar Preview
              </Button>
            </div>

            {/* CNH Preview */}
            {showPreview && (
              <>
                <Separator />
                <div className="space-y-4">
                  <h3 className="text-lg font-semibold flex items-center gap-2 text-blue-800 dark:text-blue-200">
                    <Image className="w-5 h-5 text-blue-600" />
                    Preview da CNH
                  </h3>
                  <div className="flex justify-center p-4 bg-gray-50 dark:bg-gray-800 rounded-lg">
                    <div className="text-center">
                      <div className="w-80 h-52 bg-gradient-to-r from-blue-100 to-indigo-100 dark:from-blue-900 dark:to-indigo-900 rounded-lg border-2 border-blue-300 flex items-center justify-center mb-4">
                        <div className="text-blue-600 dark:text-blue-300">
                          <IdCard className="w-16 h-16 mx-auto mb-2" />
                          <p className="text-sm font-medium">Preview CNH 2024</p>
                          <p className="text-xs">{formData.nome}</p>
                          <p className="text-xs">Cat: {formData.categoria}</p>
                        </div>
                      </div>
                      <p className="text-sm text-gray-600 dark:text-gray-400">
                        Preview da CNH gerada com seus dados
                      </p>
                    </div>
                  </div>
                </div>
              </>
            )}

            {/* Submit Button - Only show after preview */}
            {showPreview && (
              <>
                <Separator />
                <div className="flex justify-center pt-4">
                  <Button 
                    onClick={handleSubmit}
                    disabled={!isFormValid() || isSubmitting}
                    className="w-full sm:w-auto px-8 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white shadow-lg"
                    size="lg"
                  >
                    {isSubmitting ? (
                      <>
                        <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2" />
                        Criando CNH...
                      </>
                    ) : (
                      <>
                        <CheckCircle className="w-4 h-4 mr-2" />
                        Criar CNH 2024
                      </>
                    )}
                  </Button>
                </div>
              </>
            )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

