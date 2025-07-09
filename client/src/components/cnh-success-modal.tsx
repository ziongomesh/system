import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { CheckCircle, Download, Smartphone, Copy, AlertTriangle } from "lucide-react";
import { useState } from "react";
import { useToast } from "@/hooks/use-toast";

interface CnhSuccessModalProps {
  isOpen: boolean;
  onClose: () => void;
  cpf: string;
  onGoToRepositories: () => void;
}

export default function CnhSuccessModal({ isOpen, onClose, cpf, onGoToRepositories }: CnhSuccessModalProps) {
  const [isDownloading, setIsDownloading] = useState(false);
  const { toast } = useToast();

  const handleDownloadPdf = async () => {
    try {
      setIsDownloading(true);
      const response = await fetch(`/api/download-pdf/${cpf}`);
      
      if (!response.ok) {
        throw new Error('Erro ao baixar PDF');
      }

      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.style.display = 'none';
      a.href = url;
      a.download = `CNH_${cpf}_completa.pdf`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
      
      console.log('✅ PDF downloaded successfully');
    } catch (error) {
      console.error('❌ Error downloading PDF:', error);
      alert('Erro ao baixar PDF. Tente novamente.');
    } finally {
      setIsDownloading(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-md mx-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-green-600">
            <CheckCircle className="w-6 h-6" />
            CNH Criada com Sucesso!
          </DialogTitle>
        </DialogHeader>
        
        <div className="space-y-4 py-4">
          <p className="text-gray-600">
            Sua CNH foi gerada e está pronta para download.
          </p>
          
          <div className="space-y-3">
            <Button 
              onClick={handleDownloadPdf}
              disabled={isDownloading}
              className="w-full bg-blue-600 hover:bg-blue-700 text-white"
            >
              <Download className="w-4 h-4 mr-2" />
              {isDownloading ? 'Baixando...' : 'Baixar PDF Completo'}
            </Button>
            
            <Button 
              onClick={onGoToRepositories}
              variant="outline"
              className="w-full border-green-600 text-green-600 hover:bg-green-50"
            >
              <Smartphone className="w-4 h-4 mr-2" />
              Ir para Repositórios
            </Button>
          </div>
          
          <div className="text-sm text-gray-500 bg-gray-50 p-3 rounded">
            <strong>Dica:</strong> Acesse os repositórios para baixar o aplicativo mobile e ter sua CNH sempre disponível no celular.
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