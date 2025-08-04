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
  };
  onReset: () => void;
}

export default function CnhSuccess({ data, onReset }: CnhSuccessProps) {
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
    const apkUrl = "https://condutor-cnhdigital-vio-web.info/repo/Aplicativo.apk";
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
    window.open(downloadUrl, '_blank');
    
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
                <p className="font-bold text-blue-600 dark:text-blue-400">{data.senha}</p>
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
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Copy Data */}
              <Button
                onClick={handleCopyData}
                variant="outline"
                className="flex items-center gap-2 h-12"
              >
                <Copy className="h-4 w-4" />
                Copiar Dados
              </Button>

              {/* iPhone Link */}
              <Button
                onClick={handleCopyiPhoneLink}
                variant="outline"
                className="flex items-center gap-3 h-12 text-gray-800 border-gray-300 hover:bg-gray-50 dark:text-gray-200 dark:border-gray-600 dark:hover:bg-gray-800"
              >
                <div className="flex items-center gap-2">
                  <Apple className="h-5 w-5" />
                  <span className="text-lg">🍎</span>
                </div>
                Copiar Link iPhone
              </Button>

              {/* Download APK */}
              <Button
                onClick={handleDownloadAPK}
                variant="outline"
                className="flex items-center gap-3 h-12 text-green-600 border-green-200 hover:bg-green-50 dark:text-green-400 dark:border-green-800 dark:hover:bg-green-950"
              >
                <div className="flex items-center gap-2">
                  <Download className="h-5 w-5" />
                  <span className="text-lg">🤖</span>
                </div>
                Baixar APK Android
              </Button>

              {/* Download PDF */}
              <Button
                onClick={handleDownloadPDF}
                variant="outline"
                className="flex items-center gap-2 h-12 text-red-600 border-red-200 hover:bg-red-50 dark:text-red-400 dark:border-red-800 dark:hover:bg-red-950"
              >
                <FileText className="h-4 w-4" />
                Baixar PDF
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
              onClick={onReset}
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