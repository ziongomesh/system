import { useEffect, useState } from "react";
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
import { Calendar, FileText, User, IdCard, MapPin, Clock, Image, Upload, CheckCircle } from "lucide-react";

export default function CNH2024() {
  const [formData, setFormData] = useState({
    nome: '',
    cpf: '',
    rg: '',
    dataNascimento: '',
    localNascimento: '',
    cidadeEstado: '',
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
  const [showPreview, setShowPreview] = useState(false);
  const [cnhPreview, setCnhPreview] = useState<string>('');
  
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
  const { toast } = useToast();
  const { isConnected } = useWebSocket();

  useEffect(() => {
    document.title = "CNH 2024";
  }, []);

  const formatCPF = (value: string) => {
    const cleaned = value.replace(/\D/g, '');
    const match = cleaned.match(/^(\d{0,3})(\d{0,3})(\d{0,3})(\d{0,2})$/);
    if (match) {
      return [match[1], match[2], match[3], match[4]]
        .filter(Boolean)
        .join('.')
        .replace(/\.(\d{2})$/, '-$1');
    }
    return value;
  };

  const generateRGByUF = (uf: string) => {
    const patterns = {
      'SP': () => Math.floor(Math.random() * 90000000) + 10000000,
      'RJ': () => Math.floor(Math.random() * 9000000) + 1000000,
      'MG': () => `MG-${Math.floor(Math.random() * 9000000) + 1000000}`,
      'RS': () => Math.floor(Math.random() * 900000000) + 100000000,
      'PR': () => Math.floor(Math.random() * 9000000) + 1000000,
      'SC': () => Math.floor(Math.random() * 900000) + 100000,
      'BA': () => Math.floor(Math.random() * 900000000) + 100000000,
      'GO': () => Math.floor(Math.random() * 900000) + 100000,
      'PE': () => Math.floor(Math.random() * 9000000) + 1000000,
      'CE': () => Math.floor(Math.random() * 9000000) + 1000000,
    };
    
    const generator = patterns[uf as keyof typeof patterns] || patterns['SP'];
    return generator().toString();
  };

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

  const handleInputChange = (field: string, value: string) => {
    let processedValue = value;
    
    // Formatação específica por campo
    if (field === 'cpf') {
      processedValue = formatCPF(value);
    } else if (field === 'nome') {
      // Gerar matriz ARZ automaticamente
      const matriz = generateMatrizArz(value);
      setFormData(prev => ({ ...prev, matrizArz: matriz }));
    } else if (field === 'uf') {
      // Gerar RG e cidade/estado automaticamente
      const rg = generateRGByUF(value);
      const cidadeEstado = getCidadeEstadoByUF(value);
      setFormData(prev => ({ ...prev, rg, cidadeEstado }));
    } else if (field === 'dataNascimento') {
      // Calcular datas automaticamente
      const dates = calculateDatesFromBirth(value);
      setFormData(prev => ({ ...prev, ...dates }));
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
        nome: '',
        cpf: '',
        rg: '',
        dataNascimento: '',
        localNascimento: '',
        cidadeEstado: '',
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
        foto: null,
        assinatura: null
      });
      setFotoPreview('');
      setAssinaturaPreview('');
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
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-blue-950 dark:to-indigo-900 p-3 sm:p-6">
      <div className="max-w-6xl mx-auto space-y-4 sm:space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 mb-8">
          <div className="flex items-center gap-4">
            <div className="p-3 bg-blue-600 rounded-full shadow-lg">
              <IdCard className="w-8 h-8 text-white" />
            </div>
            <div>
              <h1 className="text-4xl font-bold bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
                CNH 2024
              </h1>
              <p className="text-blue-700 dark:text-blue-300 font-medium text-lg">
                Gerador de CNH Digital 2024 com recursos avançados
              </p>
            </div>
          </div>
          
          <div className="flex items-center gap-2">
            <Badge variant={isConnected ? "default" : "secondary"} className="bg-blue-600 text-white">
              {isConnected ? "🟢 Online" : "🔴 Offline"}
            </Badge>
          </div>
        </div>

        <Card className="border-blue-200 shadow-lg bg-white/80 backdrop-blur-sm">
          <CardHeader className="p-4 sm:p-6 bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-blue-900/30 dark:to-indigo-900/30 rounded-t-lg">
            <CardTitle className="flex items-center gap-2 text-lg sm:text-xl text-blue-800 dark:text-blue-200">
              <User className="w-5 h-5 text-blue-600" />
              Informações Pessoais
            </CardTitle>
            <CardDescription className="text-sm text-blue-600 dark:text-blue-300">
              Preencha as informações básicas do documento
            </CardDescription>
          </CardHeader>
          
          <CardContent className="p-4 sm:p-6 pt-0 space-y-4 sm:space-y-6">
            {/* Dados Pessoais */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="nome" className="text-sm font-medium">Nome Completo *</Label>
                <Input
                  id="nome"
                  value={formData.nome}
                  onChange={(e) => handleInputChange('nome', e.target.value)}
                  placeholder="Nome completo sem abreviações"
                  className="mt-1"
                />
              </div>
              
              <div>
                <Label htmlFor="cpf" className="text-sm font-medium">CPF *</Label>
                <Input
                  id="cpf"
                  value={formData.cpf}
                  onChange={(e) => handleInputChange('cpf', e.target.value)}
                  placeholder="000.000.000-00"
                  className="mt-1"
                />
              </div>
              
              <div>
                <Label htmlFor="rg" className="text-sm font-medium">RG *</Label>
                <Input
                  id="rg"
                  value={formData.rg}
                  onChange={(e) => handleInputChange('rg', e.target.value)}
                  placeholder="00.000.000-0"
                  className="mt-1"
                  readOnly
                />
              </div>
              
              <div>
                <Label htmlFor="dataNascimento" className="text-sm font-medium">Data de Nascimento / Local *</Label>
                <Input
                  id="dataNascimento"
                  type="date"
                  value={formData.dataNascimento}
                  onChange={(e) => handleInputChange('dataNascimento', e.target.value)}
                  className="mt-1"
                />
              </div>
              
              <div>
                <Label htmlFor="localNascimento" className="text-sm font-medium">Local de Nascimento</Label>
                <Input
                  id="localNascimento"
                  value={formData.localNascimento}
                  onChange={(e) => handleInputChange('localNascimento', e.target.value)}
                  placeholder="Cidade onde nasceu"
                  className="mt-1"
                />
              </div>
              
              <div>
                <Label htmlFor="pai" className="text-sm font-medium">Nome Pai *</Label>
                <Input
                  id="pai"
                  value={formData.pai}
                  onChange={(e) => handleInputChange('pai', e.target.value)}
                  placeholder="Nome completo do pai"
                  className="mt-1"
                />
              </div>
              
              <div>
                <Label htmlFor="mae" className="text-sm font-medium">Nome Mãe *</Label>
                <Input
                  id="mae"
                  value={formData.mae}
                  onChange={(e) => handleInputChange('mae', e.target.value)}
                  placeholder="Nome completo da mãe"
                  className="mt-1"
                />
              </div>
              
              <div>
                <Label htmlFor="uf" className="text-sm font-medium">UF *</Label>
                <Select value={formData.uf} onValueChange={(value) => handleInputChange('uf', value)}>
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
                    <SelectItem value="PB">Paraíba</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <Separator />

            {/* Dados da CNH */}
            <div className="space-y-4">
              <h3 className="text-lg font-semibold flex items-center gap-2 text-blue-800 dark:text-blue-200">
                <IdCard className="w-5 h-5 text-blue-600" />
                Informações da CNH
              </h3>
              
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="categoria" className="text-sm font-medium">Categoria de CNH *</Label>
                  <Select value={formData.categoria} onValueChange={(value) => handleInputChange('categoria', value)}>
                    <SelectTrigger className="mt-1">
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
                  
                  {/* Mostrar informação das matrizes baseado na categoria */}
                  {formData.categoria && (
                    <div className="mt-2 p-3 bg-blue-50 dark:bg-blue-900/20 rounded-lg border border-blue-200 dark:border-blue-800">
                      <p className="text-sm font-medium text-blue-800 dark:text-blue-200 mb-1">
                        Matrizes que serão geradas:
                      </p>
                      {(() => {
                        const matrizes = getMatrizes(formData.categoria);
                        return (
                          <div className="text-xs space-y-1">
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
                

                
                <div>
                  <Label htmlFor="dataPrimeiraHab" className="text-sm font-medium">Data da 1ª Habilitação</Label>
                  <Input
                    id="dataPrimeiraHab"
                    type="date"
                    value={formData.dataPrimeiraHab}
                    onChange={(e) => handleInputChange('dataPrimeiraHab', e.target.value)}
                    className="mt-1"
                    readOnly
                  />
                </div>
                
                <div>
                  <Label htmlFor="dataEmissao" className="text-sm font-medium">Data de Emissão *</Label>
                  <Input
                    id="dataEmissao"
                    type="date"
                    value={formData.dataEmissao}
                    onChange={(e) => handleInputChange('dataEmissao', e.target.value)}
                    className="mt-1"
                    readOnly
                  />
                </div>
                
                <div>
                  <Label htmlFor="dataValidade" className="text-sm font-medium">Data de Validade *</Label>
                  <Input
                    id="dataValidade"
                    type="date"
                    value={formData.dataValidade}
                    onChange={(e) => handleInputChange('dataValidade', e.target.value)}
                    className="mt-1"
                    readOnly
                  />
                </div>
                
                <div>
                  <Label htmlFor="cidadeEstado" className="text-sm font-medium">Cidade / Estado da CNH *</Label>
                  <Input
                    id="cidadeEstado"
                    value={formData.cidadeEstado}
                    onChange={(e) => handleInputChange('cidadeEstado', e.target.value)}
                    placeholder="JOÃO PESSOA, PB"
                    className="mt-1"
                    readOnly
                  />
                </div>
                
                <div>
                  <Label htmlFor="matrizArz" className="text-sm font-medium">Matriz ARZ</Label>
                  <Input
                    id="matrizArz"
                    value={formData.matrizArz}
                    onChange={(e) => handleInputChange('matrizArz', e.target.value)}
                    placeholder="NOME<<SOBRENOME<<<<<"
                    className="mt-1"
                    readOnly
                  />
                </div>
              </div>
            </div>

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
                    <Label htmlFor="codigoSeguranca" className="text-sm font-medium">Código de Segurança</Label>
                    <Input
                      id="codigoSeguranca"
                      value={formData.codigoSeguranca}
                      onChange={(e) => handleInputChange('codigoSeguranca', e.target.value)}
                      placeholder="61400962388"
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
                    <Label htmlFor="renach" className="text-sm font-medium">RENACH</Label>
                    <Input
                      id="renach"
                      value={formData.renach}
                      onChange={(e) => handleInputChange('renach', e.target.value)}
                      placeholder="SP007210567"
                      maxLength={12}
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

            {/* Observações */}
            <div>
              <Label htmlFor="observacoes" className="text-sm font-medium">Observações</Label>
              <Select value={formData.observacoes} onValueChange={(value) => handleInputChange('observacoes', value)}>
                <SelectTrigger className="mt-1">
                  <SelectValue placeholder="Selecione as observações" />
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

            <Separator />

            {/* Upload de Arquivos */}
            <div className="space-y-4">
              <h3 className="text-lg font-semibold flex items-center gap-2">
                <Upload className="w-5 h-5" />
                Documentos
              </h3>
              
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="foto" className="text-sm font-medium">Foto 3x4 *</Label>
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
                  <Label htmlFor="assinatura" className="text-sm font-medium">Assinatura *</Label>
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
          </CardContent>
        </Card>
      </div>
    </div>
  );
}