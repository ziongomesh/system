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
  onGoToRepositories?: () => void;
}

export default function CnhSuccessModal({ isOpen, onClose, cpf, nome, onGoToRepositories }: CnhSuccessModalProps) {
  const [isDownloading, setIsDownloading] = useState(false);
  const { toast } = useToast();

  const cpfClean = cpf.replace(/\D/g, '');
  const nomeFormatted = nome.replace(/\s+/g, '_').toUpperCase();

  const handleDownloadPdf = async () => {
    try {
      setIsDownloading(true);
      // Download do PDF completo gerado
      const pdfUrl = `/uploads/CNH_DIGITAL_${nomeFormatted}.pdf`;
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

  const downloadMatrix = (matrixNumber: number, matrixName: string) => {
    const url = `/uploads/${cpfClean}img${matrixNumber}.png`;
    const a = document.createElement('a');
    a.href = url;
    a.download = `${matrixName}_${cpfClean}.png`;
    a.click();
    
    toast({
      title: "Download iniciado!",
      description: `${matrixName} está sendo baixada`,
    });
  };

  const downloadQRCode = () => {
    const url = `/uploads/${cpfClean}qrimg5.png`;
    const a = document.createElement('a');
    a.href = url;
    a.download = `QR_CODE_${cpfClean}.png`;
    a.click();
    
    toast({
      title: "Download iniciado!",
      description: "QR Code está sendo baixado",
    });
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
SENHA: (senha que definiu)

SEGUE A BAIXO, APK E PDF.

LINK IPHONE: ${iPhoneLink}
APK ANDROID: ${apkLink}`;

  const copyIphoneLink = () => {
    copyToClipboard(iPhoneLink);
  };

  const copyApkLink = () => {
    copyToClipboard(apkLink);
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

          {/* Links Section */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-lg p-4">
              <h4 className="font-semibold text-green-800 dark:text-green-300 mb-2 flex items-center gap-2">
                <Smartphone className="w-4 h-4" />
                Link iPhone
              </h4>
              <div className="text-xs font-mono bg-green-100 dark:bg-green-900/40 p-2 rounded mb-2 break-all">
                {iPhoneLink}
              </div>
              <Button
                onClick={copyIphoneLink}
                size="sm"
                variant="outline"
                className="w-full text-green-700 border-green-300 hover:bg-green-100 dark:text-green-300"
              >
                <Copy className="w-4 h-4 mr-1" />
                Copiar Link iPhone
              </Button>
            </div>

            <div className="bg-orange-50 dark:bg-orange-900/20 border border-orange-200 dark:border-orange-800 rounded-lg p-4">
              <h4 className="font-semibold text-orange-800 dark:text-orange-300 mb-2 flex items-center gap-2">
                <Download className="w-4 h-4" />
                APK Android
              </h4>
              <div className="text-xs font-mono bg-orange-100 dark:bg-orange-900/40 p-2 rounded mb-2 break-all">
                {apkLink}
              </div>
              <Button
                onClick={copyApkLink}
                size="sm"
                variant="outline"
                className="w-full text-orange-700 border-orange-300 hover:bg-orange-100 dark:text-orange-300"
              >
                <Copy className="w-4 h-4 mr-1" />
                Copiar Link APK
              </Button>
            </div>
          </div>
          
          {/* Downloads Section */}
          <div className="space-y-3">
            <h3 className="font-semibold text-gray-800 dark:text-gray-200">Downloads Disponíveis</h3>
            
            <Button 
              onClick={handleDownloadPdf}
              disabled={isDownloading}
              className="w-full bg-blue-600 hover:bg-blue-700 text-white"
            >
              <Download className="w-4 h-4 mr-2" />
              {isDownloading ? 'Baixando...' : `Baixar PDF: CNH_DIGITAL_${nomeFormatted}.pdf`}
            </Button>
            
            <div className="grid grid-cols-2 gap-2">
              <Button 
                onClick={() => downloadMatrix(1, 'LIMPA1')}
                variant="outline"
                size="sm"
                className="text-xs"
              >
                <Download className="w-3 h-3 mr-1" />
                LIMPA1
              </Button>
              
              <Button 
                onClick={() => downloadMatrix(2, 'LIMPA2')}
                variant="outline"
                size="sm"
                className="text-xs"
              >
                <Download className="w-3 h-3 mr-1" />
                LIMPA2
              </Button>
              
              <Button 
                onClick={() => downloadMatrix(3, 'LIMPA3')}
                variant="outline"
                size="sm"
                className="text-xs"
              >
                <Download className="w-3 h-3 mr-1" />
                LIMPA3
              </Button>
              
              <Button 
                onClick={downloadQRCode}
                variant="outline"
                size="sm"
                className="text-xs"
              >
                <Download className="w-3 h-3 mr-1" />
                QR Code
              </Button>
            </div>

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