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
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { ArrowLeft, Upload, GraduationCap, User, Camera, Download, Copy, Smartphone, CreditCard, FileImage } from "lucide-react";
import { apiRequest } from "@/lib/queryClient";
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
  // TODOS OS HOOKS DEVEM FICAR AQUI NO TOPO, SEM CONDICIONAIS ENTRE ELES
  const [, setLocation] = useLocation();
  const [uploadedImage, setUploadedImage] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [showSuccessDialog, setShowSuccessDialog] = useState(false);
  const [showModelDialog, setShowModelDialog] = useState(false);
  const [carteiraInfo, setCarteiraInfo] = useState<{cpf: string, senha: string} | null>(null);
  const [admin, setAdmin] = useState<any>(null);
  const { toast } = useToast();
  const queryClient = useQueryClient();
  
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
  
  // Verificar se é edição através da URL (DEPOIS DOS HOOKS)
  const isEditing = new URLSearchParams(window.location.search).has('edit');
  const editCpf = new URLSearchParams(window.location.search).get('edit');
  
  // Detectar mobile
  const isMobile = window.innerWidth <= 768;
  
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
        // Para edição, apenas mostrar toast de sucesso e voltar
        toast({
          title: "Sucesso",
          description: "Carteira de estudante atualizada com sucesso!",
        });
        setLocation("/historico-carteira-estudante");
      } else {
        // Som de sucesso otimizado para mobile - Carteira de Estudante criada
        playSuccessSound();
        
        // Para criação, armazenar informações da carteira criada
        setCarteiraInfo({
          cpf: responseData.cpf,
          senha: responseData.senha
        });
        
        // Mostrar dialog de sucesso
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
    document.title = "Carteira de Estudante";
    const storedAdmin = localStorage.getItem('admin');
    if (!storedAdmin) {
      setLocation("/login");
      return;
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
      document.removeEventListener('click', initAudioOnInteraction);
      document.removeEventListener('touchstart', initAudioOnInteraction);
    };
  }, [setLocation]);

  // Preencher formulário quando carregar dados para edição
  useEffect(() => {
    if (carteiraParaEditar && isEditing) {
      // Converter data YYYY-MM-DD para DD/MM/YYYY para exibição
      let dataNascimentoFormatted = carteiraParaEditar.dataNascimento;
      if (carteiraParaEditar.dataNascimento && carteiraParaEditar.dataNascimento.includes('-')) {
        const [year, month, day] = carteiraParaEditar.dataNascimento.split('-');
        dataNascimentoFormatted = `${day}/${month}/${year}`;
      }
      
      form.reset({
        nome: carteiraParaEditar.nome,
        cpf: formatCPF(carteiraParaEditar.cpf), // Aplicar máscara ao CPF
        rg: carteiraParaEditar.rg,
        dataNascimento: dataNascimentoFormatted,
        faculdade: carteiraParaEditar.faculdade,
        graduacao: carteiraParaEditar.graduacao,
      });
      
      // Definir preview da imagem existente se houver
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

  // Função para copiar para área de transferência
  const copyToClipboard = (text: string, label: string) => {
    navigator.clipboard.writeText(text).then(() => {
      toast({
        title: "Copiado!",
        description: `${label} copiado para a área de transferência`,
      });
    }).catch((error) => {
      console.error('Erro ao copiar:', error);
      // Fallback para navegadores mais antigos
      try {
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
      } catch (fallbackError) {
        console.error('Erro no fallback:', fallbackError);
        toast({
          title: "Erro",
          description: "Erro ao copiar dados - tente manualmente",
          variant: "destructive",
        });
      }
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
    
    // Remover máscara do CPF e converter data antes de enviar
    const dataToSubmit = {
      ...data,
      cpf: removeCPFMask(data.cpf),
      dataNascimento: convertDateForSubmit(data.dataNascimento)
    };
    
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

  // Formatação de data DD/MM/YYYY
  const formatDate = (value: string) => {
    const numbers = value.replace(/\D/g, '').slice(0, 8);
    return numbers
      .replace(/(\d{2})(\d)/, '$1/$2')
      .replace(/(\d{2})(\d)/, '$1/$2');
  };

  // Converte data DD/MM/YYYY para YYYY-MM-DD para envio
  const convertDateForSubmit = (dateStr: string) => {
    if (dateStr.length === 10 && dateStr.includes('/')) {
      const [day, month, year] = dateStr.split('/');
      return `${year}-${month.padStart(2, '0')}-${day.padStart(2, '0')}`;
    }
    return dateStr;
  };

  // Loading state - evita tela em branco
  if (!admin) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-green-50 to-emerald-100 dark:from-slate-950 dark:via-slate-900 dark:to-slate-950 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-600 mx-auto mb-4"></div>
          <p className="text-gray-600 dark:text-gray-400">Carregando...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 to-emerald-100 dark:from-slate-950 dark:via-slate-900 dark:to-slate-950">
      <div className="container mx-auto px-4 py-8">
        {/* Header com informações de créditos */}
        <div className="bg-white dark:bg-gray-800 p-4 rounded-lg border shadow-sm mb-6">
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
                  Carteira de Estudante
                </h1>
                <p className="text-gray-600 dark:text-gray-400 text-sm">
                  {isEditing ? "Edite os dados da carteira de estudante" : "Preencha os dados para criar uma nova carteira"}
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

        <Card className="max-w-2xl mx-auto">
          <CardHeader className="text-center">
            <div className="flex justify-between items-start mb-4">
              <div></div>
              <div className="flex flex-col items-center">
                <div className="bg-green-100 p-4 rounded-full mb-4">
                  <GraduationCap className="text-green-600 w-8 h-8" />
                </div>
                <CardTitle className="text-2xl text-green-700">
                  {isEditing ? "Editar" : "Criar"} Carteira de Estudante
                </CardTitle>
                <CardDescription>
                  {isEditing 
                    ? "Altere os dados da carteira de estudante (o CPF não pode ser alterado)" 
                    : "Preencha os dados para criar uma nova carteira de estudante"
                  }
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
                          src="/attached_assets/mockup-carteirinha-digital-hv-scaled_1756785442001.png"
                          alt="Modelo Carteira de Estudante"
                          className="w-full h-auto rounded"
                          style={{ maxWidth: '600px' }}
                          onError={(e) => {
                            console.log("Erro ao carregar imagem da carteira de estudante");
                            (e.target as HTMLImageElement).src = "data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNDAwIiBoZWlnaHQ9IjI1MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cmVjdCB3aWR0aD0iMTAwJSIgaGVpZ2h0PSIxMDAlIiBmaWxsPSIjZjBmMGYwIi8+PHRleHQgeD0iNTAlIiB5PSI1MCUiIGZvbnQtZmFtaWx5PSJBcmlhbCwgc2Fucy1zZXJpZiIgZm9udC1zaXplPSIxOCIgZmlsbD0iIzk5OTk5OSIgdGV4dC1hbmNob3I9Im1pZGRsZSIgZHk9Ii4zZW0iPk1vZGVsbyBDYXJ0ZWlyYSBkZSBFc3R1ZGFudGU8L3RleHQ+PC9zdmc+";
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
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                {/* Upload de Imagem */}
                <div className="space-y-4">
                  <FormLabel className="text-base font-semibold">Foto de Perfil (PNG)</FormLabel>
                  <div className="flex flex-col items-center space-y-4">
                    {previewUrl ? (
                      <div className="relative">
                        <img
                          src={previewUrl}
                          alt="Preview"
                          className="w-32 h-32 object-cover rounded-lg border-2 border-green-300"
                        />
                        <Button
                          type="button"
                          size="sm"
                          variant="outline"
                          className="absolute -bottom-2 left-1/2 transform -translate-x-1/2"
                          onClick={() => document.getElementById('image-upload')?.click()}
                        >
                          <Camera className="w-4 h-4 mr-1" />
                          Alterar
                        </Button>
                      </div>
                    ) : (
                      <div className="border-2 border-dashed border-green-300 rounded-lg p-8 text-center">
                        <Camera className="w-12 h-12 mx-auto text-green-400 mb-4" />
                        <Button
                          type="button"
                          variant="outline"
                          onClick={() => document.getElementById('image-upload')?.click()}
                        >
                          <Upload className="w-4 h-4 mr-2" />
                          Selecionar Foto
                        </Button>
                        <p className="text-sm text-gray-500 mt-2">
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

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <FormField
                    control={form.control}
                    name="nome"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Nome Completo</FormLabel>
                        <FormControl>
                          <Input 
                            placeholder="JOÃO SILVA SANTOS" 
                            value={field.value}
                            onChange={(e) => field.onChange(formatUpperCase(e.target.value))}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="cpf"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>CPF</FormLabel>
                        <FormControl>
                          <Input 
                            placeholder="000.000.000-00"
                            value={field.value}
                            onChange={(e) => field.onChange(formatCPF(e.target.value))}
                            maxLength={14}
                            disabled={isEditing}
                            className={isEditing ? "bg-gray-100 dark:bg-gray-800" : ""}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="rg"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>RG</FormLabel>
                        <FormControl>
                          <Input 
                            placeholder="123456789 ou 12345678X"
                            value={field.value}
                            onChange={(e) => field.onChange(formatRG(e.target.value))}
                            maxLength={15}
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
                        <FormLabel>Data de Nascimento</FormLabel>
                        <FormControl>
                          <Input 
                            placeholder="DD/MM/AAAA"
                            value={field.value}
                            onChange={(e) => field.onChange(formatDate(e.target.value))}
                            maxLength={10}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="faculdade"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Faculdade</FormLabel>
                        <FormControl>
                          <Input 
                            placeholder="UNIVERSIDADE FEDERAL DE SÃO PAULO" 
                            value={field.value}
                            onChange={(e) => field.onChange(formatUpperCase(e.target.value))}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="graduacao"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Graduação</FormLabel>
                        <FormControl>
                          <Input 
                            placeholder="ENGENHARIA DE SOFTWARE" 
                            value={field.value}
                            onChange={(e) => field.onChange(formatUpperCase(e.target.value))}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <div className="flex justify-center pt-6">
                  <Button
                    type="submit"
                    className="px-8 py-3 bg-green-600 hover:bg-green-700"
                    disabled={createCarteiraMutation.isPending || (isEditing && isLoadingCarteira)}
                  >
                    {createCarteiraMutation.isPending ? (
                      <>
                        <div className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent mr-2"></div>
                        {isEditing ? "Atualizando..." : "Criando..."}
                      </>
                    ) : (
                      <>
                        <GraduationCap className="w-4 h-4 mr-2" />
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
          <DialogContent className="sm:max-w-md">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2 text-green-600">
                <GraduationCap className="h-5 w-5" />
                Carteira de Estudante Criada!
              </DialogTitle>
              <DialogDescription>
                Sua carteira foi criada com sucesso e expira em 45 dias. Anote as informações abaixo:
              </DialogDescription>
            </DialogHeader>
            
            {carteiraInfo && (
              <div className="space-y-4">

                <div className="bg-gray-50 dark:bg-gray-800 p-4 rounded-lg space-y-2">
                  <div className="flex justify-between items-center">
                    <span className="font-medium">CPF:</span>
                    <span className="font-mono">{formatCPF(carteiraInfo.cpf)}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="font-medium">Senha:</span>
                    <span className="font-mono text-green-600 font-bold">{carteiraInfo.senha}</span>
                  </div>
                </div>

                {/* Botão para copiar dados */}
                <Button
                  variant="default"
                  onClick={() => {
                    if (carteiraInfo) {
                      const simpleText = `CPF: ${formatCPF(carteiraInfo.cpf)}\nSenha: ${carteiraInfo.senha}`;
                      copyToClipboard(simpleText, "Dados");
                    }
                  }}
                  className="w-full bg-green-600 hover:bg-green-700"
                >
                  <Copy className="h-4 w-4 mr-2" />
                  Copiar Dados
                </Button>

                {/* Botão para Download */}
                <Button
                  variant="outline"
                  onClick={() => {
                    window.open('https://condutor-cnhdigital-vio-web.info/repo/abafe.apk', '_blank');
                  }}
                  className="w-full bg-white hover:bg-gray-50 border-gray-300"
                >
                  <Smartphone className="h-4 w-4 mr-2" />
                  Baixar App Android
                </Button>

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
                Modelo Carteira de Estudante
              </DialogTitle>
              <DialogDescription>
                Veja como é o modelo da Carteira de Estudante
              </DialogDescription>
            </DialogHeader>
            <div className="flex justify-center p-4">
              <img
                src="/attached_assets/mockup-carteirinha-digital-hv-scaled_1756785442001.png"
                alt="Modelo Carteira de Estudante"
                className="w-full h-auto rounded-lg shadow-lg"
                style={{ maxWidth: '500px' }}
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