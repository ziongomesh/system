import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ArrowLeft, IdCard, FileText, CreditCard, Zap, Sparkles, Shield, Clock, UserCheck } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import CnhForm from "@/components/cnh-form";
import CnhPreview from "@/components/cnh-preview";
import CnhSuccess from "@/components/cnh-success";

interface Admin {
  id: number;
  nome: string;
  key: string;
  creditos: number;
  rank: string;
  profilePhoto?: string;
}

export default function CnhRegistration() {
  const [cnhData, setCnhData] = useState<any>(null);
  const [showPreview, setShowPreview] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const [successData, setSuccessData] = useState<any>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [admin, setAdmin] = useState<Admin | null>(null);
  const [isMobile, setIsMobile] = useState(false);
  const [, setLocation] = useLocation();
  const { toast } = useToast();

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
    document.title = "Data Sistemas - Criar CNH";
    const storedAdmin = localStorage.getItem("admin");
    if (!storedAdmin) {
      setLocation("/login");
      return;
    }
    setAdmin(JSON.parse(storedAdmin));
  }, [setLocation]);

  const handleFormSubmit = (data: any) => {
    console.log("🔍 handleFormSubmit received data:", data);
    console.log("🔍 Senha in handleFormSubmit:", data.senha);
    setCnhData(data);
    setSuccessData(data);
    setShowSuccess(true);
    setShowPreview(false);
  };

  const handlePreviewGenerated = (data: any) => {
    setCnhData(data);
    setShowPreview(true);
    setIsEditing(false);
  };

  const handleEditData = () => {
    setIsEditing(true);
    setShowPreview(false);
    
    // ALERTA quando volta para edição - requer novo upload de foto e assinatura
    setTimeout(() => {
      try {
        const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
        const oscillator = audioContext.createOscillator();
        const gainNode = audioContext.createGain();
        
        oscillator.connect(gainNode);
        gainNode.connect(audioContext.destination);
        
        oscillator.frequency.setValueAtTime(800, audioContext.currentTime);
        gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
        
        oscillator.start(audioContext.currentTime);
        gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.1);
        oscillator.stop(audioContext.currentTime + 0.1);
        
        setTimeout(() => {
          const osc2 = audioContext.createOscillator();
          const gain2 = audioContext.createGain();
          osc2.connect(gain2);
          gain2.connect(audioContext.destination);
          osc2.frequency.setValueAtTime(800, audioContext.currentTime);
          gain2.gain.setValueAtTime(0.3, audioContext.currentTime);
          osc2.start();
          gain2.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.1);
          osc2.stop(audioContext.currentTime + 0.1);
          
          setTimeout(() => {
            const osc3 = audioContext.createOscillator();
            const gain3 = audioContext.createGain();
            osc3.connect(gain3);
            gain3.connect(audioContext.destination);
            osc3.frequency.setValueAtTime(800, audioContext.currentTime);
            gain3.gain.setValueAtTime(0.3, audioContext.currentTime);
            osc3.start();
            gain3.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.1);
            osc3.stop(audioContext.currentTime + 0.1);
          }, 200);
        }, 200);
      } catch (error) {
        console.log('Som de alerta não disponível:', error);
      }
      
      toast({
        title: "⚠️ Atenção - Modo de Edição",
        description: "É necessário fazer upload da foto e assinatura novamente para atualizar a CNH!",
        variant: "destructive",
        duration: 6000,
      });
    }, 500);
  };

  const handleClosePreview = () => {
    setShowPreview(false);
    setCnhData(null);
    setIsEditing(false);
    handleClearForm();
  };

  const handleSuccessReset = () => {
    setShowSuccess(false);
    setSuccessData(null);
    setCnhData(null);
    setShowPreview(false);
    setIsEditing(false);
  };

  const handleClearForm = () => {
    console.log('🧹 LIMPEZA COMPLETA: Clearing form via modal close');
    localStorage.removeItem('tempCnhData');
    setCnhData(null);
    setSuccessData(null);
    setShowPreview(false);
    setIsEditing(false);
    setShowSuccess(false);
    console.log('🧹 LIMPEZA COMPLETA: Formulário totalmente limpo!');
  };

  // Loading state
  if (!admin) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100 dark:from-slate-950 dark:via-blue-950 dark:to-indigo-950 flex items-center justify-center p-4">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-2">Carregando</h2>
          <p className="text-gray-600 dark:text-gray-400">Preparando o sistema...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100 dark:from-slate-950 dark:via-blue-950 dark:to-indigo-950">
      {/* Header Moderno */}
      <div className="backdrop-blur-sm bg-white/80 dark:bg-gray-800/80 border-b border-white/20 dark:border-gray-700/20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div className="flex items-center gap-4">
              <Button
                variant="outline"
                size={isMobile ? "sm" : "default"}
                onClick={() => setLocation("/dashboard")}
                className="backdrop-blur-sm bg-white/50 dark:bg-gray-800/50 border-white/20"
              >
                <ArrowLeft className="h-4 w-4 mr-2" />
                {isMobile ? "Voltar" : "Voltar ao Dashboard"}
              </Button>
              <div className="min-w-0">
              </div>
            </div>
            
            {/* Status Info */}
            <div className="flex flex-col sm:items-end gap-2">
              <div className="flex items-center gap-2">
                <CreditCard className="h-4 w-4 text-blue-600" />
                <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                  Saldo: {admin?.creditos ?? 0} créditos
                </span>
              </div>
              {!showSuccess && !showPreview && (
                <Badge className="bg-gradient-to-r from-amber-500 to-orange-500 text-white border-0 text-xs">
                  <Zap className="h-3 w-3 mr-1" />
                  Usa 1 crédito
                </Badge>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <main className="container mx-auto px-4 sm:px-6 py-6 sm:py-8">
        {/* Features Cards */}
        {!showPreview && !showSuccess && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
            <Card className="backdrop-blur-sm bg-white/60 dark:bg-gray-800/60 border-white/20">
              <CardContent className="p-4 flex items-center gap-3">
                <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-blue-600 rounded-lg flex items-center justify-center">
                  <Shield className="h-5 w-5 text-white" />
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-900 dark:text-white">Documento Seguro</p>
                  <p className="text-xs text-gray-600 dark:text-gray-400">Validação oficial</p>
                </div>
              </CardContent>
            </Card>

            <Card className="backdrop-blur-sm bg-white/60 dark:bg-gray-800/60 border-white/20">
              <CardContent className="p-4 flex items-center gap-3">
                <div className="w-10 h-10 bg-gradient-to-br from-green-500 to-emerald-600 rounded-lg flex items-center justify-center">
                  <UserCheck className="h-5 w-5 text-white" />
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-900 dark:text-white">Processo Rápido</p>
                  <p className="text-xs text-gray-600 dark:text-gray-400">Conclua em minutos</p>
                </div>
              </CardContent>
            </Card>

            <Card className="backdrop-blur-sm bg-white/60 dark:bg-gray-800/60 border-white/20">
              <CardContent className="p-4 flex items-center gap-3">
                <div className="w-10 h-10 bg-gradient-to-br from-purple-500 to-purple-600 rounded-lg flex items-center justify-center">
                  <Clock className="h-5 w-5 text-white" />
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-900 dark:text-white">Validade 45 Dias</p>
                  <p className="text-xs text-gray-600 dark:text-gray-400">Tempo de uso garantido</p>
                </div>
              </CardContent>
            </Card>
          </div>
        )}

        {/* Progress Indicator */}
        {!showSuccess && (
          <div className="flex justify-center mb-8">
            <div className="flex items-center gap-4 bg-white/60 dark:bg-gray-800/60 backdrop-blur-sm rounded-full px-6 py-3 border border-white/20">
              <div className={`flex items-center gap-2 ${!showPreview ? 'text-blue-600' : 'text-gray-400'}`}>
                <div className={`w-8 h-8 rounded-full flex items-center justify-center ${!showPreview ? 'bg-blue-600 text-white' : 'bg-gray-200 dark:bg-gray-700'}`}>
                  1
                </div>
                <span className="text-sm font-medium">Preencher Dados</span>
              </div>
              
              <div className="w-8 h-0.5 bg-gray-300 dark:bg-gray-600"></div>
              
              <div className={`flex items-center gap-2 ${showPreview ? 'text-blue-600' : 'text-gray-400'}`}>
                <div className={`w-8 h-8 rounded-full flex items-center justify-center ${showPreview ? 'bg-blue-600 text-white' : 'bg-gray-200 dark:bg-gray-700'}`}>
                  2
                </div>
                <span className="text-sm font-medium">Visualizar</span>
              </div>
            </div>
          </div>
        )}

        {/* Main Content Area */}
        <div className="space-y-8">
          {showSuccess && successData ? (
            <CnhSuccess data={successData} onReset={handleSuccessReset} onClearForm={handleClearForm} />
          ) : !showPreview ? (
            <div className="max-w-4xl mx-auto">
              <Card className="backdrop-blur-sm bg-white/60 dark:bg-gray-800/60 border-white/20 shadow-xl">
                <CardHeader className="text-center pb-4">
                  <div className="flex justify-center mb-4">
                    <div className="w-16 h-16 bg-gradient-to-br from-blue-500 to-purple-600 rounded-2xl flex items-center justify-center">
                      <IdCard className="h-8 w-8 text-white" />
                    </div>
                  </div>
                  <CardTitle className="text-2xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                    Criar CNH Digital
                  </CardTitle>
                  <CardDescription className="text-base">
                    Preencha os dados abaixo para gerar sua Carteira Nacional de Habilitação digital
                  </CardDescription>
                </CardHeader>
                <CardContent className="px-6 pb-6">
                  <CnhForm
                    onFormSubmit={handleFormSubmit}
                    onPreviewGenerated={handlePreviewGenerated}
                    initialData={isEditing ? cnhData : undefined}
                  />
                </CardContent>
              </Card>
            </div>
          ) : (
            <CnhPreview
              cnhData={cnhData}
              onClose={handleClosePreview}
              onEdit={handleEditData}
            />
          )}
        </div>

        {/* Additional Info */}
        {!showPreview && !showSuccess && (
          <div className="max-w-4xl mx-auto mt-8">
            <Card className="backdrop-blur-sm bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-blue-900/20 dark:to-indigo-900/20 border-blue-200 dark:border-blue-700">
              <CardContent className="p-6">
                <div className="flex items-start gap-4">
                  <div className="w-10 h-10 bg-blue-100 dark:bg-blue-900/30 rounded-lg flex items-center justify-center flex-shrink-0">
                    <Sparkles className="h-5 w-5 text-blue-600" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-blue-900 dark:text-blue-100 mb-2">
                      Informações Importantes
                    </h3>
                    <ul className="text-sm text-blue-800 dark:text-blue-200 space-y-1">
                      <li>• Certifique-se de que todas as imagens tenham fundo transparente</li>
                      <li>• Use imagens em alta qualidade para melhor resultado</li>
                      <li>• O documento gerado terá validade de 45 dias</li>
                      <li>• Mantenha suas credenciais em local seguro</li>
                    </ul>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        )}
      </main>

      {/* Floating Action Button para Mobile */}
      {isMobile && !showPreview && !showSuccess && (
        <div className="fixed bottom-6 right-6 z-50">
          <Button 
            size="lg"
            className="rounded-full w-14 h-14 bg-gradient-to-r from-blue-500 to-purple-600 shadow-lg"
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          >
            <ArrowLeft className="h-6 w-6 rotate-90" />
          </Button>
        </div>
      )}
    </div>
  );
}