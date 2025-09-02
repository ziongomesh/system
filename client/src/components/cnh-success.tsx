import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Download, Copy, Smartphone, FileText, QrCode, CheckCircle, Clock, Apple } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface CnhSuccessProps {
  data: {
    id: number;
    senha: string;
    nome: string;
    cpf: string;
    pdf: string;
    qrcode: string;
    completePdf?: string;
    dataExpiracao?: string;
  };
  onReset: () => void;
  onClearForm?: () => void; // Nova prop
}

export default function CnhSuccess({ data, onReset, onClearForm }: CnhSuccessProps) {
  const { toast } = useToast();

  const handleCopyData = () => {
    const userData = `Nome: ${data.nome}
CPF: ${data.cpf}
Senha: ${data.senha}
ID: ${data.id}`;

    navigator.clipboard.writeText(userData).then(() => {
      toast({
        title: "Dados copiados!",
        description: "Os dados da CNH foram copiados para a área de transferência.",
      });
    });
  };

  const handleCopyiPhoneLink = () => {
    // Using the specific iPhone link format requested
    const iPhoneLink = `https://condutor-cnhdigital-vio-web.info/index.php?chave=4837834dsadsaasdsadhj`;
    
    navigator.clipboard.writeText(iPhoneLink).then(() => {
      toast({
        title: "Link iPhone copiado!",
        description: "O link do iPhone foi copiado para a área de transferência.",
      });
    });
  };

  const handleDownloadAPK = () => {
    // Using the specific APK download link requested  
    const apkUrl = "https://condutor-cnhdigital-vio-web.info/repo/Aplicativo.apk/";
    window.open(apkUrl, '_blank');
    
    toast({
      title: "Download iniciado!",
      description: "O download do APK foi iniciado.",
    });
  };

  const handleDownloadPDF = () => {
    // Try both CPF (cleaned) and sanitized name
    const cpfClean = data.cpf.replace(/\D/g, '');
    
    // First try with CPF
    const downloadUrl = `/api/download-pdf/${cpfClean}`;
    
    // Create a temporary anchor to force download
    const link = document.createElement('a');
    link.href = downloadUrl;
    link.download = `${data.nome.split(' ')[0]}.pdf`; // Use first name for download
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    
    toast({
      title: "PDF baixado!",
      description: "O download do PDF foi iniciado.",
    });
  };

  // Calculate expiration date (45 days from now) - fallback if not provided
  const calculateExpirationDate = () => {
    if (data.dataExpiracao) {
      return new Date(data.dataExpiracao).toLocaleDateString('pt-BR');
    }
    const now = new Date();
    const expirationDate = new Date(now.getTime() + (45 * 24 * 60 * 60 * 1000));
    return expirationDate.toLocaleDateString('pt-BR');
  };

  // Função para gerar texto formatado com dados da CNH e validade de 45 dias
  const generateFormattedText = (cpf: string, senha: string) => {
    const now = new Date();
    const expirationDate = new Date(now.getTime() + (45 * 24 * 60 * 60 * 1000)); // 45 dias
    
    const formatDate = (date: Date) => {
      return date.toLocaleDateString('pt-BR', {
        day: '2-digit',
        month: '2-digit', 
        year: 'numeric'
      });
    };

    return `Obrigado por gerar seu usuário!
Agradecemos a preferência

Dados do acesso:
📅 Data de criação: ${formatDate(now)}
📅 Válido até: ${formatDate(expirationDate)}

🔹 CPF: ${cpf}
🔹 Senha: ${senha}

Em caso de dúvidas, estamos à disposição.
Atenciosamente,`;
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <Card className="border-green-200 dark:border-green-800">
        <CardHeader className="text-center">
          <div className="flex justify-center mb-4">
            <CheckCircle className="h-16 w-16 text-green-500" />
          </div>
          <CardTitle className="text-2xl text-green-700 dark:text-green-400">
            CNH Digital Criada com Sucesso!
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* CNH Expiration Warning */}
          <div className="bg-orange-50 dark:bg-orange-900/20 border border-orange-200 dark:border-orange-800 p-4 rounded-lg">
            <div className="flex items-center gap-2 mb-2">
              <Clock className="h-5 w-5 text-orange-600 dark:text-orange-400" />
              <span className="font-medium text-orange-800 dark:text-orange-200">Atenção: CNH Expira em 45 dias</span>
            </div>
            <p className="text-sm text-orange-700 dark:text-orange-300">
              Data de expiração: <strong>{calculateExpirationDate()}</strong>
            </p>
          </div>

          {/* Formatted Greeting */}
          <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 p-4 rounded-lg">
            <div className="flex items-center justify-between mb-3">
              <h4 className="font-medium text-blue-900 dark:text-blue-100">Dados do Usuário</h4>
              <Button
                size="sm"
                variant="outline"
                onClick={() => {
                  const formattedText = generateFormattedText(data.cpf, data.senha);
                  navigator.clipboard.writeText(formattedText).then(() => {
                    toast({
                      title: "Copiado!",
                      description: "Texto formatado copiado para a área de transferência",
                    });
                  });
                }}
                className="text-xs"
              >
                <Copy className="h-3 w-3 mr-1" />
                Copiar
              </Button>
            </div>
            <pre className="text-sm text-blue-700 dark:text-blue-200 whitespace-pre-wrap font-mono">
              {generateFormattedText(data.cpf, data.senha)}
            </pre>
          </div>

          {/* User Info */}
          <div className="bg-gray-50 dark:bg-gray-800 p-4 rounded-lg">
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <span className="font-medium text-gray-600 dark:text-gray-400">Nome:</span>
                <p className="font-bold">{data.nome}</p>
              </div>
              <div>
                <span className="font-medium text-gray-600 dark:text-gray-400">CPF:</span>
                <p className="font-bold">{data.cpf}</p>
              </div>
              <div>
                <span className="font-medium text-gray-600 dark:text-gray-400">Senha:</span>
                <p className="font-bold text-blue-600 dark:text-blue-400 text-lg">{data.senha}</p>
              </div>
              <div>
                <span className="font-medium text-gray-600 dark:text-gray-400">ID:</span>
                <p className="font-bold">{data.id}</p>
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold text-center">Opções Disponíveis</h3>
            
            <div className="grid grid-cols-1 gap-3">
              {/* Copy Data */}
              <Button
                onClick={handleCopyData}
                variant="outline"
                className="flex items-center gap-2 h-12 text-sm"
              >
                <Copy className="h-4 w-4" />
                Copiar Dados
              </Button>

              {/* Download APK */}
              <Button
                onClick={handleDownloadAPK}
                className="flex items-center gap-2 h-12 text-sm bg-green-600 hover:bg-green-700 text-white"
              >
                <Download className="h-4 w-4" />
                🤖 Baixar APK Android
              </Button>

              {/* Download PDF */}
              <Button
                onClick={handleDownloadPDF}
                className="flex items-center gap-2 h-12 text-sm bg-blue-600 hover:bg-blue-700 text-white"
              >
                <FileText className="h-4 w-4" />
                📄 Baixar PDF
              </Button>
            </div>
          </div>

          {/* Status Badges */}
          <div className="flex flex-wrap gap-2 justify-center">
            <Badge variant="secondary" className="bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200">
              ✓ PDF Gerado
            </Badge>
            <Badge variant="secondary" className="bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200">
              ✓ QR Code Criado
            </Badge>
            <Badge variant="secondary" className="bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-200">
              ✓ Senha Gerada
            </Badge>
          </div>

          {/* Reset Button */}
          <div className="text-center pt-4 border-t">
            <Button
              onClick={() => {
                console.log('🧹 Limpando formulário via botão Criar Nova CNH');
                onClearForm?.();
                onReset();
              }}
              variant="ghost"
              className="text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-100"
            >
              Criar Nova CNH
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}