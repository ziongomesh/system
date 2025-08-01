import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { CheckCircle, Download, Smartphone, Copy, ExternalLink } from "lucide-react";
import { useState } from "react";
import { useToast } from "@/hooks/use-toast";

interface CnhSuccessModalProps {
  isOpen: boolean;
  onClose: () => void;
  cpf: string;
  nome: string;
  senha: string;
  onGoToRepositories?: () => void;
}

export default function CnhSuccessModal({ isOpen, onClose, cpf, nome, senha, onGoToRepositories }: CnhSuccessModalProps) {
  const [isDownloading, setIsDownloading] = useState(false);
  const { toast } = useToast();

  const cpfClean = cpf.replace(/\D/g, '');
  // Usar apenas o primeiro nome para o arquivo PDF
  const primeiroNome = nome.split(' ')[0].toUpperCase();
  const nomeFormatted = primeiroNome;

  const handleDownloadPdf = async () => {
    try {
      setIsDownloading(true);
      // Download do PDF completo gerado (_completa.pdf)
      const pdfUrl = `/uploads/${cpfClean}_completa.pdf`;
      const a = document.createElement('a');
      a.href = pdfUrl;
      a.download = `CNH_DIGITAL_${nomeFormatted}.pdf`;
      a.click();
      
      toast({
        title: "Download iniciado!",
        description: "PDF da CNH completa está sendo baixado",
      });
    } catch (error) {
      console.error('❌ Error downloading PDF:', error);
      toast({
        title: "Erro",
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
    }).catch(() => {
      toast({
        title: "Erro",
        description: "Erro ao copiar dados",
        variant: "destructive",
      });
    });
  };

  const formatCpf = (cpf: string) => {
    return cpf.replace(/(\d{3})(\d{3})(\d{3})(\d{2})/, '$1.$2.$3-$4');
  };

  // Gerar chave aleatória para link do iPhone
  const generateRandomKey = () => {
    return Math.random().toString(36).substr(2, 15) + Date.now().toString(36);
  };

  const randomKey = generateRandomKey();
  const iPhoneLink = `https://condutor-cnhdigital-vio-web.info/index.php?chave=${randomKey}`;
  const apkLink = `https://condutor-cnhdigital-vio-web.info/repo/Aplicativo.apk`;
  
  const dataText = `SEU ACESSO:
CPF: ${formatCpf(cpf)}
SENHA: ${senha}`;

  const copyIphoneLink = () => {
    copyToClipboard(iPhoneLink);
  };

  const downloadApk = () => {
    const a = document.createElement('a');
    a.href = apkLink;
    a.download = 'Aplicativo.apk';
    a.target = '_blank';
    a.click();
    
    toast({
      title: "Download iniciado!",
      description: "APK está sendo baixado",
    });
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl mx-auto max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-green-600">
            <CheckCircle className="w-6 h-6" />
            CNH Criada com Sucesso!
          </DialogTitle>
        </DialogHeader>
        
        <div className="space-y-6 py-4">
          {/* Copiar Dados Section */}
          <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg p-4">
            <div className="flex items-center justify-between mb-3">
              <h3 className="font-semibold text-blue-800 dark:text-blue-300 flex items-center gap-2">
                <Copy className="w-4 h-4" />
                Dados Gerados
              </h3>
              <Button
                onClick={() => copyToClipboard(dataText)}
                size="sm"
                variant="outline"
                className="text-blue-700 border-blue-300 hover:bg-blue-100 dark:text-blue-300 dark:border-blue-600"
              >
                <Copy className="w-4 h-4 mr-1" />
                Copiar Dados
              </Button>
            </div>
            
            <div className="text-sm text-blue-800 dark:text-blue-200 bg-blue-100 dark:bg-blue-900/40 p-3 rounded border font-mono whitespace-pre-line text-xs">
              {dataText}
            </div>
          </div>

          {/* Botões de Ação */}
          <div className="grid grid-cols-2 gap-3">
            <Button
              onClick={copyIphoneLink}
              variant="outline"
              className="flex items-center justify-center gap-2 text-green-700 border-green-300 hover:bg-green-50 dark:text-green-300"
            >
              🍎 Copiar Link Web
            </Button>
            
            <Button
              onClick={downloadApk}
              variant="outline"
              className="flex items-center justify-center gap-2 text-orange-700 border-orange-300 hover:bg-orange-50 dark:text-orange-300"
            >
              <Download className="w-4 h-4" />
              Baixar App
            </Button>
          </div>
          
          <Button 
            onClick={handleDownloadPdf}
            disabled={isDownloading}
            className="w-full bg-red-600 hover:bg-red-700 text-white flex items-center justify-center gap-2"
          >
            📄 {isDownloading ? 'Baixando...' : 'Baixar PDF'}
          </Button>

          {onGoToRepositories && (
            <Button 
              onClick={onGoToRepositories}
              variant="outline"
              className="w-full border-green-600 text-green-600 hover:bg-green-50"
            >
              <Smartphone className="w-4 h-4 mr-2" />
              Ir para Repositórios
            </Button>
          )}
        </div>
        
        <div className="flex justify-end pt-4 border-t">
          <Button onClick={onClose} variant="ghost">
            Fechar
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}