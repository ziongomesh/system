import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useMutation, useQueryClient, useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { ArrowLeft, User, Copy, Smartphone, CreditCard, Upload, Camera, FileImage, Shield } from "lucide-react";
import { playSuccessSound, initAudio } from "@/utils/audioUtils";

// Schema de validação para RG Digital
const rgDigitalSchema = z.object({
  nomeCompleto: z.string().min(1, "Nome completo é obrigatório").max(100, "Nome muito longo"),
  nomeSocial: z.string().max(100, "Nome social muito longo").optional(),
  cpf: z.string()
    .min(1, "CPF é obrigatório")
    .refine((cpf) => {
      const digits = cpf.replace(/\D/g, '');
      return digits.length === 11;
    }, "CPF deve ter 11 dígitos"),
  dataNascimento: z.string().min(1, "Data de nascimento é obrigatória"),
  naturalidade: z.string().min(1, "Naturalidade é obrigatória").max(100, "Naturalidade muito longa"),
  genero: z.enum(["MASCULINO", "FEMININO"], {
    errorMap: () => ({ message: "Selecione um gênero válido" })
  }),
  nacionalidade: z.string().default("BRA"),
  validade: z.string().min(1, "Data de validade é obrigatória"),
  uf: z.enum([
    "AC", "AL", "AP", "AM", "BA", "CE", "DF", "ES", "GO", 
    "MA", "MT", "MS", "MG", "PA", "PB", "PR", "PE", "PI", 
    "RJ", "RN", "RS", "RO", "RR", "SC", "SP", "SE", "TO"
  ], {
    errorMap: () => ({ message: "Selecione um estado válido" })
  }),
  dataEmissao: z.string().min(1, "Data de emissão é obrigatória"),
  local: z.string().min(1, "Local de emissão é obrigatório").max(100, "Local muito longo"),
  orgaoExpedidor: z.string().min(1, "Órgão expedidor é obrigatório").max(50, "Órgão expedidor muito longo"),
  pai: z.string().max(100, "Nome do pai muito longo").optional(),
  mae: z.string().max(100, "Nome da mãe muito longo").optional(),
});

type RgDigitalForm = z.infer<typeof rgDigitalSchema>;

// Estados brasileiros
const estados = [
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

// Função para formatar CPF
const formatCPF = (value: string) => {
  const digits = value.replace(/\D/g, "");
  return digits.replace(/(\d{3})(\d{3})(\d{3})(\d{2})/, "$1.$2.$3-$4");
};

// Função para formatar data
const formatDate = (value: string) => {
  const digits = value.replace(/\D/g, "");
  return digits.replace(/(\d{2})(\d{2})(\d{4})/, "$1/$2/$3");
};

// Função para converter texto para maiúsculas, preservando acentos
const toUpperCaseWithAccents = (text: string) => {
  return text.toUpperCase();
};

// Função para gerar senha aleatória de 8 dígitos
const generatePassword = () => {
  return Math.floor(10000000 + Math.random() * 90000000).toString();
};

export default function RgDigital() {
  const [, setLocation] = useLocation();
  const [showSuccessDialog, setShowSuccessDialog] = useState(false);
  const [rgInfo, setRgInfo] = useState<{cpf: string, senha: string} | null>(null);
  const [uploadedPhoto, setUploadedPhoto] = useState<File | null>(null);
  const [uploadedSignature, setUploadedSignature] = useState<File | null>(null);
  const [photoPreview, setPhotoPreview] = useState<string | null>(null);
  const [signaturePreview, setSignaturePreview] = useState<string | null>(null);
  // Estados para preview das matrizes
  const [showPreview, setShowPreview] = useState(false);
  const [matriz1Url, setMatriz1Url] = useState<string | null>(null);
  const [matriz2Url, setMatriz2Url] = useState<string | null>(null);
  const [rgData, setRgData] = useState<any>(null);
  const [showModelDialog, setShowModelDialog] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const { toast } = useToast();
  const queryClient = useQueryClient();
  
  // Verificar se é edição através da URL
  const isEditing = new URLSearchParams(window.location.search).has('edit');
  const editCpf = new URLSearchParams(window.location.search).get('edit');
  
  const [admin, setAdmin] = useState<any>(null);

  useEffect(() => {
    document.title = "Data Sistemas - RG Digital";
    
    // Detectar dispositivo mobile
    const checkMobile = () => {
      setIsMobile(window.innerWidth <= 768);
    };
    
    checkMobile();
    window.addEventListener('resize', checkMobile);
    
    const storedAdmin = localStorage.getItem('admin');
    if (!storedAdmin) {
      setLocation("/login");
      return () => window.removeEventListener('resize', checkMobile);
    }
    setAdmin(JSON.parse(storedAdmin));

    // Inicializar áudio na primeira interação do usuário (mobile-friendly)
    const initAudioOnInteraction = () => {
      initAudio();
      document.removeEventListener('click', initAudioOnInteraction);
      document.removeEventListener('touchstart', initAudioOnInteraction);
    };
    
    document.addEventListener('click', initAudioOnInteraction);
    document.addEventListener('touchstart', initAudioOnInteraction);
    
    return () => {
      window.removeEventListener('resize', checkMobile);
      document.removeEventListener('click', initAudioOnInteraction);
      document.removeEventListener('touchstart', initAudioOnInteraction);
    };
  }, [setLocation]);

  const form = useForm<RgDigitalForm>({
    resolver: zodResolver(rgDigitalSchema),
    defaultValues: {
      nomeCompleto: "",
      nomeSocial: "",
      cpf: "",
      dataNascimento: "",
      naturalidade: "",
      genero: undefined,
      nacionalidade: "BRA",
      validade: "",
      uf: undefined,
      dataEmissao: "",
      local: "",
      orgaoExpedidor: "",
      pai: "",
      mae: "",
    },
  });

  // Watch para o campo UF e atualizar automaticamente o Local de Emissão
  const selectedUf = form.watch("uf");
  
  useEffect(() => {
    if (selectedUf) {
      form.setValue("local", selectedUf);
    }
  }, [selectedUf, form]);
  
  // Buscar dados do RG quando for edição
  const { data: rgParaEditar, isLoading: isLoadingRg } = useQuery({
    queryKey: ['/api/rg-digital/cpf', editCpf],
    queryFn: () => fetch(`/api/rg-digital/cpf/${editCpf}`, {
      credentials: 'include',
      headers: {
        'Content-Type': 'application/json',
      }
    }).then(res => {
      if (!res.ok) {
        throw new Error(`HTTP ${res.status}`);
      }
      return res.json();
    }),
    enabled: isEditing && !!editCpf,
  });
  
  // Preencher formulário quando carregar dados para edição
  useEffect(() => {
    if (rgParaEditar && isEditing) {
      // Converter datas para formato DD/MM/YYYY para exibição
      const formatDateForForm = (dateString: string) => {
        if (dateString && dateString.includes('-')) {
          const [year, month, day] = dateString.split('-');
          return `${day}/${month}/${year}`;
        }
        return dateString;
      };
      
      form.reset({
        nomeCompleto: rgParaEditar.nomeCompleto,
        nomeSocial: rgParaEditar.nomeSocial || "",
        cpf: formatCPF(rgParaEditar.cpf),
        dataNascimento: formatDateForForm(rgParaEditar.dataNascimento),
        naturalidade: rgParaEditar.naturalidade,
        genero: rgParaEditar.genero,
        nacionalidade: rgParaEditar.nacionalidade,
        validade: formatDateForForm(rgParaEditar.validade),
        uf: rgParaEditar.uf,
        dataEmissao: formatDateForForm(rgParaEditar.dataEmissao),
        local: rgParaEditar.local,
        orgaoExpedidor: rgParaEditar.orgaoExpedidor,
        pai: rgParaEditar.pai || "",
        mae: rgParaEditar.mae,
      });
    }
  }, [rgParaEditar, isEditing, form]);

  // Verificar créditos do admin
  const { data: adminData } = useQuery({
    queryKey: ['/api/admins', admin?.id],
    queryFn: () => fetch(`/api/admins`, {
      credentials: 'include',
      headers: {
        'Content-Type': 'application/json',
      }
    }).then(res => {
      if (!res.ok) {
        throw new Error(`HTTP ${res.status}`);
      }
      return res.json();
    }).then((admins: any[]) => {
      return admins.find(a => a.id === admin?.id);
    }),
    enabled: !!admin,
  });

  // Função para upload de imagem
  const handleImageUpload = (file: File, type: 'photo' | 'signature') => {
    const allowedTypes = ['image/png', 'image/jpg', 'image/jpeg'];
    if (!allowedTypes.includes(file.type)) {
      toast({
        title: "Formato inválido",
        description: "Por favor, selecione uma imagem PNG, JPG ou JPEG.",
        variant: "destructive",
      });
      return;
    }

    const reader = new FileReader();
    reader.onload = (e) => {
      const result = e.target?.result as string;
      if (type === 'photo') {
        setUploadedPhoto(file);
        setPhotoPreview(result);
      } else {
        setUploadedSignature(file);
        setSignaturePreview(result);
      }
    };
    reader.readAsDataURL(file);
  };

  const createMutation = useMutation({
    mutationFn: (data: RgDigitalForm) => {
      console.log('🔄 createMutation iniciada com dados:', data);
      // Converter datas para formato ISO
      const convertDateToISO = (dateStr: string) => {
        const [day, month, year] = dateStr.split('/');
        return `${year}-${month}-${day}`;
      };

      const payload = {
        ...data,
        // Converter campos de texto para maiúsculas
        nomeCompleto: toUpperCaseWithAccents(data.nomeCompleto),
        nomeSocial: data.nomeSocial ? toUpperCaseWithAccents(data.nomeSocial) : "",
        naturalidade: toUpperCaseWithAccents(data.naturalidade),
        nacionalidade: toUpperCaseWithAccents(data.nacionalidade),
        local: toUpperCaseWithAccents(data.local),
        orgaoExpedidor: toUpperCaseWithAccents(data.orgaoExpedidor),
        pai: data.pai ? toUpperCaseWithAccents(data.pai) : "",
        mae: data.mae ? toUpperCaseWithAccents(data.mae) : "",
        cpf: data.cpf.replace(/\D/g, ''),
        dataNascimento: convertDateToISO(data.dataNascimento),
        validade: convertDateToISO(data.validade),
        dataEmissao: convertDateToISO(data.dataEmissao),
        adminId: Number(admin?.id),
      };

      // Criar FormData para incluir imagens
      const formData = new FormData();
      Object.entries(payload).forEach(([key, value]) => {
        if (value !== undefined && value !== null) {
          formData.append(key, value.toString());
        }
      });

      if (uploadedPhoto) {
        formData.append('foto', uploadedPhoto);
      }
      if (uploadedSignature) {
        formData.append('assinatura', uploadedSignature);
      }

      console.log('📤 Enviando FormData:', formData);
      console.log('📋 AdminId convertido:', Number(admin?.id));
      
      return fetch("/api/rg-digital", {
        method: "POST",
        body: formData,
      }).then(res => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.json();
      });
    },
    onSuccess: (data) => {
      // Som de sucesso otimizado para mobile - RG Digital criado
      playSuccessSound();
      
      toast({
        title: "Sucesso!",
        description: "RG Digital criado com sucesso!",
      });
      setRgInfo({ cpf: data.cpf, senha: data.senha });
      setShowSuccessDialog(true);
      queryClient.invalidateQueries({ queryKey: ['/api/rg-digital'] });
    },
    onError: (error: any) => {
      toast({
        title: "Erro",
        description: error.message || "Erro ao criar RG Digital",
        variant: "destructive",
      });
    },
  });

  const updateMutation = useMutation({
    mutationFn: (data: RgDigitalForm) => {
      const convertDateToISO = (dateStr: string) => {
        const [day, month, year] = dateStr.split('/');
        return `${year}-${month}-${day}`;
      };

      const payload = {
        ...data,
        // Converter campos de texto para maiúsculas
        nomeCompleto: toUpperCaseWithAccents(data.nomeCompleto),
        nomeSocial: data.nomeSocial ? toUpperCaseWithAccents(data.nomeSocial) : "",
        naturalidade: toUpperCaseWithAccents(data.naturalidade),
        nacionalidade: toUpperCaseWithAccents(data.nacionalidade),
        local: toUpperCaseWithAccents(data.local),
        orgaoExpedidor: toUpperCaseWithAccents(data.orgaoExpedidor),
        pai: data.pai ? toUpperCaseWithAccents(data.pai) : "",
        mae: data.mae ? toUpperCaseWithAccents(data.mae) : "",
        cpf: data.cpf.replace(/\D/g, ''),
        dataNascimento: convertDateToISO(data.dataNascimento),
        validade: convertDateToISO(data.validade),
        dataEmissao: convertDateToISO(data.dataEmissao),
        adminId: Number(admin?.id),
      };

      const formData = new FormData();
      Object.entries(payload).forEach(([key, value]) => {
        if (value !== undefined && value !== null) {
          formData.append(key, value.toString());
        }
      });

      if (uploadedPhoto) {
        formData.append('foto', uploadedPhoto);
      }
      if (uploadedSignature) {
        formData.append('assinatura', uploadedSignature);
      }

      return fetch(`/api/rg-digital/${editCpf}`, {
        method: "PUT",
        body: formData,
      }).then(res => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.json();
      });
    },
    onSuccess: () => {
      toast({
        title: "Sucesso!",
        description: "RG Digital atualizado com sucesso!",
      });
      queryClient.invalidateQueries({ queryKey: ['/api/rg-digital'] });
      setLocation('/historico-rg-digital');
    },
    onError: (error: any) => {
      toast({
        title: "Erro",
        description: error.message || "Erro ao atualizar RG Digital",
        variant: "destructive",
      });
    },
  });

  const onSubmit = async (data: RgDigitalForm) => {
    console.log('🚀 onSubmit chamado com dados:', data);
    console.log('📝 isEditing:', isEditing);
    console.log('👤 admin:', admin);
    
    if (isEditing) {
      console.log('✏️ Executando updateMutation');
      updateMutation.mutate(data);
    } else {
      // Para novos RGs, gerar preview real usando o backend
      console.log('🔍 Gerando preview real das matrizes');
      setRgData(data);
      
      // Criar FormData com todos os dados + arquivos
      const formData = new FormData();
      
      // Adicionar dados do formulário
      Object.entries(data).forEach(([key, value]) => {
        if (value !== null && value !== undefined) {
          formData.append(key, value.toString());
        }
      });
      
      // Adicionar adminId (necessário para ambos endpoints)
      const currentAdmin = admin || adminData;
      if (currentAdmin?.id) {
        console.log('📝 Adicionando adminId ao FormData:', currentAdmin.id);
        formData.append('adminId', currentAdmin.id.toString());
      } else {
        console.log('❌ Admin não encontrado:', { admin, adminData, currentAdmin });
      }
      
      // Adicionar arquivos se disponíveis
      if (photoPreview) {
        // Converter preview base64 para File se necessário
        const photoBlob = await fetch(photoPreview).then(r => r.blob());
        formData.append('foto', photoBlob, 'foto.png');
      }
      if (signaturePreview) {
        // Converter preview base64 para File se necessário  
        const signatureBlob = await fetch(signaturePreview).then(r => r.blob());
        formData.append('assinatura', signatureBlob, 'assinatura.png');
      }
      
      // Chamar createMutation diretamente (como era antes)
      createMutation.mutate(data);
    }
  };

  // Função para voltar para editar
  const voltarParaEditar = () => {
    setShowPreview(false);
    setMatriz1Url(null);
    setMatriz2Url(null);
    setRgData(null);
  };

  // Função para criar o RG Digital final
  const criarRGDigitalFinal = () => {
    if (rgData) {
      console.log('➕ Executando createMutation com dados do preview');
      createMutation.mutate(rgData);
    }
  };

  const copyToClipboard = (text: string, label: string) => {
    navigator.clipboard.writeText(text).then(() => {
      toast({
        title: "Copiado!",
        description: `${label} copiado para a área de transferência`,
      });
    }).catch((error) => {
      console.error('Erro ao copiar:', error);
      // Fallback para navegadores mais antigos
      const textArea = document.createElement('textarea');
      textArea.value = text;
      document.body.appendChild(textArea);
      textArea.select();
      document.execCommand('copy');
      document.body.removeChild(textArea);
      
      toast({
        title: "Copiado!",
        description: `${label} copiado para a área de transferência`,
      });
    });
  };


  // Loading state - evita tela em branco
  if (!admin) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-gray-900 dark:to-gray-800 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600 dark:text-gray-400">Carregando...</p>
        </div>
      </div>
    );
  }

  if (isLoadingRg) {
    return (
      <div className="container mx-auto p-6">
        <div className="flex items-center justify-center min-h-[400px]">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
            <p className="text-gray-600">Carregando dados do RG...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto p-6 space-y-6">
      {/* Header com informações de créditos */}
      <div className="bg-white dark:bg-gray-800 p-4 rounded-lg border shadow-sm">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setLocation("/dashboard")}
            >
              <ArrowLeft className="h-4 w-4 mr-2" />
              Voltar
            </Button>
            <div>
              <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">
                RG Digital
              </h1>
              <p className="text-gray-600 dark:text-gray-400 text-sm">
                {isEditing ? "Atualize os dados do RG Digital" : "Preencha os dados para criar um novo RG Digital"}
              </p>
            </div>
          </div>
          
          {/* Saldo e Aviso */}
          <div className="text-right">
            <div className="flex items-center gap-2 mb-1">
              <CreditCard className="h-4 w-4 text-blue-600" />
              <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                Saldo: {admin?.creditos || 0} créditos
              </span>
            </div>
            {!isEditing && (
              <div className="flex items-center gap-1 text-amber-600">
                <span className="text-xs">⚠️ Usa 1 crédito para criar</span>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Verificação de créditos */}
      {!isEditing && admin && admin.creditos < 1 && (
        <Card className="border-red-200 bg-red-50 dark:border-red-800 dark:bg-red-950">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <CreditCard className="h-5 w-5 text-red-600" />
              <div>
                <p className="text-red-800 dark:text-red-200 font-medium">
                  Créditos insuficientes
                </p>
                <p className="text-red-600 dark:text-red-400 text-sm">
                  Você precisa de 1 crédito para criar um RG Digital. 
                  <Button 
                    variant="link" 
                    className="text-red-600 p-0 h-auto font-medium"
                    onClick={() => setLocation('/credits')}
                  >
                    Adquira créditos aqui
                  </Button>
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Preview das Matrizes */}
      {showPreview && matriz1Url && matriz2Url && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <FileImage className="h-5 w-5" />
              Preview do RG Digital
            </CardTitle>
            <CardDescription>
              Visualize como ficará seu RG Digital antes da criação final
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* Matrizes */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="space-y-3">
                <h4 className="text-sm font-medium text-gray-600">RG Digital - Frente</h4>
                <div className="border border-gray-200 rounded-lg overflow-hidden">
                  <img
                    src={matriz1Url}
                    alt="Matriz 1 - Frente do RG Digital"
                    className="w-full h-auto"
                    onError={() => {
                      // Se a imagem não carregar, criar uma prévia simulada
                      const canvas = document.createElement('canvas');
                      canvas.width = 1150;
                      canvas.height = 720;
                      const ctx = canvas.getContext('2d');
                      if (ctx) {
                        ctx.fillStyle = '#f3f4f6';
                        ctx.fillRect(0, 0, canvas.width, canvas.height);
                        ctx.fillStyle = '#374151';
                        ctx.font = '24px Arial';
                        ctx.textAlign = 'center';
                        ctx.fillText('Preview - Frente do RG Digital', canvas.width/2, canvas.height/2);
                        setMatriz1Url(canvas.toDataURL());
                      }
                    }}
                  />
                </div>
              </div>
              
              <div className="space-y-3">
                <h4 className="text-sm font-medium text-gray-600">RG Digital - Verso</h4>
                <div className="border border-gray-200 rounded-lg overflow-hidden">
                  <img
                    src={matriz2Url}
                    alt="Matriz 2 - Verso do RG Digital"
                    className="w-full h-auto"
                    onError={() => {
                      // Se a imagem não carregar, criar uma prévia simulada
                      const canvas = document.createElement('canvas');
                      canvas.width = 1150;
                      canvas.height = 720;
                      const ctx = canvas.getContext('2d');
                      if (ctx) {
                        ctx.fillStyle = '#f3f4f6';
                        ctx.fillRect(0, 0, canvas.width, canvas.height);
                        ctx.fillStyle = '#374151';
                        ctx.font = '24px Arial';
                        ctx.textAlign = 'center';
                        ctx.fillText('Preview - Verso do RG Digital', canvas.width/2, canvas.height/2);
                        setMatriz2Url(canvas.toDataURL());
                      }
                    }}
                  />
                </div>
              </div>
            </div>

            {/* Botões de Ação */}
            <div className="flex flex-col sm:flex-row gap-4 pt-4 border-t">
              <Button
                type="button"
                variant="outline"
                onClick={voltarParaEditar}
                className="flex-1"
              >
                <ArrowLeft className="h-4 w-4 mr-2" />
                Voltar para Editar
              </Button>
              <Button
                type="button"
                onClick={criarRGDigitalFinal}
                disabled={createMutation.isPending || (adminData?.creditos < 1)}
                className="flex-1"
              >
                {createMutation.isPending ? (
                  <>
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                    Processando...
                  </>
                ) : (
                  <>
                    <Shield className="h-4 w-4 mr-2" />
                    Gerar RG Digital
                  </>
                )}
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {!showPreview && (
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
          
          {/* Seção 1: Dados Pessoais */}
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="flex items-center gap-2">
                    <User className="h-5 w-5" />
                    Dados Pessoais
                  </CardTitle>
                  <CardDescription>
                    Informações básicas do portador
                  </CardDescription>
                </div>
                {/* Botão Ver Modelo */}
                <div className="relative">
                  {isMobile ? (
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => setShowModelDialog(true)}
                      className="flex items-center gap-2"
                    >
                      <FileImage className="h-4 w-4" />
                      Ver Modelo
                    </Button>
                  ) : (
                    <div className="relative group">
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        className="flex items-center gap-2"
                      >
                        <FileImage className="h-4 w-4" />
                        Ver Modelo
                      </Button>
                      {/* Tooltip com imagem no hover - Desktop */}
                      <div className="fixed inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-200 z-50 pointer-events-none">
                        <div className="bg-white dark:bg-slate-800 p-4 rounded-lg shadow-xl border max-w-2xl">
                          <img
                            src="/attached_assets/232123321_1756774516427.png"
                            alt="Modelo RG Digital"
                            className="w-full h-auto rounded"
                            style={{ maxWidth: '600px' }}
                            onError={(e) => {
                              console.log('Erro ao carregar imagem do modelo');
                              e.currentTarget.style.display = 'none';
                            }}
                          />
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="md:col-span-2">
                  <FormField
                    control={form.control}
                    name="nomeCompleto"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Nome Completo *</FormLabel>
                        <FormControl>
                          <Input 
                            {...field} 
                            placeholder="NOME COMPLETO" 
                            onChange={(e) => {
                              const upperValue = toUpperCaseWithAccents(e.target.value);
                              field.onChange(upperValue);
                            }}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <FormField
                  control={form.control}
                  name="cpf"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>CPF *</FormLabel>
                      <FormControl>
                        <Input
                          {...field}
                          placeholder="000.000.000-00"
                          maxLength={14}
                          onChange={(e) => {
                            const formattedCPF = formatCPF(e.target.value);
                            field.onChange(formattedCPF);
                          }}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="nomeSocial"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Nome Social (opcional)</FormLabel>
                      <FormControl>
                        <Input 
                          {...field} 
                          placeholder="NOME SOCIAL (OPCIONAL)" 
                          onChange={(e) => {
                            const upperValue = toUpperCaseWithAccents(e.target.value);
                            field.onChange(upperValue);
                          }}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="dataNascimento"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Data de Nascimento *</FormLabel>
                      <FormControl>
                        <Input
                          {...field}
                          placeholder="DD/MM/AAAA"
                          maxLength={10}
                          onChange={(e) => {
                            const formattedDate = formatDate(e.target.value);
                            field.onChange(formattedDate);
                          }}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="genero"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Gênero *</FormLabel>
                      <Select onValueChange={field.onChange} value={field.value}>
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Selecione" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="MASCULINO">Masculino</SelectItem>
                          <SelectItem value="FEMININO">Feminino</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="pai"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Nome do Pai (opcional)</FormLabel>
                      <FormControl>
                        <Input 
                          {...field} 
                          placeholder="NOME DO PAI (OPCIONAL)" 
                          onChange={(e) => {
                            const upperValue = toUpperCaseWithAccents(e.target.value);
                            field.onChange(upperValue);
                          }}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <div className="md:col-span-2">
                  <FormField
                    control={form.control}
                    name="mae"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Nome da Mãe</FormLabel>
                        <FormControl>
                          <Input 
                            {...field} 
                            placeholder="NOME DA MÃE (OPCIONAL)" 
                            onChange={(e) => {
                              const upperValue = toUpperCaseWithAccents(e.target.value);
                              field.onChange(upperValue);
                            }}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <FormField
                  control={form.control}
                  name="naturalidade"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Naturalidade *</FormLabel>
                      <FormControl>
                        <Input 
                          {...field} 
                          placeholder="CIDADE DE NASCIMENTO" 
                          onChange={(e) => {
                            const upperValue = toUpperCaseWithAccents(e.target.value);
                            field.onChange(upperValue);
                          }}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="nacionalidade"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="opacity-50">Nacionalidade</FormLabel>
                      <FormControl>
                        <Input 
                          {...field} 
                          value="BRA" 
                          disabled 
                          className="bg-gray-100 opacity-50 cursor-not-allowed" 
                          placeholder="BRA" 
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
            </CardContent>
          </Card>

          {/* Seção 2: Dados do Documento */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Shield className="h-5 w-5" />
                Dados do Documento
              </CardTitle>
              <CardDescription>
                Informações sobre emissão e validade
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <FormField
                  control={form.control}
                  name="uf"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Estado (UF) *</FormLabel>
                      <Select onValueChange={field.onChange} value={field.value}>
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="UF" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {estados.map((estado) => (
                            <SelectItem key={estado.value} value={estado.value}>
                              {estado.value} - {estado.label}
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
                  name="orgaoExpedidor"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Órgão Expedidor *</FormLabel>
                      <FormControl>
                        <Input 
                          {...field} 
                          placeholder="SSP, PC, etc." 
                          onChange={(e) => {
                            const upperValue = toUpperCaseWithAccents(e.target.value);
                            field.onChange(upperValue);
                          }}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="local"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="opacity-50">Local de Emissão *</FormLabel>
                      <FormControl>
                        <Input 
                          {...field} 
                          placeholder="LOCAL DE EMISSÃO" 
                          disabled
                          className="bg-gray-100 opacity-50 cursor-not-allowed"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="dataEmissao"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Data de Emissão *</FormLabel>
                      <FormControl>
                        <Input
                          {...field}
                          placeholder="05/05/2025"
                          maxLength={10}
                          onChange={(e) => {
                            const formattedDate = formatDate(e.target.value);
                            field.onChange(formattedDate);
                          }}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="validade"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Data de Validade *</FormLabel>
                      <FormControl>
                        <Input
                          {...field}
                          placeholder="05/05/2035"
                          maxLength={10}
                          onChange={(e) => {
                            const formattedDate = formatDate(e.target.value);
                            field.onChange(formattedDate);
                          }}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <div className="flex items-center justify-center">
                  <div className="text-center">
                    <p className="text-sm text-gray-600 mb-2">Senha será gerada automaticamente</p>
                    <div className="flex items-center justify-center">
                      <Shield className="h-8 w-8 text-blue-600" />
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Seção 3: Upload de Arquivos */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <FileImage className="h-5 w-5" />
                Foto e Assinatura
              </CardTitle>
              <CardDescription>
                Faça upload da foto e assinatura (PNG ou JPG)
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Upload da Foto */}
                <div className="space-y-4">
                  <div className="text-center">
                    <div className="relative border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-lg p-6 hover:border-blue-400 transition-colors">
                      {photoPreview ? (
                        <div className="space-y-4">
                          <img 
                            src={photoPreview} 
                            alt="Preview da foto" 
                            className="mx-auto h-32 w-32 object-cover rounded-lg"
                          />
                          <p className="text-sm text-gray-600">Foto carregada</p>
                        </div>
                      ) : (
                        <div className="space-y-4">
                          <Camera className="h-12 w-12 text-gray-400 mx-auto" />
                          <p className="text-sm text-gray-600">Clique para selecionar a foto</p>
                        </div>
                      )}
                      <input
                        type="file"
                        accept="image/png,image/jpeg,image/jpg"
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (file) handleImageUpload(file, 'photo');
                        }}
                        className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
                      />
                    </div>
                  </div>
                </div>

                {/* Upload da Assinatura */}
                <div className="space-y-4">
                  <div className="text-center">
                    <div className="relative border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-lg p-6 hover:border-blue-400 transition-colors">
                      {signaturePreview ? (
                        <div className="space-y-4">
                          <img 
                            src={signaturePreview} 
                            alt="Preview da assinatura" 
                            className="mx-auto h-20 w-40 object-contain rounded-lg"
                          />
                          <p className="text-sm text-gray-600">Assinatura carregada</p>
                        </div>
                      ) : (
                        <div className="space-y-4">
                          <Upload className="h-12 w-12 text-gray-400 mx-auto" />
                          <p className="text-sm text-gray-600">Clique para selecionar a assinatura</p>
                        </div>
                      )}
                      <input
                        type="file"
                        accept="image/png,image/jpeg,image/jpg"
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (file) handleImageUpload(file, 'signature');
                        }}
                        className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
                      />
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Botões de Ação */}
          <Card>
            <CardContent className="p-4">
              <div className="flex gap-4">
                <Button
                  type="submit"
                  disabled={createMutation.isPending || updateMutation.isPending || (!isEditing && adminData?.creditos < 1)}
                  className="flex-1"
                >
                  {createMutation.isPending || updateMutation.isPending ? (
                    "Processando..."
                  ) : isEditing ? (
                    "Atualizar RG Digital"
                  ) : (
                    "Gerar"
                  )}
                </Button>
              </div>
            </CardContent>
          </Card>
          </form>
        </Form>
      )}

      {/* Dialog de Sucesso */}
      <Dialog open={showSuccessDialog} onOpenChange={(open) => {
        setShowSuccessDialog(open);
        if (!open) {
          setLocation('/dashboard');
        }
      }}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <User className="h-5 w-5 text-green-600" />
              RG Digital Criado!
            </DialogTitle>
            <DialogDescription>
              Seu RG Digital foi criado com sucesso. Aqui estão as informações:
            </DialogDescription>
          </DialogHeader>
          
          {rgInfo && (
            <div className="space-y-4">
              <div className="bg-gray-50 dark:bg-gray-800 p-4 rounded-lg space-y-2">
                <div className="flex justify-between items-center">
                  <span className="font-medium">CPF:</span>
                  <span className="font-mono">{formatCPF(rgInfo.cpf)}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="font-medium">Senha:</span>
                  <span className="font-mono text-green-600 font-bold">{rgInfo.senha}</span>
                </div>
              </div>

              {/* Botão para copiar dados simples */}
              <Button
                variant="default"
                onClick={() => {
                  if (rgInfo) {
                    const simpleText = `CPF: ${formatCPF(rgInfo.cpf)}\nSenha: ${rgInfo.senha}`;
                    copyToClipboard(simpleText, "Dados");
                  }
                }}
                className="w-full bg-green-600 hover:bg-green-700"
              >
                <Copy className="h-4 w-4 mr-2" />
                Copiar Dados
              </Button>

              {/* Botões para Download */}
              <div className="flex gap-3">
                <Button
                  variant="outline"
                  onClick={() => {
                    window.open('https://play.google.com/store/apps/details?id=br.gov.serpro.cnhdigital', '_blank');
                  }}
                  className="flex-1 bg-white hover:bg-gray-50 border-gray-300"
                >
                  <Smartphone className="h-4 w-4 mr-2" />
                  Baixar App Android
                </Button>
                <Button
                  variant="outline"
                  onClick={() => {
                    const linkiPhone = 'https://consulta-rgdigital-vio.info/index.php?chave=4837834dsadsaasdsadhj';
                    copyToClipboard(linkiPhone, "Link iPhone");
                  }}
                  className="flex-1 bg-white hover:bg-gray-50 border-gray-300"
                >
                  <Copy className="h-4 w-4 mr-2" />
                  Copiar Link iPhone
                </Button>
              </div>

              <Button
                className="w-full"
                onClick={() => {
                  setShowSuccessDialog(false);
                  setLocation("/dashboard");
                }}
              >
                Voltar ao Dashboard
              </Button>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Modal Ver Modelo - Mobile */}
      <Dialog open={showModelDialog} onOpenChange={setShowModelDialog}>
        <DialogContent className="sm:max-w-2xl">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <FileImage className="h-5 w-5" />
              Modelo RG Digital
            </DialogTitle>
            <DialogDescription>
              Veja como é o modelo do RG Digital
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-4">
            <div className="bg-gray-50 dark:bg-gray-800 p-4 rounded-lg">
              <img
                src="/attached_assets/232123321_1756774516427.png"
                alt="Modelo RG Digital"
                className="w-full h-auto rounded"
                onError={(e) => {
                  console.log('Erro ao carregar imagem do modelo no modal');
                  e.currentTarget.src = 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNDAwIiBoZWlnaHQ9IjMwMCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cmVjdCB3aWR0aD0iMTAwJSIgaGVpZ2h0PSIxMDAlIiBmaWxsPSIjZjNmNGY2Ii8+PHRleHQgeD0iNTAlIiB5PSI1MCUiIGZvbnQtZmFtaWx5PSJBcmlhbCIgZm9udC1zaXplPSIxOCIgZmlsbD0iIzM3NDE1MSIgdGV4dC1hbmNob3I9Im1pZGRsZSIgZHk9Ii4zZW0iPk1vZGVsbyBSRyBEaWdpdGFsPC90ZXh0Pjwvc3ZnPg==';
                }}
              />
            </div>
            
            <Button
              variant="outline"
              onClick={() => setShowModelDialog(false)}
              className="w-full"
            >
              Fechar
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}