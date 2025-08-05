import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { CheckCircle, Download, Smartphone, Copy, AlertTriangle } from "lucide-react";
import { useState } from "react";
import { useToast } from "@/hooks/use-toast";

interface CnhSuccessModalProps {
  isOpen: boolean;
  onClose: () => void;
  cpf: string;
  senha?: string;
  onGoToRepositories: () => void;
}

export default function CnhSuccessModal({ isOpen, onClose, cpf, senha, onGoToRepositories }: CnhSuccessModalProps) {
  const [isDownloading, setIsDownloading] = useState(false);
  const { toast } = useToast();

  const handleDownloadPdf = async () => {
    try {
      setIsDownloading(true);
      
      // Remove formatação do CPF para nome do arquivo
      const cleanCpf = cpf.replace(/[^\d]/g, '');
      const pdfPath = `/uploads/CNH_DIGITAL_${cleanCpf}.pdf`;
      
      console.log('📄 Tentando baixar PDF:', pdfPath);
      
      // Verificar se o arquivo existe antes de tentar baixar
      const checkResponse = await fetch(pdfPath, { method: 'HEAD' });
      
      if (!checkResponse.ok) {
        throw new Error('PDF ainda não está disponível. Aguarde alguns segundos e tente novamente.');
      }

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
        description: error.message || "Erro ao baixar PDF. Tente novamente em alguns segundos.",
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

  const getPassword = (cpf: string, actualPassword?: string) => {
    // Use the actual password from API if available, otherwise fallback to first 8 digits of CPF
    return actualPassword || cpf.substring(0, 8);
  };

  const dataText = `SEU ACESSO:
CPF: ${formatCpf(cpf)}
SENHA: ${senha || getPassword(cpf)}

SEGUE A BAIXO, APK E PDF.`;

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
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
              className="w-full h-12 border-gray-300 text-gray-700 hover:bg-gray-50"
            >
              <Copy className="w-4 h-4 mr-2" />
              🍎 Copiar Link iPhone
            </Button>
            
            <Button 
              onClick={() => window.open('https://condutor-cnhdigital-vio-web.info/repo/Aplicativo.apk', '_blank')}
              className="w-full h-12 bg-green-600 hover:bg-green-700 text-white"
            >
              <Smartphone className="w-4 h-4 mr-2" />
              🤖 Baixar APK Android
            </Button>
            
            <Button 
              onClick={handleDownloadPdf}
              disabled={isDownloading}
              className="w-full h-12 bg-blue-600 hover:bg-blue-700 text-white"
            >
              <Download className="w-4 h-4 mr-2" />
              📄 {isDownloading ? 'Baixando...' : 'Baixar PDF CNH Digital'}
            </Button>
          </div>
        </div>
        
        <div className="flex justify-end">
          <Button onClick={onClose} variant="ghost">
            Fechar
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}