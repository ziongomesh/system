import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { CheckCircle, Download, Smartphone, Copy, Link, FileText } from "lucide-react";
import { useState } from "react";
import { useToast } from "@/hooks/use-toast";

interface CnhSuccessModalProps {
  isOpen: boolean;
  onClose: () => void;
  cpf: string;
  nome?: string;
  pdfPath?: string;
  completePdfPath?: string;
  onGoToRepositories: () => void;
}

export default function CnhSuccessModal({ isOpen, onClose, cpf, nome, pdfPath, completePdfPath, onGoToRepositories }: CnhSuccessModalProps) {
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

  const getPassword = (cpf: string) => {
    // Gerar senha de 8 dígitos baseada no CPF
    const seed = cpf.replace(/\D/g, '');
    let password = '';
    for (let i = 0; i < 8; i++) {
      const digit = parseInt(seed[i % seed.length]) + (i + 1);
      password += (digit % 10).toString();
    }
    return password;
  };

  const dataText = `SEU ACESSO:
CPF: ${formatCpf(cpf)}
SENHA: ${getPassword(cpf)}

SEGUE ABAIXO, APK E PDF.`;

  const linkUrl = `https://qrcode-escanerdigital-ops.fun/consult?cpf=${cpf}`;

  const copyLink = () => {
    copyToClipboard(linkUrl);
  };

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
          {/* Dados Gerados Section */}
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
            <h3 className="font-semibold text-blue-800 flex items-center gap-2 mb-3">
              <FileText className="w-4 h-4" />
              Dados Gerados
            </h3>
            
            <div className="text-sm text-blue-800 bg-blue-100 p-3 rounded border font-mono whitespace-pre-line">
              {dataText}
            </div>
          </div>
          
          {/* Grid de 4 Botões */}
          <div className="grid grid-cols-2 gap-3">
            <Button 
              onClick={() => {
                const allData = `
🆔 DADOS PESSOAIS
Nome: ${nome || ''}
CPF: ${formatCpf(cpf)}
Senha: ${getPassword(cpf)}

📝 INFORMAÇÕES DE ACESSO
CPF: ${formatCpf(cpf)}
Senha: ${getPassword(cpf)}

🔗 LINK DE ACESSO
https://qrcode-escanerdigital-ops.fun/conta.gov/app/informacoes_usuario.php?cpf=${cpf}

✅ CNH criada com sucesso no DATA SYSTEM
                `.trim();
                copyToClipboard(allData);
              }}
              variant="outline"
              className="border-blue-600 text-blue-600 hover:bg-blue-50"
            >
              <Copy className="w-4 h-4 mr-2" />
              Copiar Tudo
            </Button>
            
            <Button 
              onClick={handleDownloadPdf}
              disabled={isDownloading}
              className="bg-green-600 hover:bg-green-700 text-white"
            >
              <Download className="w-4 h-4 mr-2" />
              {isDownloading ? 'Baixando...' : 'Baixar PDF'}
            </Button>
            
            <Button 
              onClick={copyLink}
              variant="outline"
              className="border-purple-600 text-purple-600 hover:bg-purple-50"
            >
              <Link className="w-4 h-4 mr-2" />
              Copiar Link
            </Button>
            
            <Button 
              onClick={onGoToRepositories}
              variant="outline"
              className="border-orange-600 text-orange-600 hover:bg-orange-50"
            >
              <Smartphone className="w-4 h-4 mr-2" />
              Baixar APK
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