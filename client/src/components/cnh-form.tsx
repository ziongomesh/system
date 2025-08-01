import { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation } from "@tanstack/react-query";
import { User, IdCard, Users, Eye, HelpCircle, Shuffle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { Checkbox } from "@/components/ui/checkbox";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { cnhFormSchema, type CnhFormData } from "@/lib/validations";
import ImageUpload from "@/components/image-upload";
import { 
  generateMRZ, 
  getStateFullName, 
  getCityByState,
  generateEspelhoNumber, 
  generateRenach, 
  generateRegistroCNH, 
  generateCodigoSeguranca,
  generateRandomPassword,
  generateRGByState,
  generateDatesFor50Plus,
  generateDatesForYoung,
  checkIfOver50,
  checkIfElderly,
  checkIfOver76,
  calculateAgeFromBirthDate
} from "@/lib/utils";

const BRAZILIAN_STATES = [
  { value: "AC", label: "Acre" },
  { value: "AL", label: "Alagoas" },
  { value: "AP", label: "Amapá" },
  { value: "AM", label: "Amazonas" },
  { value: "BA", label: "Bahia" },
  { value: "CE", label: "Ceará" },
  { value: "DF", label: "Distrito Federal" },
  { value: "ES", label: "Espírito Santo" },
  { value: "GO", label: "Goiás" },
  { value: "MA", label: "Maranhão" },
  { value: "MT", label: "Mato Grosso" },
  { value: "MS", label: "Mato Grosso do Sul" },
  { value: "MG", label: "Minas Gerais" },
  { value: "PA", label: "Pará" },
  { value: "PB", label: "Paraíba" },
  { value: "PR", label: "Paraná" },
  { value: "PE", label: "Pernambuco" },
  { value: "PI", label: "Piauí" },
  { value: "RJ", label: "Rio de Janeiro" },
  { value: "RN", label: "Rio Grande do Norte" },
  { value: "RS", label: "Rio Grande do Sul" },
  { value: "RO", label: "Rondônia" },
  { value: "RR", label: "Roraima" },
  { value: "SC", label: "Santa Catarina" },
  { value: "SP", label: "São Paulo" },
  { value: "SE", label: "Sergipe" },
  { value: "TO", label: "Tocantins" },
];

const CNH_CATEGORIES = [
  { value: "A", label: "A - Motocicletas, motonetas e ciclomotores" },
  { value: "B", label: "B - Automóveis e utilitários até 3.500kg" },
  { value: "C", label: "C - Veículos de carga acima de 3.500kg" },
  { value: "D", label: "D - Ônibus e micro-ônibus" },
  { value: "E", label: "E - Combinação de veículos com reboque/semi-reboque" },
];

// Opções de observações CNH
const CNH_OBSERVATIONS = [
  { value: "A", label: "A – Obrigatório o uso de lentes corretivas" },
  { value: "B", label: "B – Obrigatório o uso de prótese auditiva" },
  { value: "C", label: "C – Obrigatório o uso de acelerador à esquerda" },
  { value: "D", label: "D – Obrigatório o uso de veículo com transmissão automática" },
  { value: "E", label: "E – Obrigatório o uso de Empunhadura/manopla/pomo no volante" },
  { value: "F", label: "F – Obrigatório o uso de veículo com direção hidráulica" },
  { value: "G", label: "G – Obrigatório o uso de veículo com embreagem manual ou com automação de embreagem ou com transmissão automática" },
  { value: "H", label: "H – Obrigatório o uso de acelerador e freio manual" },
  { value: "I", label: "I – Obrigatório o uso de adaptação dos comandos de painel ao volante" },
  { value: "J", label: "J – Obrigatório o uso de adaptação dos comandos de painel para os membros inferiores e/ou outras partes do corpo" },
  { value: "K", label: "K – Obrigatório o uso de veículo com prolongamento da alavanca de câmbio e/ou almofadas (fixas) de compensação de altura e/ou profundidade" },
  { value: "M", label: "M – Obrigatório o uso de motocicleta com pedal de câmbio adaptado" },
  { value: "N", label: "N – Obrigatório o uso de motocicleta com pedal do freio traseiro adaptado" },
  { value: "O", label: "O – Obrigatório o uso de motocicleta com manopla de freio dianteiro adaptada" },
  { value: "P", label: "P – Obrigatório o uso de motocicleta com manopla de embreagem adaptada" },
  { value: "Q", label: "Q – Obrigatório o uso de motocicleta com carro lateral ou triciclo" },
  { value: "R", label: "R – Obrigatório o uso de motoneta com carro lateral ou triciclo" },
  { value: "S", label: "S – Obrigatório o uso de motocicleta com automação de troca de marchas" },
  { value: "T", label: "T – Vedado dirigir em rodovias e vias de trânsito rápido" },
  { value: "U", label: "U – Vedado dirigir após o pôr-do-sol" },
  { value: "V", label: "V – Obrigatório o uso de capacete de segurança com viseira protetora sem limitação de campo visual" },
  { value: "W", label: "W – Aposentado por invalidez" },
  { value: "X", label: "X – Outras restrições" },
  { value: "Y", label: "Y – Surdo (restrição impressa como X na CNH)" },
  { value: "Z", label: "Z – Visão monocular (restrição impressa como X na CNH)" },
  { value: "HPP", label: "HPP – Habilitado em curso específico de transporte de produtos perigosos" },
  { value: "HTE", label: "HTE – Habilitado em curso específico de transporte escolar" },
  { value: "HTC", label: "HTC – Habilitado em curso específico de transporte coletivo de passageiros" },
  { value: "HTVE", label: "HTVE – Habilitado em curso específico de transporte de veículos de emergência" },
  { value: "EAR", label: "EAR – Exerce Atividade remunerada" },
  { value: "MTX", label: "MTX – Atualização para mototaxista" },
  { value: "MTF", label: "MTF – Atualização motofrentista" },
  { value: "ACC", label: "ACC – Autorizado para conduzir ciclomotor" },
];

// Sistema usa fonte Asul nativa - sem seleção manual

interface CnhFormProps {
  onFormSubmit: (data: any) => void;
  onPreviewGenerated: (data: any) => void;
  initialData?: any;
}

export default function CnhForm({ onFormSubmit, onPreviewGenerated, initialData }: CnhFormProps) {
  const { toast } = useToast();
  const [selectedPhoto, setSelectedPhoto] = useState<File | null>(null);
  const [selectedSignature, setSelectedSignature] = useState<File | null>(null);
  const [isFormValid, setIsFormValid] = useState(false);
  const [showAutoGenDialog, setShowAutoGenDialog] = useState(false);
  // Font Asul sempre carregada automaticamente
  const [selectedObservations, setSelectedObservations] = useState<string[]>([]);
  const [selectedCategories, setSelectedCategories] = useState<string[]>([]);
  
  // Age detection and automatic date generation
  const [isElderly, setIsElderly] = useState<boolean | null>(null);
  const [showDateGeneration, setShowDateGeneration] = useState(false);
  const [autoGenerateDates, setAutoGenerateDates] = useState(false);

  const form = useForm<CnhFormData>({
    resolver: zodResolver(cnhFormSchema),
    defaultValues: initialData || {
      cpf: "",
      nome: "",
      uf: "",
      sexo: "",
      categoria: "",
      dataValidade: "",
      dataEmissao: "",
      numeroHabilitacao: "",
      numeroRegistro: "",
      nomePai: "",
      nomeMae: "",
      dataNascimento: "",
      docIdentidade: "",
      codigo_seguranca: "",
      renach: "",
      pai: "",
      mae: "",
      obs: "",
      hab: "",
      espelho: "",
      localEmissao: "",
      numeroRenach: "",
      estadoExtenso: "",
      matrizFinal: "",
    },
  });

  // Update form when initialData changes
  useEffect(() => {
    if (initialData) {
      Object.keys(initialData).forEach((key) => {
        if (initialData[key] !== undefined && initialData[key] !== "") {
          form.setValue(key as keyof CnhFormData, initialData[key]);
        }
      });
      
      // Load existing observations
      if (initialData.obs) {
        const obsString = initialData.obs.replace(/;$/, ''); // Remove trailing semicolon
        const existingObs = obsString.split(';').map((obs: string) => obs.trim()).filter((obs: string) => obs);
        setSelectedObservations(existingObs);
      }
      
      // Check age if birth date is provided
      if (initialData.dataNascimento) {
        detectAgeFromBirthDate(initialData.dataNascimento);
      }
      
      // Load existing categories
      if (initialData.categoria) {
        const existingCategories = initialData.categoria.split('').filter((cat: string) => cat.trim());
        setSelectedCategories(existingCategories);
      }
    }
    
    // Senha será gerada automaticamente no backend
  }, [initialData, form]);

  // Function to detect age and show date generation options
  const detectAgeFromBirthDate = (birthDate: string) => {
    if (!birthDate) {
      setIsElderly(null);
      setShowDateGeneration(false);
      return;
    }

    // Extract just the date part before comma if exists (e.g., "12/02/2000, RIO DE JANEIRO, RJ" -> "12/02/2000")
    const datePart = birthDate.split(',')[0].trim();
    
    // Check if birth date is complete (DD/MM/YYYY format only, exactly 10 characters)
    const isCompleteDate = datePart.match(/^\d{2}\/\d{2}\/\d{4}$/) && datePart.length === 10;
    
    if (!isCompleteDate) {
      setIsElderly(null);
      setShowDateGeneration(false);
      return;
    }

    try {
      const age = calculateAgeFromBirthDate(datePart);
      if (age === null) {
        setIsElderly(null);
        setShowDateGeneration(false);
        return;
      }
      
      const elderly = age >= 50;
      
      setIsElderly(elderly);
      setShowDateGeneration(true);
      
      // Show detection result only once when complete
      toast({
        title: elderly ? "🧓 Pessoa idosa detectada" : "👤 Pessoa jovem detectada",
        description: `Idade: ${age} anos. ${elderly ? "Validade de 5 anos (50+ anos)" : "Validade de 10 anos (menor que 50 anos)"}`,
        duration: 3000,
      });
    } catch (error) {
      console.error("Error calculating age:", error);
      setIsElderly(null);
      setShowDateGeneration(false);
    }
  };

  // Watch birth date changes with debounce to avoid triggering while typing
  useEffect(() => {
    let timeoutId: NodeJS.Timeout;
    
    const subscription = form.watch((value, { name }) => {
      if (name === 'dataNascimento' && value.dataNascimento) {
        // Clear previous timeout
        if (timeoutId) {
          clearTimeout(timeoutId);
        }
        
        // Only detect age when user stops typing (debounce effect)
        timeoutId = setTimeout(() => {
          detectAgeFromBirthDate(value.dataNascimento || '');
        }, 1500); // Wait 1.5 seconds after user stops typing
      }
    });
    
    return () => {
      if (timeoutId) {
        clearTimeout(timeoutId);
      }
      subscription.unsubscribe();
    };
  }, [form, toast]);

  // Function to generate dates automatically based on age
  const generateAutomaticDates = () => {
    if (isElderly === null) return;

    const today = new Date();
    let issueDate: Date;
    let expiryDate: Date;
    let firstLicenseDate: Date;

    if (isElderly) {
      // Elderly (50+): First license 2004-2008, validity 5 years
      const firstLicenseYear = 2004 + Math.floor(Math.random() * 5); // 2004-2008
      const randomDay = 1 + Math.floor(Math.random() * 28);
      const randomMonth = 1 + Math.floor(Math.random() * 12);
      
      firstLicenseDate = new Date(firstLicenseYear, randomMonth - 1, randomDay);
      
      // Issue date - random day/month in 2023
      issueDate = new Date(2023, Math.floor(Math.random() * 12), 1 + Math.floor(Math.random() * 28));
      
      // Expiry date - 5 years after issue date, next day
      expiryDate = new Date(issueDate);
      expiryDate.setFullYear(expiryDate.getFullYear() + 5);
      expiryDate.setDate(expiryDate.getDate() + 1);
      
    } else {
      // Young (<50): First license 2024, validity 10 years
      firstLicenseDate = new Date(2024, Math.floor(Math.random() * 12), 1 + Math.floor(Math.random() * 28));
      
      // Issue date - random day/month in 2024 or 2025
      const issueYear = Math.random() > 0.5 ? 2024 : 2025;
      issueDate = new Date(issueYear, Math.floor(Math.random() * 12), 1 + Math.floor(Math.random() * 28));
      
      // Expiry date - 10 years after issue date, next day
      expiryDate = new Date(issueDate);
      expiryDate.setFullYear(expiryDate.getFullYear() + 10);
      expiryDate.setDate(expiryDate.getDate() + 1);
    }

    // Format dates to DD/MM/YYYY
    const formatDate = (date: Date) => {
      const day = date.getDate().toString().padStart(2, '0');
      const month = (date.getMonth() + 1).toString().padStart(2, '0');
      const year = date.getFullYear().toString();
      return `${day}/${month}/${year}`;
    };

    // Set the generated dates in the form
    form.setValue('hab', formatDate(firstLicenseDate));
    form.setValue('dataEmissao', formatDate(issueDate));
    form.setValue('dataValidade', formatDate(expiryDate));

    toast({
      title: "✅ Datas geradas automaticamente",
      description: `${isElderly ? "Idoso" : "Jovem"}: Primeira hab: ${formatDate(firstLicenseDate)}, Emissão: ${formatDate(issueDate)}, Validade: ${formatDate(expiryDate)}`,
      duration: 5000,
    });

    setAutoGenerateDates(true);
  };

  // Handle observation selection
  const handleObservationChange = (observationValue: string, checked: boolean) => {
    let newSelectedObservations: string[];
    
    if (checked) {
      newSelectedObservations = [...selectedObservations, observationValue];
    } else {
      newSelectedObservations = selectedObservations.filter(obs => obs !== observationValue);
    }
    
    setSelectedObservations(newSelectedObservations);
    
    // Format observations with semicolons
    const formattedObservations = newSelectedObservations.length > 0 
      ? newSelectedObservations.join('; ') + ';'
      : '';
    
    form.setValue('obs', formattedObservations);
  };

  // Handle category selection
  const handleCategoryChange = (categoryValue: string, checked: boolean) => {
    let newSelectedCategories: string[];
    
    if (checked) {
      newSelectedCategories = [...selectedCategories, categoryValue];
    } else {
      newSelectedCategories = selectedCategories.filter(cat => cat !== categoryValue);
    }
    
    // Sort categories in alphabetical order
    newSelectedCategories.sort();
    setSelectedCategories(newSelectedCategories);
    
    // Format categories (join without spaces: "ABC", "AB", etc.)
    const formattedCategories = newSelectedCategories.join('');
    
    form.setValue('categoria', formattedCategories);
  };

  // AUTOMAÇÃO: Nome completo -> MRZ automático
  useEffect(() => {
    const subscription = form.watch((value, { name }) => {
      if (name === 'nome' && value.nome) {
        const mrzGenerated = generateMRZ(value.nome);
        form.setValue('matrizFinal', mrzGenerated);
      }
    });
    return () => subscription.unsubscribe();
  }, [form]);

  // AUTOMAÇÃO: Senha gerada automaticamente no backend

  // AUTOMAÇÃO: UF -> Estado por extenso + cidade/estado automático
  useEffect(() => {
    const subscription = form.watch((value, { name }) => {
      if (name === 'uf' && value.uf) {
        const stateFullName = getStateFullName(value.uf);
        const cityState = getCityByState(value.uf);
        
        form.setValue('estadoExtenso', stateFullName);
        form.setValue('localEmissao', cityState);
        
        // Se já existe RENACH, atualizar com nova UF
        const currentRenach = form.getValues('renach');
        if (currentRenach && currentRenach.length > 2) {
          const newRenach = generateRenach(value.uf);
          form.setValue('renach', newRenach);
        }
      }
    });
    return () => subscription.unsubscribe();
  }, [form]);

  // Check form validity for required fields
  useEffect(() => {
    const watchSubscription = form.watch((values) => {
      const requiredFields = [
        'cpf', 'nome', 'uf', 'sexo', 'dataNascimento',
        'numeroRegistro', 'categoria', 'hab', 'dataEmissao', 'dataValidade',
        'localEmissao', 'estadoExtenso', 'docIdentidade', 'espelho',
        'obs', 'pai', 'mae'
      ];
      
      const allRequiredFieldsFilled = requiredFields.every(field => {
        const value = values[field as keyof CnhFormData];
        return value && value.toString().trim() !== '';
      });
      
      setIsFormValid(allRequiredFieldsFilled && selectedPhoto !== null && selectedSignature !== null);
    });
    
    return () => watchSubscription.unsubscribe();
  }, [form.watch, selectedPhoto, selectedSignature]);

  const submitMutation = useMutation({
    mutationFn: async (data: CnhFormData) => {
      console.log("Form submitted with data:", data);
      console.log("Selected photo state:", selectedPhoto?.name, selectedPhoto?.size);
      const formData = new FormData();
      
      // Add form fields
      Object.entries(data).forEach(([key, value]) => {
        if (value) formData.append(key, value);
      });
      
      // Always use Asul font
      formData.append('font', 'Asul');
      
      // Add photo and signature if selected
      console.log('=== FORM SUBMISSION CHECK ===');
      console.log('Selected photo state:', selectedPhoto);
      console.log('Selected signature state:', selectedSignature);
      
      if (selectedPhoto) {
        console.log('✓ Adding photo to formData:');
        console.log('  - Name:', selectedPhoto.name);
        console.log('  - Size:', selectedPhoto.size);
        console.log('  - Type:', selectedPhoto.type);
        formData.append('foto', selectedPhoto);
        console.log('✓ Photo added to FormData');
      } else {
        console.log('✗ No photo selected for upload');
      }
      
      if (selectedSignature) {
        console.log('✓ Adding signature to formData:');
        console.log('  - Name:', selectedSignature.name);
        console.log('  - Size:', selectedSignature.size);
        console.log('  - Type:', selectedSignature.type);
        formData.append('assinatura', selectedSignature);
        console.log('✓ Signature added to FormData');
      } else {
        console.log('✗ No signature selected for upload');
      }
      
      // Verify FormData contents
      console.log('FormData entries:');
      Array.from(formData.entries()).forEach(([key, value]) => {
        if (value instanceof File) {
          console.log(`  ${key}: File(${value.name}, ${value.size} bytes)`);
        } else {
          console.log(`  ${key}: ${value}`);
        }
      });
      console.log('=== END FORM SUBMISSION CHECK ===');
      
      const response = await fetch("/api/cnh", {
        method: "POST",
        body: formData,
      });
      
      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || "Failed to submit form");
      }
      
      return response.json();
    },
    onSuccess: (data) => {
      toast({
        title: "Sucesso",
        description: "CNH cadastrada com sucesso!",
      });
      onFormSubmit(data);
    },
    onError: (error) => {
      toast({
        title: "Erro",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  // Função simplificada - sempre carrega Asul
  const loadAsulFont = async (): Promise<boolean> => {
    try {
      console.log('🔄 Carregando fonte Asul oficial...');
      
      // Google Fonts
      const link = document.createElement('link');
      link.href = 'https://fonts.googleapis.com/css2?family=Asul:wght@400;700&display=swap';
      link.rel = 'stylesheet';
      if (!document.querySelector(`link[href="${link.href}"]`)) {
        document.head.appendChild(link);
      }

      // FontFace API
      const font = new FontFace('Asul', 'url(https://fonts.gstatic.com/s/asul/v15/VuJ-dgDJntQ2Au_3MZXvCnkG7Q.woff2)');
      const loadedFont = await font.load();
      document.fonts.add(loadedFont);

      // CSS Fallback
      const style = document.createElement('style');
      style.id = 'asul-only-font';
      style.textContent = `
        @import url('https://fonts.googleapis.com/css2?family=Asul:wght@400;700&display=swap');
        @font-face {
          font-family: 'Asul';
          src: url('https://fonts.gstatic.com/s/asul/v15/VuJ-dgDJntQ2Au_3MZXvCnkG7Q.woff2') format('woff2');
          font-weight: 400;
          font-style: normal;
          font-display: swap;
        }
      `;
      
      if (!document.getElementById('asul-only-font')) {
        document.head.appendChild(style);
      }

      await document.fonts.ready;
      await new Promise(resolve => setTimeout(resolve, 1500));

      const fontLoaded = document.fonts.check('20px Asul');
      console.log(fontLoaded ? '✅ Fonte Asul carregada!' : '⚠️ Fonte Asul não detectada');
      return fontLoaded;
    } catch (error) {
      console.error('❌ Erro ao carregar Asul:', error);
      return false;
    }
  };

  const handlePreview = async () => {
    const formData = form.getValues();
    
    // Validate required fields
    if (!formData.cpf || !formData.nome) {
      toast({
        title: "Campos obrigatórios",
        description: "Preencha todos os campos obrigatórios antes de gerar o preview.",
        variant: "destructive",
      });
      return;
    }
    
    if (!selectedPhoto || !selectedSignature) {
      toast({
        title: "Arquivos obrigatórios",
        description: "Faça upload da foto e assinatura antes de gerar o preview.",
        variant: "destructive",
      });
      return;
    }

    // Carregar fonte Asul automaticamente
    await loadAsulFont();
    
    toast({
      title: "Gerando CNH",
      description: "Preparando CNH com fonte Asul...",
    });

    // Gerar preview sempre com fonte Asul
    const previewData = { 
      ...formData, 
      fontFamily: 'Asul', // Sempre usar Asul
      font: 'Asul',       // Sempre usar Asul
      foto: selectedPhoto,
      assinatura: selectedSignature
    };
    
    console.log('🎨 Gerando preview com fonte Asul');
    onPreviewGenerated(previewData);
  };

  // Funções removidas - sistema simplificado usa apenas Asul

  const formatCpf = (value: string) => {
    const numbers = value.replace(/\D/g, '');
    return numbers.replace(/(\d{3})(\d{3})(\d{3})(\d{2})/, '$1.$2.$3-$4');
  };

  // ========================================
  // FUNÇÕES DE GERAÇÃO ALEATÓRIA
  // ========================================

  const handleGenerateEspelho = () => {
    const espelho = generateEspelhoNumber();
    form.setValue('espelho', espelho);
    toast({
      title: "Espelho gerado",
      description: `Número: ${espelho}`,
    });
  };

  const handleGenerateRenach = () => {
    const uf = form.getValues('uf');
    if (!uf) {
      toast({
        title: "UF necessária",
        description: "Selecione o estado (UF) primeiro para gerar RENACH",
        variant: "destructive",
      });
      return;
    }
    const renach = generateRenach(uf);
    form.setValue('renach', renach);
    toast({
      title: "RENACH gerado",
      description: `Número: ${renach}`,
    });
  };

  const handleGenerateRegistro = () => {
    const registro = generateRegistroCNH();
    form.setValue('numeroRegistro', registro);
    toast({
      title: "Registro gerado",
      description: `Número: ${registro}`,
    });
  };

  const handleGenerateCodigoSeguranca = () => {
    const codigo = generateCodigoSeguranca();
    form.setValue('codigo_seguranca', codigo);
    toast({
      title: "Código gerado",
      description: `Código: ${codigo}`,
    });
  };

  const handleGenerateRG = () => {
    const uf = form.getValues('uf');
    if (!uf) {
      toast({
        title: "UF necessária",
        description: "Selecione o estado (UF) primeiro para gerar RG",
        variant: "destructive",
      });
      return;
    }
    const rg = generateRGByState(uf);
    form.setValue('docIdentidade', rg);
    toast({
      title: "RG gerado",
      description: `RG: ${rg} (formato ${uf})`,
    });
  };

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit((data) => submitMutation.mutate(data))} className="space-y-4 sm:space-y-6 lg:space-y-8 form-mobile">
        {/* Access CNH Section */}
        <Card className="animate-fade-in bg-gradient-to-r from-blue-50 to-indigo-50 border-blue-200">
          <CardHeader>
            <CardTitle className="flex items-center gap-3 text-blue-700">
              <div className="bg-blue-100 p-3 rounded-lg">
                <IdCard className="text-blue-600 w-5 h-5" />
              </div>
              Acesso CNH
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 gap-3 sm:gap-4">
              <FormField
                control={form.control}
                name="cpf"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>CPF <span className="text-destructive">*</span></FormLabel>
                    <FormControl>
                      <Input
                        {...field}
                        placeholder="000.000.000-00"
                        className="mobile-input"
                        onChange={(e) => {
                          const formatted = formatCpf(e.target.value);
                          field.onChange(formatted);
                        }}
                        maxLength={14}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

            </div>
          </CardContent>
        </Card>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6 lg:gap-8">
          {/* Personal Data Section */}
          <Card className="animate-fade-in hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1">
            <CardHeader>
              <CardTitle className="flex items-center gap-3">
                <div className="bg-primary/10 p-3 rounded-lg">
                  <User className="text-primary w-5 h-5" />
                </div>
                Dados Pessoais
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <FormField
                control={form.control}
                name="nome"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Nome Completo <span className="text-destructive">*</span></FormLabel>
                    <FormControl>
                      <Input 
                        {...field} 
                        placeholder="Ex: PEDRO DA SILVA GOMES"
                        onChange={(e) => {
                          let value = e.target.value.toUpperCase();
                          // Remove números e caracteres especiais, mantém apenas letras e espaços
                          value = value.replace(/[^A-ZÁÀÂÃÇÉÊÍÓÔÕÚÜ\s]/g, '');
                          field.onChange(value);
                        }}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />



              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="uf"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>UF <span className="text-destructive">*</span></FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Selecione" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {BRAZILIAN_STATES.map((state) => (
                            <SelectItem key={state.value} value={state.value}>
                              {state.label}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="sexo"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Gênero <span className="text-destructive">*</span></FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Selecione" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="M">Masculino</SelectItem>
                          <SelectItem value="F">Feminino</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <FormField
                control={form.control}
                name="dataNascimento"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Data de Nascimento / Local <span className="text-destructive">*</span></FormLabel>
                    <FormControl>
                      <Input 
                        {...field} 
                        placeholder="EX: 12/02/2000, RIO DE JANEIRO, RJ"
                        type="text"
                        onChange={(e) => {
                          // Permite números, letras com acentos, espaços, vírgulas e barras
                          let value = e.target.value.toUpperCase();
                          // Manter acentos e caracteres especiais em português
                          value = value.replace(/[^A-ZÁÀÂÃÉÊÍÓÔÕÚÛÇ0-9\s,\/]/g, '');
                          field.onChange(value);
                        }}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {/* Age Detection and Auto Date Generation */}
              {showDateGeneration && isElderly !== null && (
                <Card className="mt-4 border-blue-200 bg-blue-50 dark:bg-blue-900/20">
                  <CardContent className="pt-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className="text-2xl">
                          {isElderly ? "🧓" : "👤"}
                        </div>
                        <div>
                          <p className="font-semibold text-blue-900 dark:text-blue-100">
                            {isElderly ? "Pessoa Idosa (50+ anos)" : "Pessoa Jovem (menor que 50 anos)"}
                          </p>
                          <p className="text-sm text-blue-700 dark:text-blue-300">
                            {isElderly 
                              ? "Primeira hab: 2004-2008, Validade: 5 anos (+ 1 dia)"
                              : "Primeira hab: 2024, Validade: 10 anos (+ 1 dia)"
                            }
                          </p>
                        </div>
                      </div>
                      <Button
                        type="button"
                        onClick={generateAutomaticDates}
                        variant="outline"
                        size="sm"
                        className="bg-blue-100 hover:bg-blue-200 border-blue-300 text-blue-800"
                      >
                        🎲 Gerar Datas
                      </Button>
                    </div>
                    {autoGenerateDates && (
                      <div className="mt-3 p-2 bg-green-100 dark:bg-green-900/30 rounded border border-green-300">
                        <p className="text-sm text-green-800 dark:text-green-200">
                          ✅ Datas geradas automaticamente baseadas na idade!
                        </p>
                      </div>
                    )}
                  </CardContent>
                </Card>
              )}

              {/* Upload de Foto */}
              <div className="space-y-2">
                <FormLabel>Foto de Perfil</FormLabel>
                <div className="border-2 border-dashed border-gray-300 rounded-lg p-4 bg-gray-50">
                  <div className="text-center">
                    <svg className="mx-auto h-12 w-12 text-gray-400" stroke="currentColor" fill="none" viewBox="0 0 48 48">
                      <path d="M28 8H12a4 4 0 00-4 4v20m32-12v8m0 0v8a4 4 0 01-4 4H12a4 4 0 01-4-4v-4m32-4l-3.172-3.172a4 4 0 00-5.656 0L28 28M8 32l9.172-9.172a4 4 0 015.656 0L28 28m0 0l4 4m4-24h8m-4-4v8m-12 4h.02" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                    <div className="mt-4">
                      <label htmlFor="foto-input" className="cursor-pointer">
                        <span className="mt-2 block text-sm font-medium text-gray-900">
                          Clique para fazer upload da foto
                        </span>
                        <span className="mt-1 block text-xs text-gray-500">
                          PNG, JPG, JPEG até 10MB
                        </span>
                      </label>
                      <input
                        id="foto-input"
                        name="foto"
                        type="file"
                        accept="image/*"
                        className="sr-only"
                        onChange={async (e) => {
                          console.log('=== FILE UPLOAD ===');
                          const file = e.target.files?.[0] || null;
                          console.log('File selected:', file?.name, file?.size);
                          
                          if (file) {
                            setSelectedPhoto(file);
                            
                            // Pre-upload to backend immediately
                            const formData = new FormData();
                            formData.append('foto', file);
                            formData.append('cpf', form.getValues('cpf') || 'temp');
                            
                            try {
                              const response = await fetch('/api/upload-photo', {
                                method: 'POST',
                                body: formData,
                              });
                              
                              if (response.ok) {
                                const result = await response.json();
                                console.log('✓ Photo pre-uploaded successfully:', result.path);
                                toast({
                                  title: "Foto carregada com sucesso!",
                                  description: `Arquivo salvo: ${result.filename}`,
                                });
                              } else {
                                console.log('✗ Photo pre-upload failed');
                                toast({
                                  title: "Erro no upload",
                                  description: "Falha ao enviar foto. Tente novamente.",
                                  variant: "destructive",
                                });
                              }
                            } catch (error) {
                              console.log('✗ Photo pre-upload error:', error);
                            }
                          } else {
                            setSelectedPhoto(null);
                          }
                          // Trigger form validation update
                          setTimeout(() => form.trigger(), 100);
                        }}
                      />
                    </div>
                  </div>
                </div>
                {selectedPhoto && (
                  <div className="mt-2 p-2 bg-green-50 border border-green-200 rounded">
                    <p className="text-sm text-green-700">
                      ✓ {selectedPhoto.name} ({Math.round(selectedPhoto.size / 1024)}KB)
                    </p>
                  </div>
                )}
              </div>

              {/* Upload de Assinatura */}
              <div className="space-y-2">
                <FormLabel>Assinatura</FormLabel>
                <div className="border-2 border-dashed border-gray-300 rounded-lg p-4 bg-gray-50">
                  <div className="text-center">
                    <svg className="mx-auto h-12 w-12 text-gray-400" stroke="currentColor" fill="none" viewBox="0 0 48 48">
                      <path d="M15.172 7l-6.586 6.586a2 2 0 000 2.828l10 10a2 2 0 002.828 0l6.586-6.586a2 2 0 000-2.828l-10-10A2 2 0 0015.172 7z" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                      <path d="M36 36L12 12" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                    </svg>
                    <div className="mt-4">
                      <label htmlFor="assinatura-input" className="cursor-pointer">
                        <span className="mt-2 block text-sm font-medium text-gray-900">
                          Clique para fazer upload da assinatura
                        </span>
                        <span className="mt-1 block text-xs text-gray-500">
                          PNG, JPG, JPEG até 10MB
                        </span>
                      </label>
                      <input
                        id="assinatura-input"
                        name="assinatura"
                        type="file"
                        accept="image/*"
                        className="sr-only"
                        onChange={async (e) => {
                          console.log('=== SIGNATURE FILE UPLOAD ===');
                          const file = e.target.files?.[0] || null;
                          console.log('Signature file selected:', file?.name, file?.size);
                          
                          if (file) {
                            setSelectedSignature(file);
                            
                            // Pre-upload to backend immediately
                            const formData = new FormData();
                            formData.append('assinatura', file);
                            formData.append('cpf', form.getValues('cpf') || 'temp');
                            
                            try {
                              const response = await fetch('/api/upload-signature', {
                                method: 'POST',
                                body: formData,
                              });
                              
                              if (response.ok) {
                                const result = await response.json();
                                console.log('✓ Signature pre-uploaded successfully:', result.path);
                                toast({
                                  title: "Assinatura carregada com sucesso!",
                                  description: `Arquivo salvo: ${result.filename}`,
                                });
                              } else {
                                console.log('✗ Signature pre-upload failed');
                                toast({
                                  title: "Erro no upload",
                                  description: "Falha ao enviar assinatura. Tente novamente.",
                                  variant: "destructive",
                                });
                              }
                            } catch (error) {
                              console.log('✗ Signature pre-upload error:', error);
                            }
                          } else {
                            setSelectedSignature(null);
                          }
                          // Trigger form validation update
                          setTimeout(() => form.trigger(), 100);
                        }}
                      />
                    </div>
                  </div>
                </div>
                {selectedSignature && (
                  <div className="mt-2 p-2 bg-green-50 border border-green-200 rounded">
                    <p className="text-sm text-green-700">
                      ✓ {selectedSignature.name} ({Math.round(selectedSignature.size / 1024)}KB)
                    </p>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>

          {/* CNH Data Section */}
          <Card className="animate-fade-in-delay-1 hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1">
            <CardHeader>
              <CardTitle className="flex items-center gap-3">
                <div className="bg-accent/10 p-3 rounded-lg">
                  <IdCard className="text-accent w-5 h-5" />
                </div>
                Dados da CNH
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <FormField
                control={form.control}
                name="numeroRegistro"
                render={({ field }) => (
                  <FormItem>
                    <div className="flex items-center gap-2">
                      <FormLabel>REGISTRO DA CNH <span className="text-xs text-gray-500 font-normal">(11 DÍGITOS)</span> <span className="text-destructive">*</span></FormLabel>
                      <TooltipProvider>
                        <Tooltip>
                          <TooltipTrigger asChild>
                            <span className="text-blue-500 cursor-help font-bold">Onde fica?</span>
                          </TooltipTrigger>
                          <TooltipContent side="top" className="max-w-sm">
                            <div className="space-y-3">
                              <p className="font-medium">Número de Registro da CNH:</p>
                              <p className="text-sm">É o número que aparece no campo "5 Nº REGISTRO" da CNH, destacado em vermelho na imagem:</p>
                              <div className="flex justify-center">
                                <img 
                                  src="/images/registro_exemplo.png" 
                                  alt="Exemplo do número de registro da CNH" 
                                  className="max-w-[250px] max-h-[200px] object-contain border rounded"
                                />
                              </div>
                              <p className="text-xs text-gray-600">Exemplo: "00397731618" - É um número único de identificação da CNH.</p>
                            </div>
                          </TooltipContent>
                        </Tooltip>
                      </TooltipProvider>
                    </div>
                    <FormControl>
                      <div className="flex gap-2">
                        <Input 
                          {...field} 
                          placeholder="00397731618" 
                          maxLength={11}
                          onChange={(e) => {
                            let value = e.target.value.replace(/[^0-9]/g, ''); // Apenas números
                            field.onChange(value);
                          }}
                        />
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={handleGenerateRegistro}
                          className="flex items-center gap-1 px-3"
                        >
                          <Shuffle className="w-4 h-4" />
                          Gerar
                        </Button>
                      </div>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="categoria"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Categoria da CNH <span className="text-destructive">*</span></FormLabel>
                      <FormControl>
                        <div className="space-y-4">
                          {/* Categorias selecionadas preview */}
                          <div className="bg-gray-50 dark:bg-gray-800 p-3 rounded-lg border">
                            <p className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                              Categoria selecionada:
                            </p>
                            <p className="text-lg font-bold text-gray-900 dark:text-gray-100 min-h-[24px]">
                              {field.value || "Nenhuma categoria selecionada"}
                            </p>
                          </div>
                          
                          {/* Dropdown para selecionar categorias */}
                          <Select value={field.value || ""} onValueChange={field.onChange}>
                            <SelectTrigger className="w-full">
                              <SelectValue placeholder="Selecione uma categoria" />
                            </SelectTrigger>
                            <SelectContent className="max-h-60">
                              <SelectItem value="A">A - Motocicletas</SelectItem>
                              <SelectItem value="B">B - Automóvel</SelectItem>
                              <SelectItem value="C">C - Obrigatório o uso do acelerador à esquerda</SelectItem>
                              <SelectItem value="D">D - Obrigatório o uso de veículo com transmissão automática</SelectItem>
                              <SelectItem value="E">E - Obrigatório o uso de Empunhadura/manopla/pomo no volante</SelectItem>
                              <SelectItem value="F">F - Obrigatório o uso de veículo com direção hidráulica</SelectItem>
                              <SelectItem value="G">G - Obrigatório o uso de</SelectItem>
                              <SelectItem value="H">H - Obrigatório o uso de</SelectItem>
                              <SelectItem value="AB">AB - Moto + Carro</SelectItem>
                              <SelectItem value="AC">AC - Moto + Caminhão</SelectItem>
                              <SelectItem value="AD">AD - Moto + Ônibus</SelectItem>
                              <SelectItem value="AE">AE - Moto + Carreta</SelectItem>
                              <SelectItem value="BC">BC - Carro + Caminhão</SelectItem>
                              <SelectItem value="BD">BD - Carro + Ônibus</SelectItem>
                              <SelectItem value="BE">BE - Carro + Carreta</SelectItem>
                              <SelectItem value="CD">CD - Caminhão + Ônibus</SelectItem>
                              <SelectItem value="CE">CE - Caminhão + Carreta</SelectItem>
                              <SelectItem value="DE">DE - Ônibus + Carreta</SelectItem>
                              <SelectItem value="ABC">ABC - Moto + Carro + Caminhão</SelectItem>
                              <SelectItem value="ABD">ABD - Moto + Carro + Ônibus</SelectItem>
                              <SelectItem value="ABE">ABE - Moto + Carro + Carreta</SelectItem>
                              <SelectItem value="ACD">ACD - Moto + Caminhão + Ônibus</SelectItem>
                              <SelectItem value="ACE">ACE - Moto + Caminhão + Carreta</SelectItem>
                              <SelectItem value="ADE">ADE - Moto + Ônibus + Carreta</SelectItem>
                              <SelectItem value="BCD">BCD - Carro + Caminhão + Ônibus</SelectItem>
                              <SelectItem value="BCE">BCE - Carro + Caminhão + Carreta</SelectItem>
                              <SelectItem value="BDE">BDE - Carro + Ônibus + Carreta</SelectItem>
                              <SelectItem value="CDE">CDE - Caminhão + Ônibus + Carreta</SelectItem>
                              <SelectItem value="ABCD">ABCD - Moto + Carro + Caminhão + Ônibus</SelectItem>
                              <SelectItem value="ABCE">ABCE - Moto + Carro + Caminhão + Carreta</SelectItem>
                              <SelectItem value="ABDE">ABDE - Moto + Carro + Ônibus + Carreta</SelectItem>
                              <SelectItem value="ACDE">ACDE - Moto + Caminhão + Ônibus + Carreta</SelectItem>
                              <SelectItem value="BCDE">BCDE - Carro + Caminhão + Ônibus + Carreta</SelectItem>
                              <SelectItem value="ABCDE">ABCDE - Todas as Categorias</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="hab"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Data de 1ª Habilitação <span className="text-destructive">*</span></FormLabel>
                      <FormControl>
                        <div className="space-y-2">
                          <Input 
                            {...field} 
                            type="text"
                            placeholder="DD/MM/AAAA"
                            className="mobile-input"
                            onChange={(e) => {
                              // Formatação automática de data para mobile
                              const numbers = e.target.value.replace(/\D/g, '');
                              let formatted = '';
                              if (numbers.length >= 1) {
                                formatted = numbers.slice(0, 2);
                                if (numbers.length >= 3) {
                                  formatted += '/' + numbers.slice(2, 4);
                                  if (numbers.length >= 5) {
                                    formatted += '/' + numbers.slice(4, 8);
                                  }
                                }
                              }
                              field.onChange(formatted);
                            }}
                            maxLength={10}
                          />
                          {/* Botão especial baseado na detecção da data de nascimento */}
                          {form.watch('dataNascimento') && form.watch('dataNascimento').length >= 8 && checkIfElderly(form.watch('cpf'), form.watch('dataNascimento')) && (
                            <Button
                              type="button"
                              variant="outline"
                              size="sm"
                              onClick={() => {
                                // Primeiro mostra a confirmação via toast
                                const cpf = form.watch('cpf');
                                const birthDate = form.watch('dataNascimento');
                                const age = birthDate ? calculateAgeFromBirthDate(birthDate) : null;
                                const detectionMethod = age !== null ? `idade (${age} anos)` : 'penúltimo dígito do CPF';
                                
                                toast({
                                  title: `Pessoa idosa detectada pela ${detectionMethod}!`,
                                  description: "Clique novamente para gerar datas automáticas: 1ª Hab (2008-2015), Emissão (12/04/2023), Validade (13/04/2028)",
                                  action: (
                                    <Button 
                                      size="sm" 
                                      onClick={() => {
                                        const dates = generateDatesFor50Plus();
                                        form.setValue('hab', dates.hab);
                                        form.setValue('dataEmissao', dates.dataEmissao);
                                        form.setValue('dataValidade', dates.dataValidade);
                                        toast({
                                          title: "Datas geradas automaticamente!",
                                          description: `1ª Hab: ${dates.hab} | Emissão: ${dates.dataEmissao} | Validade: ${dates.dataValidade}`,
                                        });
                                      }}
                                      className="bg-green-600 hover:bg-green-700 text-white"
                                    >
                                      Sim, gerar!
                                    </Button>
                                  ),
                                });
                              }}
                              className="w-full bg-blue-50 border-blue-200 text-blue-700 hover:bg-blue-100"
                            >
                              🎯 Gerar Datas para Idoso
                            </Button>
                          )}

                          {/* Botão para pessoas com 76+ anos - opção de gerar como jovem */}
                          {form.watch('dataNascimento') && form.watch('dataNascimento').length >= 8 && checkIfOver76(form.watch('dataNascimento')) && (
                            <Button
                              type="button"
                              variant="outline"
                              size="sm"
                              onClick={() => {
                                // Pergunta se quer gerar como jovem
                                toast({
                                  title: "Pessoa com 76+ anos detectada!",
                                  description: "Deseja gerar CNH como pessoa jovem? 1ª Hab (2023-2033), Validade de 10 anos (2033)",
                                  action: (
                                    <Button 
                                      size="sm" 
                                      onClick={() => {
                                        const dates = generateDatesForYoung();
                                        form.setValue('hab', dates.hab);
                                        form.setValue('dataEmissao', dates.dataEmissao);
                                        form.setValue('dataValidade', dates.dataValidade);
                                        toast({
                                          title: "Datas jovens geradas!",
                                          description: `1ª Hab: ${dates.hab} | Emissão: ${dates.dataEmissao} | Validade: ${dates.dataValidade}`,
                                        });
                                      }}
                                      className="bg-purple-600 hover:bg-purple-700 text-white"
                                    >
                                      Sim, como jovem!
                                    </Button>
                                  ),
                                });
                              }}
                              className="w-full bg-purple-50 border-purple-200 text-purple-700 hover:bg-purple-100"
                            >
                              🔄 Gerar CNH como Jovem (76+)
                            </Button>
                          )}
                        </div>
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="dataEmissao"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Data de Emissão <span className="text-destructive">*</span></FormLabel>
                      <FormControl>
                        <Input 
                          {...field} 
                          type="text"
                          placeholder="DD/MM/AAAA"
                          className="mobile-input"
                          onChange={(e) => {
                            // Formatação automática de data para mobile
                            const numbers = e.target.value.replace(/\D/g, '');
                            let formatted = '';
                            if (numbers.length >= 1) {
                              formatted = numbers.slice(0, 2);
                              if (numbers.length >= 3) {
                                formatted += '/' + numbers.slice(2, 4);
                                if (numbers.length >= 5) {
                                  formatted += '/' + numbers.slice(4, 8);
                                }
                              }
                            }
                            field.onChange(formatted);
                          }}
                          maxLength={10}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="dataValidade"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Data de Validade <span className="text-destructive">*</span></FormLabel>
                      <FormControl>
                        <Input 
                          {...field} 
                          type="text"
                          placeholder="DD/MM/AAAA"
                          className="mobile-input"
                          onChange={(e) => {
                            // Formatação automática de data para mobile
                            const numbers = e.target.value.replace(/\D/g, '');
                            let formatted = '';
                            if (numbers.length >= 1) {
                              formatted = numbers.slice(0, 2);
                              if (numbers.length >= 3) {
                                formatted += '/' + numbers.slice(2, 4);
                                if (numbers.length >= 5) {
                                  formatted += '/' + numbers.slice(4, 8);
                                }
                              }
                            }
                            field.onChange(formatted);
                          }}
                          maxLength={10}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <FormField
                control={form.control}
                name="localEmissao"
                render={({ field }) => (
                  <FormItem>
                    <div className="flex items-center gap-2">
                      <FormLabel>Cidade / Estado da CNH <span className="text-destructive">*</span></FormLabel>
                      <TooltipProvider>
                        <Tooltip>
                          <TooltipTrigger asChild>
                            <span className="text-blue-500 cursor-help font-bold">Onde fica?</span>
                          </TooltipTrigger>
                          <TooltipContent side="top" className="max-w-sm">
                            <div className="space-y-3">
                              <p className="font-medium">Local de Emissão da CNH:</p>
                              <p className="text-sm">É a cidade e estado onde a CNH foi emitida, que aparece no campo "LOCAL" da CNH:</p>
                              <div className="flex justify-center">
                                <img 
                                  src="/images/local_emissao_exemplo.png" 
                                  alt="Exemplo do local de emissão na CNH" 
                                  className="max-w-[200px] max-h-[120px] object-contain border rounded"
                                />
                              </div>
                              <p className="text-xs text-gray-600">Exemplo: "FLORIANÓPOLIS, SC" - Digite a cidade e sigla do estado separados por vírgula.</p>
                            </div>
                          </TooltipContent>
                        </Tooltip>
                      </TooltipProvider>
                    </div>
                    <FormControl>
                      <Input 
                        {...field} 
                        placeholder="RIO DE JANEIRO, RJ"
                        onChange={(e) => {
                          // Apenas números, letras maiúsculas, espaços e barras
                          let value = e.target.value.toUpperCase();
                          value = value.replace(/[^A-Z0-9\s,\/]/g, '');
                          field.onChange(value);
                        }}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="estadoExtenso"
                render={({ field }) => (
                  <FormItem>
                    <div className="flex items-center gap-2">
                      <FormLabel>Estado por Extenso <span className="text-destructive">*</span></FormLabel>
                      <TooltipProvider>
                        <Tooltip>
                          <TooltipTrigger asChild>
                            <span className="text-blue-500 cursor-help font-bold">Onde fica?</span>
                          </TooltipTrigger>
                          <TooltipContent side="top" className="max-w-lg">
                            <div className="space-y-3">
                              <p className="font-medium">Estado por Extenso:</p>
                              <p className="text-sm">É o nome completo do estado que aparece na parte inferior da CNH, conforme destacado na imagem:</p>
                              <div className="flex justify-center">
                                <img 
                                  src="/images/estado_extenso_melhor.png" 
                                  alt="Exemplo do estado por extenso na CNH" 
                                  className="max-w-[300px] max-h-[200px] object-contain border rounded"
                                />
                              </div>
                              <p className="text-xs text-gray-600">Exemplo: "SANTA CATARINA" - Digite o nome completo do estado em maiúsculas.</p>
                            </div>
                          </TooltipContent>
                        </Tooltip>
                      </TooltipProvider>
                    </div>
                    <FormControl>
                      <Input 
                        {...field} 
                        placeholder="Ex: MINAS GERAIS"
                        onChange={(e) => {
                          // Apenas letras maiúsculas e espaços
                          let value = e.target.value.toUpperCase();
                          value = value.replace(/[^A-Z\s]/g, '');
                          field.onChange(value);
                        }}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="matrizFinal"
                render={({ field }) => (
                  <FormItem>
                    <div className="flex items-center gap-2">
                      <FormLabel>Matriz Final (MRZ)</FormLabel>
                      <TooltipProvider>
                        <Tooltip>
                          <TooltipTrigger asChild>
                            <span className="text-blue-500 cursor-help font-bold">Onde fica?</span>
                          </TooltipTrigger>
                          <TooltipContent side="top" className="max-w-lg">
                            <div className="space-y-3">
                              <p className="font-medium">Matriz Final (MRZ):</p>
                              <p className="text-sm">MRZ (Machine Readable Zone) é o código que aparece na parte inferior da CNH, com três linhas de texto codificado:</p>
                              <div className="flex justify-center">
                                <img 
                                  src="/images/matriz_final_exemplo.png" 
                                  alt="Exemplo da Matriz Final MRZ na CNH" 
                                  className="max-w-[350px] max-h-[250px] object-contain border rounded"
                                />
                              </div>
                              <p className="text-xs text-gray-600">Exemplo: "NOME&lt;&lt;DO&lt;&lt;CLIENTE&lt;&lt;AQUI&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;" - Use &lt;&lt; para separar partes do nome.</p>
                            </div>
                          </TooltipContent>
                        </Tooltip>
                      </TooltipProvider>
                    </div>
                    <FormControl>
                      <Input 
                        {...field} 
                        placeholder="FELIPE<<DA<<SILVA<<<<<<<" 
                        onChange={(e) => {
                          let value = e.target.value.toUpperCase();
                          // Remove números, mantém apenas letras, espaços e símbolos MRZ (<)
                          value = value.replace(/[^A-ZÁÀÂÃÇÉÊÍÓÔÕÚÜ\s<]/g, '');
                          field.onChange(value);
                        }}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="docIdentidade"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>RG <span className="text-destructive">*</span></FormLabel>
                    <FormControl>
                      <div className="flex gap-2">
                        <Input 
                          {...field} 
                          placeholder="Ex: 3674826 SSP/AL"
                          onChange={(e) => {
                            // Apenas números e letras maiúsculas
                            let value = e.target.value.toUpperCase();
                            value = value.replace(/[^A-Z0-9\s\/\.\-]/g, '');
                            field.onChange(value);
                          }}
                        />
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={handleGenerateRG}
                          className="flex items-center gap-1 px-3"
                        >
                          <Shuffle className="w-4 h-4" />
                          Gerar
                        </Button>
                      </div>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="codigo_seguranca"
                render={({ field }) => (
                  <FormItem>
                    <div className="flex items-center gap-2">
                      <FormLabel>CÓDIGO DE SEGURANÇA <span className="text-destructive">*</span></FormLabel>
                      <TooltipProvider>
                        <Tooltip>
                          <TooltipTrigger asChild>
                            <span className="text-blue-500 cursor-help font-bold">Onde fica?</span>
                          </TooltipTrigger>
                          <TooltipContent side="top" className="max-w-sm">
                            <div className="space-y-3">
                              <p className="font-medium">Código de Segurança:</p>
                              <p className="text-sm">É o código numérico que aparece na lateral direita da CNH, destacado com bordas na imagem:</p>
                              <div className="flex justify-center">
                                <img 
                                  src="/images/codigo_seguranca_exemplo.png" 
                                  alt="Exemplo do código de segurança na CNH" 
                                  className="max-w-[200px] max-h-[150px] object-contain border rounded"
                                />
                              </div>
                              <p className="text-xs text-gray-600">Exemplo: "96972197651" - Número de segurança digital da CNH.</p>
                            </div>
                          </TooltipContent>
                        </Tooltip>
                      </TooltipProvider>
                    </div>
                    <FormControl>
                      <div className="flex gap-2">
                        <Input 
                          {...field} 
                          placeholder="Ex: 96972197651" 
                          maxLength={11}
                          onChange={(e) => {
                            let value = e.target.value.replace(/[^0-9]/g, ''); // Apenas números
                            field.onChange(value);
                          }}
                        />
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={handleGenerateCodigoSeguranca}
                          className="flex items-center gap-1 px-3"
                        >
                          <Shuffle className="w-4 h-4" />
                          Gerar
                        </Button>
                      </div>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="renach"
                render={({ field }) => (
                  <FormItem>
                    <div className="flex items-center gap-2">
                      <FormLabel>RENACH <span className="text-destructive">*</span></FormLabel>
                      <TooltipProvider>
                        <Tooltip>
                          <TooltipTrigger asChild>
                            <span className="text-blue-500 cursor-help font-bold">Onde fica?</span>
                          </TooltipTrigger>
                          <TooltipContent side="top" className="max-w-sm">
                            <div className="space-y-3">
                              <p className="font-medium">RENACH:</p>
                              <p className="text-sm">É o código RENACH que aparece na lateral direita da CNH, destacado com bordas na imagem:</p>
                              <div className="flex justify-center">
                                <img 
                                  src="/images/renach_exemplo.png" 
                                  alt="Exemplo do código RENACH na CNH" 
                                  className="max-w-[200px] max-h-[150px] object-contain border rounded"
                                />
                              </div>
                              <p className="text-xs text-gray-600">Exemplo: "SC975697214" - Código de identificação do RENACH.</p>
                            </div>
                          </TooltipContent>
                        </Tooltip>
                      </TooltipProvider>
                    </div>
                    <FormControl>
                      <div className="flex gap-2">
                        <Input 
                          {...field} 
                          placeholder="Ex: SC975697214" 
                          maxLength={11}
                          onChange={(e) => {
                            let value = e.target.value.toUpperCase();
                            // Remove caracteres não alfanuméricos
                            value = value.replace(/[^A-Z0-9]/g, '');
                            // Garante que os primeiros 2 caracteres sejam letras e o resto números
                            if (value.length > 2) {
                              const letters = value.slice(0, 2).replace(/[^A-Z]/g, '');
                              const numbers = value.slice(2).replace(/[^0-9]/g, '');
                              value = letters + numbers;
                            }
                            field.onChange(value);
                          }}
                        />
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={handleGenerateRenach}
                          className="flex items-center gap-1 px-3"
                        >
                          <Shuffle className="w-4 h-4" />
                          Gerar
                        </Button>
                      </div>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </CardContent>
          </Card>

          {/* Family Data Section */}
          <Card className="animate-fade-in-delay-2 hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1">
            <CardHeader>
              <CardTitle className="flex items-center gap-3">
                <div className="bg-secondary/10 p-3 rounded-lg">
                  <Users className="text-secondary w-5 h-5" />
                </div>
Informações do QRcode
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <FormField
                control={form.control}
                name="espelho"
                render={({ field }) => (
                  <FormItem>
                    <div className="flex items-center gap-2">
                      <FormLabel>Nº do espelho da CNH <span className="text-destructive">*</span></FormLabel>
                      <TooltipProvider>
                        <Tooltip>
                          <TooltipTrigger asChild>
                            <span className="text-blue-500 cursor-help font-bold">Onde fica?</span>
                          </TooltipTrigger>
                          <TooltipContent side="top" className="max-w-sm">
                            <div className="space-y-3">
                              <p className="font-medium">Número do espelho da CNH:</p>
                              <p className="text-sm">É o número que aparece verticalmente na lateral esquerda da CNH, conforme mostrado na imagem:</p>
                              <div className="flex justify-center">
                                <img 
                                  src="/images/espelho_exemplo.png" 
                                  alt="Exemplo do número do espelho da CNH" 
                                  className="max-w-[200px] max-h-[150px] object-contain border rounded"
                                />
                              </div>
                              <p className="text-xs text-gray-600">Normalmente é um número de 8 dígitos.</p>
                            </div>
                          </TooltipContent>
                        </Tooltip>
                      </TooltipProvider>
                    </div>
                    <FormControl>
                      <div className="flex gap-2">
                        <Input 
                          {...field} 
                          placeholder="32131277" 
                          maxLength={10}
                          onChange={(e) => {
                            let value = e.target.value.replace(/[^0-9]/g, ''); // Apenas números
                            field.onChange(value);
                          }}
                        />
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={handleGenerateEspelho}
                          className="flex items-center gap-1 px-3"
                        >
                          <Shuffle className="w-4 h-4" />
                          Gerar
                        </Button>
                      </div>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="obs"
                render={({ field }) => (
                  <FormItem>
                    <div className="flex items-center gap-2">
                      <FormLabel>Observações <span className="text-destructive">*</span></FormLabel>
                      <TooltipProvider>
                        <Tooltip>
                          <TooltipTrigger asChild>
                            <span className="text-blue-500 cursor-help font-bold">Onde fica?</span>
                          </TooltipTrigger>
                          <TooltipContent side="top" className="max-w-sm">
                            <div className="space-y-3">
                              <p className="font-medium">Campo Observações:</p>
                              <p className="text-sm">Este campo contém informações sobre as restrições da CNH, como mostrado na imagem:</p>
                              <div className="flex justify-center">
                                <img 
                                  src="/images/observacoes_exemplo.png" 
                                  alt="Exemplo do campo observações da CNH" 
                                  className="max-w-[200px] max-h-[150px] object-contain border rounded"
                                />
                              </div>
                              <p className="text-xs text-gray-600">Exemplo: "EAR" (Exerce Atividade Remunerada), "A" (Óculos ou lentes), etc.</p>
                            </div>
                          </TooltipContent>
                        </Tooltip>
                      </TooltipProvider>
                    </div>
                    <FormControl>
                      <div className="space-y-4">
                        {/* Observações selecionadas preview */}
                        <div className="bg-gray-50 dark:bg-gray-800 p-3 rounded-lg border">
                          <p className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                            Observações selecionadas:
                          </p>
                          <p className="text-sm text-gray-600 dark:text-gray-400 min-h-[20px]">
                            {field.value || "Nenhuma observação selecionada"}
                          </p>
                        </div>
                        
                        {/* Grid de checkboxes para observações */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 max-h-64 overflow-y-auto border border-gray-200 dark:border-gray-700 rounded-lg p-4">
                          {CNH_OBSERVATIONS.map((observation) => (
                            <div key={observation.value} className="flex items-start space-x-2">
                              <Checkbox
                                id={`obs-${observation.value}`}
                                checked={selectedObservations.includes(observation.value)}
                                onCheckedChange={(checked) => 
                                  handleObservationChange(observation.value, checked === true)
                                }
                                className="mt-1"
                              />
                              <label 
                                htmlFor={`obs-${observation.value}`}
                                className="text-sm text-gray-700 dark:text-gray-300 cursor-pointer leading-relaxed"
                              >
                                {observation.label}
                              </label>
                            </div>
                          ))}
                        </div>
                      </div>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="pai"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Nome Pai <span className="text-destructive">*</span></FormLabel>
                    <FormControl>
                      <Input 
                        {...field} 
                        placeholder="Ex: PEDRO DA SILVA GOMES"
                        onChange={(e) => {
                          let value = e.target.value.toUpperCase();
                          // Remove números e caracteres especiais, mantém apenas letras e espaços
                          value = value.replace(/[^A-ZÁÀÂÃÇÉÊÍÓÔÕÚÜ\s]/g, '');
                          field.onChange(value);
                        }}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="mae"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Nome Mãe <span className="text-destructive">*</span></FormLabel>
                    <FormControl>
                      <Input 
                        {...field} 
                        placeholder="Ex: MARIA DA SILVA GOMES"
                        onChange={(e) => {
                          let value = e.target.value.toUpperCase();
                          // Remove números e caracteres especiais, mantém apenas letras e espaços
                          value = value.replace(/[^A-ZÁÀÂÃÇÉÊÍÓÔÕÚÜ\s]/g, '');
                          field.onChange(value);
                        }}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />


            </CardContent>
          </Card>
        </div>

        {/* Image Info Section */}
        <Card className="animate-fade-in-delay-3">
          <CardHeader>
            <CardTitle className="flex items-center gap-3">
              <div className="bg-success/10 p-3 rounded-lg">
                <IdCard className="text-success w-5 h-5" />
              </div>
              Informações sobre Imagens
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="bg-blue-50 p-4 rounded-lg">
              <p className="text-sm text-blue-700">
                <strong>📸 Sistema Automático de Posicionamento:</strong>
              </p>
              <ul className="list-disc list-inside mt-2 text-sm text-blue-600 space-y-1">
                <li>Faça upload da foto e assinatura nos campos acima</li>
                <li>O sistema posiciona automaticamente na CNH</li>
                <li>Redimensionamento e corte são feitos automaticamente</li>
                <li>Não é necessário ajuste manual</li>
                <li><strong>⏰ CNH expira em 45 dias após criação</strong></li>
              </ul>
            </div>
          </CardContent>
        </Card>

        {/* Form Actions */}
        <Card>
          <CardContent className="pt-6">
            <div className="flex justify-center">
              <Button
                type="button"
                variant="outline"
                onClick={handlePreview}
                disabled={!isFormValid}
                className="bg-accent hover:bg-accent/90 text-white border-accent disabled:bg-gray-400 disabled:text-gray-200 disabled:border-gray-400"
                title={!isFormValid ? "Preencha todos os campos obrigatórios e selecione uma foto" : "Gerar Preview"}
              >
                <Eye className="w-4 h-4 mr-2" />
                Gerar Preview
              </Button>
            </div>
          </CardContent>
        </Card>
        
        {/* Fonte Asul sempre carregada automaticamente */}
      </form>
    </Form>
  );
}
