import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { 
  ArrowLeft, 
  FileText, 
  Calendar, 
  User, 
  X, 
  Download, 
  Edit, 
  Trash2, 
  Key, 
  Copy,
  Shield,
  Clock,
  Sparkles,
  Zap,
  Eye,
  CheckCircle,
  AlertCircle,
  MoreVertical,
  History,
  CreditCard,
  FileDown,
  Smartphone,
  Monitor
} from "lucide-react";
import { useLocation } from "wouter";
import { formatDistanceToNow } from "date-fns";
import { ptBR } from "date-fns/locale";
import { useState, useEffect } from "react";
import CnhForm from "@/components/cnh-form";

type CnhData = {
  id: number;
  cpf: string;
  nome: string;
  senha?: string;
  foto1?: string;
  createdAt: string;
  data_expiracao?: string;
  data?: any;
  password?: string;
};

type AdminData = {
  id: number;
  nome: string;
  email: string;
};

export default function CnhsCriadas() {
  const [, setLocation] = useLocation();
  const [editingCnh, setEditingCnh] = useState<CnhData | null>(null);
  const [copiedPassword, setCopiedPassword] = useState<number | null>(null);
  const [selectedCnh, setSelectedCnh] = useState<CnhData | null>(null);
  const [isMobile, setIsMobile] = useState(false);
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
    document.title = "Data Sistemas - Histórico de Serviços";
    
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
  }, [setLocation]);

  const { data: cnhs, isLoading, error, refetch } = useQuery({
    queryKey: ['cnhs', admin?.id],
    queryFn: async (): Promise<CnhData[]> => {
      if (!admin?.id) {
        throw new Error('Admin não autenticado');
      }
      
      try {
        const response = await fetch(`/api/admins/${admin.id}/cnhs`);
        
        if (!response.ok) {
          const errorText = await response.text();
          throw new Error(`Erro ${response.status}: ${errorText || 'Falha ao carregar CNHs'}`);
        }
        
        const data = await response.json();
        
        const mappedData = Array.isArray(data) ? data.map(item => {
          const senha = 
            item.senha || 
            item.password || 
            item.data?.senha || 
            item.data?.password || 
            null;

          return {
            id: item.id,
            cpf: item.cpf,
            nome: item.nome,
            senha: senha,
            foto1: item.foto1,
            createdAt: item.createdAt || item.created_at || item.dataCriacao,
            data_expiracao: item.data_expiracao,
            data: item.data,
            password: item.password
          };
        }) : [];
        
        return mappedData;
      } catch (err) {
        console.error('Erro na requisição:', err);
        throw err;
      }
    },
    enabled: !!admin?.id,
    retry: 1,
    staleTime: 5 * 60 * 1000,
  });

  const deleteMutation = useMutation({
    mutationFn: async (cnhId: number) => {
      const response = await fetch(`/api/cnhs/${cnhId}`, {
        method: 'DELETE',
      });
      
      if (!response.ok) {
        throw new Error('Falha ao excluir CNH');
      }
      
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['cnhs', admin?.id] });
    },
    onError: (error) => {
      console.error('Erro ao excluir CNH:', error);
      alert('Erro ao excluir CNH. Tente novamente.');
    }
  });

  const formatDate = (dateString: string) => {
    try {
      const date = new Date(dateString);
      return formatDistanceToNow(date, { 
        addSuffix: true, 
        locale: ptBR 
      });
    } catch {
      return 'Data inválida';
    }
  };

  // Função para formatar a data de expiração
  const formatExpirationDate = (dateString: string) => {
    try {
      const date = new Date(dateString);
      return date.toLocaleDateString('pt-BR', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric'
      });
    } catch {
      return 'Data inválida';
    }
  };

  const formatCPF = (cpf: string) => {
    const cleaned = cpf.replace(/\D/g, '');
    return cleaned.replace(/(\d{3})(\d{3})(\d{3})(\d{2})/, '$1.$2.$3-$4');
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

  const generateFormattedText = (cpf: string, senha: string, createdAt: string) => {
    const creationDate = new Date(createdAt);
    const expirationDate = new Date(creationDate.getTime() + (45 * 24 * 60 * 60 * 1000));
    
    const formatDate = (date: Date) => {
      return date.toLocaleDateString('pt-BR', {
        day: '2-digit',
        month: '2-digit', 
        year: 'numeric'
      });
    };

    return `Obrigado por gerar seu usuário!
Agradecemos a preferência

Dados do acesso:
📅 Data de criação: ${formatDate(creationDate)}
📅 Válido até: ${formatDate(expirationDate)}

🔹 CPF: ${cpf}
🔹 Senha: ${senha}

Em caso de dúvidas, estamos à disposição.
Atenciosamente,`;
  };

  const handleCopyData = (cnh: CnhData) => {
    const textToCopy = `CPF: ${formatCPF(cnh.cpf)}${cnh.senha ? ` | Senha: ${cnh.senha}` : ''}`;
    navigator.clipboard.writeText(textToCopy);
    setCopiedPassword(cnh.id);
    setTimeout(() => setCopiedPassword(null), 2000);
  };

  const handleCopyFormattedText = (cnh: CnhData) => {
    if (!cnh.senha) {
      alert('Senha não disponível para esta CNH');
      return;
    }
    
    const formattedText = generateFormattedText(cnh.cpf, cnh.senha, cnh.createdAt);
    navigator.clipboard.writeText(formattedText);
    setCopiedPassword(cnh.id);
    setTimeout(() => setCopiedPassword(null), 2000);
  };

  const handleDownloadPDF = (cnh: CnhData) => {
    try {
      const cpfClean = cnh.cpf.replace(/[^\d]/g, '');
      const downloadUrl = `/uploads/CNH_DIGITAL_${cpfClean}.pdf`;
      
      if (/iPad|iPhone|iPod/.test(navigator.userAgent)) {
        window.open(downloadUrl, '_blank');
      } else {
        const link = document.createElement('a');
        link.href = downloadUrl;
        link.download = `CNH_DIGITAL_${cpfClean}.pdf`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
      }
    } catch (error) {
      console.error('Erro ao baixar PDF:', error);
      alert('Erro ao baixar PDF. Tente novamente.');
    }
  };

  const handleDeleteCnh = (cnhId: number, cnhNome: string) => {
    if (confirm(`Tem certeza que deseja excluir a CNH de ${cnhNome}?`)) {
      deleteMutation.mutate(cnhId);
    }
  };

  // Loading State
  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100 dark:from-slate-950 dark:via-blue-950 dark:to-indigo-950 p-4">
        <div className="max-w-6xl mx-auto">
          <div className="mb-8">
            <Button 
              variant="ghost" 
              onClick={() => setLocation("/dashboard")}
              className="mb-4 backdrop-blur-sm bg-white/50 dark:bg-gray-800/50 border-white/20"
            >
              <ArrowLeft className="h-4 w-4 mr-2" />
              {isMobile ? "Voltar" : "Voltar ao Dashboard"}
            </Button>
            <div className="text-center py-12">
              <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-blue-600 mx-auto mb-4"></div>
              <h2 className="text-2xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent mb-2">
                Carregando Histórico
              </h2>
              <p className="text-gray-600 dark:text-gray-400">
                {isMobile ? "Buscando seus serviços..." : "Buscando seus serviços realizados..."}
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
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100 dark:from-slate-950 dark:via-blue-950 dark:to-indigo-950 p-4">
        <div className="max-w-6xl mx-auto">
          <div className="mb-8">
            <Button 
              variant="ghost" 
              onClick={() => setLocation("/dashboard")}
              className="mb-4 backdrop-blur-sm bg-white/50 dark:bg-gray-800/50 border-white/20"
            >
              <ArrowLeft className="h-4 w-4 mr-2" />
              {isMobile ? "Voltar" : "Voltar ao Dashboard"}
            </Button>
            
            <Card className="backdrop-blur-sm bg-white/60 dark:bg-gray-800/60 border-white/20 shadow-xl">
              <CardContent className="p-6 text-center">
                <div className={`${isMobile ? 'w-16 h-16' : 'w-20 h-20'} bg-red-500/10 rounded-full flex items-center justify-center mx-auto mb-4`}>
                  <AlertCircle className={`${isMobile ? 'h-8 w-8' : 'h-10 w-10'} text-red-500`} />
                </div>
                <h3 className={`${isMobile ? 'text-xl' : 'text-2xl'} font-bold text-red-600 mb-3`}>
                  Erro ao Carregar
                </h3>
                <p className="text-gray-600 dark:text-gray-400 mb-6">
                  {error.message || 'Não foi possível carregar o histórico de serviços'}
                </p>
                <div className={`flex ${isMobile ? 'flex-col gap-2' : 'gap-3 justify-center'}`}>
                  <Button 
                    onClick={() => refetch()}
                    className="bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700"
                    size={isMobile ? "default" : "lg"}
                  >
                    <Zap className="h-4 w-4 mr-2" />
                    Tentar Novamente
                  </Button>
                  <Button 
                    variant="outline"
                    onClick={() => setLocation("/dashboard")}
                    size={isMobile ? "default" : "lg"}
                    className="border-white/20"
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
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100 dark:from-slate-950 dark:via-blue-950 dark:to-indigo-950 p-4">
      <div className="max-w-6xl mx-auto">
        
        {/* Header */}
        <div className="mb-6">
          <Button 
            variant="ghost" 
            onClick={() => setLocation("/dashboard")}
            className="mb-4 backdrop-blur-sm bg-white/50 dark:bg-gray-800/50 border-white/20 hover:bg-white/70"
          >
            <ArrowLeft className="h-4 w-4 mr-2" />
            {isMobile ? "Voltar" : "Voltar ao Dashboard"}
          </Button>
          
          <div className="text-center mb-6">
            <div className={`inline-flex items-center justify-center ${isMobile ? 'w-12 h-12' : 'w-16 h-16'} bg-gradient-to-br from-blue-500 to-purple-600 rounded-2xl mb-3`}>
              <History className={`${isMobile ? 'h-6 w-6' : 'h-8 w-8'} text-white`} />
            </div>
            <h1 className={`${isMobile ? 'text-2xl' : 'text-4xl'} font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent mb-2`}>
              Histórico de Serviços
            </h1>
            <p className={`${isMobile ? 'text-sm' : 'text-lg'} text-gray-600 dark:text-gray-400`}>
              {cnhs?.length || 0} serviço(s) realizado(s)
            </p>
          </div>

          {/* Admin Info Card */}
          {admin && (
            <Card className="backdrop-blur-sm bg-white/60 dark:bg-gray-800/60 border-white/20 shadow-lg mb-6">
              <CardContent className={`${isMobile ? 'p-4' : 'p-6'}`}>
                <div className={`flex ${isMobile ? 'flex-col gap-4' : 'items-center justify-between'}`}>
                  <div className={`flex ${isMobile ? 'items-center gap-3' : 'items-center gap-4'}`}>
                    <div className={`${isMobile ? 'w-10 h-10' : 'w-12 h-12'} bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center`}>
                      <User className={`${isMobile ? 'h-5 w-5' : 'h-6 w-6'} text-white`} />
                    </div>
                    <div>
                      <p className={`${isMobile ? 'text-xs' : 'text-sm'} text-gray-600 dark:text-gray-400`}>
                        Serviços realizados por
                      </p>
                      <p className={`${isMobile ? 'text-sm font-semibold' : 'font-bold text-lg'}`}>{admin.nome}</p>
                      <p className={`${isMobile ? 'text-xs' : 'text-sm'} text-gray-500 dark:text-gray-400`}>{admin.email}</p>
                    </div>
                  </div>
                  <Button 
                    onClick={() => setLocation("/cnh-registration")}
                    className={`bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700 shadow-lg ${isMobile ? 'w-full mt-2' : ''}`}
                    size={isMobile ? "default" : "lg"}
                  >
                    <FileText className="h-4 w-4 mr-2" />
                    {isMobile ? "Novo Serviço" : "Novo Serviço"}
                  </Button>
                </div>
              </CardContent>
            </Card>
          )}
        </div>

        {/* Device Indicator */}
        <div className="flex justify-center mb-6">
          <div className="flex items-center gap-2 px-3 py-1 bg-white/50 dark:bg-gray-800/50 backdrop-blur-sm rounded-full border border-white/20">
            {isMobile ? (
              <>
                <Smartphone className="h-3 w-3 text-blue-600" />
                <span className="text-xs text-gray-600 dark:text-gray-400">Modo Mobile</span>
              </>
            ) : (
              <>
                <Monitor className="h-3 w-3 text-purple-600" />
                <span className="text-xs text-gray-600 dark:text-gray-400">Modo Desktop</span>
              </>
            )}
          </div>
        </div>

        {/* CNHs List */}
        {!cnhs || cnhs.length === 0 ? (
          <Card className="backdrop-blur-sm bg-white/60 dark:bg-gray-800/60 border-white/20 shadow-xl">
            <CardContent className={`${isMobile ? 'py-12' : 'py-16'} text-center`}>
              <div className={`${isMobile ? 'w-16 h-16' : 'w-24 h-24'} bg-gradient-to-br from-blue-500/10 to-purple-500/10 rounded-3xl flex items-center justify-center mx-auto mb-4`}>
                <FileText className={`${isMobile ? 'h-8 w-8' : 'h-12 w-12'} text-blue-500`} />
              </div>
              <h3 className={`${isMobile ? 'text-xl' : 'text-2xl'} font-bold text-gray-900 dark:text-white mb-3`}>
                Nenhum Serviço Realizado
              </h3>
              <p className="text-gray-600 dark:text-gray-400 mb-6 max-w-md mx-auto">
                Você ainda não realizou nenhum serviço de CNH.
              </p>
              <Button 
                onClick={() => setLocation("/cnh-registration")}
                size={isMobile ? "default" : "lg"}
                className="bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 shadow-lg"
              >
                <Sparkles className="h-4 w-4 mr-2" />
                Criar Primeira CNH
              </Button>
            </CardContent>
          </Card>
        ) : (
          <div className="grid gap-4">
            {cnhs.map((cnh) => {
              const expirationStatus = getExpirationStatus(cnh.data_expiracao);
              const statusConfig = {
                valid: { color: 'from-green-500 to-emerald-500', icon: CheckCircle, text: 'Válido' },
                warning: { color: 'from-amber-500 to-orange-500', icon: AlertCircle, text: 'Expira em breve' },
                expired: { color: 'from-red-500 to-rose-500', icon: X, text: 'Expirado' },
                unknown: { color: 'from-gray-500 to-slate-500', icon: Clock, text: 'Status desconhecido' }
              };
              const StatusIcon = statusConfig[expirationStatus].icon;
              const formattedExpiration = cnh.data_expiracao ? formatExpirationDate(cnh.data_expiracao) : 'Não definida';

              return (
                <Card 
                  key={cnh.id} 
                  className="backdrop-blur-sm bg-white/60 dark:bg-gray-800/60 border-white/20 shadow-lg hover:shadow-xl transition-all duration-300 group"
                >
                  <CardContent className={isMobile ? "p-4" : "p-6"}>
                    
                    {/* Mobile Layout */}
                    {isMobile ? (
                      <div className="space-y-4">
                        {/* Header */}
                        <div className="flex items-start justify-between">
                          <div className="flex items-center gap-3 flex-1 min-w-0">
                            {/* Photo */}
                            <div className="w-14 h-14 bg-gradient-to-br from-blue-500/10 to-purple-500/10 rounded-xl flex items-center justify-center flex-shrink-0 overflow-hidden border border-white/20">
                              {cnh.foto1 ? (
                                <img 
                                  src={`/uploads/${cnh.cpf.replace(/\D/g, '')}img4.png`} 
                                  alt={`Foto de ${cnh.nome}`}
                                  className="w-full h-full object-cover"
                                  onError={(e) => {
                                    const target = e.target as HTMLImageElement;
                                    target.style.display = 'none';
                                  }}
                                />
                              ) : null}
                              <User className="h-6 w-6 text-blue-500" />
                            </div>
                            
                            {/* Name and Status */}
                            <div className="flex-1 min-w-0">
                              <h3 className="font-bold text-base text-gray-900 dark:text-white truncate mb-1">
                                {cnh.nome}
                              </h3>
                              <Badge className={`bg-gradient-to-r ${statusConfig[expirationStatus].color} text-white border-0 text-xs`}>
                                <StatusIcon className="h-2.5 w-2.5 mr-1" />
                                {statusConfig[expirationStatus].text}
                              </Badge>
                            </div>
                          </div>
                        </div>

                        {/* Credentials */}
                        <div className="bg-gradient-to-r from-blue-50 to-blue-100 dark:from-blue-900/30 dark:to-blue-800/30 border border-blue-200 dark:border-blue-700 rounded-lg p-3">
                          <div className="flex items-center justify-between mb-2">
                            <div className="flex items-center gap-2">
                              <Key className="h-3 w-3 text-blue-600 dark:text-blue-400" />
                              <span className="text-xs font-semibold text-blue-900 dark:text-blue-100">
                                Dados de Acesso
                              </span>
                            </div>
                            {cnh.senha && (
                              <Button
                                variant="ghost"
                                size="sm"
                                className="h-5 w-5 p-0 hover:bg-blue-200 dark:hover:bg-blue-700"
                                onClick={() => handleCopyFormattedText(cnh)}
                              >
                                <Copy className="h-2.5 w-2.5" />
                              </Button>
                            )}
                          </div>
                          
                          <div className="space-y-1 text-xs">
                            <div className="font-mono text-blue-800 dark:text-blue-200">
                              <strong>CPF:</strong> {formatCPF(cnh.cpf)}
                            </div>
                            <div className="font-mono text-blue-800 dark:text-blue-200">
                              <strong>Senha:</strong> {cnh.senha || 'Não disponível'}
                            </div>
                            <div className="text-blue-700 dark:text-blue-300">
                              <strong>Validade:</strong> {formattedExpiration}
                            </div>
                          </div>

                          {copiedPassword === cnh.id && (
                            <div className="text-xs text-green-600 dark:text-green-400 animate-pulse mt-2 text-center font-medium">
                              ✓ Copiado!
                            </div>
                          )}
                        </div>

                        {/* Date Info */}
                        <div className="flex items-center gap-2 text-xs text-gray-600 dark:text-gray-400">
                          <Calendar className="h-3 w-3" />
                          <span>Criado {formatDate(cnh.createdAt)}</span>
                        </div>

                        {/* Actions */}
                        <div className="flex gap-2">
                          <Button 
                            size="sm"
                            className="flex-1 bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white text-xs"
                            onClick={() => handleDownloadPDF(cnh)}
                          >
                            <Download className="h-3 w-3 mr-1" />
                            Baixar PDF
                          </Button>
                          <Button 
                            size="sm"
                            variant="outline"
                            className="flex-1 border-red-200 text-red-600 hover:bg-red-50 hover:text-red-700 text-xs"
                            onClick={() => handleDeleteCnh(cnh.id, cnh.nome)}
                          >
                            <Trash2 className="h-3 w-3 mr-1" />
                            Excluir
                          </Button>
                        </div>
                      </div>
                    ) : (
                      /* Desktop Layout */
                      <div className="flex items-center gap-6">
                        {/* Photo */}
                        <div className="w-20 h-20 bg-gradient-to-br from-blue-500/10 to-purple-500/10 rounded-2xl flex items-center justify-center flex-shrink-0 overflow-hidden border-2 border-white/20 group-hover:scale-105 transition-transform duration-300">
                          {cnh.foto1 ? (
                            <img 
                              src={`/uploads/${cnh.cpf.replace(/\D/g, '')}img4.png`} 
                              alt={`Foto de ${cnh.nome}`}
                              className="w-full h-full object-cover"
                              onError={(e) => {
                                const target = e.target as HTMLImageElement;
                                target.style.display = 'none';
                              }}
                            />
                          ) : null}
                          <User className="h-8 w-8 text-blue-500" />
                        </div>
                        
                        {/* Content */}
                        <div className="flex-1 min-w-0">
                          <div className="flex items-start justify-between mb-4">
                            <div className="flex-1">
                              <div className="flex items-center gap-3 mb-2">
                                <h3 className="font-bold text-xl text-gray-900 dark:text-white truncate">
                                  {cnh.nome}
                                </h3>
                                <Badge className={`bg-gradient-to-r ${statusConfig[expirationStatus].color} text-white border-0`}>
                                  <StatusIcon className="h-3 w-3 mr-1" />
                                  {statusConfig[expirationStatus].text}
                                </Badge>
                              </div>

                              {/* Credentials Section */}
                              <div className="bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-blue-900/20 dark:to-indigo-900/20 border border-blue-200 dark:border-blue-700 rounded-2xl p-4 mb-3">
                                <div className="flex items-center justify-between mb-3">
                                  <div className="flex items-center gap-2">
                                    <Shield className="h-5 w-5 text-blue-600 dark:text-blue-400" />
                                    <span className="font-semibold text-blue-900 dark:text-blue-100">
                                      Credenciais de Acesso
                                    </span>
                                  </div>
                                  <div className="flex gap-2">
                                    <Button
                                      size="sm"
                                      variant="outline"
                                      onClick={() => handleCopyData(cnh)}
                                      className="h-8 text-xs border-blue-200 text-blue-600 hover:bg-blue-50"
                                    >
                                      <Copy className="h-3 w-3 mr-1" />
                                      CPF/Senha
                                    </Button>
                                    {cnh.senha && (
                                      <Button
                                        size="sm"
                                        variant="outline"
                                        onClick={() => handleCopyFormattedText(cnh)}
                                        className="h-8 text-xs border-purple-200 text-purple-600 hover:bg-purple-50"
                                      >
                                        <Copy className="h-3 w-3 mr-1" />
                                        Texto Formatado
                                      </Button>
                                    )}
                                  </div>
                                </div>
                                
                                <div className="grid grid-cols-2 gap-4 mb-3">
                                  <div>
                                    <label className="text-xs font-medium text-blue-700 dark:text-blue-300 mb-1 block">
                                      CPF
                                    </label>
                                    <div className="font-mono text-sm text-blue-900 dark:text-blue-100 bg-white/50 dark:bg-black/20 p-2 rounded-lg">
                                      {formatCPF(cnh.cpf)}
                                    </div>
                                  </div>
                                  <div>
                                    <label className="text-xs font-medium text-blue-700 dark:text-blue-300 mb-1 block">
                                      SENHA
                                    </label>
                                    <div className="font-mono text-sm text-blue-900 dark:text-blue-100 bg-white/50 dark:bg-black/20 p-2 rounded-lg">
                                      {cnh.senha || 'Não disponível'}
                                    </div>
                                  </div>
                                </div>

                                <div className="text-sm text-blue-700 dark:text-blue-300">
                                  <strong>Validade:</strong> {formattedExpiration}
                                </div>

                                {copiedPassword === cnh.id && (
                                  <div className="text-sm text-green-600 dark:text-green-400 animate-pulse mt-3 text-center font-medium">
                                    ✓ Dados copiados para a área de transferência!
                                  </div>
                                )}
                              </div>

                              {/* Date Info */}
                              <div className="flex items-center gap-6 text-sm text-gray-600 dark:text-gray-400">
                                <div className="flex items-center gap-2">
                                  <Calendar className="h-4 w-4" />
                                  <span>Criado {formatDate(cnh.createdAt)}</span>
                                </div>
                                <div className="flex items-center gap-2">
                                  <Clock className="h-4 w-4" />
                                  <span>Expira em {formattedExpiration}</span>
                                </div>
                              </div>
                            </div>
                            
                            {/* Actions */}
                            <div className="flex flex-col gap-2 ml-4">
                              <Button 
                                onClick={() => handleDownloadPDF(cnh)}
                                className="bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white shadow-lg min-w-[120px]"
                                size="lg"
                              >
                                <FileDown className="h-4 w-4 mr-2" />
                                Baixar PDF
                              </Button>
                              <Button 
                                onClick={() => handleDeleteCnh(cnh.id, cnh.nome)}
                                variant="outline"
                                className="border-red-200 text-red-600 hover:bg-red-50 hover:text-red-700 min-w-[120px]"
                                size="lg"
                              >
                                <Trash2 className="h-4 w-4 mr-2" />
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

        {/* Edit Modal */}
        {editingCnh && (
          <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <div className="bg-white dark:bg-gray-800 rounded-2xl w-full max-w-6xl max-h-[90vh] overflow-hidden flex flex-col shadow-2xl border border-white/20">
              <div className="flex items-center justify-between p-6 border-b border-white/20 bg-gradient-to-r from-blue-500/10 to-purple-500/10">
                <div>
                  <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Editar CNH</h2>
                  <p className="text-gray-600 dark:text-gray-400">
                    Editando: {editingCnh.nome} - {formatCPF(editingCnh.cpf)}
                  </p>
                </div>
                <Button 
                  variant="ghost" 
                  size="sm"
                  onClick={() => setEditingCnh(null)}
                  className="h-8 w-8 p-0 hover:bg-white/20"
                >
                  <X className="h-4 w-4" />
                </Button>
              </div>
              
              <div className="flex-1 overflow-y-auto">
                <div className="p-6">
                  <CnhForm 
                    editingData={editingCnh}
                    onSuccess={() => {
                      setEditingCnh(null);
                      queryClient.invalidateQueries({ queryKey: ['cnhs', admin?.id] });
                    }}
                    onCancel={() => setEditingCnh(null)}
                  />
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}