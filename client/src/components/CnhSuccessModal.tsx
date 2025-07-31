import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { CheckCircle, Download, Smartphone, Copy, AlertTriangle } from "lucide-react";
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
  
  const dataText = `SEU ACESSO:
CPF: ${formatCpf(cpf)}
SENHA: (senha que definiu)

SEGUE A BAIXO, APK E PDF.

ARQUIVOS GERADOS:
✓ CNH Completa (PDF): CNH_DIGITAL_${nomeFormatted}.pdf
✓ Matriz 1 (LIMPA1): ${cpfClean}img1.png
✓ Matriz 2 (LIMPA2): ${cpfClean}img2.png  
✓ Matriz 3 (LIMPA3): ${cpfClean}img3.png
✓ QR Code: ${cpfClean}qrimg5.png`;

  const copyIphoneLink = () => {
    const iphoneLink = `https://painel.datasistemas.info/uploads/CNH_DIGITAL_${nomeFormatted}.pdf`;
    copyToClipboard(iphoneLink);
  };

  const copyApkLink = () => {
    const apkLink = "https://painel.datasistemas.info/uploads/Aplicativo.apk";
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

          {/* Downloads Section */}
          <div className="space-y-4">
            <h3 className="font-semibold text-gray-800 dark:text-gray-200 flex items-center gap-2">
              <Download className="w-4 h-4" />
              Downloads Disponíveis
            </h3>
            
            {/* PDF Principal */}
            <div className="bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-lg p-4">
              <h4 className="font-medium text-green-800 dark:text-green-300 mb-2">📄 CNH Completa (PDF)</h4>
              <p className="text-sm text-green-600 dark:text-green-400 mb-3">
                Documento completo com todas as matrizes e QR Code
              </p>
              <Button 
                onClick={handleDownloadPdf}
                disabled={isDownloading}
                className="w-full bg-green-600 hover:bg-green-700 text-white"
              >
                <Download className="w-4 h-4 mr-2" />
                {isDownloading ? 'Baixando...' : 'Baixar PDF Completo'}
              </Button>
            </div>

            {/* Matrizes Individuais */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              <div className="bg-gray-50 dark:bg-gray-800 border rounded-lg p-3">
                <h4 className="font-medium text-gray-800 dark:text-gray-200 text-sm mb-2">🖼️ LIMPA1</h4>
                <Button 
                  onClick={() => downloadMatrix(1, 'LIMPA1')}
                  variant="outline"
                  size="sm"
                  className="w-full"
                >
                  <Download className="w-3 h-3 mr-1" />
                  Baixar
                </Button>
              </div>
              
              <div className="bg-gray-50 dark:bg-gray-800 border rounded-lg p-3">
                <h4 className="font-medium text-gray-800 dark:text-gray-200 text-sm mb-2">🖼️ LIMPA2</h4>
                <Button 
                  onClick={() => downloadMatrix(2, 'LIMPA2')}
                  variant="outline"
                  size="sm"
                  className="w-full"
                >
                  <Download className="w-3 h-3 mr-1" />
                  Baixar
                </Button>
              </div>
              
              <div className="bg-gray-50 dark:bg-gray-800 border rounded-lg p-3">
                <h4 className="font-medium text-gray-800 dark:text-gray-200 text-sm mb-2">🖼️ LIMPA3</h4>
                <Button 
                  onClick={() => downloadMatrix(3, 'LIMPA3')}
                  variant="outline"
                  size="sm"
                  className="w-full"
                >
                  <Download className="w-3 h-3 mr-1" />
                  Baixar
                </Button>
              </div>
            </div>

            {/* QR Code */}
            <div className="bg-purple-50 dark:bg-purple-900/20 border border-purple-200 dark:border-purple-800 rounded-lg p-4">
              <h4 className="font-medium text-purple-800 dark:text-purple-300 mb-2">📱 QR Code</h4>
              <Button 
                onClick={downloadQRCode}
                variant="outline"
                className="w-full border-purple-300 text-purple-700 hover:bg-purple-100 dark:border-purple-600 dark:text-purple-300"
              >
                <Download className="w-4 h-4 mr-2" />
                Baixar QR Code
              </Button>
            </div>
          </div>

          {/* Links Especiais */}
          <div className="space-y-3 border-t pt-4">
            <h3 className="font-semibold text-gray-800 dark:text-gray-200 flex items-center gap-2">
              <Smartphone className="w-4 h-4" />
              Links Especiais
            </h3>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <Button
                onClick={copyIphoneLink}
                variant="outline"
                className="border-blue-300 text-blue-700 hover:bg-blue-50 dark:border-blue-600 dark:text-blue-300"
              >
                <Copy className="w-4 h-4 mr-2" />
                Copiar Link iPhone
              </Button>
              
              <Button
                onClick={copyApkLink}
                variant="outline"
                className="border-orange-300 text-orange-700 hover:bg-orange-50 dark:border-orange-600 dark:text-orange-300"
              >
                <Copy className="w-4 h-4 mr-2" />
                Copiar Link APK
              </Button>
            </div>
          </div>

          {/* Repositórios */}
          {onGoToRepositories && (
            <div className="border-t pt-4">
              <Button 
                onClick={onGoToRepositories}
                variant="outline"
                className="w-full border-green-600 text-green-600 hover:bg-green-50 dark:border-green-500 dark:text-green-400"
              >
                <Smartphone className="w-4 h-4 mr-2" />
                Ir para Repositórios
              </Button>
            </div>
          )}
        </div>
        
        <div className="flex justify-end border-t pt-4">
          <Button onClick={onClose} variant="ghost">
            Fechar
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}