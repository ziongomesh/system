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
import { Checkbox } from "@/components/ui/checkbox";
import { useToast } from "@/hooks/use-toast";
import { useWebSocket } from "@/hooks/useWebSocket";
import { Calendar, FileText, User, IdCard, MapPin, Clock, Image, Upload, CheckCircle, Camera, PenTool, QrCode, Info, Eye, Plus, Loader2, Home, CreditCard, AlertTriangle } from "lucide-react";
import CnhSuccessModal from "@/components/CnhSuccessModal";
import { ProtectedRoute } from "@/components/protected-route";
import { useQuery } from "@tanstack/react-query";

function CNH2024Content() {
  // Get current admin data to check credits
  const { data: admin, isLoading: adminLoading } = useQuery({
    queryKey: ["/api/auth/status"],
    retry: false,
  });

  const [formData, setFormData] = useState({
    // Dados Pessoais
    nome: '',
    cpf: '',
    uf: '',
    genero: '',
    dataNascimento: '',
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
    rg: '',
    codigoSeguranca: '',
    renach: '',
    
    // Informações do QRCode
    espelho: '',
    observacoes: [] as string[],
    nomePai: '',
    nomeMae: '',
    matrizFinal: ''
  });
  
  const [fotoPreview, setFotoPreview] = useState<string>('');
  const [assinaturaPreview, setAssinaturaPreview] = useState<string>('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isGeneratingPreview, setIsGeneratingPreview] = useState(false);
  const [showPreview, setShowPreview] = useState(false);
  const [cnhPreview, setCnhPreview] = useState<string>('');
  const [showDownloads, setShowDownloads] = useState(false);
  const [cnhCreatedData, setCnhCreatedData] = useState<{nome: string, cpf: string, senha: string} | null>(null);
  
  const { isConnected } = useWebSocket();
  const { toast } = useToast();

  // Check if user has enough credits
  const hasCredits = admin && admin.creditos && admin.creditos > 0;
  const isDisabled = !hasCredits || adminLoading;
  
  // Estados brasileiros com nome completo
  const estadosCompletos = [
    { sigla: 'AC', nome: 'Acre' },
    { sigla: 'AL', nome: 'Alagoas' },
    { sigla: 'AP', nome: 'Amapá' },
    { sigla: 'AM', nome: 'Amazonas' },
    { sigla: 'BA', nome: 'Bahia' },
    { sigla: 'CE', nome: 'Ceará' },
    { sigla: 'DF', nome: 'Distrito Federal' },
    { sigla: 'ES', nome: 'Espírito Santo' },
    { sigla: 'GO', nome: 'Goiás' },
    { sigla: 'MA', nome: 'Maranhão' },
    { sigla: 'MT', nome: 'Mato Grosso' },
    { sigla: 'MS', nome: 'Mato Grosso do Sul' },
    { sigla: 'MG', nome: 'Minas Gerais' },
    { sigla: 'PA', nome: 'Pará' },
    { sigla: 'PB', nome: 'Paraíba' },
    { sigla: 'PR', nome: 'Paraná' },
    { sigla: 'PE', nome: 'Pernambuco' },
    { sigla: 'PI', nome: 'Piauí' },
    { sigla: 'RJ', nome: 'Rio de Janeiro' },
    { sigla: 'RN', nome: 'Rio Grande do Norte' },
    { sigla: 'RS', nome: 'Rio Grande do Sul' },
    { sigla: 'RO', nome: 'Rondônia' },
    { sigla: 'RR', nome: 'Roraima' },
    { sigla: 'SC', nome: 'Santa Catarina' },
    { sigla: 'SP', nome: 'São Paulo' },
    { sigla: 'SE', nome: 'Sergipe' },
    { sigla: 'TO', nome: 'Tocantins' }
  ];

  // Mapeamento de UF para cidade/estado e estado por extenso
  const estadoInfo = {
    'AC': { cidadeEstado: 'RIO BRANCO, AC', estadoPorExtenso: 'ACRE' },
    'AL': { cidadeEstado: 'MACEIÓ, AL', estadoPorExtenso: 'ALAGOAS' },
    'AP': { cidadeEstado: 'MACAPÁ, AP', estadoPorExtenso: 'AMAPÁ' },
    'AM': { cidadeEstado: 'MANAUS, AM', estadoPorExtenso: 'AMAZONAS' },
    'BA': { cidadeEstado: 'SALVADOR, BA', estadoPorExtenso: 'BAHIA' },
    'CE': { cidadeEstado: 'FORTALEZA, CE', estadoPorExtenso: 'CEARÁ' },
    'DF': { cidadeEstado: 'BRASÍLIA, DF', estadoPorExtenso: 'DISTRITO FEDERAL' },
    'ES': { cidadeEstado: 'VITÓRIA, ES', estadoPorExtenso: 'ESPÍRITO SANTO' },
    'GO': { cidadeEstado: 'GOIÂNIA, GO', estadoPorExtenso: 'GOIÁS' },
    'MA': { cidadeEstado: 'SÃO LUÍS, MA', estadoPorExtenso: 'MARANHÃO' },
    'MT': { cidadeEstado: 'CUIABÁ, MT', estadoPorExtenso: 'MATO GROSSO' },
    'MS': { cidadeEstado: 'CAMPO GRANDE, MS', estadoPorExtenso: 'MATO GROSSO DO SUL' },
    'MG': { cidadeEstado: 'BELO HORIZONTE, MG', estadoPorExtenso: 'MINAS GERAIS' },
    'PA': { cidadeEstado: 'BELÉM, PA', estadoPorExtenso: 'PARÁ' },
    'PB': { cidadeEstado: 'JOÃO PESSOA, PB', estadoPorExtenso: 'PARAÍBA' },
    'PR': { cidadeEstado: 'CURITIBA, PR', estadoPorExtenso: 'PARANÁ' },
    'PE': { cidadeEstado: 'RECIFE, PE', estadoPorExtenso: 'PERNAMBUCO' },
    'PI': { cidadeEstado: 'TERESINA, PI', estadoPorExtenso: 'PIAUÍ' },
    'RJ': { cidadeEstado: 'RIO DE JANEIRO, RJ', estadoPorExtenso: 'RIO DE JANEIRO' },
    'RN': { cidadeEstado: 'NATAL, RN', estadoPorExtenso: 'RIO GRANDE DO NORTE' },
    'RS': { cidadeEstado: 'PORTO ALEGRE, RS', estadoPorExtenso: 'RIO GRANDE DO SUL' },
    'RO': { cidadeEstado: 'PORTO VELHO, RO', estadoPorExtenso: 'RONDÔNIA' },
    'RR': { cidadeEstado: 'BOA VISTA, RR', estadoPorExtenso: 'RORAIMA' },
    'SC': { cidadeEstado: 'FLORIANÓPOLIS, SC', estadoPorExtenso: 'SANTA CATARINA' },
    'SP': { cidadeEstado: 'SÃO PAULO, SP', estadoPorExtenso: 'SÃO PAULO' },
    'SE': { cidadeEstado: 'ARACAJU, SE', estadoPorExtenso: 'SERGIPE' },
    'TO': { cidadeEstado: 'PALMAS, TO', estadoPorExtenso: 'TOCANTINS' }
  };

  // Função para formatar CPF
  const formatCPF = (value: string): string => {
    // Remove tudo que não é dígito
    const digits = value.replace(/\D/g, '');
    
    // Aplica a máscara 000.000.000-00
    if (digits.length <= 11) {
      return digits
        .replace(/(\d{3})(\d)/, '$1.$2')
        .replace(/(\d{3})(\d)/, '$1.$2')
        .replace(/(\d{3})(\d{1,2})$/, '$1-$2');
    }
    
    return digits.slice(0, 11)
      .replace(/(\d{3})(\d{3})(\d{3})(\d{2})/, '$1.$2.$3-$4');
  };

  // Campos que devem ser convertidos para maiúsculas
  const camposMaiusculas = [
    'nome', 'rg', 'nomePai', 'nomeMae', 'cidadeEstado', 'estadoPorExtenso', 'matrizFinal'
  ];

  // Função para lidar com mudanças nos inputs
  const handleInputChange = (field: string, value: any) => {
    setFormData(prev => {
      const newData = { ...prev, [field]: value };
      
      // Formatar CPF automaticamente
      if (field === 'cpf') {
        newData.cpf = formatCPF(value);
      }
      
      // Converter para maiúsculas campos de texto específicos
      if (camposMaiusculas.includes(field) && typeof value === 'string') {
        (newData as any)[field] = value.toUpperCase();
      }
      
      // Auto-preencher cidade/estado e estado por extenso quando UF é selecionado
      if (field === 'uf' && value && estadoInfo[value as keyof typeof estadoInfo]) {
        const info = estadoInfo[value as keyof typeof estadoInfo];
        newData.cidadeEstado = info.cidadeEstado;
        newData.estadoPorExtenso = info.estadoPorExtenso;
      }
      
      return newData;
    });
  };

  // Função para upload de arquivo
  const handleFileUpload = (field: 'foto' | 'assinatura') => (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    console.log('File upload:', { field, file: file?.name, size: file?.size });
    
    if (file) {
      // Verificar se é uma imagem
      if (!file.type.startsWith('image/')) {
        toast({
          title: "Arquivo inválido",
          description: "Por favor, selecione apenas arquivos de imagem.",
          variant: "destructive"
        });
        return;
      }
      
      // Verificar tamanho (10MB max)
      if (file.size > 10 * 1024 * 1024) {
        toast({
          title: "Arquivo muito grande",
          description: "Por favor, selecione um arquivo menor que 10MB.",
          variant: "destructive"
        });
        return;
      }
      
      setFormData(prev => ({ ...prev, [field]: file }));
      
      // Create preview
      const reader = new FileReader();
      reader.onload = (e) => {
        const result = e.target?.result as string;
        console.log('Preview created:', { field, resultLength: result?.length });
        
        if (field === 'foto') {
          setFotoPreview(result);
        } else if (field === 'assinatura') {
          setAssinaturaPreview(result);
        }
      };
      reader.readAsDataURL(file);
    }
  };

  // Função para gerar código de segurança (11 dígitos)
  const generateCodigoSeguranca = () => {
    const codigo = Math.floor(Math.random() * 100000000000).toString().padStart(11, '0');
    handleInputChange('codigoSeguranca', codigo);
  };

  // Função para gerar RENACH (formato: UF + 9 dígitos)
  const generateRenach = () => {
    const ufSelecionado = formData.uf || 'SP'; // Usa UF selecionado ou SP como fallback
    const numero = Math.floor(Math.random() * 1000000000).toString().padStart(9, '0');
    const renach = `${ufSelecionado}${numero}`;
    handleInputChange('renach', renach);
  };

  // Função para gerar número do espelho (10 dígitos)
  const generateEspelho = () => {
    const espelho = Math.floor(Math.random() * 10000000000).toString().padStart(10, '0');
    handleInputChange('espelho', espelho);
  };

  // Função para gerar RG
  const generateRG = () => {
    const numero = Math.floor(Math.random() * 10000000).toString().padStart(7, '0');
    const orgaos = ['SSP', 'IFP', 'DETRAN', 'PC', 'SJS'];
    const ufs = ['AC', 'AL', 'AP', 'AM', 'BA', 'CE', 'DF', 'ES', 'GO', 'MA', 'MT', 'MS', 'MG', 'PA', 'PB', 'PR', 'PE', 'PI', 'RJ', 'RN', 'RS', 'RO', 'RR', 'SC', 'SP', 'SE', 'TO'];
    const orgao = orgaos[Math.floor(Math.random() * orgaos.length)];
    const uf = ufs[Math.floor(Math.random() * ufs.length)];
    const rg = `${numero} ${orgao}/${uf}`;
    handleInputChange('rg', rg);
  };

  // Função para gerar número de registro
  const generateRegistro = () => {
    const registro = Math.floor(Math.random() * 10000000000).toString().padStart(11, '0');
    handleInputChange('numeroRegistro', registro);
  };



  // Função para lidar com mudança nas observações (checkboxes)
  const handleObservacaoChange = (observacao: string, checked: boolean) => {
    setFormData(prev => {
      const novasObservacoes = checked 
        ? [...prev.observacoes, observacao]
        : prev.observacoes.filter(obs => obs !== observacao);
      
      return { ...prev, observacoes: novasObservacoes };
    });
  };

  // Formatar observações para exibição (com ; no final)
  const formatObservacoes = (observacoes: string[]): string => {
    return observacoes.length > 0 ? observacoes.join('; ') + ';' : '';
  };

  // Função para validar se todos os campos obrigatórios estão preenchidos para preview
  const isPreviewFormValid = () => {
    const requiredFields = ['nome', 'cpf', 'categoria', 'uf'];
    return requiredFields.every(field => formData[field as keyof typeof formData]) && formData.foto;
  };

  const handleGeneratePreview = async () => {
    console.log('🔄 Iniciando geração de preview...');
    
    if (!isPreviewFormValid()) {
      console.log('❌ Validação falhou - campos obrigatórios faltando');
      toast({
        title: "Campos obrigatórios",
        description: "Preencha Nome, CPF, Categoria, UF e envie uma foto.",
        variant: "destructive"
      });
      return;
    }

    console.log('✅ Validação passou - gerando preview');
    setIsGeneratingPreview(true);
    try {
      const previewFormData = new FormData();
      
      // Adicionar todos os campos para preview
      Object.entries(formData).forEach(([key, value]) => {
        if (value !== null && value !== undefined && value !== '') {
          if (key === 'foto' || key === 'assinatura') {
            if (value) previewFormData.append(key, value as File);
          } else if (key === 'observacoes') {
            previewFormData.append(key, formatObservacoes(value as string[]));
          } else {
            previewFormData.append(key, value.toString());
          }
        }
      });

      // Chamar API para gerar preview das CNHs
      const response = await fetch('/api/cnh-registrations/preview', {
        method: 'POST',
        body: previewFormData
      });

      if (!response.ok) {
        throw new Error('Erro ao gerar preview');
      }

      const result = await response.json();
      console.log('✅ Preview gerado com sucesso:', result);
      setCnhPreview(result.previewUrl || '');
      setShowPreview(true);
      setIsGeneratingPreview(false);
      
      toast({
        title: "Preview gerado!",
        description: "CNH 2024 com matrizes LIMPA1, LIMPA2 e LIMPA3 criada com sucesso."
      });
    } catch (error) {
      console.error('❌ Erro ao gerar preview:', error);
      setIsGeneratingPreview(false);
      toast({
        title: "Erro",
        description: "Erro ao gerar preview da CNH.",
        variant: "destructive"
      });
    }
  };

  const handleSubmit = async () => {
    if (!isPreviewFormValid()) {
      toast({
        title: "Campos obrigatórios",
        description: "Preencha todos os campos obrigatórios.",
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
            if (value) submitFormData.append(key, value as File);
          } else if (key === 'observacoes') {
            submitFormData.append(key, formatObservacoes(value as string[]));
          } else {
            submitFormData.append(key, value.toString());
          }
        }
      });

      // Adicionar as matrizes CNH geradas no preview (se existir preview)
      if (cnhPreview && showPreview) {
        try {
          // Converter imagens do preview para blobs e adicionar ao FormData
          const cpfClean = formData.cpf.replace(/\D/g, '');
          
          // Fetch das matrizes geradas
          const fetchAndAddMatrix = async (matrixName: string, fileName: string) => {
            try {
              const response = await fetch(`/uploads/preview_${cnhPreview.split('preview_')[1]}_${cpfClean}_${matrixName}.png`);
              if (response.ok) {
                const blob = await response.blob();
                
                // Verificar se é realmente uma imagem PNG
                if (blob.type === 'image/png' || blob.size > 1000) {
                  const file = new File([blob], `${fileName}.png`, { type: 'image/png' });
                  submitFormData.append(fileName, file);
                  console.log(`✓ Added ${matrixName} PNG to FormData as ${fileName}`);
                } else {
                  console.log(`⚠️ ${matrixName} não é PNG válido, tamanho: ${blob.size}`);
                }
              }
            } catch (error) {
              console.log(`⚠️ Could not fetch ${matrixName}:`, error);
            }
          };
          
          await fetchAndAddMatrix('limpa1', 'cnhFinalEditada');
          await fetchAndAddMatrix('limpa2', 'cnhMeio');
          await fetchAndAddMatrix('limpa3', 'cnhVerso');
          
        } catch (error) {
          console.log('⚠️ Error adding matrices to FormData:', error);
        }
      }

      // Debug: verificar token no localStorage
      const sessionToken = localStorage.getItem('sessionToken');
      console.log('🔍 Token no localStorage:', sessionToken ? 'Existe' : 'Não existe');
      
      const response = await fetch('/api/cnh', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${sessionToken || ''}`
        },
        body: submitFormData
      });

      if (!response.ok) {
        throw new Error('Erro ao criar CNH');
      }

      const result = await response.json();
      
      // Mostrar modal de downloads/sucesso
      setCnhCreatedData({
        nome: formData.nome,
        cpf: formData.cpf,
        senha: result.senha || formData.codigoSeguranca || '12345678' // Usar senha retornada do backend
      });
      setShowDownloads(true);

      // Reset form
      setFormData({
        // Dados Pessoais
        nome: '',
        cpf: '',
        uf: '',
        genero: '',
        dataNascimento: '',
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
        rg: '',
        codigoSeguranca: '',
        renach: '',
        
        // Informações do QRCode
        espelho: '',
        observacoes: [],
        nomePai: '',
        nomeMae: '',
        matrizFinal: ''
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
              <div>
                <h1 className="text-3xl font-bold text-blue-800">Sistema CNH</h1>
                <div className="text-sm text-gray-600 dark:text-gray-400">
                  {admin ? (
                    hasCredits ? (
                      `${(admin as any).creditos} créditos disponíveis`
                    ) : (
                      <span className="text-red-600 font-medium">Você não possui créditos</span>
                    )
                  ) : (
                    '...'
                  )}
                </div>
              </div>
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

        {/* No Credits Overlay */}
        {!adminLoading && !hasCredits && (
          <div className="relative">
            <div className="absolute inset-0 bg-gray-100/80 dark:bg-gray-900/80 backdrop-blur-sm z-40 rounded-lg flex items-center justify-center">
              <Card className="bg-red-50 dark:bg-red-900/20 border-red-200 dark:border-red-800 shadow-xl">
                <CardContent className="p-8 text-center">
                  <div className="flex flex-col items-center space-y-4">
                    <div className="w-16 h-16 bg-red-100 dark:bg-red-900/30 rounded-full flex items-center justify-center">
                      <AlertTriangle className="w-8 h-8 text-red-600 dark:text-red-400" />
                    </div>
                    <div className="space-y-2">
                      <h3 className="text-xl font-semibold text-red-800 dark:text-red-200">
                        Você não possui créditos
                      </h3>
                      <p className="text-red-700 dark:text-red-300 max-w-md">
                        Para criar uma CNH é necessário ter pelo menos 1 crédito disponível. 
                        Recarregue seu saldo para continuar.
                      </p>
                    </div>
                    <div className="flex flex-col sm:flex-row gap-3 mt-6">
                      <Link href="/credits">
                        <Button className="bg-red-600 hover:bg-red-700 text-white">
                          <CreditCard className="w-4 h-4 mr-2" />
                          Comprar Créditos
                        </Button>
                      </Link>
                      <Link href="/dashboard">
                        <Button variant="outline" className="border-red-300 text-red-700 hover:bg-red-50">
                          Voltar ao Dashboard
                        </Button>
                      </Link>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        )}

        <div className={`grid grid-cols-1 lg:grid-cols-3 gap-6 ${!hasCredits ? 'pointer-events-none opacity-50' : ''}`}>
          {/* Dados Pessoais */}
          <Card className="lg:col-span-1">
            <CardHeader className="bg-blue-50 pb-3">
              <CardTitle className="flex items-center gap-2 text-blue-800">
                <User className="w-5 h-5" />
                Dados Pessoais
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4 pt-4">
              <div>
                <Label htmlFor="nome" className="text-sm font-medium">Nome Completo *</Label>
                <Input
                  id="nome"
                  value={formData.nome}
                  onChange={(e) => handleInputChange('nome', e.target.value)}
                  placeholder="Ex: PEDRO DA SILVA GOMES"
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
                  maxLength={14}
                  className="mt-1"
                />
                <p className="text-xs text-gray-500 mt-1">Formato automático aplicado</p>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="uf" className="text-sm font-medium">UF *</Label>
                  <Select value={formData.uf} onValueChange={(value) => handleInputChange('uf', value)}>
                    <SelectTrigger className="mt-1">
                      <SelectValue placeholder="Selecione" />
                    </SelectTrigger>
                    <SelectContent>
                      {estadosCompletos.map((estado) => (
                        <SelectItem key={estado.sigla} value={estado.sigla}>
                          {estado.sigla} - {estado.nome}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label htmlFor="genero" className="text-sm font-medium">Gênero *</Label>
                  <Select value={formData.genero} onValueChange={(value) => handleInputChange('genero', value)}>
                    <SelectTrigger className="mt-1">
                      <SelectValue placeholder="Selecione" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="M">Masculino</SelectItem>
                      <SelectItem value="F">Feminino</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div>
                <Label htmlFor="dataNascimento" className="text-sm font-medium">Data de Nascimento / Local *</Label>
                <Input
                  id="dataNascimento"
                  value={formData.dataNascimento}
                  onChange={(e) => handleInputChange('dataNascimento', e.target.value)}
                  placeholder="EX: 12/02/2000, RIO DE JANEIRO, RJ"
                  className="mt-1"
                />
              </div>

              <div>
                <Label className="text-sm font-medium">Foto de Perfil</Label>
                <div className="mt-2 border-2 border-dashed border-gray-300 rounded-lg p-6 text-center">
                  {fotoPreview ? (
                    <div>
                      <img src={fotoPreview} alt="Preview" className="w-32 h-40 object-cover mx-auto rounded border mb-2" />
                      <p className="text-xs text-green-600">Foto carregada</p>
                    </div>
                  ) : (
                    <div>
                      <Camera className="w-8 h-8 mx-auto text-gray-400 mb-2" />
                      <p className="text-sm text-gray-500">Clique para fazer upload da foto</p>
                      <p className="text-xs text-gray-400 mt-1">PNG, JPG, JPEG até 10MB</p>
                    </div>
                  )}
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleFileUpload('foto')}
                    className="hidden"
                    id="foto-upload"
                  />
                  <Button 
                    variant="outline" 
                    size="sm" 
                    className="mt-2" 
                    type="button"
                    onClick={() => document.getElementById('foto-upload')?.click()}
                    disabled={isDisabled}
                  >
                    <Upload className="w-4 h-4 mr-2" />
                    {fotoPreview ? 'Alterar Foto' : 'Enviar Foto'}
                  </Button>
                </div>
              </div>

              <div>
                <Label className="text-sm font-medium">Assinatura</Label>
                <div className="mt-2 border-2 border-dashed border-gray-300 rounded-lg p-6 text-center">
                  {assinaturaPreview ? (
                    <div>
                      <img src={assinaturaPreview} alt="Preview Assinatura" className="w-32 h-16 object-cover mx-auto rounded border mb-2" />
                      <p className="text-xs text-green-600">Assinatura carregada</p>
                    </div>
                  ) : (
                    <div>
                      <PenTool className="w-8 h-8 mx-auto text-gray-400 mb-2" />
                      <p className="text-sm text-gray-500">Clique para fazer upload da assinatura</p>
                      <p className="text-xs text-gray-400 mt-1">PNG, JPG, JPEG até 10MB</p>
                    </div>
                  )}
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleFileUpload('assinatura')}
                    className="hidden"
                    id="assinatura-upload"
                  />
                  <Button 
                    variant="outline" 
                    size="sm" 
                    className="mt-2" 
                    type="button"
                    onClick={() => document.getElementById('assinatura-upload')?.click()}
                    disabled={isDisabled}
                  >
                    <Upload className="w-4 h-4 mr-2" />
                    {assinaturaPreview ? 'Alterar Assinatura' : 'Enviar Assinatura'}
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Dados da CNH */}
          <Card className="lg:col-span-1">
            <CardHeader className="bg-blue-50 pb-3">
              <CardTitle className="flex items-center gap-2 text-blue-800">
                <IdCard className="w-5 h-5" />
                Dados da CNH
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4 pt-4">
              <div>
                <div className="flex items-center justify-between">
                  <Label className="text-sm font-medium">REGISTRO DA CNH (11 dígitos) *</Label>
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
                    className="mt-1"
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

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label className="text-sm font-medium">Categoria da CNH *</Label>
                  <Select value={formData.categoria} onValueChange={(value) => handleInputChange('categoria', value)}>
                    <SelectTrigger className="mt-1">
                      <SelectValue placeholder="Digite a categoria (ex: A, B, ...)" />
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
                  <Label className="text-sm font-medium">Data de 1ª Habilitação *</Label>
                  <Input
                    type="date"
                    value={formData.dataPrimeiraHab}
                    onChange={(e) => handleInputChange('dataPrimeiraHab', e.target.value)}
                    className="mt-1"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label className="text-sm font-medium">Data de Emissão *</Label>
                  <Input
                    type="date"
                    value={formData.dataEmissao}
                    onChange={(e) => handleInputChange('dataEmissao', e.target.value)}
                    className="mt-1"
                    placeholder="Preenchido automaticamente"
                  />
                  <p className="text-xs text-gray-500 mt-1">Gerado automaticamente baseado na idade</p>
                </div>

                <div>
                  <Label className="text-sm font-medium">Data de Validade *</Label>
                  <Input
                    type="date"
                    value={formData.dataValidade}
                    onChange={(e) => handleInputChange('dataValidade', e.target.value)}
                    className="mt-1"
                    placeholder="Preenchido automaticamente"
                  />
                  <p className="text-xs text-gray-500 mt-1">Sempre 1 dia após a emissão</p>
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between">
                  <Label className="text-sm font-medium">Cidade / Estado da CNH *</Label>
                  <div 
                    className="relative group cursor-help text-blue-600 text-xs"
                    title="Passe o mouse para ver onde fica"
                  >
                    <span className="text-blue-600 hover:text-blue-800">Onde fica?</span>
                    <div className="absolute right-0 top-6 w-80 bg-white border border-gray-200 rounded-lg shadow-lg p-3 z-50 opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none group-hover:pointer-events-auto">
                      <p className="text-sm font-medium mb-2">Local de Emissão da CNH:</p>
                      <p className="text-xs text-gray-600 mb-2">Informação que aparece no campo de local de emissão da CNH</p>
                      <img 
                        src="/attached_assets/local_emissao_exemplo_1754065659632.png" 
                        alt="Exemplo do local de emissão da CNH" 
                        className="w-full max-h-32 object-contain border rounded"
                      />
                      <p className="text-xs text-gray-500 mt-1">Exemplo: SÃO PAULO/SP</p>
                    </div>
                  </div>
                </div>
                <Input
                  value={formData.cidadeEstado}
                  onChange={(e) => handleInputChange('cidadeEstado', e.target.value)}
                  placeholder="RIO DE JANEIRO, RJ"
                  className="mt-1"
                />
              </div>

              <div>
                <div className="flex items-center justify-between">
                  <Label className="text-sm font-medium">Estado por Extenso *</Label>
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
                  className="mt-1"
                />
              </div>
              
              <div>
                <Label className="text-sm font-medium">RG *</Label>
                <div className="flex gap-2">
                  <Input
                    value={formData.rg}
                    onChange={(e) => handleInputChange('rg', e.target.value)}
                    placeholder="Ex: 3674826 SSP/AL"
                    className="mt-1"
                  />
                  <Button 
                    type="button" 
                    variant="outline" 
                    size="sm"
                    onClick={generateRG}
                    className="mt-1"
                  >
                    Gerar
                  </Button>
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between">
                  <Label className="text-sm font-medium">CÓDIGO DE SEGURANÇA *</Label>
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
                <div className="flex gap-2">
                  <Input
                    value={formData.codigoSeguranca}
                    onChange={(e) => handleInputChange('codigoSeguranca', e.target.value)}
                    placeholder="96972197651"
                    className="mt-1"
                  />
                  <Button 
                    type="button" 
                    variant="outline" 
                    size="sm"
                    onClick={generateCodigoSeguranca}
                    className="mt-1"
                  >
                    Gerar
                  </Button>
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between">
                  <Label className="text-sm font-medium">RENACH *</Label>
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
                      <p className="text-xs text-gray-500 mt-1">Exemplo: SC975697214</p>
                    </div>
                  </div>
                </div>
                <div className="flex gap-2">
                  <Input
                    value={formData.renach}
                    onChange={(e) => handleInputChange('renach', e.target.value)}
                    placeholder="Ex: SP007210567"
                    className="mt-1"
                  />
                  <Button 
                    type="button" 
                    variant="outline" 
                    size="sm"
                    onClick={generateRenach}
                    className="mt-1"
                    disabled={!formData.uf}
                  >
                    Gerar {formData.uf ? formData.uf : ''}
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Informações do QRCode */}
          <Card className="lg:col-span-1">
            <CardHeader className="bg-blue-50 pb-3">
              <CardTitle className="flex items-center gap-2 text-blue-800">
                <QrCode className="w-5 h-5" />
                Informações do QRcode
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4 pt-4">
              <div>
                <div className="flex items-center justify-between">
                  <Label className="text-sm font-medium">Nº do espelho da CNH *</Label>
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
                    className="mt-1"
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
                <Label className="text-sm font-medium">Observações *</Label>
                <div className="mt-2 space-y-2">
                  <div className="grid grid-cols-2 gap-4">
                    {['EAR', 'A', '99', 'MOPP'].map((obs) => (
                      <div key={obs} className="flex items-center space-x-2">
                        <Checkbox
                          id={`obs-${obs}`}
                          checked={formData.observacoes.includes(obs)}
                          onCheckedChange={(checked) => handleObservacaoChange(obs, checked as boolean)}
                        />
                        <Label htmlFor={`obs-${obs}`} className="text-sm font-medium cursor-pointer">
                          {obs}
                        </Label>
                      </div>
                    ))}
                  </div>
                  <div className="mt-2 p-2 bg-gray-50 dark:bg-gray-800 rounded border text-sm">
                    <span className="font-medium">Formato:</span> {formatObservacoes(formData.observacoes) || 'Selecione as observações'}
                  </div>
                </div>
              </div>

              <div>
                <Label className="text-sm font-medium">Nome Pai *</Label>
                <Input
                  value={formData.nomePai}
                  onChange={(e) => handleInputChange('nomePai', e.target.value)}
                  placeholder="Ex: PEDRO DA SILVA GOMES"
                  className="mt-1"
                />
              </div>

              <div>
                <Label className="text-sm font-medium">Nome Mãe *</Label>
                <Input
                  value={formData.nomeMae}
                  onChange={(e) => handleInputChange('nomeMae', e.target.value)}
                  placeholder="Ex: MARIA DA SILVA GOMES"
                  className="mt-1"
                />
              </div>

              <div>
                <div className="flex items-center justify-between">
                  <Label className="text-sm font-medium">Matriz Final</Label>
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
                  placeholder="FELIPE&lt;&lt;DA&lt;&lt;SILVA&lt;&lt;&lt;&lt;&lt;"
                  className="mt-1 font-mono text-xs"
                />
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Botões de Ação */}
        <div className="flex justify-center gap-4 mt-8">
          <Button 
            onClick={handleGeneratePreview}
            disabled={!isPreviewFormValid() || isGeneratingPreview || isDisabled}
            className="px-8 bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 text-white"
            size="lg"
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
              disabled={isSubmitting || isDisabled}
              className="px-8 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white"
              size="lg"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Criando CNH...
                </>
              ) : (
                <>
                  <CheckCircle className="w-4 h-4 mr-2" />
                  Criar CNH
                </>
              )}
            </Button>
          )}
        </div>

        {/* Preview das CNHs */}
        {showPreview && (
          <Card className="mt-8">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-blue-800">
                <Image className="w-5 h-5" />
                Preview da CNH 2024 - Três Matrizes Disponíveis
              </CardTitle>
              <CardDescription>
                Visualize como ficará sua CNH nas três matrizes disponíveis
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-6">
                {cnhPreview ? (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {/* Matriz 1 */}
                    <div className="text-center">
                      <div className="border-2 border-blue-200 rounded-lg p-2 bg-blue-50">
                        <img 
                          src={`${cnhPreview}_limpa1.png`} 
                          alt="CNH Matriz 1" 
                          className="w-full h-auto max-w-sm mx-auto rounded shadow-lg"
                          onError={(e) => {
                            console.log('Erro ao carregar matriz 1:', `${cnhPreview}_limpa1.png`);
                            const target = e.target as HTMLImageElement;
                            target.style.display = 'none';
                          }}
                        />
                      </div>
                    </div>

                    {/* Matriz 2 */}
                    <div className="text-center">
                      <div className="border-2 border-green-200 rounded-lg p-2 bg-green-50">
                        <img 
                          src={`${cnhPreview}_limpa2.png`} 
                          alt="CNH Matriz 2" 
                          className="w-full h-auto max-w-sm mx-auto rounded shadow-lg"
                          onError={(e) => {
                            console.log('Erro ao carregar matriz 2:', `${cnhPreview}_limpa2.png`);
                            const target = e.target as HTMLImageElement;
                            target.style.display = 'none';
                          }}
                        />
                      </div>
                    </div>

                    {/* Matriz 3 */}
                    <div className="text-center">
                      <div className="border-2 border-purple-200 rounded-lg p-2 bg-purple-50">
                        <img 
                          src={`${cnhPreview}_limpa3.png`} 
                          alt="CNH Matriz 3" 
                          className="w-full h-auto max-w-sm mx-auto rounded shadow-lg"
                          onError={(e) => {
                            const target = e.target as HTMLImageElement;
                            target.style.display = 'none';
                          }}
                        />
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="text-center p-8">
                    <IdCard className="w-16 h-16 mx-auto mb-4 text-gray-400" />
                    <p className="text-gray-500">Preview será exibido aqui após gerar</p>
                  </div>
                )}

                <div className="text-center mt-6">
                  <div className="bg-blue-50 dark:bg-blue-900/20 p-4 rounded-lg">
                    <h4 className="font-semibold text-blue-800 dark:text-blue-200 mb-2">
                      Distribuição de Categorias por Matriz
                    </h4>
                    <div className="text-sm text-blue-700 dark:text-blue-300 space-y-1">
                      <p><strong>Matriz 1:</strong> Categorias A ou B (individual)</p>
                      <p><strong>Matriz 2:</strong> Categorias A ou B (individual), AB, C, D</p>
                      <p><strong>Matriz 3:</strong> Categoria E (com todas as anteriores)</p>
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Modal de Sucesso com Downloads */}
        {cnhCreatedData && (
          <CnhSuccessModal
            isOpen={showDownloads}
            onClose={() => {
              setShowDownloads(false);
              setCnhCreatedData(null);
            }}
            cpf={cnhCreatedData.cpf}
            nome={cnhCreatedData.nome}
            senha={cnhCreatedData.senha}
            onGoToRepositories={() => {
              setShowDownloads(false);
              setCnhCreatedData(null);
              // Aqui você pode navegar para repositórios se necessário
            }}
          />
        )}
      </div>
    </div>
  );
}

export default function CNH2024() {
  return (
    <ProtectedRoute requireAuth={true}>
      <CNH2024Content />
    </ProtectedRoute>
  );
}