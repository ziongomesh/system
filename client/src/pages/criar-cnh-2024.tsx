import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { useMutation, useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { ModeToggle } from "@/components/mode-toggle";
import { apiRequest } from "@/lib/queryClient";
import { ArrowLeft, Upload, Wand2, Download, FileText, User, CreditCard, QrCode, Eye, Copy, AlertTriangle, Search, X } from "lucide-react";
import Logo from "@/components/logo";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { generateCNH } from "@/lib/cnh-generator";
import { generateCNHMeio } from "@/lib/cnh-generator-meio";
import { generateCNHVerso } from "@/lib/cnh-generator-verso";

interface Admin {
  id: number;
  nome: string;
  creditos: number;
  planoAtivo?: string;
  planoVencimento?: string;
}

interface CnhData {
  nomeCompleto: string;
  uf: string;
  genero: string;
  dataNascimento: string;
  registroCnh: string;
  categoria: string;
  dataHabilitacao: string;
  dataEmissao: string;
  dataValidade: string;
  cidadeEstado: string;
  estadoExtenso: string;
  matrizFinal: string;
  rg: string;
  codigoSeguranca: string;
  renach: string;
  numeroEspelho: string;
  observacoes: string;
  nomePai: string;
  nomeMae: string;
  cpf: string;
  senha: string;
  fontePersonalizada: string;
  foto?: File | null;
  registration?: {
    id: number;
    nome: string;
    cpf: string;
    categoria: string;
    numeroRegistro: string;
    dataEmissao: string;
    createdAt: string;
  };
}

// Mapeamento UF -> Estado e Capital (com acentos corretos)
const UF_MAPPING = {
  'AC': { estado: 'ACRE', capital: 'RIO BRANCO' },
  'AL': { estado: 'ALAGOAS', capital: 'MACEIÓ' },
  'AP': { estado: 'AMAPÁ', capital: 'MACAPÁ' },
  'AM': { estado: 'AMAZONAS', capital: 'MANAUS' },
  'BA': { estado: 'BAHIA', capital: 'SALVADOR' },
  'CE': { estado: 'CEARÁ', capital: 'FORTALEZA' },
  'DF': { estado: 'DISTRITO FEDERAL', capital: 'BRASÍLIA' },
  'ES': { estado: 'ESPÍRITO SANTO', capital: 'VITÓRIA' },
  'GO': { estado: 'GOIÁS', capital: 'GOIÂNIA' },
  'MA': { estado: 'MARANHÃO', capital: 'SÃO LUÍS' },
  'MT': { estado: 'MATO GROSSO', capital: 'CUIABÁ' },
  'MS': { estado: 'MATO GROSSO DO SUL', capital: 'CAMPO GRANDE' },
  'MG': { estado: 'MINAS GERAIS', capital: 'BELO HORIZONTE' },
  'PA': { estado: 'PARÁ', capital: 'BELÉM' },
  'PB': { estado: 'PARAÍBA', capital: 'JOÃO PESSOA' },
  'PR': { estado: 'PARANÁ', capital: 'CURITIBA' },
  'PE': { estado: 'PERNAMBUCO', capital: 'RECIFE' },
  'PI': { estado: 'PIAUÍ', capital: 'TERESINA' },
  'RJ': { estado: 'RIO DE JANEIRO', capital: 'RIO DE JANEIRO' },
  'RN': { estado: 'RIO GRANDE DO NORTE', capital: 'NATAL' },
  'RS': { estado: 'RIO GRANDE DO SUL', capital: 'PORTO ALEGRE' },
  'RO': { estado: 'RONDÔNIA', capital: 'PORTO VELHO' },
  'RR': { estado: 'RORAIMA', capital: 'BOA VISTA' },
  'SC': { estado: 'SANTA CATARINA', capital: 'FLORIANÓPOLIS' },
  'SP': { estado: 'SÃO PAULO', capital: 'SÃO PAULO' },
  'SE': { estado: 'SERGIPE', capital: 'ARACAJU' },
  'TO': { estado: 'TOCANTINS', capital: 'PALMAS' }
};

export default function CriarCnh2024() {
  const [admin, setAdmin] = useState<Admin | null>(null);
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const [showResult, setShowResult] = useState(false);
  const [cnhCreated, setCnhCreated] = useState<CnhData | null>(null);
  const [photoFile, setPhotoFile] = useState<File | null>(null);
  const [showPreview, setShowPreview] = useState(false);
  const [showZoomModal, setShowZoomModal] = useState(false);
  const [zoomedImage, setZoomedImage] = useState({ url: '', title: '' });
  const [previewUrls, setPreviewUrls] = useState<{
    frente: string;
    meio: string;
    verso: string;
  }>({ frente: '', meio: '', verso: '' });
  const [isGeneratingPreview, setIsGeneratingPreview] = useState(false);

  // Form data
  const [formData, setFormData] = useState<CnhData>({
    nomeCompleto: "",
    uf: "",
    genero: "",
    dataNascimento: "",
    registroCnh: "",
    categoria: "",
    dataHabilitacao: "",
    dataEmissao: "",
    dataValidade: "",
    cidadeEstado: "",
    estadoExtenso: "",
    matrizFinal: "",
    rg: "",
    codigoSeguranca: "",
    renach: "",
    numeroEspelho: "",
    observacoes: "",
    nomePai: "",
    nomeMae: "",
    cpf: "",
    senha: "",
    fontePersonalizada: "custom"
  });

  // Signature generation states
  const [signatureMode, setSignatureMode] = useState<'upload' | 'generate'>('upload');
  const [generatedSignature, setGeneratedSignature] = useState<string | null>(null);
  const [signatureName, setSignatureName] = useState('');
  const [signatureFile, setSignatureFile] = useState<File | null>(null);
  const [isGeneratingSignature, setIsGeneratingSignature] = useState(false);

  useEffect(() => {
    document.title = "Criar CNH 2024";
    const storedAdmin = localStorage.getItem('admin');
    if (!storedAdmin) {
      setLocation("/login");
      return;
    }
    setAdmin(JSON.parse(storedAdmin));
  }, [setLocation]);

  // Função para gerar números aleatórios únicos
  const generateUniqueNumber = async (field: string, length: number = 8) => {
    let attempts = 0;
    const maxAttempts = 100;
    
    while (attempts < maxAttempts) {
      const number = Math.random().toString().slice(2, 2 + length);
      
      // Verificar se já existe no banco
      try {
        const response = await fetch(`/api/check-unique-field`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ field, value: number })
        });
        
        if (response.ok) {
          const { exists } = await response.json();
          if (!exists) {
            return number;
          }
        }
      } catch (error) {
        console.error('Erro ao verificar unicidade:', error);
      }
      
      attempts++;
    }
    
    // Fallback: usar timestamp + random
    return Date.now().toString().slice(-length);
  };

  // Função para formatar CPF
  const formatCPF = (value: string) => {
    const cleaned = value.replace(/\D/g, '');
    const match = cleaned.match(/^(\d{3})(\d{3})(\d{3})(\d{2})$/);
    if (match) {
      return `${match[1]}.${match[2]}.${match[3]}-${match[4]}`;
    }
    return value;
  };

  // Função para gerar MRZ baseado no nome
  const generateMRZ = (nomeCompleto: string) => {
    if (!nomeCompleto.trim()) return "";
    const nome = nomeCompleto.toUpperCase().trim();
    const palavras = nome.split(/\s+/);
    return palavras.join('<<') + '<<<<'; // << entre palavras e <<<< no final
  };

  // Função para gerar RG baseado no estado
  const generateRGByState = async (uf: string) => {
    const rgPatterns = {
      'SP': { length: 9, format: 'XXXXXXX-X', organ: 'SSP/SP' },
      'RJ': { length: 8, format: 'XXXXXXX-X', organ: 'SSP/RJ' },
      'MG': { length: 8, format: 'XX.XXX.XXX', organ: 'SSP/MG' },
      'RS': { length: 10, format: 'XXXXXXXXXX', organ: 'SSP/RS' },
      'PR': { length: 8, format: 'XX.XXX.XXX-X', organ: 'SSP/PR' },
      'SC': { length: 7, format: 'XXXXXXX', organ: 'SSP/SC' },
      'BA': { length: 9, format: 'XXXXXXXXX', organ: 'SSP/BA' },
      'PE': { length: 7, format: 'XXXXXXX', organ: 'SSP/PE' },
      'CE': { length: 8, format: 'XXXXXXXX', organ: 'SSP/CE' },
      'GO': { length: 8, format: 'XXXXXXXX', organ: 'SSP/GO' },
      'AL': { length: 7, format: 'XXXXXXX', organ: 'SSP/AL' },
      'ES': { length: 7, format: 'XXXXXXX', organ: 'SSP/ES' },
      'MT': { length: 8, format: 'XXXXXXXX', organ: 'SSP/MT' },
      'MS': { length: 8, format: 'XXXXXXXX', organ: 'SSP/MS' },
      'PA': { length: 7, format: 'XXXXXXX', organ: 'SSP/PA' },
      'PB': { length: 7, format: 'XXXXXXX', organ: 'SSP/PB' },
      'PI': { length: 7, format: 'XXXXXXX', organ: 'SSP/PI' },
      'RN': { length: 7, format: 'XXXXXXX', organ: 'SSP/RN' },
      'SE': { length: 7, format: 'XXXXXXX', organ: 'SSP/SE' },
      'TO': { length: 8, format: 'XXXXXXXX', organ: 'SSP/TO' },
      'AC': { length: 7, format: 'XXXXXXX', organ: 'SSP/AC' },
      'AP': { length: 7, format: 'XXXXXXX', organ: 'SSP/AP' },
      'AM': { length: 8, format: 'XXXXXXXX', organ: 'SSP/AM' },
      'RO': { length: 8, format: 'XXXXXXXX', organ: 'SSP/RO' },
      'RR': { length: 7, format: 'XXXXXXX', organ: 'SSP/RR' },
      'DF': { length: 7, format: 'XXXXXXX', organ: 'SSP/DF' },
      'MA': { length: 8, format: 'XXXXXXXX', organ: 'SSP/MA' }
    };

    const pattern = rgPatterns[uf as keyof typeof rgPatterns] || rgPatterns['RJ'];
    const baseNumber = await generateUniqueNumber('rg', pattern.length - 1);
    
    // Calcular dígito verificador (simplificado)
    const checkDigit = (parseInt(baseNumber) % 10).toString();
    const rgNumber = pattern.format.includes('-') 
      ? `${baseNumber.slice(0, -1)}-${checkDigit}`
      : baseNumber + checkDigit;
    
    return `${rgNumber} ${pattern.organ}`;
  };

  // Função para lidar com mudanças no UF
  const handleUFChange = (uf: string) => {
    const mapping = UF_MAPPING[uf as keyof typeof UF_MAPPING];
    if (mapping) {
      // Formatar cidade com UF automaticamente
      const cidadeFormatada = `${mapping.capital}, ${uf}`;
      
      setFormData(prev => ({
        ...prev,
        uf,
        estadoExtenso: mapping.estado,
        cidadeEstado: cidadeFormatada
      }));
    }
  };

  // Função para lidar com mudanças no nome completo
  const handleNomeCompletoChange = (value: string) => {
    const nomeUpperCase = value.toUpperCase();
    
    // Criar formato MRZ com << entre palavras e <<<< no final
    const formatarNomeMRZ = (nome: string) => {
      if (!nome.trim()) return "";
      const palavras = nome.trim().split(/\s+/);
      return palavras.join('<<') + '<<<<';
    };
    
    const mrz = formatarNomeMRZ(nomeUpperCase);
    
    setFormData(prev => ({
      ...prev,
      nomeCompleto: nomeUpperCase,
      matrizFinal: mrz
    }));
  };

  // Função para lidar com mudanças no CPF
  const handleCPFChange = (value: string) => {
    const cleaned = value.replace(/\D/g, '');
    const formatted = formatCPF(cleaned);
    setFormData(prev => ({
      ...prev,
      cpf: formatted
    }));
  };

  const generateField = async (fieldName: string) => {
    let value = "";
    
    switch (fieldName) {
      case 'registroCnh':
        value = `0${await generateUniqueNumber('registroCnh', 10)}`; // 11 dígitos: 0 + 10 números
        break;
      case 'numeroEspelho':
        value = await generateUniqueNumber('numeroEspelho', 10); // 10 caracteres como 1787176909
        break;
      case 'codigoSeguranca':
        value = await generateUniqueNumber('codigoSeguranca', 11); // 11 caracteres como 86966983559
        break;
      case 'renach':
        const renachNum = await generateUniqueNumber('renach', 9);
        value = `${formData.uf || 'RJ'}${renachNum}`; // Formato baseado no UF selecionado
        break;
      case 'rg':
        value = await generateRGByState(formData.uf || 'RJ');
        break;
      case 'senha':
        value = await generateUniqueNumber('senha', 8);
        break;
      default:
        return;
    }
    
    setFormData(prev => ({ ...prev, [fieldName]: value }));
    toast({
      title: "Código gerado!",
      description: `${fieldName.toUpperCase()}: ${value}`,
    });
  };

  // Generate signature function
  const generateSignature = async () => {
    if (!signatureName.trim()) {
      toast({
        title: "Nome obrigatório",
        description: "Digite o nome para gerar a assinatura",
        variant: "destructive",
      });
      return;
    }

    setIsGeneratingSignature(true);
    try {
      const response = await fetch('/api/generate-signature', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ 
          name: signatureName,
          fontFamily: 'shorelines-script' // SEMPRE usar Shorelines Script Bold para assinatura
        }),
      });

      if (!response.ok) {
        throw new Error('Erro ao gerar assinatura');
      }

      const result = await response.json();
      setGeneratedSignature(result.signaturePath);
      
      toast({
        title: "Assinatura gerada!",
        description: "Criada com fonte Shorelines Script Bold",
      });
    } catch (error) {
      console.error('Error generating signature:', error);
      toast({
        title: "Erro ao gerar assinatura",
        description: "Tente novamente",
        variant: "destructive",
      });
    } finally {
      setIsGeneratingSignature(false);
    }
  };

  // Handle signature file upload
  const handleSignatureUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setSignatureFile(file);
      setGeneratedSignature(null); // Clear generated signature if uploading
    }
  };

  const createCnhMutation = useMutation({
    mutationFn: async (data: FormData) => {
      const response = await fetch('/api/cnh-registrations', {
        method: 'POST',
        body: data,
      });
      
      if (!response.ok) {
        throw new Error('Erro ao criar CNH');
      }
      
      return response.json();
    },
    onSuccess: (data) => {
      setCnhCreated(data);
      setShowResult(true);
      
      // Atualizar créditos do admin
      if (admin) {
        const updatedAdmin = { ...admin, creditos: admin.creditos - 1 };
        setAdmin(updatedAdmin);
        localStorage.setItem('admin', JSON.stringify(updatedAdmin));
      }
      
      toast({
        title: "CNH criada com sucesso!",
        description: "CNH digital gerada e salva no sistema. A CNH será excluída automaticamente em 30 dias.",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Erro ao criar CNH",
        description: error.message || "Erro interno do servidor",
        variant: "destructive",
      });
    }
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!admin || admin.creditos <= 0) {
      toast({
        title: "Créditos insuficientes",
        description: "Você precisa de pelo menos 1 crédito para criar uma CNH",
        variant: "destructive",
      });
      return;
    }

    // Validar campos obrigatórios
    const requiredFields = ['nomeCompleto', 'cpf', 'uf', 'genero', 'dataNascimento'];
    for (const field of requiredFields) {
      if (!formData[field as keyof CnhData]) {
        toast({
          title: "Campo obrigatório",
          description: `Por favor, preencha o campo ${field}`,
          variant: "destructive",
        });
        return;
      }
    }

    // Gerar senha automaticamente se não foi gerada
    if (!formData.senha) {
      const senha = await generateUniqueNumber('senha', 8);
      setFormData(prev => ({ ...prev, senha }));
    }

    const submitData = new FormData();
    
    // Adicionar todos os dados do formulário
    Object.entries(formData).forEach(([key, value]) => {
      if (key === 'cpf') {
        // Salvar CPF sem formatação no banco
        const cleanCPF = value.replace(/\D/g, '');
        submitData.append(key, cleanCPF);
      } else {
        submitData.append(key, value);
      }
    });
    
    // Adicionar foto se foi enviada
    if (photoFile) {
      submitData.append('foto', photoFile);
    }
    
    // Capturar as 3 matrizes do preview e enviar elas SEM rotação
    if (previewUrls.frente && previewUrls.meio && previewUrls.verso) {
      try {
        // Converter as URLs do preview para blobs (sem rotação)
        const urlsToConvert = [previewUrls.frente, previewUrls.meio, previewUrls.verso];
        
        for (let i = 0; i < urlsToConvert.length; i++) {
          const response = await fetch(urlsToConvert[i]);
          const blob = await response.blob();
          submitData.append(`matriz${i + 1}`, blob, `matriz${i + 1}.png`);
        }
        
        console.log('✓ Matrizes do preview capturadas (sem rotação)');
      } catch (error) {
        console.error('Erro ao processar matrizes:', error);
        toast({
          title: "Aviso",
          description: "Erro ao processar matrizes do preview, usando geração automática",
          variant: "default",
        });
      }
    }
    
    // Adicionar ID do admin
    if (admin?.id) {
      submitData.append('adminId', admin.id.toString());
    }

    createCnhMutation.mutate(submitData);
  };

  const handlePreview = async () => {
    if (!formData.nomeCompleto || !formData.cpf) {
      toast({
        title: "Campos obrigatórios",
        description: "Nome Completo e CPF são obrigatórios para o preview",
        variant: "destructive",
      });
      return;
    }

    setIsGeneratingPreview(true);
    
    try {
      // Preparar assinatura baseada no modo selecionado
      let assinaturaFile = null;
      if (signatureMode === 'upload' && signatureFile) {
        assinaturaFile = signatureFile;
      } else if (signatureMode === 'generate' && generatedSignature) {
        try {
          const response = await fetch(`/${generatedSignature}`);
          const blob = await response.blob();
          assinaturaFile = new File([blob], 'signature.png', { type: 'image/png' });
        } catch (error) {
          console.error('Erro ao carregar assinatura gerada:', error);
        }
      }
      
      // Preparar dados para geração
      const cnhData = {
        nome: formData.nomeCompleto,
        dataNascimento: formData.dataNascimento,
        dataEmissao: formData.dataEmissao,
        dataValidade: formData.dataValidade,
        dataHabilitacao: formData.dataHabilitacao,
        rg: formData.rg,
        cpf: formData.cpf,
        numeroRegistro: formData.registroCnh,
        categoria: formData.categoria,
        pai: formData.nomePai,
        mae: formData.nomeMae,
        codigo_seguranca: formData.codigoSeguranca,
        renach: formData.renach,
        matrizFinal: formData.matrizFinal,
        espelho: formData.numeroEspelho,
        foto: photoFile,
        assinatura: assinaturaFile, // Incluir assinatura preparada
        observacoes: formData.observacoes,
        fontePersonalizada: formData.fontePersonalizada
      };

      // Gerar as 3 partes
      const canvas1 = document.createElement('canvas');
      const canvas2 = document.createElement('canvas');
      const canvas3 = document.createElement('canvas');
      
      // Parte 1 - Frente
      await generateCNH(canvas1, cnhData);
      const frente = canvas1.toDataURL('image/png');
      
      // Parte 2 - Meio

      await generateCNHMeio(canvas2, cnhData);
      const meio = canvas2.toDataURL('image/png');
      
      // Parte 3 - Verso
      await generateCNHVerso(canvas3, cnhData);
      const verso = canvas3.toDataURL('image/png');
      
      // SALVAR AUTOMATICAMENTE as matrizes PNG nos uploads (igual ao preview)
      const cpfClean = formData.cpf.replace(/\D/g, '');
      
      try {
        // Converter canvas para blobs
        const blob1 = await new Promise<Blob>((resolve) => {
          canvas1.toBlob((blob) => resolve(blob!), 'image/png');
        });
        const blob2 = await new Promise<Blob>((resolve) => {
          canvas2.toBlob((blob) => resolve(blob!), 'image/png');
        });
        const blob3 = await new Promise<Blob>((resolve) => {
          canvas3.toBlob((blob) => resolve(blob!), 'image/png');
        });
        
        // Enviar para o servidor para salvar nos uploads
        const saveFormData = new FormData();
        saveFormData.append('cpf', formData.cpf);
        saveFormData.append('cidadeEstado', formData.cidadeEstado || '');

        saveFormData.append('matriz1', blob1, `${cpfClean}img1.png`);
        saveFormData.append('matriz2', blob2, `${cpfClean}img2.png`);
        saveFormData.append('matriz3', blob3, `${cpfClean}img3.png`);
        
        const saveResponse = await fetch('/api/save-preview-matrices', {
          method: 'POST',
          body: saveFormData,
        });
        
        if (saveResponse.ok) {
          console.log('✓ Matrizes PNG salvas automaticamente nos uploads');
        } else {
          console.warn('⚠ Erro ao salvar matrizes:', await saveResponse.text());
        }
      } catch (saveError) {
        console.warn('⚠ Erro ao salvar matrizes:', saveError);
      }
      
      setPreviewUrls({ frente, meio, verso });
      setShowPreview(true);
      
      toast({
        title: "Preview gerado e salvo!",
        description: "Matrizes PNG salvas automaticamente nos uploads",
      });
      
    } catch (error) {
      console.error('Erro ao gerar preview:', error);
      toast({
        title: "Erro no preview",
        description: "Erro ao gerar preview da CNH",
        variant: "destructive",
      });
    } finally {
      setIsGeneratingPreview(false);
    }
  };

  // Função para copiar dados para a área de transferência
  const copyToClipboard = async (text: string, label: string) => {
    try {
      await navigator.clipboard.writeText(text);
      toast({
        title: "Copiado!",
        description: `${label} copiado para a área de transferência`,
      });
    } catch (error) {
      toast({
        title: "Erro ao copiar",
        description: "Não foi possível copiar para a área de transferência",
        variant: "destructive",
      });
    }
  };

  const downloadPdf = async () => {
    if (!cnhCreated) return;
    
    try {
      const cpfToUse = cnhCreated.registration?.cpf || formData.cpf;
      const response = await fetch(`/api/generate-cnh-pdf/${cpfToUse}`);
      
      if (response.ok) {
        const blob = await response.blob();
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.style.display = 'none';
        a.href = url;
        
        // Nome do arquivo baseado no primeiro nome
        const nomeCompleto = cnhCreated.registration?.nome || formData.nomeCompleto;
        const firstName = nomeCompleto.split(' ')[0].toUpperCase();
        
        // Detectar tipo de arquivo pelo Content-Type
        const isImage = blob.type.startsWith('image/');
        const extension = isImage ? '.png' : '.pdf';
        const fileType = isImage ? 'Template' : 'Digital';
        
        a.download = `CNH_${fileType}_${firstName}${extension}`;
        
        document.body.appendChild(a);
        a.click();
        window.URL.revokeObjectURL(url);
        document.body.removeChild(a);
        
        toast({
          title: "Arquivo baixado!",
          description: `CNH salva como CNH_${fileType}_${firstName}${extension}`,
        });
      } else {
        const errorText = await response.text();
        throw new Error(`HTTP ${response.status}: ${errorText}`);
      }
    } catch (error) {
      console.error('Erro no download:', error);
      toast({
        title: "Erro no download",
        description: "Falha ao carregar documento. Tente novamente.",
        variant: "destructive",
      });
    }
  };

  // Verificar se admin existe
  if (!admin) return null;

  // Verificar se o usuário tem plano ativo ou créditos suficientes
  const hasActivePlan = admin.planoAtivo && admin.planoVencimento && new Date(admin.planoVencimento) > new Date();
  const hasCredits = admin.creditos > 0;
  
  if (!hasActivePlan && !hasCredits) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-red-50 to-pink-100 dark:from-gray-900 dark:to-gray-800 flex items-center justify-center">
        <Card className="w-full max-w-md border-red-200">
          <CardHeader className="text-center">
            <div className="bg-red-100 dark:bg-red-900/20 rounded-full w-16 h-16 flex items-center justify-center mx-auto mb-4">
              <AlertTriangle className="h-8 w-8 text-red-600" />
            </div>
            <CardTitle className="text-red-600">Créditos Insuficientes</CardTitle>
          </CardHeader>
          <CardContent className="text-center space-y-4">
            <p className="text-gray-600 dark:text-gray-400">
              Você precisa de um plano ativo ou pelo menos 1 crédito para acessar este serviço.
            </p>
            <div className="space-y-2 text-sm text-gray-500">
              <p>
                Créditos disponíveis: <span className="font-bold text-red-600">{admin.creditos}</span>
              </p>
              <p>
                Plano: <span className="font-bold text-red-600">
                  {hasActivePlan ? `${admin.planoAtivo} (Ativo)` : 'Nenhum plano ativo'}
                </span>
              </p>
            </div>
            <div className="space-y-2">
              <Button 
                onClick={() => setLocation("/dashboard")} 
                className="w-full"
              >
                Voltar ao Dashboard
              </Button>
              <div className="grid grid-cols-2 gap-2">
                <Button 
                  onClick={() => setLocation("/comprar-creditos")} 
                  variant="outline"
                  className="text-blue-600 border-blue-200 hover:bg-blue-50"
                  size="sm"
                >
                  Comprar Créditos
                </Button>
                <Button 
                  onClick={() => setLocation("/planos")} 
                  variant="outline"
                  className="text-green-600 border-green-200 hover:bg-green-50"
                  size="sm"
                >
                  Assinar Plano
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-gray-900 dark:to-gray-800">
      {/* Header */}
      <div className="bg-white dark:bg-gray-800 shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-2 sm:px-4 lg:px-8">
          <div className="flex items-center justify-between h-14 sm:h-16">
            <div className="flex items-center space-x-2 sm:space-x-4">
              <Button 
                variant="ghost" 
                size="sm"
                onClick={() => setLocation("/dashboard")}
                className="text-xs sm:text-sm"
              >
                <ArrowLeft className="h-3 w-3 sm:h-4 sm:w-4 mr-1 sm:mr-2" />
                <span className="hidden sm:inline">Voltar ao Dashboard</span>
                <span className="sm:hidden">Voltar</span>
              </Button>
              <Logo size={20} className="sm:w-6 sm:h-6" />
              <div className="flex items-center space-x-1 sm:space-x-2">
                <FileText className="h-4 w-4 sm:h-6 sm:w-6 text-blue-600" />
                <h1 className="text-sm sm:text-xl font-bold text-gray-900 dark:text-white">
                  <span className="hidden sm:inline">Criar CNH 2024</span>
                  <span className="sm:hidden">CNH 2024</span>
                </h1>
              </div>
            </div>
            <div className="flex items-center space-x-1 sm:space-x-2">
              <span className="text-xs sm:text-sm text-gray-600 dark:text-gray-400">
                <span className="hidden sm:inline">Créditos: </span>{admin.creditos}
              </span>
              <ModeToggle />
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-2 sm:px-4 lg:px-8 py-4 sm:py-8">
        <div className="text-center mb-4 sm:mb-8">
          <h2 className="text-lg sm:text-2xl font-bold text-blue-600 mb-1 sm:mb-2">Sistema CNH</h2>
          <p className="text-sm sm:text-base text-gray-600 dark:text-gray-400">Geração de Carteira Nacional de Habilitação</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 sm:space-y-8">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 sm:gap-8">
            {/* Dados Pessoais */}
            <Card>
              <CardHeader className="pb-3 sm:pb-6">
                <CardTitle className="flex items-center space-x-2 text-sm sm:text-base">
                  <User className="h-4 w-4 sm:h-5 sm:w-5" />
                  <span>Dados Pessoais</span>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3 sm:space-y-4 pt-0">
                <div>
                  <Label htmlFor="nomeCompleto" className="text-sm">Nome Completo *</Label>
                  <Input
                    id="nomeCompleto"
                    value={formData.nomeCompleto}
                    onChange={(e) => handleNomeCompletoChange(e.target.value)}
                    placeholder="Ex: PEDRO DA SILVA GOMES"
                    style={{ textTransform: 'uppercase' }}
                    required
                    className="h-10"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-2">
                  <div>
                    <Label htmlFor="uf" className="text-sm">UF *</Label>
                    <Select value={formData.uf} onValueChange={handleUFChange}>
                      <SelectTrigger className="h-10">
                        <SelectValue placeholder="Selecione" />
                      </SelectTrigger>
                      <SelectContent>
                        {Object.keys(UF_MAPPING).map(uf => (
                          <SelectItem key={uf} value={uf}>{uf}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label htmlFor="genero" className="text-sm">Gênero *</Label>
                    <Select value={formData.genero} onValueChange={(value) => setFormData(prev => ({ ...prev, genero: value }))}>
                      <SelectTrigger className="h-10">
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
                  <Label htmlFor="dataNascimento" className="text-sm">Data de Nascimento / Local *</Label>
                  <Input
                    id="dataNascimento"
                    value={formData.dataNascimento}
                    onChange={(e) => {
                      // Data de nascimento deve conter números, letras maiúsculas, espaços, vírgulas, barras e ACENTOS
                      const value = e.target.value.toUpperCase().replace(/[^A-ZÀ-ÿ0-9\s,\/]/g, '');
                      setFormData(prev => ({ ...prev, dataNascimento: value }));
                    }}
                    placeholder="Ex: 12/02/2000, RIO DE JANEIRO, RJ"
                    style={{ textTransform: 'uppercase' }}
                    required
                    className="h-10"
                  />
                </div>

                <div>
                  <Label htmlFor="photoUpload" className="text-sm">Foto de Perfil</Label>
                  <div className="border-2 border-dashed border-gray-300 rounded-lg p-3 sm:p-6 text-center">
                    <Upload className="h-6 w-6 sm:h-8 sm:w-8 mx-auto mb-2 text-gray-400" />
                    <Input
                      id="photoUpload"
                      type="file"
                      accept="image/*"
                      onChange={(e) => setPhotoFile(e.target.files?.[0] || null)}
                      className="hidden"
                    />
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => document.getElementById('photoUpload')?.click()}
                      className="text-xs sm:text-sm"
                    >
                      <span className="hidden sm:inline">Clique para fazer upload da foto</span>
                      <span className="sm:hidden">Upload da foto</span>
                    </Button>
                    <p className="text-xs text-gray-500 mt-1">PNG, JPG, JPEG até 10MB</p>
                    {photoFile && (
                      <p className="text-xs sm:text-sm text-green-600 mt-2 truncate">
                        ✓ {photoFile.name}
                      </p>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Dados da CNH */}
            <Card>
              <CardHeader className="pb-3 sm:pb-6">
                <CardTitle className="flex items-center space-x-2 text-sm sm:text-base">
                  <CreditCard className="h-4 w-4 sm:h-5 sm:w-5" />
                  <span>Dados da CNH</span>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3 sm:space-y-4 pt-0">
                <div>
                  <Label htmlFor="registroCnh" className="text-sm">REGISTRO DA CNH (11 dígitos)</Label>
                  <div className="flex space-x-2">
                    <Input
                      id="registroCnh"
                      value={formData.registroCnh}
                      onChange={(e) => {
                        // Aceitar apenas números
                        const value = e.target.value.replace(/\D/g, '');
                        setFormData(prev => ({ ...prev, registroCnh: value }));
                      }}
                      placeholder="01234567890"
                      maxLength={11}
                      className="h-10"
                    />
                    <Button 
                      type="button" 
                      size="sm"
                      onClick={() => generateField('registroCnh')}
                      className="shrink-0"
                    >
                      <Wand2 className="h-3 w-3 sm:h-4 sm:w-4 mr-1" />
                      <span className="hidden sm:inline">Gerar</span>
                    </Button>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-2">
                  <div>
                    <Label htmlFor="categoria" className="text-sm">Categoria da CNH *</Label>
                    <Input
                      id="categoria"
                      value={formData.categoria}
                      onChange={(e) => {
                        // Converter para maiúsculo e remover números
                        const value = e.target.value.toUpperCase().replace(/[0-9]/g, '');
                        setFormData(prev => ({ ...prev, categoria: value }));
                      }}
                      placeholder="Digite a categoria (ex: A, B, C)"
                      style={{ textTransform: 'uppercase' }}
                      className="h-10"
                    />
                  </div>
                  <div>
                    <Label htmlFor="dataHabilitacao" className="text-sm">Data da 1ª Habilitação *</Label>
                    <Input
                      id="dataHabilitacao"
                      type="date"
                      value={formData.dataHabilitacao}
                      onChange={(e) => setFormData(prev => ({ ...prev, dataHabilitacao: e.target.value }))}
                      className="h-10"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-2">
                  <div>
                    <Label htmlFor="dataEmissao" className="text-sm">Data de Emissão</Label>
                    <Input
                      id="dataEmissao"
                      type="date"
                      value={formData.dataEmissao}
                      onChange={(e) => setFormData(prev => ({ ...prev, dataEmissao: e.target.value }))}
                      className="h-10"
                    />
                  </div>
                  <div>
                    <Label htmlFor="dataValidade" className="text-sm">Data de Validade</Label>
                    <Input
                      id="dataValidade"
                      type="date"
                      value={formData.dataValidade}
                      onChange={(e) => setFormData(prev => ({ ...prev, dataValidade: e.target.value }))}
                      className="h-10"
                    />
                  </div>
                </div>

                <div>
                  <Label htmlFor="cidadeEstado" className="text-sm">Cidade / Estado da CNH</Label>
                  <Input
                    id="cidadeEstado"
                    value={formData.cidadeEstado}
                    placeholder="Ex: SALVADOR, BA (preenchido automaticamente pela UF)"
                    onChange={(e) => {
                      // Local de emissão deve conter apenas números, letras maiúsculas, espaços e barras
                      const value = e.target.value.toUpperCase().replace(/[^A-Z0-9\s\/,]/g, '');
                      console.log('🔍 Frontend - cidadeEstado alterado:', value);
                      setFormData(prev => ({ ...prev, cidadeEstado: value }));
                    }}
                    style={{ textTransform: 'uppercase' }}
                    className="h-10"
                  />
                  <p className="text-xs text-gray-500 mt-1">
                    Preenchido automaticamente quando você seleciona a UF. Pode ser editado conforme necessário.
                  </p>
                </div>

                <div>
                  <Label htmlFor="estadoExtenso" className="text-sm">Estado por Extenso</Label>
                  <Input
                    id="estadoExtenso"
                    value={formData.estadoExtenso}
                    onChange={(e) => {
                      // Estado por extenso deve conter apenas letras maiúsculas e espaços
                      const value = e.target.value.toUpperCase().replace(/[^A-Z\s]/g, '');
                      setFormData(prev => ({ ...prev, estadoExtenso: value }));
                    }}
                    placeholder="Ex: MINAS GERAIS"
                    style={{ textTransform: 'uppercase' }}
                    className="h-10"
                  />
                </div>

                <div>
                  <Label htmlFor="matrizFinal" className="text-sm">Matriz Final (MRZ)</Label>
                  <Input
                    id="matrizFinal"
                    value={formData.matrizFinal}
                    onChange={(e) => setFormData(prev => ({ ...prev, matrizFinal: e.target.value }))}
                    placeholder="FELIPE<<DAA<<SILVA<<<<<<<"
                    className="h-10"
                  />
                </div>

                <div>
                  <Label htmlFor="rg" className="text-sm">RG</Label>
                  <div className="flex space-x-2">
                    <Input
                      id="rg"
                      value={formData.rg}
                      onChange={(e) => {
                        // RG deve conter apenas números e letras maiúsculas
                        const value = e.target.value.toUpperCase().replace(/[^A-Z0-9\s\/]/g, '');
                        setFormData(prev => ({ ...prev, rg: value }));
                      }}
                      placeholder="Ex: 3974828 SSP/AL"
                      style={{ textTransform: 'uppercase' }}
                      className="h-10"
                    />
                    <Button 
                      type="button" 
                      size="sm"
                      onClick={() => generateField('rg')}
                      className="shrink-0"
                    >
                      <Wand2 className="h-3 w-3 sm:h-4 sm:w-4 mr-1" />
                      <span className="hidden sm:inline">Gerar</span>
                    </Button>
                  </div>
                </div>

                <div>
                  <Label htmlFor="codigoSeguranca" className="text-sm">CÓDIGO DE SEGURANÇA</Label>
                  <div className="flex space-x-2">
                    <Input
                      id="codigoSeguranca"
                      value={formData.codigoSeguranca}
                      onChange={(e) => {
                        // Código de segurança deve conter apenas números
                        const value = e.target.value.replace(/\D/g, '');
                        setFormData(prev => ({ ...prev, codigoSeguranca: value }));
                      }}
                      placeholder="Ex: 89072107651"
                      className="h-10"
                    />
                    <Button 
                      type="button" 
                      size="sm"
                      onClick={() => generateField('codigoSeguranca')}
                      className="shrink-0"
                    >
                      <Wand2 className="h-3 w-3 sm:h-4 sm:w-4 mr-1" />
                      <span className="hidden sm:inline">Gerar</span>
                    </Button>
                  </div>
                </div>

                <div>
                  <Label htmlFor="renach" className="text-sm">RENACH</Label>
                  <div className="flex space-x-2">
                    <Input
                      id="renach"
                      value={formData.renach}
                      onChange={(e) => {
                        // RENACH deve conter apenas números e letras maiúsculas
                        const value = e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, '');
                        setFormData(prev => ({ ...prev, renach: value }));
                      }}
                      placeholder="Ex: 8CP76987214"
                      style={{ textTransform: 'uppercase' }}
                      className="h-10"
                    />
                    <Button 
                      type="button" 
                      size="sm"
                      onClick={() => generateField('renach')}
                      className="shrink-0"
                    >
                      <Wand2 className="h-3 w-3 sm:h-4 sm:w-4 mr-1" />
                      <span className="hidden sm:inline">Gerar</span>
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Informações do QRCode */}
            <Card>
              <CardHeader className="pb-3 sm:pb-6">
                <CardTitle className="flex items-center space-x-2 text-sm sm:text-base">
                  <QrCode className="h-4 w-4 sm:h-5 sm:w-5" />
                  <span>Informações do QRCode</span>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3 sm:space-y-4 pt-0">
                <div>
                  <Label htmlFor="numeroEspelho" className="text-sm">Nº do espelho da CNH</Label>
                  <div className="flex space-x-2">
                    <Input
                      id="numeroEspelho"
                      value={formData.numeroEspelho}
                      onChange={(e) => {
                        // Aceitar apenas números
                        const value = e.target.value.replace(/\D/g, '');
                        setFormData(prev => ({ ...prev, numeroEspelho: value }));
                      }}
                      placeholder="3213177"
                      className="h-10"
                    />
                    <Button 
                      type="button" 
                      size="sm"
                      onClick={() => generateField('numeroEspelho')}
                      className="shrink-0"
                    >
                      <Wand2 className="h-3 w-3 sm:h-4 sm:w-4 mr-1" />
                      <span className="hidden sm:inline">Gerar</span>
                    </Button>
                  </div>
                </div>

                <div>
                  <Label htmlFor="observacoes" className="text-sm">Observações</Label>
                  <Textarea
                    id="observacoes"
                    value={formData.observacoes}
                    onChange={(e) => {
                      // Converter para maiúsculo e remover números
                      const value = e.target.value.toUpperCase().replace(/[0-9]/g, '');
                      setFormData(prev => ({ ...prev, observacoes: value }));
                    }}
                    placeholder="EAR, A"
                    className="min-h-[80px] sm:min-h-[100px]"
                    style={{ textTransform: 'uppercase' }}
                  />
                </div>

                <div>
                  <Label htmlFor="fontePersonalizada" className="text-sm">Fonte para as Matrizes *</Label>
                  <Select value={formData.fontePersonalizada} onValueChange={(value) => setFormData(prev => ({ ...prev, fontePersonalizada: value }))}>
                    <SelectTrigger className="h-10">
                      <SelectValue placeholder="Selecione a fonte" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="alinea-incise">Alinea Incise</SelectItem>
                      <SelectItem value="courier-view">Courier View</SelectItem>
                      <SelectItem value="asul">Asul</SelectItem>
                      <SelectItem value="shorelines-script">Shorelines Script Bold</SelectItem>
                      <SelectItem value="custom">Fonte Personalizada (Padrão)</SelectItem>
                    </SelectContent>
                  </Select>
                  <p className="text-xs text-gray-500 mt-1">
                    Escolha a fonte que será usada para gerar as matrizes da CNH
                  </p>
                </div>

                <div>
                  <Label htmlFor="nomePai" className="text-sm">Nome Pai</Label>
                  <Input
                    id="nomePai"
                    value={formData.nomePai}
                    onChange={(e) => setFormData(prev => ({ ...prev, nomePai: e.target.value.toUpperCase() }))}
                    placeholder="Ex: PEDRO DA SILVA GOMES"
                    style={{ textTransform: 'uppercase' }}
                    className="h-10"
                  />
                </div>

                <div>
                  <Label htmlFor="nomeMae" className="text-sm">Nome Mãe</Label>
                  <Input
                    id="nomeMae"
                    value={formData.nomeMae}
                    onChange={(e) => setFormData(prev => ({ ...prev, nomeMae: e.target.value.toUpperCase() }))}
                    placeholder="Ex: MARIA DA SILVA GOMES"
                    style={{ textTransform: 'uppercase' }}
                    className="h-10"
                  />
                </div>

                <div>
                  <Label htmlFor="cpf" className="text-sm">CPF *</Label>
                  <Input
                    id="cpf"
                    value={formData.cpf}
                    onChange={(e) => handleCPFChange(e.target.value)}
                    placeholder="000.000.000-00"
                    maxLength={14}
                    required
                    className="h-10"
                  />
                </div>

                <div className="bg-blue-50 dark:bg-blue-900/20 p-3 rounded-lg">
                  <p className="text-xs sm:text-sm text-blue-600 dark:text-blue-400">
                    💡 A senha será gerada automaticamente (8 dígitos únicos)
                  </p>
                </div>

                {/* Assinatura Section */}
                <div className="space-y-3 sm:space-y-4 border-t pt-4">
                  <Label className="text-base sm:text-lg font-semibold">Assinatura</Label>
                  
                  {/* Mode Selection */}
                  <div className="flex flex-col sm:flex-row sm:space-x-4 space-y-2 sm:space-y-0">
                    <div className="flex items-center">
                      <input
                        type="radio"
                        id="upload-mode"
                        name="signature-mode"
                        value="upload"
                        checked={signatureMode === 'upload'}
                        onChange={() => setSignatureMode('upload')}
                        className="mr-2"
                      />
                      <Label htmlFor="upload-mode" className="text-sm">Upload de Arquivo</Label>
                    </div>
                    <div className="flex items-center">
                      <input
                        type="radio"
                        id="generate-mode"
                        name="signature-mode"
                        value="generate"
                        checked={signatureMode === 'generate'}
                        onChange={() => setSignatureMode('generate')}
                        className="mr-2"
                      />
                      <Label htmlFor="generate-mode" className="text-sm">Gerar Automaticamente</Label>
                    </div>
                  </div>

                  {/* Upload Mode */}
                  {signatureMode === 'upload' && (
                    <div className="border-2 border-dashed border-gray-300 rounded-lg p-3 sm:p-6 text-center">
                      <Upload className="h-6 w-6 sm:h-8 sm:w-8 mx-auto mb-2 text-gray-400" />
                      <Input
                        id="signatureUpload"
                        type="file"
                        accept="image/*"
                        onChange={handleSignatureUpload}
                        className="hidden"
                      />
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => document.getElementById('signatureUpload')?.click()}
                        className="text-xs sm:text-sm"
                      >
                        <span className="hidden sm:inline">Clique para fazer upload da assinatura</span>
                        <span className="sm:hidden">Upload assinatura</span>
                      </Button>
                      <p className="text-xs text-gray-500 mt-1">PNG, JPG, JPEG até 10MB</p>
                      {signatureFile && (
                        <p className="text-xs sm:text-sm text-green-600 mt-2 truncate">
                          ✓ {signatureFile.name}
                        </p>
                      )}
                    </div>
                  )}

                  {/* Generate Mode */}
                  {signatureMode === 'generate' && (
                    <div className="space-y-4">
                      <div>
                        <Label htmlFor="signatureName" className="text-sm">Nome para Assinatura</Label>
                        <Input
                          id="signatureName"
                          value={signatureName}
                          onChange={(e) => setSignatureName(e.target.value)}
                          placeholder="Ex: pedro  da  silva"
                          className="mb-2 h-10"
                        />
                        <p className="text-xs text-gray-500">
                          Use espaços duplos entre os nomes (ex: joão  da  silva)
                        </p>
                      </div>
                      
                      <Button
                        type="button"
                        onClick={generateSignature}
                        disabled={isGeneratingSignature || !signatureName.trim()}
                        className="w-full"
                      >
                        {isGeneratingSignature ? (
                          <>
                            <span className="animate-spin mr-2">⭘</span>
                            <span className="hidden sm:inline">Gerando Assinatura...</span>
                            <span className="sm:hidden">Gerando...</span>
                          </>
                        ) : (
                          <>
                            <Wand2 className="h-4 w-4 mr-2" />
                            <span className="hidden sm:inline">Gerar Assinatura</span>
                            <span className="sm:hidden">Gerar</span>
                          </>
                        )}
                      </Button>

                      {/* Preview Generated Signature */}
                      {generatedSignature && (
                        <div className="border rounded-lg p-4 bg-gray-50">
                          <Label className="text-sm font-medium text-gray-700 mb-2 block">
                            Preview da Assinatura Gerada:
                          </Label>
                          <div className="bg-white border rounded p-4 text-center">
                            <img
                              src={`/${generatedSignature}`}
                              alt="Assinatura gerada"
                              className="max-h-20 mx-auto"
                              style={{ filter: 'invert(0)' }}
                            />
                          </div>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Botões de Ação */}
          <div className="flex flex-col sm:flex-row justify-center gap-3 sm:gap-4">
            <Button
              type="submit"
              size="lg"
              disabled={createCnhMutation.isPending || !admin || (!hasActivePlan && admin.creditos <= 0)}
              className="bg-blue-600 hover:bg-blue-700 text-white px-4 sm:px-8 py-3 text-sm sm:text-lg w-full sm:w-auto"
            >
              {createCnhMutation.isPending ? (
                <>
                  <div className="h-4 w-4 sm:h-5 sm:w-5 animate-spin rounded-full border-2 border-white border-t-transparent mr-2"></div>
                  <span className="hidden sm:inline">Criando CNH...</span>
                  <span className="sm:hidden">Criando...</span>
                </>
              ) : (
                <>
                  <FileText className="h-4 w-4 sm:h-5 sm:w-5 mr-2" />
                  <span className="hidden sm:inline">Criar CNH (-1 crédito)</span>
                  <span className="sm:hidden">Criar CNH</span>
                </>
              )}
            </Button>
            
            <Button
              type="button"
              size="lg"
              onClick={handlePreview}
              disabled={isGeneratingPreview || !formData.nomeCompleto || !formData.cpf}
              className="bg-green-600 hover:bg-green-700 text-white px-4 sm:px-8 py-3 text-sm sm:text-lg w-full sm:w-auto"
            >
              {isGeneratingPreview ? (
                <>
                  <div className="h-4 w-4 sm:h-5 sm:w-5 animate-spin rounded-full border-2 border-white border-t-transparent mr-2"></div>
                  <span className="hidden sm:inline">Gerando Preview...</span>
                  <span className="sm:hidden">Gerando...</span>
                </>
              ) : (
                <>
                  <Eye className="h-4 w-4 sm:h-5 sm:w-5 mr-2" />
                  <span className="hidden sm:inline">Ver Preview da CNH</span>
                  <span className="sm:hidden">Preview</span>
                </>
              )}
            </Button>
          </div>
        </form>
      </div>

      {/* Modal de Preview */}
      <Dialog open={showPreview} onOpenChange={setShowPreview}>
        <DialogContent className="max-w-[95vw] sm:max-w-6xl max-h-[90vh] overflow-y-auto p-3 sm:p-6">
          <DialogHeader>
            <DialogTitle className="flex items-center space-x-2 text-sm sm:text-base">
              <Eye className="h-4 w-4 sm:h-5 sm:w-5" />
              <span>Preview da CNH - 3 Partes</span>
            </DialogTitle>
          </DialogHeader>
          
          <div className="space-y-4 sm:space-y-6">
            {/* Parte 1 - Frente */}
            <div className="text-center">
              <h3 className="text-base sm:text-lg font-semibold mb-2">Parte 1 - Frente</h3>
              {previewUrls.frente && (
                <div className="relative inline-block">
                  <img 
                    src={previewUrls.frente} 
                    alt="CNH Frente" 
                    className="mx-auto border rounded-lg shadow-lg max-w-full h-auto cursor-zoom-in"
                    style={{ maxHeight: '250px' }}
                    onClick={(e) => {
                      e.preventDefault();
                      setZoomedImage({ url: previewUrls.frente, title: 'CNH Frente - Ampliada' });
                      setShowZoomModal(true);
                    }}
                  />
                  <Button
                    size="sm"
                    variant="secondary"
                    className="absolute top-1 right-1 sm:top-2 sm:right-2 bg-white/90 hover:bg-white shadow-md p-1 sm:p-2"
                    onClick={(e) => {
                      e.stopPropagation();
                      setZoomedImage({ url: previewUrls.frente, title: 'CNH Frente - Ampliada' });
                      setShowZoomModal(true);
                    }}
                  >
                    <Search className="h-3 w-3 sm:h-4 sm:w-4" />
                  </Button>
                </div>
              )}
            </div>
            
            {/* Parte 2 - Meio */}
            <div className="text-center">
              <h3 className="text-lg font-semibold mb-2">Parte 2 - Meio</h3>
              {previewUrls.meio && (
                <div className="relative inline-block">
                  <img 
                    src={previewUrls.meio} 
                    alt="CNH Meio" 
                    className="mx-auto border rounded-lg shadow-lg max-w-full h-auto cursor-zoom-in"
                    style={{ maxHeight: '300px' }}
                    onClick={(e) => {
                      e.preventDefault();
                      setZoomedImage({ url: previewUrls.meio, title: 'CNH Meio - Ampliada' });
                      setShowZoomModal(true);
                    }}
                  />
                  <Button
                    size="sm"
                    variant="secondary"
                    className="absolute top-2 right-2 bg-white/90 hover:bg-white shadow-md"
                    onClick={(e) => {
                      e.stopPropagation();
                      setZoomedImage({ url: previewUrls.meio, title: 'CNH Meio - Ampliada' });
                      setShowZoomModal(true);
                    }}
                  >
                    <Search className="h-4 w-4" />
                  </Button>
                </div>
              )}
            </div>
            
            {/* Parte 3 - Verso */}
            <div className="text-center">
              <h3 className="text-lg font-semibold mb-2">Parte 3 - Verso</h3>
              {previewUrls.verso && (
                <div className="relative inline-block">
                  <img 
                    src={previewUrls.verso} 
                    alt="CNH Verso" 
                    className="mx-auto border rounded-lg shadow-lg max-w-full h-auto cursor-zoom-in"
                    style={{ maxHeight: '300px' }}
                    onClick={(e) => {
                      e.preventDefault();
                      setZoomedImage({ url: previewUrls.verso, title: 'CNH Verso - Ampliada' });
                      setShowZoomModal(true);
                    }}
                  />
                  <Button
                    size="sm"
                    variant="secondary"
                    className="absolute top-2 right-2 bg-white/90 hover:bg-white shadow-md"
                    onClick={(e) => {
                      e.stopPropagation();
                      setZoomedImage({ url: previewUrls.verso, title: 'CNH Verso - Ampliada' });
                      setShowZoomModal(true);
                    }}
                  >
                    <Search className="h-4 w-4" />
                  </Button>
                </div>
              )}
            </div>
            
            <div className="flex justify-center pt-4">
              <Button onClick={() => setShowPreview(false)} className="w-full sm:w-auto">
                Fechar Preview
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Modal de Resultado */}
      <Dialog open={showResult} onOpenChange={setShowResult}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="text-center text-green-600">
              CNH Criada com Sucesso!
            </DialogTitle>
          </DialogHeader>
          
          {cnhCreated && (
            <div className="space-y-4">
              <div className="text-center py-4">
                <div className="bg-green-100 dark:bg-green-900/20 rounded-full w-16 h-16 flex items-center justify-center mx-auto mb-4">
                  <FileText className="h-8 w-8 text-green-600" />
                </div>
                <h3 className="text-lg font-semibold mb-2">{cnhCreated.registration?.nome || formData.nomeCompleto}</h3>
              </div>

              <div className="space-y-3 bg-gray-50 dark:bg-gray-800 p-4 rounded-lg">
                <div className="flex justify-between items-center group cursor-pointer hover:bg-gray-100 dark:hover:bg-gray-700 p-2 rounded" 
                     onClick={() => copyToClipboard(cnhCreated.registration?.cpf || formData.cpf, 'CPF')}>
                  <span className="font-medium">CPF:</span>
                  <div className="flex items-center space-x-2">
                    <span className="font-mono">{cnhCreated.registration?.cpf || formData.cpf}</span>
                    <Copy className="h-4 w-4 text-gray-400 group-hover:text-blue-600" />
                  </div>
                </div>
                
                <div className="flex justify-between items-center group cursor-pointer hover:bg-gray-100 dark:hover:bg-gray-700 p-2 rounded" 
                     onClick={() => copyToClipboard(cnhCreated.registration?.senha || formData.senha, 'Senha')}>
                  <span className="font-medium">Senha:</span>
                  <div className="flex items-center space-x-2">
                    <span className="font-mono text-lg font-bold text-blue-600">{cnhCreated.registration?.senha || formData.senha}</span>
                    <Copy className="h-4 w-4 text-gray-400 group-hover:text-blue-600" />
                  </div>
                </div>
                
                <div className="flex justify-between items-center group cursor-pointer hover:bg-gray-100 dark:hover:bg-gray-700 p-2 rounded" 
                     onClick={() => copyToClipboard(cnhCreated.registration?.numeroRegistro || formData.registroCnh, 'Registro CNH')}>
                  <span className="font-medium">Registro CNH:</span>
                  <div className="flex items-center space-x-2">
                    <span className="font-mono">{cnhCreated.registration?.numeroRegistro || formData.registroCnh}</span>
                    <Copy className="h-4 w-4 text-gray-400 group-hover:text-blue-600" />
                  </div>
                </div>
                
                <div className="flex justify-between items-center group cursor-pointer hover:bg-gray-100 dark:hover:bg-gray-700 p-2 rounded" 
                     onClick={() => copyToClipboard(cnhCreated.registration?.categoria || formData.categoria, 'Categoria')}>
                  <span className="font-medium">Categoria:</span>
                  <div className="flex items-center space-x-2">
                    <span className="font-mono">{cnhCreated.registration?.categoria || formData.categoria}</span>
                    <Copy className="h-4 w-4 text-gray-400 group-hover:text-blue-600" />
                  </div>
                </div>
                
                <div className="flex justify-between items-center group cursor-pointer hover:bg-gray-100 dark:hover:bg-gray-700 p-2 rounded" 
                     onClick={() => copyToClipboard(cnhCreated.registration?.dataEmissao || formData.dataEmissao, 'Data Emissão')}>
                  <span className="font-medium">Data Emissão:</span>
                  <div className="flex items-center space-x-2">
                    <span className="font-mono">{cnhCreated.registration?.dataEmissao || formData.dataEmissao}</span>
                    <Copy className="h-4 w-4 text-gray-400 group-hover:text-blue-600" />
                  </div>
                </div>
                
                <div className="flex justify-between items-center bg-blue-50 dark:bg-blue-900/20 p-2 rounded">
                  <span className="font-medium text-blue-600">Criado em:</span>
                  <span className="font-mono text-blue-600">{new Date().toLocaleString('pt-BR')}</span>
                </div>
              </div>

              {/* Opções essenciais */}
              <div className="space-y-3">
                {/* Link do App iPhone */}
                <div className="bg-gray-50 dark:bg-gray-800 p-3 rounded-lg">
                  <Label className="text-xs font-medium text-gray-600 mb-1 block">Link do App (iPhone):</Label>
                  <div className="flex items-center gap-2">
                    <Input 
                      value="https://apps.apple.com/br/app/data-system/id123456789" 
                      readOnly 
                      className="h-8 text-xs"
                    />
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => copyToClipboard("https://apps.apple.com/br/app/data-system/id123456789", 'Link iPhone')}
                      className="px-2"
                    >
                      <Copy className="h-3 w-3" />
                    </Button>
                  </div>
                </div>

                {/* Botões de download */}
                <div className="grid grid-cols-2 gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      const apkUrl = "/attached_assets/Aplicativo_1751884333762.apk";
                      const link = document.createElement('a');
                      link.href = apkUrl;
                      link.download = "DataSystem.apk";
                      link.click();
                    }}
                    className="flex items-center gap-1"
                  >
                    📱 <span className="hidden sm:inline">Baixar</span> APK
                  </Button>
                  
                  <Button
                    onClick={downloadPdf}
                    variant="outline"
                    size="sm"
                    className="flex items-center gap-1"
                  >
                    📄 <span className="hidden sm:inline">Baixar</span> PDF
                  </Button>
                </div>
              </div>

              <div className="flex space-x-2 mt-4">
                <Button
                  onClick={() => {
                    setShowResult(false);
                    setCnhCreated(null);
                    // Reset form e volta ao formulário
                    setFormData({
                      nomeCompleto: "",
                      uf: "",
                      genero: "",
                      dataNascimento: "",
                      registroCnh: "",
                      categoria: "",
                      dataHabilitacao: "",
                      dataEmissao: "",
                      dataValidade: "",
                      cidadeEstado: "",
                      estadoExtenso: "",
                      matrizFinal: "",
                      rg: "",
                      codigoSeguranca: "",
                      renach: "",
                      numeroEspelho: "",
                      observacoes: "",
                      nomePai: "",
                      nomeMae: "",
                      cpf: "",
                      senha: ""
                    });
                    setPhotoFile(null);
                    setSignatureFile(null);
                    setGeneratedSignature("");
                    setSignatureName("");
                  }}
                  variant="outline"
                  className="flex-1"
                >
                  Nova CNH
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Modal de Lupa/Zoom */}
      <Dialog open={showZoomModal} onOpenChange={setShowZoomModal}>
        <DialogContent className="max-w-7xl max-h-[95vh] overflow-hidden p-2">
          <DialogHeader className="pb-2">
            <DialogTitle className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <Search className="h-5 w-5" />
                <span>{zoomedImage.title}</span>
              </div>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setShowZoomModal(false)}
                className="h-8 w-8 p-0"
              >
                <X className="h-4 w-4" />
              </Button>
            </DialogTitle>
          </DialogHeader>
          
          <div className="flex items-center justify-center overflow-auto max-h-[80vh]">
            {zoomedImage.url && (
              <img 
                src={zoomedImage.url} 
                alt={zoomedImage.title}
                className="max-w-full max-h-full object-contain border rounded-lg shadow-lg"
                style={{ 
                  maxWidth: '100%',
                  maxHeight: 'calc(95vh - 100px)',
                  width: 'auto',
                  height: 'auto'
                }}
              />
            )}
          </div>
          
          <div className="flex justify-center pt-2">
            <Button
              variant="outline"
              onClick={() => setShowZoomModal(false)}
            >
              Fechar Lupa
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}