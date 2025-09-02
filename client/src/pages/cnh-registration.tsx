import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { ArrowLeft, IdCard, FileText, CreditCard } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import CnhForm from "@/components/cnh-form";
import CnhPreview from "@/components/cnh-preview";
import CnhSuccess from "@/components/cnh-success";
import Logo from "@/components/logo";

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
  const [, setLocation] = useLocation();
  const { toast } = useToast();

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
      // Som de alerta usando API de áudio do navegador
      try {
        // Criar um som de alerta usando oscilador
        const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
        const oscillator = audioContext.createOscillator();
        const gainNode = audioContext.createGain();
        
        oscillator.connect(gainNode);
        gainNode.connect(audioContext.destination);
        
        // Configurar som de alerta (3 bipes rápidos)
        oscillator.frequency.setValueAtTime(800, audioContext.currentTime);
        gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
        
        // Primeiro bipe
        oscillator.start(audioContext.currentTime);
        gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.1);
        oscillator.stop(audioContext.currentTime + 0.1);
        
        // Segundo e terceiro bipes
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
      
      // Toast visual
      toast({
        title: "⚠️ Atenção - Modo de Edição",
        description: "É necessário fazer upload da foto e assinatura novamente para atualizar a CNH!",
        variant: "destructive",
        duration: 6000,
      });
    }, 500); // Delay para garantir que o toast apareça depois da transição
  };

  const handleClosePreview = () => {
    setShowPreview(false);
    setCnhData(null);
    setIsEditing(false);
    // Limpar formulário também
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
    
    // Limpar localStorage
    localStorage.removeItem('tempCnhData');
    
    // Resetar estados
    setCnhData(null);
    setSuccessData(null);
    setShowPreview(false);
    setIsEditing(false);
    setShowSuccess(false);
    
    console.log('🧹 LIMPEZA COMPLETA: Formulário totalmente limpo!');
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

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-gray-900 dark:to-gray-800">
      {/* Header com informações de créditos */}
      <div className="bg-white dark:bg-gray-800 p-4 shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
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
                  CNH Digital
                </h1>
                <p className="text-gray-600 dark:text-gray-400 text-sm">
                  Sistema oficial de geração de CNH
                </p>
              </div>
            </div>
            
            {/* Saldo e Aviso */}
            <div className="text-right">
              <div className="flex items-center gap-2 mb-1">
                <CreditCard className="h-4 w-4 text-blue-600" />
                <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                  Saldo: {admin?.creditos ?? 0} créditos
                </span>
              </div>
              {!showSuccess && !showPreview && (
                <div className="flex items-center gap-1 text-amber-600">
                  <span className="text-xs">⚠️ Usa 1 crédito para criar</span>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <main className="container mx-auto px-6 py-8">
        <div className="space-y-8">
          {showSuccess && successData ? (
            <CnhSuccess data={successData} onReset={handleSuccessReset} onClearForm={handleClearForm} />
          ) : !showPreview ? (
            <CnhForm
              onFormSubmit={handleFormSubmit}
              onPreviewGenerated={handlePreviewGenerated}
              initialData={isEditing ? cnhData : undefined}
            />
          ) : (
            <CnhPreview
              cnhData={cnhData}
              onClose={handleClosePreview}
              onEdit={handleEditData}
            />
          )}
        </div>
      </main>
    </div>
  );
}