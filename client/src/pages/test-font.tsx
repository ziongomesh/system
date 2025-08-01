import { useState, useEffect } from 'react';

export default function TestFont() {
  const [fontStatus, setFontStatus] = useState<string>('Verificando carregamento das fontes...');
  const [testResults, setTestResults] = useState<Record<string, string>>({
    arial: 'Aguardando teste...',
    google: 'Aguardando teste...',
    local: 'Aguardando teste...'
  });

  const testFontLoading = (fontFamily: string, resultKey: string) => {
    if (document.fonts && document.fonts.check) {
      try {
        const fontName = fontFamily.split(',')[0].trim().replace(/['"]/g, '');
        const isLoaded = document.fonts.check(`700 16px ${fontName}`);
        
        setTestResults(prev => ({
          ...prev,
          [resultKey]: isLoaded 
            ? `✅ ${fontName} está carregada!`
            : `❌ ${fontName} NÃO está carregada`
        }));
      } catch (error) {
        setTestResults(prev => ({
          ...prev,
          [resultKey]: `⚠️ Erro ao testar: ${error instanceof Error ? error.message : 'Erro desconhecido'}`
        }));
      }
    } else {
      setTestResults(prev => ({
        ...prev,
        [resultKey]: '⚠️ API de fontes não suportada pelo navegador'
      }));
    }
  };

  useEffect(() => {
    // Aguarda 2 segundos para as fontes carregarem
    const timer = setTimeout(() => {
      if (document.fonts) {
        const loadedFonts: string[] = [];
        
        if (document.fonts.check('700 16px Arial')) loadedFonts.push('Arial');
        if (document.fonts.check('700 16px Asul')) loadedFonts.push('Asul (Google)');
        if (document.fonts.check('700 16px AsulOficial')) loadedFonts.push('AsulOficial (Local)');
        
        if (loadedFonts.length > 0) {
          setFontStatus(`✅ Fontes carregadas: ${loadedFonts.join(', ')}`);
        } else {
          setFontStatus('❌ Nenhuma fonte Asul detectada - usando fallback do navegador');
        }
      } else {
        setFontStatus('⚠️ Não é possível detectar fontes neste navegador');
      }
      
      // Auto-testa todas as fontes
      testFontLoading('Arial, sans-serif', 'arial');
      testFontLoading('Asul, serif', 'google');
      testFontLoading('AsulOficial, Asul, sans-serif', 'local');
    }, 2000);

    return () => clearTimeout(timer);
  }, []);

  return (
    <div className="min-h-screen bg-gray-50 py-8 px-4">
      <div className="max-w-6xl mx-auto bg-white rounded-lg shadow-lg p-8">
        <h1 className="text-3xl font-bold text-gray-800 mb-6" style={{ fontFamily: 'AsulOficial, Asul, sans-serif' }}>
          🎨 Teste de Fonte Asul - Comparação Visual
        </h1>
        
        <div className={`p-4 mb-6 rounded-lg ${
          fontStatus.includes('✅') ? 'bg-green-100 text-green-800 border border-green-200' :
          fontStatus.includes('❌') ? 'bg-red-100 text-red-800 border border-red-200' :
          'bg-yellow-100 text-yellow-800 border border-yellow-200'
        }`}>
          <strong>Status:</strong> {fontStatus}
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          {/* Arial Font Sample */}
          <div className="p-6 border-2 border-gray-300 rounded-lg text-center bg-red-50">
            <h2 className="text-xl font-bold mb-4 text-gray-700" style={{ fontFamily: 'Arial, sans-serif' }}>
              Arial (Fonte Padrão)
            </h2>
            <div className="space-y-3" style={{ fontFamily: 'Arial, sans-serif', fontWeight: 'bold' }}>
              <div className="text-lg p-3 bg-white/80 rounded">FELIPE DA SILVA</div>
              <div className="text-lg p-3 bg-white/80 rounded">CPF: 465.465.879-87</div>
              <div className="text-lg p-3 bg-white/80 rounded">22/01/1988 - MACEIÓ, AL</div>
              <div className="text-2xl font-bold">BRASILEIRO(A)</div>
            </div>
          </div>
          
          {/* Google Asul Font Sample */}
          <div className="p-6 border-2 border-blue-300 rounded-lg text-center bg-blue-50">
            <h2 className="text-xl font-bold mb-4 text-gray-700" style={{ fontFamily: 'Asul, serif' }}>
              Asul (Google Fonts)
            </h2>
            <div className="space-y-3" style={{ fontFamily: 'Asul, serif', fontWeight: '700' }}>
              <div className="text-lg p-3 bg-white/80 rounded">FELIPE DA SILVA</div>
              <div className="text-lg p-3 bg-white/80 rounded">CPF: 465.465.879-87</div>
              <div className="text-lg p-3 bg-white/80 rounded">22/01/1988 - MACEIÓ, AL</div>
              <div className="text-2xl font-bold">BRASILEIRO(A)</div>
            </div>
          </div>
          
          {/* Local AsulOficial Font Sample */}
          <div className="p-6 border-2 border-green-300 rounded-lg text-center bg-green-50">
            <h2 className="text-xl font-bold mb-4 text-gray-700" style={{ fontFamily: 'AsulOficial, Asul, sans-serif' }}>
              AsulOficial (Local TTF)
            </h2>
            <div className="space-y-3" style={{ fontFamily: 'AsulOficial, Asul, sans-serif', fontWeight: '700' }}>
              <div className="text-lg p-3 bg-white/80 rounded">FELIPE DA SILVA</div>
              <div className="text-lg p-3 bg-white/80 rounded">CPF: 465.465.879-87</div>
              <div className="text-lg p-3 bg-white/80 rounded">22/01/1988 - MACEIÓ, AL</div>
              <div className="text-2xl font-bold">BRASILEIRO(A)</div>
            </div>
          </div>
        </div>
        
        {/* Test Buttons */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
          <button 
            onClick={() => testFontLoading('Arial, sans-serif', 'arial')}
            className="bg-red-500 hover:bg-red-600 text-white font-bold py-3 px-6 rounded-lg transition-colors"
            style={{ fontFamily: 'AsulOficial, Asul, sans-serif' }}
          >
            Testar Arial
          </button>
          <button 
            onClick={() => testFontLoading('Asul, serif', 'google')}
            className="bg-blue-500 hover:bg-blue-600 text-white font-bold py-3 px-6 rounded-lg transition-colors"
            style={{ fontFamily: 'AsulOficial, Asul, sans-serif' }}
          >
            Testar Google Asul
          </button>
          <button 
            onClick={() => testFontLoading('AsulOficial, Asul, sans-serif', 'local')}
            className="bg-green-500 hover:bg-green-600 text-white font-bold py-3 px-6 rounded-lg transition-colors"
            style={{ fontFamily: 'AsulOficial, Asul, sans-serif' }}
          >
            Testar AsulOficial
          </button>
        </div>
        
        {/* Test Results */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
          <div className={`p-4 rounded-lg ${
            testResults.arial.includes('✅') ? 'bg-green-100 text-green-800' :
            testResults.arial.includes('❌') ? 'bg-red-100 text-red-800' :
            'bg-yellow-100 text-yellow-800'
          }`}>
            {testResults.arial}
          </div>
          <div className={`p-4 rounded-lg ${
            testResults.google.includes('✅') ? 'bg-green-100 text-green-800' :
            testResults.google.includes('❌') ? 'bg-red-100 text-red-800' :
            'bg-yellow-100 text-yellow-800'
          }`}>
            {testResults.google}
          </div>
          <div className={`p-4 rounded-lg ${
            testResults.local.includes('✅') ? 'bg-green-100 text-green-800' :
            testResults.local.includes('❌') ? 'bg-red-100 text-red-800' :
            'bg-yellow-100 text-yellow-800'
          }`}>
            {testResults.local}
          </div>
        </div>
        
        {/* Info Box */}
        <div className="bg-gray-100 p-6 rounded-lg">
          <h3 className="text-xl font-bold mb-4 text-gray-800" style={{ fontFamily: 'AsulOficial, Asul, sans-serif' }}>
            🔍 Identificação Visual:
          </h3>
          <div className="space-y-2 text-gray-700">
            <p><strong>Asul Correta:</strong> Tem características humanistas com semi-serifas, letras ligeiramente mais largas</p>
            <p><strong>Arial/Helvetica:</strong> Fonte sans-serif tradicional, mais condensada e uniforme</p>
            <p><strong>Problema:</strong> Se todas parecem iguais, a fonte Asul não está carregando no navegador</p>
          </div>
        </div>
      </div>
    </div>
  );
}