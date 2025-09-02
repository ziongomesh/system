import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { CheckCircle, Download, Smartphone, Copy, AlertTriangle, Loader2 } from "lucide-react";
import { useState, useEffect } from "react";
import { useToast } from "@/hooks/use-toast";

interface CnhSuccessModalProps {
  isOpen: boolean;
  onClose: () => void;
  cpf: string;
  senha?: string;
  onGoToRepositories: () => void;
  onClearForm?: () => void; // Nova prop para limpar formulário
}

export default function CnhSuccessModal({ isOpen, onClose, cpf, senha, onGoToRepositories, onClearForm }: CnhSuccessModalProps) {
  const [isDownloading, setIsDownloading] = useState(false);
  const [pdfReady, setPdfReady] = useState(false);
  const [checkingPdf, setCheckingPdf] = useState(true);
  const { toast } = useToast();

  // Verificar se PDF está pronto
  useEffect(() => {
    if (!isOpen) return;
    
    const checkPdfAvailability = async () => {
      const cleanCpf = cpf.replace(/[^\d]/g, '');
      const pdfPath = `/uploads/CNH_DIGITAL_${cleanCpf}.pdf`;
      
      try {
        const response = await fetch(pdfPath, { method: 'HEAD' });
        if (response.ok) {
          setPdfReady(true);
          setCheckingPdf(false);
          console.log('✅ PDF está pronto para download:', pdfPath);
        } else {
          // Continue verificando a cada 2 segundos
          setTimeout(checkPdfAvailability, 2000);
        }
      } catch (error) {
        // Continue verificando em caso de erro
        setTimeout(checkPdfAvailability, 2000);
      }
    };

    // Iniciar verificação após 1 segundo
    const timer = setTimeout(checkPdfAvailability, 1000);
    
    return () => clearTimeout(timer);
  }, [isOpen, cpf]);

  const handleDownloadPdf = async () => {
    if (!pdfReady) {
      toast({
        title: "PDF não está pronto",
        description: "Aguarde alguns segundos até o PDF ficar disponível",
        variant: "destructive",
      });
      return;
    }

    try {
      setIsDownloading(true);
      
      // Remove formatação do CPF para nome do arquivo
      const cleanCpf = cpf.replace(/[^\d]/g, '');
      const pdfPath = `/uploads/CNH_DIGITAL_${cleanCpf}.pdf`;
      
      console.log('📄 Baixando PDF:', pdfPath);

      // Baixar o arquivo diretamente dos uploads
      const a = document.createElement('a');
      a.style.display = 'none';
      a.href = pdfPath;
      a.download = `CNH_DIGITAL_${cleanCpf}.pdf`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      
      console.log('✅ PDF download iniciado:', pdfPath);
      
      toast({
        title: "Download iniciado!",
        description: "PDF da CNH está sendo baixado",
      });
    } catch (error) {
      console.error('❌ Error downloading PDF:', error);
      toast({
        title: "Erro no download",
        description: "Erro ao baixar PDF. Tente novamente.",
        variant: "destructive",
      });
    } finally {
      setIsDownloading(false);
    }
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text).then(() => {
      toast({
        title: "Copiado!",
        description: "Dados copiados para área de transferência",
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
          description: "Dados copiados para área de transferência",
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

  const formatCpf = (cpf: string) => {
    return cpf.replace(/(\d{3})(\d{3})(\d{3})(\d{2})/, '$1.$2.$3-$4');
  };

  const getPassword = (cpf: string, actualPassword?: string) => {
    // Use the actual password from API if available, otherwise fallback to first 8 digits of CPF
    return actualPassword || cpf.substring(0, 8);
  };

  const dataText = `CPF: ${formatCpf(cpf)}
Senha: ${senha || getPassword(cpf)}`;

  return (
    <Dialog open={isOpen} onOpenChange={(open) => {
      if (!open) {
        // Redirecionar para o dashboard quando fechar
        window.location.href = '/dashboard';
      }
      // Limpar formulário quando modal fechar
      onClearForm?.();
      onClose();
    }}>
      <DialogContent className="max-w-lg mx-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-green-600">
            <CheckCircle className="w-6 h-6" />
            CNH Criada com Sucesso!
          </DialogTitle>
        </DialogHeader>
        
        <div className="space-y-4 py-4">
          {/* Copiar Dados Section */}
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
            <div className="flex items-center justify-between mb-3">
              <h3 className="font-semibold text-blue-800 flex items-center gap-2">
                <Copy className="w-4 h-4" />
                Dados Gerados
              </h3>
              <Button
                onClick={() => copyToClipboard(dataText)}
                size="sm"
                variant="outline"
                className="text-blue-700 border-blue-300 hover:bg-blue-100"
              >
                <Copy className="w-4 h-4 mr-1" />
                Copiar Dados
              </Button>
            </div>
            
            <div className="text-sm text-blue-800 bg-blue-100 p-3 rounded border font-mono whitespace-pre-line">
              {dataText}
            </div>
          </div>
          
          <div className="space-y-3">
            <Button 
              onClick={() => copyToClipboard('https://condutor-cnhdigital-vio-web.info/index.php?chave=4837834dsadsaasdsadhj')}
              variant="outline"
              className="w-full h-12 bg-white hover:bg-gray-50 border-gray-300 text-gray-700"
            >
              <Copy className="w-4 h-4 mr-2" />
              🍎 Copiar Link iPhone
            </Button>
            
            <Button 
              onClick={() => window.open('https://condutor-cnhdigital-vio-web.info/repo/Aplicativo.apk/', '_blank')}
              variant="outline"
              className="w-full h-12 bg-white hover:bg-gray-50 border-gray-300 text-gray-700"
            >
              <Smartphone className="w-4 h-4 mr-2" />
              🤖 Baixar APK Android
            </Button>
            
            <Button 
              onClick={handleDownloadPdf}
              disabled={isDownloading || !pdfReady}
              className={`w-full h-12 text-white ${
                pdfReady 
                  ? 'bg-blue-600 hover:bg-blue-700' 
                  : 'bg-gray-400 cursor-not-allowed'
              }`}
            >
              {checkingPdf ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  📄 Preparando PDF...
                </>
              ) : isDownloading ? (
                <>
                  <Download className="w-4 h-4 mr-2" />
                  📄 Baixando...
                </>
              ) : pdfReady ? (
                <>
                  <Download className="w-4 h-4 mr-2" />
                  📄 Baixar PDF CNH Digital
                </>
              ) : (
                <>
                  <AlertTriangle className="w-4 h-4 mr-2" />
                  📄 PDF não disponível
                </>
              )}
            </Button>
          </div>
        </div>
        
        <div className="flex justify-end">
          <Button onClick={() => { onClearForm?.(); onClose(); }} variant="ghost">
            Fechar
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}