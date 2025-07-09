import { useEffect, useState } from "react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Download, CheckCircle, AlertTriangle } from "lucide-react";

interface FontLoaderProps {
  onFontLoaded?: () => void;
}

export default function FontLoader({ onFontLoaded }: FontLoaderProps) {
  const [fontStatus, setFontStatus] = useState<'checking' | 'available' | 'missing' | 'loading' | 'loaded'>('checking');
  const [showDownload, setShowDownload] = useState(false);

  useEffect(() => {
    checkAndLoadFont();
  }, []);

  const checkAndLoadFont = async () => {
    try {
      // Verificar se a fonte Asul já está disponível
      if (document.fonts.check('16px Asul')) {
        setFontStatus('available');
        onFontLoaded?.();
        return;
      }

      // Tentar carregar a fonte Asul
      setFontStatus('loading');
      
      // Múltiplas fontes de carregamento
      const fontSources = [
        { name: 'Google Fonts', url: 'https://fonts.googleapis.com/css2?family=Asul:wght@400;700&display=swap' },
        { name: 'Local', url: '/fonts/Asul.ttf' }
      ];

      // Adicionar Google Fonts CSS
      const link = document.createElement('link');
      link.href = fontSources[0].url;
      link.rel = 'stylesheet';
      document.head.appendChild(link);

      // Tentar carregar via FontFace API
      try {
        const font = new FontFace('Asul', `url(${fontSources[1].url})`);
        const loadedFont = await font.load();
        document.fonts.add(loadedFont);
        await document.fonts.ready;
      } catch (error) {
        console.warn('FontFace API falhou, usando CSS fallback');
      }

      // Aguardar carregamento
      await new Promise(resolve => setTimeout(resolve, 2000));

      // Verificar se carregou
      if (document.fonts.check('16px Asul')) {
        setFontStatus('loaded');
        onFontLoaded?.();
      } else {
        setFontStatus('missing');
        setShowDownload(true);
      }

    } catch (error) {
      console.error('Erro ao carregar fonte:', error);
      setFontStatus('missing');
      setShowDownload(true);
    }
  };

  const downloadFont = () => {
    // Link para download da fonte Asul
    const link = document.createElement('a');
    link.href = '/fonts/Asul.ttf';
    link.download = 'Asul.ttf';
    link.click();
  };

  const installInstructions = () => {
    const isWindows = navigator.platform.toLowerCase().includes('win');
    const isMac = navigator.platform.toLowerCase().includes('mac');
    
    if (isWindows) {
      return "1. Baixe a fonte clicando no botão acima\n2. Clique com botão direito no arquivo baixado\n3. Selecione 'Instalar' ou 'Instalar para todos os usuários'\n4. Recarregue esta página";
    } else if (isMac) {
      return "1. Baixe a fonte clicando no botão acima\n2. Dê duplo clique no arquivo baixado\n3. Clique em 'Instalar Fonte' no Font Book\n4. Recarregue esta página";
    } else {
      return "1. Baixe a fonte clicando no botão acima\n2. Instale a fonte no seu sistema\n3. Recarregue esta página";
    }
  };

  if (fontStatus === 'checking' || fontStatus === 'loading') {
    return (
      <Alert className="mb-4">
        <AlertTriangle className="h-4 w-4" />
        <AlertDescription>
          {fontStatus === 'checking' ? 'Verificando fonte Asul...' : 'Carregando fonte Asul...'}
        </AlertDescription>
      </Alert>
    );
  }

  if (fontStatus === 'available' || fontStatus === 'loaded') {
    return (
      <Alert className="mb-4 border-green-200 bg-green-50 dark:bg-green-900/20">
        <CheckCircle className="h-4 w-4 text-green-600" />
        <AlertDescription className="text-green-800 dark:text-green-200">
          Fonte Asul carregada com sucesso! A CNH será gerada com a formatação correta.
        </AlertDescription>
      </Alert>
    );
  }

  if (showDownload) {
    return (
      <Alert className="mb-4 border-orange-200 bg-orange-50 dark:bg-orange-900/20">
        <AlertTriangle className="h-4 w-4 text-orange-600" />
        <AlertDescription className="text-orange-800 dark:text-orange-200">
          <div className="space-y-3">
            <p className="font-semibold">Fonte Asul não encontrada</p>
            <p>Para garantir a formatação correta da CNH, instale a fonte Asul:</p>
            
            <Button 
              onClick={downloadFont}
              className="flex items-center gap-2"
              size="sm"
            >
              <Download className="h-4 w-4" />
              Baixar Fonte Asul
            </Button>

            <div className="text-sm space-y-1">
              <p className="font-medium">Instruções de instalação:</p>
              <pre className="whitespace-pre-wrap text-xs bg-white dark:bg-gray-800 p-2 rounded border">
                {installInstructions()}
              </pre>
            </div>

            <Button 
              onClick={() => window.location.reload()}
              variant="outline"
              size="sm"
            >
              Recarregar página após instalação
            </Button>
          </div>
        </AlertDescription>
      </Alert>
    );
  }

  return null;
}