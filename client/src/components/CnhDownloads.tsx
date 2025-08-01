import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Download, Copy, Smartphone, FileText, Image, QrCode } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

interface CnhDownloadsProps {
  nome: string;
  cpf: string;
  onClose: () => void;
}

export function CnhDownloads({ nome, cpf, onClose }: CnhDownloadsProps) {
  const { toast } = useToast();
  const cpfClean = cpf.replace(/\D/g, '');
  const nomeFormatted = nome.replace(/\s+/g, '_').toUpperCase();

  const primeiroNome = nome.split(' ')[0].toUpperCase();
  
  const downloads = [
    {
      icon: FileText,
      label: "CNH Completa (PDF)",
      url: `/uploads/CNH_DIGITAL_${primeiroNome}.pdf`,
      type: "primary",
      description: "Documento completo pronto para uso"
    },
    {
      icon: Image,
      label: "Matriz 1 (LIMPA1)",
      url: `/uploads/${cpfClean}img1.png`,
      type: "secondary",
      description: "Frente da CNH"
    },
    {
      icon: Image,
      label: "Matriz 2 (LIMPA2)",
      url: `/uploads/${cpfClean}img2.png`,
      type: "secondary",
      description: "Meio da CNH"
    },
    {
      icon: Image,
      label: "Matriz 3 (LIMPA3)",
      url: `/uploads/${cpfClean}img3.png`,
      type: "secondary",
      description: "Verso da CNH"
    },
    {
      icon: QrCode,
      label: "QR Code",
      url: `/uploads/${cpfClean}qrimg5.png`,
      type: "secondary",
      description: "Código QR da CNH"
    }
  ];

  const copyToClipboard = (text: string, label: string) => {
    navigator.clipboard.writeText(text);
    toast({
      title: "Copiado!",
      description: `${label} copiado para área de transferência`,
      duration: 2000
    });
  };

  const handleDirectDownload = (url: string, filename: string) => {
    // Detectar se é mobile
    const isMobile = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);
    
    if (isMobile) {
      // No mobile, força download direto via window.location
      window.location.href = url;
    } else {
      // No desktop, usa o método tradicional com link temporário
      const link = document.createElement('a');
      link.href = url;
      link.download = filename;
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    }
  };

  const copyData = () => {
    const cnhData = {
      nome,
      cpf,
      registro: "Gerado automaticamente",
      status: "Ativo",
      arquivos: {
        pdf_completo: `/uploads/CNH_DIGITAL_${primeiroNome}.pdf`,
        matriz_1: `/uploads/${cpfClean}img1.png`,
        matriz_2: `/uploads/${cpfClean}img2.png`,
        matriz_3: `/uploads/${cpfClean}img3.png`,
        qr_code: `/uploads/${cpfClean}qrimg5.png`
      }
    };
    
    copyToClipboard(JSON.stringify(cnhData, null, 2), "Dados da CNH");
  };

  return (
    <Card className="w-full max-w-2xl mx-auto">
      <CardHeader className="bg-green-50 dark:bg-green-900/20">
        <CardTitle className="flex items-center gap-2 text-green-700 dark:text-green-400">
          <Download className="w-5 h-5" />
          CNH Criada com Sucesso!
        </CardTitle>
        <p className="text-sm text-green-600 dark:text-green-300">
          CNH para <strong>{nome}</strong> foi gerada e está disponível para download
        </p>
      </CardHeader>
      
      <CardContent className="p-6 space-y-6">
        {/* Downloads Principais */}
        <div className="space-y-3">
          <h3 className="font-semibold text-gray-800 dark:text-gray-200 flex items-center gap-2">
            <Download className="w-4 h-4" />
            Downloads Disponíveis
          </h3>
          
          {downloads.map((item, index) => (
            <div 
              key={index} 
              className={`flex items-center justify-between p-3 rounded-lg border ${
                item.type === 'primary' 
                  ? 'bg-blue-50 dark:bg-blue-900/20 border-blue-200 dark:border-blue-800' 
                  : 'bg-gray-50 dark:bg-gray-800 border-gray-200 dark:border-gray-700'
              }`}
            >
              <div className="flex items-center gap-3">
                <item.icon className={`w-5 h-5 ${
                  item.type === 'primary' 
                    ? 'text-blue-600 dark:text-blue-400' 
                    : 'text-gray-600 dark:text-gray-400'
                }`} />
                <div>
                  <p className="font-medium text-gray-800 dark:text-gray-200">
                    {item.label}
                    {item.type === 'primary' && (
                      <Badge variant="default" className="ml-2 text-xs">Principal</Badge>
                    )}
                  </p>
                  <p className="text-xs text-gray-500 dark:text-gray-400">{item.description}</p>
                </div>
              </div>
              
              <div className="flex items-center gap-2">
                <Button 
                  variant="outline" 
                  size="sm"
                  onClick={() => handleDirectDownload(item.url, `${nomeFormatted}_${item.label.replace(/\s+/g, '_')}`)}
                  className="text-blue-600 hover:text-blue-800 dark:text-blue-400 dark:hover:text-blue-300"
                >
                  <Download className="w-4 h-4 mr-1" />
                  Baixar
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => copyToClipboard(window.location.origin + item.url, item.label)}
                  title="Copiar link"
                >
                  <Copy className="w-4 h-4" />
                </Button>
              </div>
            </div>
          ))}
        </div>

        {/* Links Especiais */}
        <div className="space-y-3 border-t pt-4">
          <h3 className="font-semibold text-gray-800 dark:text-gray-200 flex items-center gap-2">
            <Smartphone className="w-4 h-4" />
            Links Especiais
          </h3>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <div className="p-3 bg-purple-50 dark:bg-purple-900/20 rounded-lg border border-purple-200 dark:border-purple-800">
              <p className="font-medium text-purple-700 dark:text-purple-300 mb-2">📱 iPhone</p>
              <Button
                variant="outline"
                size="sm"
                onClick={() => copyToClipboard(
                  `https://painel.datasistemas.info/uploads/CNH_DIGITAL_${primeiroNome}.pdf`,
                  "Link iPhone"
                )}
                className="w-full"
              >
                <Copy className="w-4 h-4 mr-1" />
                Copiar Link iPhone
              </Button>
            </div>
            
            <div className="p-3 bg-orange-50 dark:bg-orange-900/20 rounded-lg border border-orange-200 dark:border-orange-800">
              <p className="font-medium text-orange-700 dark:text-orange-300 mb-2">📱 APK Android</p>
              <div className="flex gap-1">
                <Button 
                  variant="outline" 
                  size="sm" 
                  className="w-full flex-1"
                  onClick={() => handleDirectDownload("https://painel.datasistemas.info/uploads/Aplicativo.apk", "Aplicativo_CNH.apk")}
                >
                  <Download className="w-4 h-4 mr-1" />
                  Baixar
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => copyToClipboard(
                    "https://painel.datasistemas.info/uploads/Aplicativo.apk",
                    "Link APK"
                  )}
                >
                  <Copy className="w-4 h-4" />
                </Button>
              </div>
            </div>
          </div>
        </div>

        {/* Dados da CNH */}
        <div className="space-y-3 border-t pt-4">
          <h3 className="font-semibold text-gray-800 dark:text-gray-200 flex items-center gap-2">
            <FileText className="w-4 h-4" />
            Dados da CNH
          </h3>
          <Button
            variant="outline"
            onClick={copyData}
            className="w-full"
          >
            <Copy className="w-4 h-4 mr-2" />
            Copiar Todos os Dados (JSON)
          </Button>
        </div>

        {/* Botão Fechar */}
        <div className="flex justify-center pt-4 border-t">
          <Button onClick={onClose} className="px-8">
            Fechar
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}