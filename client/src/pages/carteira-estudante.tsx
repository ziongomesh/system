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
import { useToast } from "@/hooks/use-toast";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { ArrowLeft, Upload, GraduationCap, User, Camera, Download, Copy, Smartphone, CreditCard, FileImage, Check, CheckCheck } from "lucide-react";
import { playSuccessSound, initAudio } from "@/utils/audioUtils";

// Schema de validação
const carteiraEstudanteSchema = z.object({
  nome: z.string().min(1, "Nome é obrigatório").max(100, "Nome muito longo"),
  cpf: z.string()
    .min(1, "CPF é obrigatório")
    .refine((cpf) => {
      const digits = cpf.replace(/\D/g, '');
      return digits.length === 11;
    }, "CPF deve ter 11 dígitos"),
  rg: z.string().min(1, "RG é obrigatório").max(15, "RG muito longo"),
  dataNascimento: z.string().min(1, "Data de nascimento é obrigatória"),
  faculdade: z.string().min(1, "Faculdade é obrigatória").max(255, "Nome da faculdade muito longo"),
  graduacao: z.string().min(1, "Graduação é obrigatória").max(255, "Nome da graduação muito longo"),
});

type CarteiraEstudanteForm = z.infer<typeof carteiraEstudanteSchema>;

export default function CarteiraEstudante() {
  const [, setLocation] = useLocation();
  const [uploadedImage, setUploadedImage] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [showSuccessDialog, setShowSuccessDialog] = useState(false);
  const [showModelDialog, setShowModelDialog] = useState(false);
  const [carteiraInfo, setCarteiraInfo] = useState<{cpf: string, senha: string} | null>(null);
  const [admin, setAdmin] = useState<any>(null);
  const [isMobile, setIsMobile] = useState(false);
  const [copied, setCopied] = useState(false);
  const { toast } = useToast();
  const queryClient = useQueryClient();
  
  // Detectar se é mobile
  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth <= 768);
    };

    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  // Form hook
  const form = useForm<CarteiraEstudanteForm>({
    resolver: zodResolver(carteiraEstudanteSchema),
    defaultValues: {
      nome: "",
      cpf: "",
      rg: "",
      dataNascimento: "",
      faculdade: "",
      graduacao: "",
    },
  });
  
  // Verificar se é edição através da URL
  const isEditing = new URLSearchParams(window.location.search).has('edit');
  const editCpf = new URLSearchParams(window.location.search).get('edit');
  
  // Query hook
  const { data: carteiraParaEditar, isLoading: isLoadingCarteira } = useQuery({
    queryKey: ['/api/carteira-estudante/historico', admin?.id, editCpf],
    queryFn: () => fetch(`/api/carteira-estudante/${admin?.id}`, {
      credentials: 'include',
      headers: {
        'Content-Type': 'application/json',
      }
    }).then(res => {
      if (!res.ok) {
        throw new Error(`HTTP ${res.status}`);
      }
      return res.json();
    }).then((carteiras: any[]) => {
      return carteiras.find(c => c.cpf === editCpf);
    }),
    enabled: isEditing && !!admin && !!editCpf,
  });
  
  // Mutation hook
  const createCarteiraMutation = useMutation({
    mutationFn: async (data: CarteiraEstudanteForm) => {
      const formData = new FormData();
      
      // Adicionar dados do formulário
      Object.entries(data).forEach(([key, value]) => {
        formData.append(key, value);
      });
      
      // Adicionar imagem se foi uploaded
      if (uploadedImage) {
        formData.append('perfilImagem', uploadedImage);
      }
      
      // Adicionar ID do admin
      const adminData = localStorage.getItem('admin');
      if (adminData) {
        const admin = JSON.parse(adminData);
        formData.append('adminId', admin.id.toString());
      }
      
      const url = isEditing ? `/api/carteira-estudante/${editCpf}` : '/api/carteira-estudante';
      const method = isEditing ? 'PUT' : 'POST';
      
      const response = await fetch(url, {
        method: method,
        body: formData,
      });
      
      if (!response.ok) {
        throw new Error(`Erro ${response.status}: ${response.statusText}`);
      }
      
      return response.json();
    },
    onSuccess: (data) => {
      const responseData = data as any;
      
      if (isEditing) {
        toast({
          title: "Sucesso",
          description: "Carteira de estudante atualizada com sucesso!",
        });
        setLocation("/historico-carteira-estudante");
      } else {
        playSuccessSound();
        setCarteiraInfo({
          cpf: responseData.cpf,
          senha: responseData.senha
        });
        setShowSuccessDialog(true);
      }
      
      queryClient.invalidateQueries({ queryKey: ['/api/carteira-estudante'] });
    },
    onError: (error: any) => {
      toast({
        title: "Erro",
        description: error.message || "Erro ao criar carteira de estudante.",
        variant: "destructive",
      });
    },
  });

  // Effect hooks
  useEffect(() => {
    document.title = "Data Sistemas - Carteira de Estudante";
    const storedAdmin = localStorage.getItem('admin');
    if (!storedAdmin) {
      setLocation("/login");
      return;
    }
    setAdmin(JSON.parse(storedAdmin));

    // Inicializar áudio na primeira interação do usuário
    const initAudioOnInteraction = () => {
      initAudio();
      document.removeEventListener('click', initAudioOnInteraction);
      document.removeEventListener('touchstart', initAudioOnInteraction);
    };
    
    document.addEventListener('click', initAudioOnInteraction);
    document.addEventListener('touchstart', initAudioOnInteraction);
    
    return () => {
      document.removeEventListener('click', initAudioOnInteraction);
      document.removeEventListener('touchstart', initAudioOnInteraction);
    };
  }, [setLocation]);

  // Preencher formulário quando carregar dados para edição
  useEffect(() => {
    if (carteiraParaEditar && isEditing) {
      console.log('Dados do banco para edição:', carteiraParaEditar.dataNascimento);
      
      // Converte a data de YYYY-MM-DD para DD/MM/YYYY para exibição
      let dataExibicao = carteiraParaEditar.dataNascimento;
      if (dataExibicao && dataExibicao.includes('-')) {
        const [year, month, day] = dataExibicao.split('-');
        dataExibicao = `${day.padStart(2, '0')}/${month.padStart(2, '0')}/${year}`;
        console.log('Data convertida para exibição:', dataExibicao);
      }
      
      form.reset({
        nome: carteiraParaEditar.nome,
        cpf: formatCPF(carteiraParaEditar.cpf),
        rg: carteiraParaEditar.rg,
        dataNascimento: dataExibicao, // Já formatada como DD/MM/YYYY
        faculdade: carteiraParaEditar.faculdade,
        graduacao: carteiraParaEditar.graduacao,
      });
      
      if (carteiraParaEditar.perfilImagem) {
        setPreviewUrl(`/uploads/${carteiraParaEditar.perfilImagem}`);
      }
    }
  }, [carteiraParaEditar, isEditing, form]);

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const allowedTypes = ['image/png', 'image/jpg', 'image/jpeg'];
      if (!allowedTypes.includes(file.type)) {
        toast({
          title: "Formato inválido",
          description: "Por favor, selecione uma imagem PNG, JPG ou JPEG.",
          variant: "destructive",
        });
        return;
      }
      
      setUploadedImage(file);
      const reader = new FileReader();
      reader.onload = (e) => {
        setPreviewUrl(e.target?.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  // Função para gerar o texto formatado para copiar
  const generateFormattedText = (cpf: string, senha: string) => {
    return `Olá! Sua Carteira de Estudante está pronta!

📋 **DADOS DE ACESSO:**
┏━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━┓
┃ 👤 **CPF:** ${formatCPF(cpf)}
┃ 🔑 **Senha:** ${senha}
┗━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━┛

📅 **VALIDADE:**
⏳ Documento válido por 45 dias!
🗓️ Expiração automática após esse período.

⚠️ **IMPORTANTE:**
✅ Mantenha suas credenciais seguras

🎉 **Obrigado por adquirir seu acesso!**`;
  };

  // Função para copiar dados formatados
  const copyFormattedData = () => {
    if (!carteiraInfo) return;
    
    const formattedText = generateFormattedText(carteiraInfo.cpf, carteiraInfo.senha);
    
    navigator.clipboard.writeText(formattedText).then(() => {
      setCopied(true);
      toast({
        title: "✅ Copiado!",
        description: "Dados formatados copiados para a área de transferência",
        className: "bg-gradient-to-r from-emerald-500 to-teal-600 text-white border-0",
      });
      
      // Reset após 3 segundos
      setTimeout(() => setCopied(false), 3000);
    }).catch((error) => {
      console.error('Erro ao copiar:', error);
      toast({
        title: "Erro",
        description: "Erro ao copiar dados - tente manualmente",
        variant: "destructive",
      });
    });
  };

  const onSubmit = (data: CarteiraEstudanteForm) => {
    if (!isEditing && !uploadedImage) {
      toast({
        title: "Imagem obrigatória",
        description: "Por favor, selecione uma foto de perfil.",
        variant: "destructive",
      });
      return;
    }
    
    const dataToSubmit = {
      ...data,
      cpf: removeCPFMask(data.cpf),
      dataNascimento: convertDateForSubmit(data.dataNascimento)
    };
    
    console.log('Dados a serem enviados:', dataToSubmit);
    createCarteiraMutation.mutate(dataToSubmit);
  };

  // Formatação automática do CPF com máscara
  const formatCPF = (value: string) => {
    const numbers = value.replace(/\D/g, '').slice(0, 11);
    return numbers
      .replace(/(\d{3})(\d)/, '$1.$2')
      .replace(/(\d{3})(\d)/, '$1.$2')
      .replace(/(\d{3})(\d{1,2})$/, '$1-$2');
  };

  // Função para remover máscara do CPF antes de enviar
  const removeCPFMask = (cpf: string) => {
    return cpf.replace(/\D/g, '');
  };

  // Formatação automática do RG (aceita letras e números)
  const formatRG = (value: string) => {
    return value.toUpperCase().slice(0, 15);
  };

  // Converter texto para maiúsculas (mantendo acentos)
  const formatUpperCase = (value: string) => {
    return value.toUpperCase();
  };

  // Formatação de data para DD/MM/YYYY no input
  const formatDateInput = (value: string) => {
    // Remove tudo que não é número
    const numbers = value.replace(/\D/g, '');
    
    // Limita a 8 números (DDMMYYYY)
    const limited = numbers.slice(0, 8);
    
    if (limited.length <= 2) {
      return limited; // Apenas dia
    }
    
    if (limited.length <= 4) {
      return limited.replace(/(\d{2})(\d{1,2})/, '$1/$2'); // DD/MM
    }
    
    // Para mais de 4 dígitos: DD/MM/YYYY
    return limited.replace(/(\d{2})(\d{2})(\d{1,4})/, '$1/$2/$3');
  };

  // Converte data DD/MM/YYYY para YYYY-MM-DD para envio - VERSÃO CORRIGIDA
  const convertDateForSubmit = (dateStr: string) => {
    if (!dateStr) return '';
    
    console.log('Convertendo data para envio:', dateStr);
    
    // Se já estiver no formato YYYY-MM-DD (caso raro), retorna como está
    if (dateStr.includes('-') && dateStr.length === 10) {
      const [year, month, day] = dateStr.split('-');
      if (year.length === 4 && month.length === 2 && day.length === 2) {
        console.log('Já está no formato correto:', dateStr);
        return dateStr;
      }
    }
    
    // Formato DD/MM/YYYY
    if (dateStr.includes('/')) {
      const parts = dateStr.split('/');
      if (parts.length === 3) {
        const [day, month, year] = parts;
        
        // Garante que o ano tenha 4 dígitos
        let fullYear = year;
        if (year.length === 2) {
          const yearNum = parseInt(year, 10);
          fullYear = yearNum < 30 ? `20${year.padStart(2, '0')}` : `19${year.padStart(2, '0')}`;
        }
        
        // Formata para YYYY-MM-DD
        const result = `${fullYear.padStart(4, '0')}-${month.padStart(2, '0')}-${day.padStart(2, '0')}`;
        console.log('Data convertida para YYYY-MM-DD:', result);
        return result;
      }
    }
    
    // Tenta extrair números (DDMMYYYY)
    const numbers = dateStr.replace(/\D/g, '');
    if (numbers.length === 8) {
      const day = numbers.slice(0, 2);
      const month = numbers.slice(2, 4);
      const year = numbers.slice(4, 8);
      const result = `${year}-${month}-${day}`;
      console.log('Extraído de números:', result);
      return result;
    }
    
    console.log('Formato não reconhecido, retornando original:', dateStr);
    return dateStr;
  };

  // Loading state
  if (!admin) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100 dark:from-slate-950 dark:via-blue-950 dark:to-indigo-950 flex items-center justify-center p-4">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600 dark:text-gray-400">Carregando...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100 dark:from-slate-950 dark:via-blue-950 dark:to-indigo-950">
      <div className="container mx-auto px-3 py-4">
        {/* Header com informações de créditos */}
        <div className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm p-3 rounded-lg border border-white/20 dark:border-gray-700/20 shadow-sm mb-4">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <div className="flex items-center gap-3">
              <Button
                variant="outline"
                size={isMobile ? "sm" : "default"}
                onClick={() => setLocation("/dashboard")}
                className="flex-shrink-0 bg-white/50 dark:bg-gray-800/50 border-white/20"
              >
                <ArrowLeft className="h-4 w-4 mr-2" />
                {isMobile ? "Voltar" : "Voltar"}
              </Button>
              <div className="min-w-0">
                <h1 className="text-lg sm:text-xl font-bold text-gray-900 dark:text-gray-100 truncate">
                  Carteira de Estudante
                </h1>
                <p className="text-xs sm:text-sm text-gray-600 dark:text-gray-400 truncate">
                  {isEditing ? "Editar carteira de estudante" : "Criar nova carteira de estudante"}
                </p>
              </div>
            </div>
            
            {/* Saldo e Aviso */}
            <div className="text-right">
              <div className="flex items-center gap-2 justify-end sm:justify-start mb-1">
                <CreditCard className="h-3 w-3 sm:h-4 sm:w-4 text-blue-600" />
                <span className="text-xs sm:text-sm font-medium text-gray-700 dark:text-gray-300">
                  Saldo: {admin?.creditos || 0} créditos
                </span>
              </div>
              {!isEditing && (
                <div className="flex items-center gap-1 text-amber-600 justify-end sm:justify-start">
                  <span className="text-xs">⚠️ Usa 1 crédito</span>
                </div>
              )}
            </div>
          </div>
        </div>

        <Card className="max-w-2xl mx-auto backdrop-blur-sm bg-white/60 dark:bg-gray-800/60 border-white/20">
          <CardHeader className={`text-center ${isMobile ? 'px-4 py-4' : 'px-6 py-6'}`}>
            <div className="flex flex-col items-center">
              <div className="bg-gradient-to-br from-blue-500 to-purple-600 p-3 rounded-full mb-3">
                <GraduationCap className="text-white w-6 h-6 sm:w-8 sm:h-8" />
              </div>
              <CardTitle className={`${isMobile ? 'text-xl' : 'text-2xl'} font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent mb-2`}>
                {isEditing ? "Editar" : "Criar"} Carteira de Estudante
              </CardTitle>
              <CardDescription className="text-sm sm:text-base">
                {isEditing 
                  ? "Altere os dados da carteira de estudante" 
                  : "Preencha os dados para criar uma nova carteira de estudante"
                }
              </CardDescription>
            </div>
            
            {/* Botão Ver Modelo */}
            <div className="absolute top-4 right-4">
              <Button
                type="button"
                variant="outline"
                size={isMobile ? "sm" : "default"}
                onClick={() => setShowModelDialog(true)}
                className="flex items-center gap-1 sm:gap-2 bg-white/50 dark:bg-gray-800/50 border-white/20"
              >
                <FileImage className="h-3 w-3 sm:h-4 sm:w-4" />
                {isMobile ? "Modelo" : "Ver Modelo"}
              </Button>
            </div>
          </CardHeader>
          <CardContent className={isMobile ? "px-4 pb-4" : "px-6 pb-6"}>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 sm:space-y-6">
                {/* Upload de Imagem */}
                <div className="space-y-3">
                  <FormLabel className="text-sm sm:text-base font-semibold text-gray-900 dark:text-gray-100">Foto de Perfil (PNG)</FormLabel>
                  <div className="flex flex-col items-center space-y-3">
                    {previewUrl ? (
                      <div className="relative">
                        <img
                          src={previewUrl}
                          alt="Preview"
                          className="w-24 h-24 sm:w-32 sm:h-32 object-cover rounded-lg border-2 border-blue-300 dark:border-blue-600"
                        />
                        <Button
                          type="button"
                          size={isMobile ? "sm" : "default"}
                          variant="outline"
                          className="absolute -bottom-2 left-1/2 transform -translate-x-1/2 text-xs bg-white/80 dark:bg-gray-800/80 border-white/20"
                          onClick={() => document.getElementById('image-upload')?.click()}
                        >
                          <Camera className="w-3 h-3 sm:w-4 sm:h-4 mr-1" />
                          {isMobile ? "Alterar" : "Alterar"}
                        </Button>
                      </div>
                    ) : (
                      <div className="border-2 border-dashed border-blue-300 dark:border-blue-600 rounded-lg p-4 sm:p-6 text-center w-full max-w-xs bg-blue-50/50 dark:bg-blue-900/20">
                        <Camera className="w-8 h-8 sm:w-12 sm:h-12 mx-auto text-blue-500 mb-2 sm:mb-4" />
                        <Button
                          type="button"
                          variant="outline"
                          size={isMobile ? "sm" : "default"}
                          onClick={() => document.getElementById('image-upload')?.click()}
                          className="w-full bg-white/80 dark:bg-gray-800/80 border-white/20"
                        >
                          <Upload className="w-3 h-3 sm:w-4 sm:h-4 mr-2" />
                          Selecionar Foto
                        </Button>
                        <p className="text-xs text-gray-500 dark:text-gray-400 mt-2">
                          PNG ou JPG
                        </p>
                      </div>
                    )}
                    <input
                      id="image-upload"
                      type="file"
                      accept="image/png,image/jpeg,image/jpg"
                      onChange={handleImageUpload}
                      className="hidden"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:gap-6">
                  <FormField
                    control={form.control}
                    name="nome"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-sm sm:text-base text-gray-900 dark:text-gray-100">Nome Completo</FormLabel>
                        <FormControl>
                          <Input 
                            placeholder="JOÃO SILVA SANTOS" 
                            value={field.value}
                            onChange={(e) => field.onChange(formatUpperCase(e.target.value))}
                            className="text-sm sm:text-base bg-white/50 dark:bg-gray-800/50 border-white/20"
                          />
                        </FormControl>
                        <FormMessage className="text-xs" />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="cpf"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-sm sm:text-base text-gray-900 dark:text-gray-100">CPF</FormLabel>
                        <FormControl>
                          <Input 
                            placeholder="000.000.000-00"
                            value={field.value}
                            onChange={(e) => field.onChange(formatCPF(e.target.value))}
                            maxLength={14}
                            disabled={isEditing}
                            className={`text-sm sm:text-base bg-white/50 dark:bg-gray-800/50 border-white/20 ${isEditing ? "opacity-50" : ""}`}
                          />
                        </FormControl>
                        <FormMessage className="text-xs" />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="rg"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-sm sm:text-base text-gray-900 dark:text-gray-100">RG</FormLabel>
                        <FormControl>
                          <Input 
                            placeholder="123456789 ou 12345678X"
                            value={field.value}
                            onChange={(e) => field.onChange(formatRG(e.target.value))}
                            maxLength={15}
                            className="text-sm sm:text-base bg-white/50 dark:bg-gray-800/50 border-white/20"
                          />
                        </FormControl>
                        <FormMessage className="text-xs" />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="dataNascimento"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-sm sm:text-base text-gray-900 dark:text-gray-100">Data de Nascimento</FormLabel>
                        <FormControl>
                          <Input 
                            placeholder="DD/MM/AAAA"
                            value={field.value}
                            onChange={(e) => {
                              const formatted = formatDateInput(e.target.value);
                              field.onChange(formatted);
                            }}
                            maxLength={10}
                            className="text-sm sm:text-base bg-white/50 dark:bg-gray-800/50 border-white/20"
                          />
                        </FormControl>
                        <FormMessage className="text-xs" />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="faculdade"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-sm sm:text-base text-gray-900 dark:text-gray-100">Faculdade</FormLabel>
                        <FormControl>
                          <Input 
                            placeholder="UNIVERSIDADE FEDERAL DE SÃO PAULO" 
                            value={field.value}
                            onChange={(e) => field.onChange(formatUpperCase(e.target.value))}
                            className="text-sm sm:text-base bg-white/50 dark:bg-gray-800/50 border-white/20"
                          />
                        </FormControl>
                        <FormMessage className="text-xs" />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="graduacao"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-sm sm:text-base text-gray-900 dark:text-gray-100">Graduação</FormLabel>
                        <FormControl>
                          <Input 
                            placeholder="ENGENHARIA DE SOFTWARE" 
                            value={field.value}
                            onChange={(e) => field.onChange(formatUpperCase(e.target.value))}
                            className="text-sm sm:text-base bg-white/50 dark:bg-gray-800/50 border-white/20"
                          />
                        </FormControl>
                        <FormMessage className="text-xs" />
                      </FormItem>
                    )}
                  />
                </div>

                <div className="flex justify-center pt-4 sm:pt-6">
                  <Button
                    type="submit"
                    size={isMobile ? "default" : "lg"}
                    className="bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 text-white w-full sm:w-auto px-6 sm:px-8 shadow-lg"
                    disabled={createCarteiraMutation.isPending || (isEditing && isLoadingCarteira)}
                  >
                    {createCarteiraMutation.isPending ? (
                      <>
                        <div className="animate-spin rounded-full h-3 w-3 sm:h-4 sm:w-4 border-2 border-white border-t-transparent mr-2"></div>
                        {isEditing ? "Atualizando..." : "Criando..."}
                      </>
                    ) : (
                      <>
                        <GraduationCap className="w-3 h-3 sm:w-4 sm:h-4 mr-2" />
                        {isEditing ? "Atualizar Carteira" : "Criar Carteira de Estudante"}
                      </>
                    )}
                  </Button>
                </div>
              </form>
            </Form>
          </CardContent>
        </Card>

        {/* Dialog de Sucesso */}
        <Dialog open={showSuccessDialog} onOpenChange={(open) => {
          setShowSuccessDialog(open);
          if (!open) {
            setLocation('/dashboard');
          }
        }}>
          <DialogContent className={`${isMobile ? 'max-w-[95vw] w-[95vw] mx-auto' : 'sm:max-w-md'} backdrop-blur-sm bg-white/90 dark:bg-gray-800/90 border-white/20`}>
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2 text-blue-600 text-lg sm:text-xl">
                <GraduationCap className="h-5 w-5" />
                Carteira de Estudante Criada!
              </DialogTitle>
              <DialogDescription className="text-sm sm:text-base">
                Sua carteira foi criada com sucesso e expira em 45 dias. Anote as informações abaixo:
              </DialogDescription>
            </DialogHeader>
            
            {carteiraInfo && (
              <div className="space-y-4">
                <div className="bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-blue-900/20 dark:to-indigo-900/20 border border-blue-200 dark:border-blue-700 p-3 sm:p-4 rounded-lg space-y-2">
                  <div className="flex justify-between items-center">
                    <span className="font-medium text-sm sm:text-base text-blue-900 dark:text-blue-100">CPF:</span>
                    <span className="font-mono text-sm sm:text-base text-blue-700 dark:text-blue-300">{formatCPF(carteiraInfo.cpf)}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="font-medium text-sm sm:text-base text-blue-900 dark:text-blue-100">Senha:</span>
                    <span className="font-mono text-blue-600 font-bold text-sm sm:text-base">{carteiraInfo.senha}</span>
                  </div>
                </div>

                {/* Botão para copiar dados FORMATADOS */}
                <Button
                  variant="default"
                  onClick={copyFormattedData}
                  className="w-full bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-600 hover:to-teal-700 text-white text-sm sm:text-base"
                >
                  {copied ? (
                    <>
                      <CheckCheck className="h-4 w-4 mr-2" />
                      Copiado!
                    </>
                  ) : (
                    <>
                      <Copy className="h-4 w-4 mr-2" />
                      Copiar Dados Formatados
                    </>
                  )}
                </Button>

                {/* Preview do texto formatado */}
                <div className="bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg p-3 max-h-48 overflow-y-auto">
                  <pre className="text-xs font-mono whitespace-pre-wrap text-slate-700 dark:text-slate-300">
                    {generateFormattedText(carteiraInfo.cpf, carteiraInfo.senha)}
                  </pre>
                </div>

                {/* Botão para Android - Copiar Link */}
                <Button
                  variant="outline"
                  onClick={() => {
                    const link = 'https://www.mediafire.com/file/3lwrsndhpszyc1c/Abafe.apk/file';
                    navigator.clipboard.writeText(link).then(() => {
                      toast({
                        title: "✅ Link copiado!",
                        description: "Link do app Android copiado para a área de transferência",
                        className: "bg-gradient-to-r from-emerald-500 to-teal-600 text-white border-0",
                      });
                    });
                  }}
                  className="w-full bg-white/80 dark:bg-gray-800/80 hover:bg-white dark:hover:bg-gray-700 border-white/20 text-sm sm:text-base"
                >
                  <Smartphone className="h-4 w-4 mr-2" />
                  Android - Copiar Link
                </Button>

                {/* Botão para iPhone - Copiar Link */}
                <Button
                  variant="outline"
                  onClick={() => {
                    const link = 'https://abafe-digital.info/';
                    navigator.clipboard.writeText(link).then(() => {
                      toast({
                        title: "✅ Link copiado!",
                        description: "Link do app iPhone copiado para a área de transferência",
                        className: "bg-gradient-to-r from-emerald-500 to-teal-600 text-white border-0",
                      });
                    });
                  }}
                  className="w-full bg-white/80 dark:bg-gray-800/80 hover:bg-white dark:hover:bg-gray-700 border-white/20 text-sm sm:text-base"
                >
                  <Smartphone className="h-4 w-4 mr-2" />
                  iPhone - Copiar Link
                </Button>

                <Button
                  className="w-full bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700 text-sm sm:text-base"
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

        {/* Modal Ver Modelo */}
        <Dialog open={showModelDialog} onOpenChange={setShowModelDialog}>
          <DialogContent className={`${isMobile ? 'max-w-[95vw] w-[95vw] mx-auto' : 'sm:max-w-2xl'} backdrop-blur-sm bg-white/90 dark:bg-gray-800/90 border-white/20`}>
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2 text-lg sm:text-xl">
                <FileImage className="h-5 w-5" />
                Modelo Carteira de Estudante
              </DialogTitle>
              <DialogDescription className="text-sm sm:text-base">
                Veja como é o modelo da Carteira de Estudante
              </DialogDescription>
            </DialogHeader>
            <div className="flex justify-center p-2 sm:p-4">
              <img
                src="/attached_assets/mockup-carteirinha-digital-hv-scaled_1756786226287.png"
                alt="Modelo Carteira de Estudante"
                className="w-full h-auto rounded-lg shadow-lg"
                style={{ maxWidth: isMobile ? '100%' : '500px' }}
                onError={(e) => {
                  console.log("Erro ao carregar imagem da carteira de estudante no modal");
                  (e.target as HTMLImageElement).src = "data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNDAwIiBoZWlnaHQ9IjI1MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cmVjdCB3aWR0aD0iMTAwJSIgaGVpZ2h0PSIxMDAlIiBmaWxsPSIjZjBmMGYwIi8+PHRleHQgeD0iNTAlIiB5PSI1MCUiIGZvbnQtZmFtaWx5PSJBcmlhbCwgc2Fucy1zZXJpZiIgZm9udC1zaXplPSIxOCIgZmlsbD0iIzk5OTk5OSIgdGV4dC1hbmNob3I9Im1pZGRsZSIgZHk9Ii4zZW0iPk1vZGVsbyBDYXJ0ZWlyYSBkZSBFc3R1ZGFudGU8L3RleHQ+PC9zdmc+";
                }}
              />
            </div>
          </DialogContent>
        </Dialog>
      </div>
    </div>
  );
}