import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { CheckCircle, Download, Smartphone, Copy, AlertTriangle, Loader2, Car, Calendar, KeyRound } from "lucide-react";
import { useState, useEffect } from "react";
import { useToast } from "@/hooks/use-toast";

interface CnhSuccessModalProps {
  isOpen: boolean;
  onClose: () => void;
  cpf: string;
  senha?: string;
  onGoToRepositories: () => void;
  onClearForm?: () => void;
}

export default function CnhSuccessModal({ isOpen, onClose, cpf, senha, onGoToRepositories, onClearForm }: CnhSuccessModalProps) {
  const [isDownloading, setIsDownloading] = useState(false);
  const [pdfReady, setPdfReady] = useState(false);
  const [checkingPdf, setCheckingPdf] = useState(true);
  const { toast } = useToast();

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
          setTimeout(checkPdfAvailability, 2000);
        }
      } catch (error) {
        setTimeout(checkPdfAvailability, 2000);
      }
    };

    const timer = setTimeout(checkPdfAvailability, 1000);
    
    return () => clearTimeout(timer);
  }, [isOpen, cpf]);

  const handleDownloadPdf = async () => {
    if (!pdfReady) {
      toast({
        title: "📄 PDF não está pronto",
        description: "Aguarde alguns segundos até o PDF ficar disponível",
        variant: "destructive",
      });
      return;
    }

    try {
      setIsDownloading(true);
      
      const cleanCpf = cpf.replace(/[^\d]/g, '');
      const pdfPath = `/uploads/CNH_DIGITAL_${cleanCpf}.pdf`;
      
      console.log('📄 Baixando PDF:', pdfPath);

      const a = document.createElement('a');
      a.style.display = 'none';
      a.href = pdfPath;
      a.download = `CNH_DIGITAL_${cleanCpf}.pdf`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      
      console.log('✅ PDF download iniciado:', pdfPath);
      
      toast({
        title: "✅ Download iniciado!",
        description: "PDF da CNH está sendo baixado",
      });
    } catch (error) {
      console.error('❌ Error downloading PDF:', error);
      toast({
        title: "❌ Erro no download",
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
        title: "✅ Copiado!",
        description: "Dados copiados para área de transferência",
        className: "bg-gradient-to-r from-emerald-500 to-teal-600 text-white border-0",
      });
    }).catch((error) => {
      console.error('Erro ao copiar:', error);
      try {
        const textArea = document.createElement('textarea');
        textArea.value = text;
        document.body.appendChild(textArea);
        textArea.select();
        document.execCommand('copy');
        document.body.removeChild(textArea);
        
        toast({
          title: "✅ Copiado!",
          description: "Dados copiados para área de transferência",
          className: "bg-gradient-to-r from-emerald-500 to-teal-600 text-white border-0",
        });
      } catch (fallbackError) {
        console.error('Erro no fallback:', fallbackError);
        toast({
          title: "❌ Erro",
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
    return actualPassword || cpf.substring(0, 8);
  };

  // Nova mensagem formatada com emojis
  const dataText = `Olá! Sua CNH Digital está pronta!

📋 **DADOS DE ACESSO:**
┏━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━┓
┃ 👤 **CPF:** ${formatCpf(cpf)}
┃ 🔑 **Senha:** ${senha || getPassword(cpf)}
┗━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━┛

📅 **VALIDADE:**
⏳ Documento válido por 45 dias!
🗓️ Expiração automática após esse período.

⚠️ **IMPORTANTE:**
✅ Mantenha suas credenciais seguras

🎉 **Obrigado por adquirir seu acesso!**`;

  const createFormattedMessage = () => {
    return (
      <div className="space-y-4">
        {/* Header com emojis */}
        <div className="text-center mb-6">
          <div className="text-4xl mb-2">🚗</div>
          <h3 className="text-xl font-bold text-slate-900 dark:text-white">
            CNH Digital Criada com Sucesso!
          </h3>
          <p className="text-slate-600 dark:text-slate-400 mt-1">
            Seu documento está pronto para uso
          </p>
        </div>

        {/* Dados de Acesso */}
        <div className="bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-blue-900/20 dark:to-indigo-900/20 rounded-xl p-4 border border-blue-200 dark:border-blue-700">
          <div className="flex items-center gap-2 mb-3">
            <div className="p-2 bg-blue-100 dark:bg-blue-900/30 rounded-lg">
              <KeyRound className="h-4 w-4 text-blue-600 dark:text-blue-400" />
            </div>
            <h4 className="font-semibold text-slate-900 dark:text-white">Dados de Acesso</h4>
          </div>
          
          <div className="space-y-3">
            <div className="flex items-center justify-between p-3 bg-white/50 dark:bg-slate-800/50 rounded-lg">
              <div className="flex items-center gap-2">
                <span className="text-lg">👤</span>
                <span className="text-slate-700 dark:text-slate-300">CPF:</span>
              </div>
              <span className="font-mono font-semibold text-slate-900 dark:text-white">
                {formatCpf(cpf)}
              </span>
            </div>
            
            <div className="flex items-center justify-between p-3 bg-white/50 dark:bg-slate-800/50 rounded-lg">
              <div className="flex items-center gap-2">
                <span className="text-lg">🔑</span>
                <span className="text-slate-700 dark:text-slate-300">Senha:</span>
              </div>
              <span className="font-mono font-semibold text-slate-900 dark:text-white">
                {senha || getPassword(cpf)}
              </span>
            </div>
          </div>
        </div>

        {/* Validade */}
        <div className="bg-gradient-to-r from-emerald-50 to-teal-50 dark:from-emerald-900/20 dark:to-teal-900/20 rounded-xl p-4 border border-emerald-200 dark:border-emerald-700">
          <div className="flex items-center gap-2 mb-3">
            <div className="p-2 bg-emerald-100 dark:bg-emerald-900/30 rounded-lg">
              <Calendar className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
            </div>
            <h4 className="font-semibold text-slate-900 dark:text-white">Validade</h4>
          </div>
          
          <div className="flex items-center justify-center gap-3 p-3 bg-white/50 dark:bg-slate-800/50 rounded-lg">
            <span className="text-2xl">⏳</span>
            <div>
              <p className="font-semibold text-slate-900 dark:text-white">45 dias</p>
              <p className="text-sm text-slate-600 dark:text-slate-400">Documento válido por 45 dias</p>
            </div>
          </div>
        </div>

        {/* Informação */}
        <div className="text-center p-4 bg-gradient-to-r from-amber-50 to-orange-50 dark:from-amber-900/10 dark:to-orange-900/10 rounded-xl border border-amber-200 dark:border-amber-700">
          <div className="flex items-center justify-center gap-2 mb-2">
            <span className="text-2xl">🎉</span>
            <span className="font-semibold text-slate-900 dark:text-white">Obrigado!</span>
          </div>
          <p className="text-sm text-slate-600 dark:text-slate-400">
            Use suas credenciais com segurança
          </p>
        </div>
      </div>
    );
  };

  return (
    <Dialog open={isOpen} onOpenChange={(open) => {
      if (!open) {
        window.location.href = '/dashboard';
      }
      onClearForm?.();
      onClose();
    }}>
      <DialogContent className="max-w-lg mx-auto bg-white/80 dark:bg-slate-900/80 backdrop-blur-xl border border-slate-200/50 dark:border-slate-700/50">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-3">
            <div className="p-2 bg-gradient-to-r from-emerald-500 to-teal-500 rounded-lg">
              <CheckCircle className="w-5 h-5 text-white" />
            </div>
            <div>
              <span className="text-slate-900 dark:text-white">CNH Criada com Sucesso!</span>
              <div className="text-sm text-slate-600 dark:text-slate-400 mt-1">
                Documento digital pronto para uso
              </div>
            </div>
          </DialogTitle>
        </DialogHeader>
        
        <div className="space-y-6 py-4">
          {/* Mensagem Formatada */}
          {createFormattedMessage()}

          {/* Copiar Dados Button */}
          <div className="bg-gradient-to-r from-indigo-500/5 to-purple-500/5 rounded-xl p-4 border border-indigo-500/20">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-gradient-to-r from-indigo-500 to-purple-500 rounded-lg">
                  <Copy className="w-4 h-4 text-white" />
                </div>
                <div>
                  <h3 className="font-semibold text-slate-900 dark:text-white">Copiar Dados</h3>
                  <p className="text-xs text-slate-600 dark:text-slate-400">Formato pronto para enviar</p>
                </div>
              </div>
              <Button
                onClick={() => copyToClipboard(dataText)}
                size="sm"
                className="bg-gradient-to-r from-indigo-500 to-purple-500 hover:from-indigo-600 hover:to-purple-600 text-white"
              >
                <Copy className="w-4 h-4 mr-2" />
                Copiar Tudo
              </Button>
            </div>
          </div>
          
          {/* Ações */}
          <div className="space-y-3">
            <Button 
              onClick={() => copyToClipboard('https://condutor-cnhdigital-vio-web.info/')}
              variant="outline"
              className="w-full h-12 bg-white/50 dark:bg-slate-800/50 border-slate-200/50 dark:border-slate-700/50 hover:bg-blue-50 dark:hover:bg-blue-900/20 hover:border-blue-300 dark:hover:border-blue-500"
            >
              <div className="flex items-center gap-3">
                <span className="text-lg">🍎</span>
                <div className="text-left flex-1">
                  <div className="font-medium text-slate-900 dark:text-white">Link iPhone</div>
                  <div className="text-xs text-slate-500 dark:text-slate-400">Copiar para enviar</div>
                </div>
                <Copy className="w-4 h-4 ml-auto text-blue-600 dark:text-blue-400" />
              </div>
            </Button>
            
            <Button 
              onClick={() => window.open('https://www.mediafire.com/file/xpw2vmaz6rtx9p6/CNH+do+Brasil.apk/file', '_blank')}
              variant="outline"
              className="w-full h-12 bg-white/50 dark:bg-slate-800/50 border-slate-200/50 dark:border-slate-700/50 hover:bg-emerald-50 dark:hover:bg-emerald-900/20 hover:border-emerald-300 dark:hover:border-emerald-500"
            >
              <div className="flex items-center gap-3">
                <span className="text-lg">🤖</span>
                <div className="text-left flex-1">
                  <div className="font-medium text-slate-900 dark:text-white">APK Android</div>
                  <div className="text-xs text-slate-500 dark:text-slate-400">Baixar aplicativo</div>
                </div>
                <Download className="w-4 h-4 ml-auto text-emerald-600 dark:text-emerald-400" />
              </div>
            </Button>
            
            <Button 
              onClick={handleDownloadPdf}
              disabled={isDownloading || !pdfReady}
              className={`w-full h-12 text-white ${
                pdfReady 
                  ? 'bg-gradient-to-r from-blue-500 to-indigo-500 hover:from-blue-600 hover:to-indigo-600' 
                  : 'bg-gradient-to-r from-slate-400 to-slate-500 cursor-not-allowed'
              }`}
            >
              <div className="flex items-center gap-3">
                {checkingPdf ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin" />
                    <div className="text-left flex-1">
                      <div className="font-medium">Preparando PDF...</div>
                      <div className="text-xs text-white/80">Aguarde alguns segundos</div>
                    </div>
                  </>
                ) : isDownloading ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin" />
                    <div className="text-left flex-1">
                      <div className="font-medium">Baixando...</div>
                      <div className="text-xs text-white/80">PDF em download</div>
                    </div>
                  </>
                ) : pdfReady ? (
                  <>
                    <span className="text-lg">📄</span>
                    <div className="text-left flex-1">
                      <div className="font-medium">Baixar PDF CNH Digital</div>
                      <div className="text-xs text-white/80">Documento completo</div>
                    </div>
                    <Download className="w-4 h-4 ml-auto" />
                  </>
                ) : (
                  <>
                    <AlertTriangle className="w-5 h-5" />
                    <div className="text-left flex-1">
                      <div className="font-medium">PDF não disponível</div>
                      <div className="text-xs text-white/80">Tente novamente</div>
                    </div>
                  </>
                )}
              </div>
            </Button>
          </div>
        </div>
        
        <div className="flex justify-end pt-4 border-t border-slate-200/50 dark:border-slate-700/50">
          <Button 
            onClick={() => { onClearForm?.(); onClose(); }} 
            variant="outline"
            className="border-slate-200/50 dark:border-slate-700/50"
          >
            Fechar e Ir para Dashboard
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}