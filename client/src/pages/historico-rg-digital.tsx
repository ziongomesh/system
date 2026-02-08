import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { 
  ArrowLeft, 
  Search, 
  User, 
  Edit, 
  Eye, 
  Calendar, 
  MapPin, 
  Download, 
  Trash2, 
  X,
  Copy,
  Shield,
  Clock,
  Sparkles,
  Zap,
  FileText,
  Smartphone,
  Monitor,
  IdCard,
  Building,
  Flag,
  CheckCircle,
  AlertCircle,
  Filter,
  MoreVertical
} from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import { ptBR } from "date-fns/locale";

type RgData = {
  id: number;
  cpf: string;
  nomeCompleto: string;
  nomeSocial?: string;
  dataNascimento: string;
  naturalidade: string;
  genero: string;
  orgaoExpedidor: string;
  local: string;
  dataEmissao: string;
  validade: string;
  uf: string;
  senha: string;
  foto?: string;
  createdAt: string;
  data_expiracao?: string;
};

type AdminData = {
  id: number;
  nome: string;
  email: string;
};

export default function HistoricoRgDigital() {
  const [, setLocation] = useLocation();
  const [searchTerm, setSearchTerm] = useState("");
  const [copiedPassword, setCopiedPassword] = useState<number | null>(null);
  const [isMobile, setIsMobile] = useState(false);
  const [showActionsMenu, setShowActionsMenu] = useState<number | null>(null);
  const queryClient = useQueryClient();
  
  const [admin, setAdmin] = useState<AdminData | null>(null);

  // Detectar se é mobile
  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth <= 768);
    };

    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  useEffect(() => {
    document.title = "Data Sistemas - Histórico de RGs Digitais";
    
    const loadAdmin = () => {
      try {
        const storedAdmin = localStorage.getItem('admin');
        if (storedAdmin) {
          const adminData = JSON.parse(storedAdmin);
          setAdmin(adminData);
        }
      } catch (error) {
        console.error('Erro ao carregar admin:', error);
      }
    };

    loadAdmin();
  }, []);

  // Mutation para exclusão
  const deleteMutation = useMutation({
    mutationFn: async (rgId: number) => {
      const response = await fetch(`/api/rg-digital/${rgId}`, {
        method: 'DELETE',
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        throw new Error(`Erro ao excluir: ${response.status}`);
      }
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/rg-digital', admin?.id] });
    },
    onError: (error) => {
      console.error('Erro ao excluir RG Digital:', error);
      alert("Erro ao excluir RG Digital. Tente novamente.");
    }
  });

  const { data: rgsDigitais, isLoading, error, refetch } = useQuery({
    queryKey: ['/api/rg-digital', admin?.id],
    queryFn: async (): Promise<RgData[]> => {
      if (!admin?.id) {
        throw new Error('Admin não autenticado');
      }
      
      const response = await fetch(`/api/rg-digital/${admin.id}`, {
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
        }
      });

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`Erro ${response.status}: ${errorText || 'Falha ao carregar RGs Digitais'}`);
      }
      
      const data = await response.json();
      return Array.isArray(data) ? data : [];
    },
    enabled: !!admin?.id,
    retry: 1,
    staleTime: 5 * 60 * 1000,
  });

  const handleDeleteRg = (rgId: number, rgNome: string) => {
    if (confirm(`Tem certeza que deseja excluir o RG Digital de ${rgNome}?`)) {
      deleteMutation.mutate(rgId);
    }
  };

  const handleDownloadPDF = (rg: RgData) => {
    try {
      const cpfClean = rg.cpf.replace(/[^\d]/g, '');
      const downloadUrl = `/uploads/RG_DIGITAL_${cpfClean}.pdf`;
      
      if (/iPad|iPhone|iPod/.test(navigator.userAgent)) {
        window.open(downloadUrl, '_blank');
      } else {
        const link = document.createElement('a');
        link.href = downloadUrl;
        link.download = `RG_DIGITAL_${cpfClean}.pdf`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
      }
    } catch (error) {
      console.error('Erro ao baixar PDF:', error);
      alert('Erro ao baixar PDF. Tente novamente.');
    }
  };

  const handleCopyData = (rg: RgData) => {
    const textToCopy = `CPF: ${formatCPF(rg.cpf)} | Senha: ${rg.senha || 'Não informada'}`;
    navigator.clipboard.writeText(textToCopy);
    setCopiedPassword(rg.id);
    setTimeout(() => setCopiedPassword(null), 2000);
  };

  const generateFormattedText = (rg: RgData) => {
    const creationDate = parseDateBR(rg.createdAt.split('T')[0]);

    const expirationDate = rg.data_expiracao
      ? parseDateBR(rg.data_expiracao)
      : new Date(creationDate.getTime() + 45 * 24 * 60 * 60 * 1000);

    const formatDate = (date: Date) => {
      return date.toLocaleDateString('pt-BR', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
      });
    };

    return `🆔 RG Digital - Documento de Identificação

  Dados Pessoais:
  👤 Nome: ${rg.nomeCompleto}
  📋 CPF: ${formatCPF(rg.cpf)}
  🎂 Data de Nascimento: ${formatDateShort(rg.dataNascimento)}
  📍 Naturalidade: ${rg.naturalidade}
  ⚧ Gênero: ${rg.genero}
  ${rg.nomeSocial ? `🌈 Nome Social: ${rg.nomeSocial}\n` : ''}

  Dados do Documento:
  🏛️ Órgão Expedidor: ${rg.orgaoExpedidor}
  📍 Local: ${rg.local}
  📅 Data de Emissão: ${formatDateShort(rg.dataEmissao)}
  ⏰ Validade: ${formatDateShort(rg.validade)}
  🚩 UF: ${rg.uf}

  Credenciais de Acesso:
  🔑 CPF: ${formatCPF(rg.cpf)}
  🔒 Senha: ${rg.senha || 'Não informada'}

  Datas:
  📅 Criação: ${formatDate(creationDate)}
  ⏰ Expiração: ${formatDate(expirationDate)}

  Em caso de dúvidas, entre em contato.
  Atenciosamente,`;
  };


  const handleCopyFormattedText = (rg: RgData) => {
    const formattedText = generateFormattedText(rg);
    navigator.clipboard.writeText(formattedText);
    setCopiedPassword(rg.id);
    setTimeout(() => setCopiedPassword(null), 2000);
  };

  const filteredRgs = rgsDigitais?.filter((rg: RgData) => 
    rg.nomeCompleto.toLowerCase().includes(searchTerm.toLowerCase()) ||
    rg.cpf.includes(searchTerm.replace(/\D/g, ''))
  ) || [];

  const formatCPF = (cpf: string) => {
    const cleaned = cpf.replace(/\D/g, '');
    return cleaned.replace(/(\d{3})(\d{3})(\d{3})(\d{2})/, '$1.$2.$3-$4');
  };

  const formatDate = (dateString: string) => {
    try {
      const date = parseDateBR(dateString);
      return formatDistanceToNow(date, {
        addSuffix: true,
        locale: ptBR
      });
    } catch {
      return 'Data inválida';
    }
  };


const formatDateShort = (dateString: string) => {
  try {
    const date = parseDateBR(dateString);
    return date.toLocaleDateString('pt-BR');
  } catch {
    return 'Data inválida';
  }
};


const parseDateBR = (dateString: string) => {
  if (!dateString) return new Date(NaN);

  // Remove hora se vier ISO
  const cleanDate = dateString.split('T')[0];

  const [year, month, day] = cleanDate.split('-').map(Number);

  return new Date(year, month - 1, day);
};


  const getExpirationStatus = (expirationDate?: string) => {
    if (!expirationDate) return 'unknown';
    
    const expDate = new Date(expirationDate);
    const today = new Date();
    const diffTime = expDate.getTime() - today.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    
    if (diffDays < 0) return 'expired';
    if (diffDays <= 7) return 'warning';
    return 'valid';
  };

  // Loading State
  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 p-3 sm:p-4">
        <div className="max-w-6xl mx-auto">
          <div className="mb-6 sm:mb-8">
            <Button 
              variant="ghost" 
              onClick={() => setLocation("/dashboard")}
              className="mb-3 sm:mb-4 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-xs sm:text-sm"
              size={isMobile ? "sm" : "default"}
            >
              <ArrowLeft className="h-3 w-3 sm:h-4 sm:w-4 mr-1 sm:mr-2" />
              {isMobile ? "Voltar" : "Voltar ao Dashboard"}
            </Button>
            <div className="text-center py-8 sm:py-12">
              <div className="animate-spin rounded-full h-12 w-12 sm:h-16 sm:w-16 border-b-2 border-blue-600 mx-auto mb-3 sm:mb-4"></div>
              <h2 className="text-lg sm:text-2xl font-bold text-gray-900 dark:text-white mb-2">
                Carregando Histórico
              </h2>
              <p className="text-xs sm:text-sm text-gray-600 dark:text-gray-400">
                {isMobile ? "Buscando seus RGs..." : "Buscando seus RGs Digitais..."}
              </p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Error State
  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 p-3 sm:p-4">
        <div className="max-w-6xl mx-auto">
          <div className="mb-6 sm:mb-8">
            <Button 
              variant="ghost" 
              onClick={() => setLocation("/dashboard")}
              className="mb-3 sm:mb-4 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-xs sm:text-sm"
              size={isMobile ? "sm" : "default"}
            >
              <ArrowLeft className="h-3 w-3 sm:h-4 sm:w-4 mr-1 sm:mr-2" />
              {isMobile ? "Voltar" : "Voltar ao Dashboard"}
            </Button>
            
            <Card className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 shadow-lg">
              <CardContent className="p-4 sm:p-6 text-center">
                <div className={`${isMobile ? 'w-12 h-12' : 'w-16 h-16 sm:w-20 sm:h-20'} bg-red-100 dark:bg-red-900/20 rounded-full flex items-center justify-center mx-auto mb-3 sm:mb-4`}>
                  <X className={`${isMobile ? 'h-6 w-6' : 'h-8 w-8 sm:h-10 sm:w-10'} text-red-500`} />
                </div>
                <h3 className={`${isMobile ? 'text-lg' : 'text-xl sm:text-2xl'} font-bold text-red-600 mb-2 sm:mb-3`}>
                  Erro ao Carregar
                </h3>
                <p className="text-xs sm:text-sm text-gray-600 dark:text-gray-400 mb-4 sm:mb-6">
                  {error.message || 'Não foi possível carregar o histórico de RGs Digitais'}
                </p>
                <div className={`flex ${isMobile ? 'flex-col gap-2' : 'gap-3 justify-center'}`}>
                  <Button 
                    onClick={() => refetch()}
                    className="bg-blue-600 hover:bg-blue-700 text-white text-xs sm:text-sm"
                    size={isMobile ? "sm" : "lg"}
                  >
                    <Zap className="h-3 w-3 sm:h-4 sm:w-4 mr-1 sm:mr-2" />
                    Tentar Novamente
                  </Button>
                  <Button 
                    variant="outline"
                    onClick={() => setLocation("/dashboard")}
                    size={isMobile ? "sm" : "lg"}
                    className="border-gray-300 dark:border-gray-600 text-xs sm:text-sm"
                  >
                    Voltar ao Dashboard
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 p-3 sm:p-4">
      <div className="max-w-6xl mx-auto">
        
        {/* Header */}
        <div className="mb-4 sm:mb-6">
          <Button 
            variant="ghost" 
            onClick={() => setLocation("/dashboard")}
            className="mb-3 sm:mb-4 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700 text-xs sm:text-sm"
            size={isMobile ? "sm" : "default"}
          >
            <ArrowLeft className="h-3 w-3 sm:h-4 sm:w-4 mr-1 sm:mr-2" />
            {isMobile ? "Voltar" : "Voltar ao Dashboard"}
          </Button>
          
          <div className="text-center mb-4 sm:mb-6">
            <div className={`inline-flex items-center justify-center ${isMobile ? 'w-10 h-10' : 'w-12 h-12 sm:w-16 sm:h-16'} bg-blue-600 rounded-xl sm:rounded-2xl mb-2 sm:mb-3`}>
              <IdCard className={`${isMobile ? 'h-5 w-5' : 'h-6 w-6 sm:h-8 sm:w-8'} text-white`} />
            </div>
            <h1 className={`${isMobile ? 'text-xl' : 'text-2xl sm:text-4xl'} font-bold text-gray-900 dark:text-white mb-1 sm:mb-2`}>
              Histórico RG Digital
            </h1>
            <p className={`${isMobile ? 'text-xs' : 'text-sm sm:text-lg'} text-gray-600 dark:text-gray-400`}>
              {rgsDigitais?.length || 0} RG(s) Digital(is) criado(s)
            </p>
          </div>

          {/* Admin Info Card */}
          {admin && (
            <Card className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 shadow-lg mb-4 sm:mb-6">
              <CardContent className={`${isMobile ? 'p-3' : 'p-4 sm:p-6'}`}>
                <div className={`flex ${isMobile ? 'flex-col gap-3' : 'items-center justify-between gap-4'}`}>
                  <div className={`flex ${isMobile ? 'items-center gap-2' : 'items-center gap-3 sm:gap-4'}`}>
                    <div className={`${isMobile ? 'w-8 h-8' : 'w-10 h-10 sm:w-12 sm:h-12'} bg-blue-600 rounded-full flex items-center justify-center flex-shrink-0`}>
                      <User className={`${isMobile ? 'h-4 w-4' : 'h-5 w-5 sm:h-6 sm:w-6'} text-white`} />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className={`${isMobile ? 'text-xs' : 'text-xs sm:text-sm'} text-gray-600 dark:text-gray-400`}>
                        RGs Digitais criados por
                      </p>
                      <p className={`${isMobile ? 'text-sm font-semibold' : 'font-bold text-base sm:text-lg'} text-gray-900 dark:text-white truncate`}>{admin.nome}</p>
                      <p className={`${isMobile ? 'text-xs' : 'text-xs sm:text-sm'} text-gray-500 dark:text-gray-400 truncate`}>{admin.email}</p>
                    </div>
                  </div>
                  <Button 
                    onClick={() => setLocation("/rg-digital")}
                    className={`bg-blue-600 hover:bg-blue-700 text-white shadow-lg ${isMobile ? 'w-full mt-2 text-xs' : 'text-sm sm:text-base'} whitespace-nowrap`}
                    size={isMobile ? "sm" : "lg"}
                  >
                    <IdCard className={`${isMobile ? 'h-3 w-3' : 'h-4 w-4'} mr-1 sm:mr-2`} />
                    {isMobile ? "Novo RG" : "Novo RG Digital"}
                  </Button>
                </div>
              </CardContent>
            </Card>
          )}
        </div>

        {/* Device Indicator */}
        <div className="flex justify-center mb-4 sm:mb-6">
          <div className="flex items-center gap-1 sm:gap-2 px-2 sm:px-3 py-1 bg-white dark:bg-gray-800 rounded-full border border-gray-200 dark:border-gray-700">
            {isMobile ? (
              <>
                <Smartphone className="h-3 w-3 text-blue-600" />
                <span className="text-xs text-gray-600 dark:text-gray-400">Mobile</span>
              </>
            ) : (
              <>
                <Monitor className="h-3 w-3 text-purple-600" />
                <span className="text-xs text-gray-600 dark:text-gray-400">Desktop</span>
              </>
            )}
          </div>
        </div>

        {/* Busca */}
        <Card className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 shadow-lg mb-4 sm:mb-6">
          <CardContent className={`${isMobile ? 'p-3' : 'p-4 sm:p-6'}`}>
            <div className="flex gap-2 sm:gap-4">
              <div className="relative flex-1">
                <Search className="absolute left-2 sm:left-3 top-1/2 transform -translate-y-1/2 h-3 w-3 sm:h-4 sm:w-4 text-gray-400" />
                <Input
                  placeholder="Buscar por nome ou CPF..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className={`${isMobile ? 'pl-8 text-xs h-9' : 'pl-10 text-sm h-11'} bg-white dark:bg-gray-800 border-gray-300 dark:border-gray-600`}
                />
              </div>
              {!isMobile && (
                <Button variant="outline" size="lg" className="border-gray-300 dark:border-gray-600">
                  <Filter className="h-4 w-4 mr-2" />
                  Filtrar
                </Button>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Lista de RGs */}
        {!rgsDigitais || rgsDigitais.length === 0 ? (
          <Card className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 shadow-xl">
            <CardContent className={`${isMobile ? 'py-8' : 'py-12 sm:py-16'} text-center`}>
              <div className={`${isMobile ? 'w-12 h-12' : 'w-16 h-16 sm:w-24 sm:h-24'} bg-blue-100 dark:bg-blue-900/20 rounded-2xl sm:rounded-3xl flex items-center justify-center mx-auto mb-3 sm:mb-4`}>
                <IdCard className={`${isMobile ? 'h-6 w-6' : 'h-8 w-8 sm:h-12 sm:w-12'} text-blue-500`} />
              </div>
              <h3 className={`${isMobile ? 'text-lg' : 'text-xl sm:text-2xl'} font-bold text-gray-900 dark:text-white mb-2 sm:mb-3`}>
                Nenhum RG Digital Criado
              </h3>
              <p className="text-xs sm:text-sm text-gray-600 dark:text-gray-400 mb-4 sm:mb-6 max-w-md mx-auto">
                Você ainda não criou nenhum RG Digital.
              </p>
              <Button 
                onClick={() => setLocation("/rg-digital")}
                size={isMobile ? "sm" : "lg"}
                className="bg-blue-600 hover:bg-blue-700 text-white shadow-lg text-xs sm:text-sm"
              >
                <Sparkles className="h-3 w-3 sm:h-4 sm:w-4 mr-1 sm:mr-2" />
                Criar Primeiro RG
              </Button>
            </CardContent>
          </Card>
        ) : (
          <div className="grid gap-3 sm:gap-4">
            {filteredRgs.map((rg) => {
              const expirationStatus = getExpirationStatus(rg.data_expiracao);
              const statusConfig = {
                valid: { color: 'bg-green-500 text-white', icon: CheckCircle, text: 'Válido' },
                warning: { color: 'bg-amber-500 text-white', icon: AlertCircle, text: 'Expira em breve' },
                expired: { color: 'bg-red-500 text-white', icon: X, text: 'Expirado' },
                unknown: { color: 'bg-gray-500 text-white', icon: Clock, text: 'Status desconhecido' }
              };
              const StatusIcon = statusConfig[expirationStatus].icon;
              const formattedExpiration = rg.data_expiracao ? formatDateShort(rg.data_expiracao) : 'Não definida';

              return (
                <Card 
                  key={rg.id} 
                  className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 shadow-lg hover:shadow-xl transition-all duration-300"
                >
                  <CardContent className={isMobile ? "p-3" : "p-4 sm:p-6"}>
                    
                    {/* Mobile Layout */}
                    {isMobile ? (
                      <div className="space-y-3">
                        {/* Header */}
                        <div className="flex items-start justify-between">
                          <div className="flex items-center gap-2 flex-1 min-w-0">
                            {/* Photo */}
                            <div className="w-12 h-16 bg-blue-100 dark:bg-blue-900/20 rounded-lg flex items-center justify-center flex-shrink-0 overflow-hidden border border-gray-200 dark:border-gray-700">
                              {rg.foto ? (
                                <img 
                                  src={`/uploads/${rg.cpf.replace(/\D/g, '')}_foto.png`} 
                                  alt={`Foto de ${rg.nomeCompleto}`}
                                  className="w-full h-full object-cover"
                                  onError={(e) => {
                                    const target = e.target as HTMLImageElement;
                                    target.style.display = 'none';
                                  }}
                                />
                              ) : null}
                              <User className="h-5 w-5 text-blue-500" />
                            </div>
                            
                            {/* Name and Status */}
                            <div className="flex-1 min-w-0">
                              <h3 className="font-bold text-sm text-gray-900 dark:text-white truncate mb-1">
                                {rg.nomeCompleto}
                              </h3>
                              <div className="flex flex-wrap gap-1 mb-1">
                                <Badge className={`${statusConfig[expirationStatus].color} border-0 text-[10px] px-1.5 py-0.5`}>
                                  <StatusIcon className="h-2 w-2 mr-0.5" />
                                  {statusConfig[expirationStatus].text}
                                </Badge>
                                <Badge variant="outline" className="text-[10px] border-blue-200 text-blue-700 dark:text-blue-300 px-1.5 py-0.5">
                                  {rg.uf}
                                </Badge>
                              </div>
                            </div>
                          </div>
                          
                          {/* Mobile Actions Menu */}
                          <div className="relative">
                            <Button
                              variant="ghost"
                              size="sm"
                              className="h-7 w-7 p-0"
                              onClick={() => setShowActionsMenu(showActionsMenu === rg.id ? null : rg.id)}
                            >
                              <MoreVertical className="h-3 w-3" />
                            </Button>
                            
                            {showActionsMenu === rg.id && (
                              <div className="absolute right-0 top-8 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg shadow-lg z-10 min-w-[120px]">
                                <Button
                                  variant="ghost"
                                  className="w-full justify-start text-xs h-8"
                                  onClick={() => {
                                    handleDownloadPDF(rg);
                                    setShowActionsMenu(null);
                                  }}
                                >
                                  <Download className="h-3 w-3 mr-2" />
                                  Baixar PDF
                                </Button>
                                <Button
                                  variant="ghost"
                                  className="w-full justify-start text-xs h-8"
                                  onClick={() => {
                                    handleCopyData(rg);
                                    setShowActionsMenu(null);
                                  }}
                                >
                                  <Copy className="h-3 w-3 mr-2" />
                                  Copiar Dados
                                </Button>
                                <Button
                                  variant="ghost"
                                  className="w-full justify-start text-xs h-8 text-red-600 hover:text-red-700"
                                  onClick={() => {
                                    handleDeleteRg(rg.id, rg.nomeCompleto);
                                    setShowActionsMenu(null);
                                  }}
                                >
                                  <Trash2 className="h-3 w-3 mr-2" />
                                  Excluir
                                </Button>
                              </div>
                            )}
                          </div>
                        </div>

                        {/* Credentials */}
                        <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-700 rounded-lg p-2">
                          <div className="flex items-center justify-between mb-1">
                            <div className="flex items-center gap-1">
                              <Shield className="h-3 w-3 text-blue-600 dark:text-blue-400" />
                              <span className="text-xs font-semibold text-blue-900 dark:text-blue-100">
                                Dados de Acesso
                              </span>
                            </div>
                          </div>
                          
                          <div className="space-y-1 text-xs">
                            <div className="font-mono text-blue-800 dark:text-blue-200">
                              <strong>CPF:</strong> {formatCPF(rg.cpf)}
                            </div>
                            <div className="font-mono text-blue-800 dark:text-blue-200">
                              <strong>Senha:</strong> {rg.senha || 'Não informada'}
                            </div>
                            <div className="text-blue-700 dark:text-blue-300">
                              <strong>Validade:</strong> {formattedExpiration}
                            </div>
                          </div>

                          {copiedPassword === rg.id && (
                            <div className="text-xs text-green-600 dark:text-green-400 animate-pulse mt-1 text-center font-medium">
                              ✓ Copiado!
                            </div>
                          )}
                        </div>

                        {/* Document Info */}
                        <div className="bg-purple-50 dark:bg-purple-900/20 border border-purple-200 dark:border-purple-700 rounded-lg p-2">
                          <div className="flex items-center gap-1 mb-1">
                            <FileText className="h-3 w-3 text-purple-600" />
                            <span className="text-xs font-semibold text-purple-900 dark:text-purple-100">
                              Dados do Documento
                            </span>
                          </div>
                          <div className="space-y-1 text-xs">
                            <div className="text-purple-800 dark:text-purple-200">
                              <strong>Órgão:</strong> {rg.orgaoExpedidor}
                            </div>
                            <div className="text-purple-800 dark:text-purple-200">
                              <strong>Local:</strong> {rg.local}
                            </div>
                            <div className="text-purple-800 dark:text-purple-200">
                              <strong>Emissão:</strong> {formatDateShort(rg.dataEmissao)}
                            </div>
                          </div>
                        </div>

                        {/* Personal Info */}
                        <div className="bg-indigo-50 dark:bg-indigo-900/20 border border-indigo-200 dark:border-indigo-700 rounded-lg p-2">
                          <div className="flex items-center gap-1 mb-1">
                            <User className="h-3 w-3 text-indigo-600" />
                            <span className="text-xs font-semibold text-indigo-900 dark:text-indigo-100">
                              Dados Pessoais
                            </span>
                          </div>
                          <div className="space-y-1 text-xs">
                            <div className="text-indigo-800 dark:text-indigo-200">
                              <strong>Nascimento:</strong> {formatDateShort(rg.dataNascimento)}
                            </div>
                            <div className="text-indigo-800 dark:text-indigo-200">
                              <strong>Naturalidade:</strong> {rg.naturalidade}
                            </div>
                            <div className="text-indigo-800 dark:text-indigo-200">
                              <strong>Gênero:</strong> {rg.genero}
                            </div>
                            {rg.nomeSocial && (
                              <div className="text-indigo-800 dark:text-indigo-200">
                                <strong>Nome Social:</strong> {rg.nomeSocial}
                              </div>
                            )}
                          </div>
                        </div>

                        {/* Date Info */}
                        <div className="flex items-center gap-2 text-xs text-gray-600 dark:text-gray-400">
                          <Calendar className="h-3 w-3" />
                          <span>Criado {formatDate(rg.createdAt)}</span>
                        </div>

                        {/* Actions for larger mobile screens */}
                        <div className="flex gap-2">
                          <Button 
                            size="sm"
                            className="flex-1 bg-blue-600 hover:bg-blue-700 text-white text-xs"
                            onClick={() => handleDownloadPDF(rg)}
                          >
                            <Download className="h-3 w-3 mr-1" />
                            Baixar PDF
                          </Button>
                          <Button 
                            size="sm"
                            variant="outline"
                            className="flex-1 border-purple-200 text-purple-600 hover:bg-purple-50 hover:text-purple-700 text-xs"
                            onClick={() => handleCopyData(rg)}
                          >
                            <Copy className="h-3 w-3 mr-1" />
                            Copiar Dados
                          </Button>
                        </div>
                      </div>
                    ) : (
                      /* Desktop Layout */
                      <div className="flex items-start gap-4 sm:gap-6">
                        {/* Photo */}
                        <div className="flex flex-col items-center gap-3 sm:gap-4">
                          <div className="w-24 h-32 sm:w-32 sm:h-40 bg-blue-100 dark:bg-blue-900/20 rounded-lg sm:rounded-xl flex items-center justify-center overflow-hidden border-2 border-gray-200 dark:border-gray-700">
                            {rg.foto ? (
                              <img 
                                src={`/uploads/${rg.cpf.replace(/\D/g, '')}_foto.png`} 
                                alt={`Foto de ${rg.nomeCompleto}`}
                                className="w-full h-full object-cover"
                                onError={(e) => {
                                  const target = e.target as HTMLImageElement;
                                  target.style.display = 'none';
                                }}
                              />
                            ) : null}
                            {!rg.foto && (
                              <User className="h-8 w-8 sm:h-12 sm:w-12 text-blue-500" />
                            )}
                          </div>
                          <div className="text-center">
                            <p className="text-xs sm:text-sm font-medium text-gray-600 dark:text-gray-400">Foto RG</p>
                            <p className="text-[10px] sm:text-xs text-gray-500 dark:text-gray-500">{isMobile ? '24x32' : '32x40'}px</p>
                          </div>
                        </div>

                        {/* Content */}
                        <div className="flex-1 min-w-0">
                          <div className="flex items-start justify-between mb-3 sm:mb-4">
                            <div className="flex-1">
                              <div className="flex items-center gap-2 sm:gap-3 mb-1 sm:mb-2">
                                <h3 className="font-bold text-lg sm:text-xl text-gray-900 dark:text-white truncate">
                                  {rg.nomeCompleto}
                                </h3>
                                <Badge className={`${statusConfig[expirationStatus].color} border-0 text-xs sm:text-sm`}>
                                  <StatusIcon className="h-2.5 w-2.5 sm:h-3 sm:w-3 mr-1" />
                                  {statusConfig[expirationStatus].text}
                                </Badge>
                                <Badge variant="outline" className="border-blue-200 text-blue-600 dark:text-blue-400 text-xs sm:text-sm">
                                  <Flag className="h-2.5 w-2.5 sm:h-3 sm:w-3 mr-1" />
                                  {rg.uf}
                                </Badge>
                              </div>

                              {/* Credentials Section */}
                              <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-700 rounded-xl sm:rounded-2xl p-3 sm:p-4 mb-2 sm:mb-3">
                                <div className="flex items-center justify-between mb-2 sm:mb-3">
                                  <div className="flex items-center gap-1 sm:gap-2">
                                    <Shield className="h-4 w-4 sm:h-5 sm:w-5 text-blue-600 dark:text-blue-400" />
                                    <span className="font-semibold text-blue-900 dark:text-blue-100 text-sm sm:text-base">
                                      Credenciais de Acesso
                                    </span>
                                  </div>
                                  <div className="flex gap-1 sm:gap-2">
                                    <Button
                                      size="sm"
                                      variant="outline"
                                      onClick={() => handleCopyData(rg)}
                                      className="h-7 sm:h-8 text-xs border-blue-200 text-blue-600 hover:bg-blue-50"
                                    >
                                      <Copy className="h-3 w-3 mr-1" />
                                      CPF/Senha
                                    </Button>
                                    <Button
                                      size="sm"
                                      variant="outline"
                                      onClick={() => handleCopyFormattedText(rg)}
                                      className="h-7 sm:h-8 text-xs border-purple-200 text-purple-600 hover:bg-purple-50"
                                    >
                                      <Copy className="h-3 w-3 mr-1" />
                                      Texto Completo
                                    </Button>
                                  </div>
                                </div>
                                
                                <div className="grid grid-cols-2 gap-2 sm:gap-4 mb-2 sm:mb-3">
                                  <div>
                                    <label className="text-xs font-medium text-blue-700 dark:text-blue-300 mb-1 block">
                                      CPF
                                    </label>
                                    <div className="font-mono text-xs sm:text-sm text-blue-900 dark:text-blue-100 bg-white dark:bg-gray-800 p-1.5 sm:p-2 rounded-lg border border-gray-200 dark:border-gray-700">
                                      {formatCPF(rg.cpf)}
                                    </div>
                                  </div>
                                  <div>
                                    <label className="text-xs font-medium text-blue-700 dark:text-blue-300 mb-1 block">
                                      SENHA
                                    </label>
                                    <div className="font-mono text-xs sm:text-sm text-blue-900 dark:text-blue-100 bg-white dark:bg-gray-800 p-1.5 sm:p-2 rounded-lg border border-gray-200 dark:border-gray-700">
                                      {rg.senha || 'Não informada'}
                                    </div>
                                  </div>
                                </div>

                                <div className="text-xs sm:text-sm text-blue-700 dark:text-blue-300">
                                  <strong>Validade:</strong> {formattedExpiration}
                                </div>

                                {copiedPassword === rg.id && (
                                  <div className="text-xs sm:text-sm text-green-600 dark:text-green-400 animate-pulse mt-2 text-center font-medium">
                                    ✓ Dados copiados para a área de transferência!
                                  </div>
                                )}
                              </div>

                              {/* Document and Personal Info Grid */}
                              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 sm:gap-4 mb-2 sm:mb-3">
                                {/* Document Info */}
                                <div className="bg-purple-50 dark:bg-purple-900/20 border border-purple-200 dark:border-purple-700 rounded-lg sm:rounded-xl p-2 sm:p-4">
                                  <div className="flex items-center gap-1 sm:gap-2 mb-2 sm:mb-3">
                                    <FileText className="h-3 w-3 sm:h-4 sm:w-4 text-purple-600" />
                                    <span className="font-semibold text-purple-900 dark:text-purple-100 text-xs sm:text-sm">
                                      Dados do Documento
                                    </span>
                                  </div>
                                  <div className="space-y-1 sm:space-y-2 text-xs sm:text-sm">
                                    <div>
                                      <span className="font-medium text-purple-700 dark:text-purple-300">Órgão:</span>
                                      <div className="text-purple-900 dark:text-purple-100">{rg.orgaoExpedidor}</div>
                                    </div>
                                    <div>
                                      <span className="font-medium text-purple-700 dark:text-purple-300">Local:</span>
                                      <div className="text-purple-900 dark:text-purple-100">{rg.local}</div>
                                    </div>
                                    <div>
                                      <span className="font-medium text-purple-700 dark:text-purple-300">Emissão:</span>
                                      <div className="text-purple-900 dark:text-purple-100">{formatDateShort(rg.dataEmissao)}</div>
                                    </div>
                                  </div>
                                </div>

                                {/* Personal Info */}
                                <div className="bg-indigo-50 dark:bg-indigo-900/20 border border-indigo-200 dark:border-indigo-700 rounded-lg sm:rounded-xl p-2 sm:p-4">
                                  <div className="flex items-center gap-1 sm:gap-2 mb-2 sm:mb-3">
                                    <User className="h-3 w-3 sm:h-4 sm:w-4 text-indigo-600" />
                                    <span className="font-semibold text-indigo-900 dark:text-indigo-100 text-xs sm:text-sm">
                                      Dados Pessoais
                                    </span>
                                  </div>
                                  <div className="space-y-1 sm:space-y-2 text-xs sm:text-sm">
                                    <div>
                                      <span className="font-medium text-indigo-700 dark:text-indigo-300">Nascimento:</span>
                                      <div className="text-indigo-900 dark:text-indigo-100">{formatDateShort(rg.dataNascimento)}</div>
                                    </div>
                                    <div>
                                      <span className="font-medium text-indigo-700 dark:text-indigo-300">Naturalidade:</span>
                                      <div className="text-indigo-900 dark:text-indigo-100">{rg.naturalidade}</div>
                                    </div>
                                    <div>
                                      <span className="font-medium text-indigo-700 dark:text-indigo-300">Gênero:</span>
                                      <div className="text-indigo-900 dark:text-indigo-100">{rg.genero}</div>
                                    </div>
                                    {rg.nomeSocial && (
                                      <div>
                                        <span className="font-medium text-indigo-700 dark:text-indigo-300">Nome Social:</span>
                                        <div className="text-indigo-900 dark:text-indigo-100">{rg.nomeSocial}</div>
                                      </div>
                                    )}
                                  </div>
                                </div>
                              </div>

                              {/* Date Info */}
                              <div className="flex items-center gap-3 sm:gap-6 text-xs sm:text-sm text-gray-600 dark:text-gray-400">
                                <div className="flex items-center gap-1 sm:gap-2">
                                  <Calendar className="h-3 w-3 sm:h-4 sm:w-4" />
                                  <span>Criado {formatDate(rg.createdAt)}</span>
                                </div>
                                <div className="flex items-center gap-1 sm:gap-2">
                                  <Clock className="h-3 w-3 sm:h-4 sm:w-4" />
                                  <span>Expira em {formattedExpiration}</span>
                                </div>
                              </div>
                            </div>
                            
                            {/* Actions */}
                            <div className="flex flex-col gap-1 sm:gap-2 ml-2 sm:ml-4">
                              <Button 
                                onClick={() => handleDownloadPDF(rg)}
                                className="bg-blue-600 hover:bg-blue-700 text-white shadow-lg min-w-[100px] sm:min-w-[120px] text-xs sm:text-sm"
                                size={isMobile ? "sm" : "lg"}
                              >
                                <Download className="h-3 w-3 sm:h-4 sm:w-4 mr-1 sm:mr-2" />
                                Baixar PDF
                              </Button>
                              <Button 
                                onClick={() => handleDeleteRg(rg.id, rg.nomeCompleto)}
                                variant="outline"
                                className="border-red-200 text-red-600 hover:bg-red-50 hover:text-red-700 min-w-[100px] sm:min-w-[120px] text-xs sm:text-sm"
                                size={isMobile ? "sm" : "lg"}
                              >
                                <Trash2 className="h-3 w-3 sm:h-4 sm:w-4 mr-1 sm:mr-2" />
                                Excluir
                              </Button>
                            </div>
                          </div>
                        </div>
                      </div>
                    )}
                  </CardContent>
                </Card>
              );
            })}
          </div>
        )}

        {/* Estatísticas quando há busca */}
        {searchTerm && filteredRgs.length > 0 && (
          <Card className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 mt-4 sm:mt-6">
            <CardContent className="p-3 sm:p-4">
              <div className="text-center text-xs sm:text-sm text-gray-600 dark:text-gray-400">
                Mostrando {filteredRgs.length} de {rgsDigitais?.length || 0} RG(s) Digital(is)
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}