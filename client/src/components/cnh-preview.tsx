import { useRef, useEffect, useState } from "react";
import { Download, X, Database, Edit, Image, Eye, CheckCircle, Copy } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { generateCNH } from "@/lib/cnh-generator";
import { generateCNHMeio } from "@/lib/cnh-generator-meio";
import { generateCNHVerso } from "@/lib/cnh-generator-verso";
import CnhEditor from "./cnh-editor";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import CnhSuccessModal from "./cnh-success-modal";
import { useLocation } from "wouter";

interface CnhPreviewProps {
  cnhData: any;
  onClose: () => void;
  onSaveSuccess?: () => void;
  onEdit?: () => void;
}

export default function CnhPreview({ cnhData, onClose, onSaveSuccess, onEdit }: CnhPreviewProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const canvasMeioRef = useRef<HTMLCanvasElement>(null);
  const canvasVersoRef = useRef<HTMLCanvasElement>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [previewMeioUrl, setPreviewMeioUrl] = useState<string | null>(null);
  const [previewVersoUrl, setPreviewVersoUrl] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [showEditor, setShowEditor] = useState(false);
  const [editingImage, setEditingImage] = useState<'frente' | 'meio' | null>(null);
  const [finalEditedUrl, setFinalEditedUrl] = useState<string | null>(null);
  const [showImageModal, setShowImageModal] = useState(false);
  const [modalImageUrl, setModalImageUrl] = useState<string | null>(null);
  const [modalImageTitle, setModalImageTitle] = useState('');
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [isCreatingCnh, setIsCreatingCnh] = useState(false);
  const [creationStep, setCreationStep] = useState('');
  const [successData, setSuccessData] = useState<any>(null);
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Função para converter observações de formato SQL para limpa2
  const convertObsToLimpa2 = (obsString: string): string => {
    if (!obsString) return '';
    // Converter de "VALOR, VALOR" para "VALOR; VALOR;"
    return obsString.split(', ').join('; ') + ';';
  };

  useEffect(() => {
    const generatePreviews = async () => {
      if (!canvasRef.current || !canvasMeioRef.current || !canvasVersoRef.current || !cnhData) return;

      try {
        setLoading(true);
        
        // Generate first CNH (frente)
        const canvas = canvasRef.current;
        await generateCNH(canvas, cnhData);
        const dataUrl = canvas.toDataURL('image/png');
        setPreviewUrl(dataUrl);
        
        // Generate second CNH (meio)
        const canvasMeio = canvasMeioRef.current;
        // Map data for meio including new fields
        const meioData = {
          ...cnhData,
          codigo_seguranca: cnhData.codigo_seguranca,
          renach: cnhData.renach,
          obs: convertObsToLimpa2(cnhData.obs), // Converter para formato limpa2: VALOR; VALOR;
        };
        await generateCNHMeio(canvasMeio, meioData);
        const dataUrlMeio = canvasMeio.toDataURL('image/png');
        setPreviewMeioUrl(dataUrlMeio);

        // Generate third CNH (verso)
        const canvasVerso = canvasVersoRef.current;
        await generateCNHVerso(canvasVerso, cnhData);
        const dataUrlVerso = canvasVerso.toDataURL('image/png');
        setPreviewVersoUrl(dataUrlVerso);
      } catch (error) {
        console.error('Error generating CNH previews:', error);
      } finally {
        setLoading(false);
      }
    };

    generatePreviews();
  }, [cnhData]);

  // Function to verify files were created
  const verifyFilesCreated = async (cpf: string, maxAttempts: number = 10): Promise<boolean> => {
    // Remove formatting from CPF for file names
    const cleanCpf = cpf.replace(/[^\d]/g, '');
    
    const filesToCheck = [
      `uploads/${cleanCpf}img1.png`, // CNH Final
      `uploads/${cleanCpf}img2.png`, // CNH Meio
      `uploads/${cleanCpf}img3.png`, // CNH Verso
      `uploads/${cleanCpf}img4.png`, // Photo
      `uploads/CNH_DIGITAL_${cleanCpf}.pdf` // PDF
    ];

    for (let attempt = 1; attempt <= maxAttempts; attempt++) {
      setCreationStep(`Verificando arquivos... (${attempt}/${maxAttempts})`);
      
      try {
        const promises = filesToCheck.map(async (filePath, index) => {
          const response = await fetch(`/${filePath}`, { method: 'HEAD' });
          const exists = response.ok;
          const fileName = filePath.split('/').pop();
          return { exists, fileName, filePath };
        });
        
        const results = await Promise.all(promises);
        const existingFiles = results.filter(r => r.exists);
        const allExist = results.every(r => r.exists);
        
        if (allExist) {
          setCreationStep('✅ Todos os arquivos criados com sucesso!');
          console.log('All files created:', results.map(r => r.fileName));
          return true;
        } else {
          const existing = existingFiles.map(r => r.fileName).join(', ');
          const missing = results.filter(r => !r.exists).map(r => r.fileName).join(', ');
          console.log(`Attempt ${attempt}: Found ${existingFiles.length}/${filesToCheck.length} files`);
          console.log('Existing:', existing);
          console.log('Missing:', missing);
          
          setCreationStep(`Encontrados ${existingFiles.length}/${filesToCheck.length} arquivos...`);
        }
        
        // Wait 1 second before next attempt
        if (attempt < maxAttempts) {
          await new Promise(resolve => setTimeout(resolve, 1000));
        }
      } catch (error) {
        console.error(`Attempt ${attempt} failed:`, error);
      }
    }
    
    return false;
  };

  const saveToDatabase = useMutation({
    mutationFn: async (data: any) => {
      setIsCreatingCnh(true);
      setCreationStep('Iniciando criação da CNH...');
      
      const formData = new FormData();
      
      // Add all form fields
      Object.entries(data).forEach(([key, value]) => {
        if (value && typeof value === 'string') {
          formData.append(key, value);
        }
      });
      
      // Add foto principal (uploaded by user)
      if (data.foto) {
        formData.append('foto', data.foto);
      }
      
      // Generate and save CNH images as files
      if (canvasRef.current && canvasMeioRef.current && canvasVersoRef.current) {
        // Use the final edited image if available, otherwise use the original canvas
        let cnhFinalBlob: Blob;
        
        if (finalEditedUrl) {
          // User edited the CNH, use the edited version
          const response = await fetch(finalEditedUrl);
          cnhFinalBlob = await response.blob();
          console.log('✓ Using edited CNH Final version');
        } else {
          // No edits made, use original canvas
          cnhFinalBlob = await new Promise<Blob>((resolve) => {
            canvasRef.current!.toBlob((blob) => resolve(blob!), 'image/png');
          });
          console.log('✓ Using original CNH Final version');
        }
        
        const cnhMeioBlob = await new Promise<Blob>((resolve) => {
          canvasMeioRef.current!.toBlob((blob) => resolve(blob!), 'image/png');
        });
        
        const cnhVersoBlob = await new Promise<Blob>((resolve) => {
          canvasVersoRef.current!.toBlob((blob) => resolve(blob!), 'image/png');
        });
        
        // Add CNH matrices as files with correct naming
        formData.append('cnhFinalEditada', cnhFinalBlob, 'cnh-final-editada.png');
        formData.append('cnhMeio', cnhMeioBlob, 'cnh-meio.png'); 
        formData.append('cnhVerso', cnhVersoBlob, 'cnh-verso.png');
        
        console.log('✓ CNH images added to FormData - Final edited:', !!finalEditedUrl);
      }
      
      // ⚠️ PROTEÇÃO CRÍTICA: SÓ COBRA CRÉDITO EM CRIAÇÃO REAL ⚠️
      // Verificar se está sendo executado com intenção real do usuário
      const createButton = document.querySelector('[data-creating-cnh="true"]');
      if (!createButton) {
        console.log('🚫 BLOCKED: Credit charge attempted without user confirmation');
        throw new Error("Operação bloqueada por segurança - botão não encontrado");
      }
      
      // Limpar o atributo após verificação
      createButton.removeAttribute('data-creating-cnh');
      
      // Este componente CnhPreview é usado apenas para criar CNHs novas
      // Edições de CNH usam updateMutation no CnhForm e não passam por aqui
      const adminData = localStorage.getItem('admin');
      if (adminData) {
        const admin = JSON.parse(adminData);
        console.log('=== FRONTEND CREDIT CHECK (NEW CNH CREATION) ===');
        console.log('Admin data:', admin);
        
        if (admin.creditos <= 0) {
          console.log('✗ Insufficient credits on frontend');
          throw new Error("Sem créditos suficientes para criar CNH");
        }
        
        // Decrementar crédito do admin
        console.log('→ Calling spend-credit API for admin:', admin.id);
        const creditResponse = await fetch(`/api/admins/${admin.id}/spend-credit`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'X-User-Action': 'explicit-cnh-creation' // Header para identificar ação intencional
          }
        });
        
        console.log('← Credit response status:', creditResponse.status);
        
        if (!creditResponse.ok) {
          const errorText = await creditResponse.text();
          console.log('✗ Credit deduction failed:', errorText);
          throw new Error("Erro ao decrementar créditos: " + errorText);
        }
        
        const creditResult = await creditResponse.json();
        console.log('✓ Credit deducted successfully:', creditResult);
      }
      
      setCreationStep('Salvando dados no servidor...');
      
      const response = await fetch('/api/cnh', {
        method: 'POST',
        body: formData,
      });
      
      if (!response.ok) {
        throw new Error(`Erro ${response.status}: ${response.statusText}`);
      }
      
      const result = await response.json();
      setCreationStep('CNH criada! Aguardando arquivos...');
      
      // Verify files were created
      const filesCreated = await verifyFilesCreated(result.cpf);
      
      if (!filesCreated) {
        console.warn('Some files may not have been created, but continuing...');
      }
      
      return result;
    },
    onSuccess: (data) => {
      setSuccessData(data);
      setIsCreatingCnh(false);
      setShowSuccessModal(true);
      
      // Som de sucesso - CNH criada
      try {
        const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
        const oscillator = audioContext.createOscillator();
        const gainNode = audioContext.createGain();
        
        oscillator.connect(gainNode);
        gainNode.connect(audioContext.destination);
        
        // Som de sucesso (melodia ascendente)
        oscillator.frequency.setValueAtTime(523, audioContext.currentTime); // C5
        gainNode.gain.setValueAtTime(0.2, audioContext.currentTime);
        
        oscillator.start(audioContext.currentTime);
        oscillator.frequency.exponentialRampToValueAtTime(659, audioContext.currentTime + 0.2); // E5
        oscillator.frequency.exponentialRampToValueAtTime(784, audioContext.currentTime + 0.4); // G5
        gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.6);
        oscillator.stop(audioContext.currentTime + 0.6);
      } catch (error) {
        console.log('Som de sucesso não disponível:', error);
      }
      
      toast({
        title: "Sucesso!",
        description: "CNH cadastrada com sucesso! 1 crédito foi descontado.",
      });
      queryClient.invalidateQueries({ queryKey: ['/api/cnh'] });
      // Show success modal instead of closing immediately
      setShowSuccessModal(true);
      queryClient.invalidateQueries({ queryKey: ['/api/admins'] });
      
      // Atualizar admin no localStorage
      const adminData = localStorage.getItem('admin');
      if (adminData) {
        const admin = JSON.parse(adminData);
        admin.creditos = Math.max(0, admin.creditos - 1);
        localStorage.setItem('admin', JSON.stringify(admin));
      }
      
      onSaveSuccess?.();
    },
    onError: (error: any) => {
      setIsCreatingCnh(false);
      setCreationStep('');
      
      toast({
        title: "Erro",
        description: error.message || "Erro ao salvar no banco de dados.",
        variant: "destructive",
      });
    },
  });

  const handleDownload = () => {
    if (!canvasRef.current || !canvasMeioRef.current || !canvasVersoRef.current) return;

    // Download first CNH (frente)
    const link1 = document.createElement('a');
    link1.download = 'cnh-frente.png';
    link1.href = canvasRef.current.toDataURL('image/png');
    link1.click();
    
    // Download second CNH (meio)
    setTimeout(() => {
      const link2 = document.createElement('a');
      link2.download = 'cnh-meio.png';
      link2.href = canvasMeioRef.current!.toDataURL('image/png');
      link2.click();
    }, 100);

    // Download third CNH (verso)
    setTimeout(() => {
      const link3 = document.createElement('a');
      link3.download = 'cnh-verso.png';
      link3.href = canvasVersoRef.current!.toDataURL('image/png');
      link3.click();
    }, 200);
  };

  const handleSaveToDatabase = () => {
    // Verificação de segurança: evitar execução múltipla ou acidental
    if (saveToDatabase.isPending || isCreatingCnh) {
      console.log('❌ SAVE BLOCKED - Already in progress');
      return;
    }
    
    // Verificar se já foi executado recentemente (evitar cliques duplos)
    const lastExecution = (window as any).lastCnhCreation || 0;
    const now = Date.now();
    if (now - lastExecution < 3000) { // 3 segundos de cooldown
      console.log('❌ SAVE BLOCKED - Too frequent clicks');
      return;
    }
    
    (window as any).lastCnhCreation = now;
    
    console.log('=== SAVING TO DATABASE ===');
    console.log('Has final edited URL:', !!finalEditedUrl);
    console.log('Final edited URL value:', finalEditedUrl);
    console.log('🎯 User explicitly clicked "Criar CNH" button');
    saveToDatabase.mutate(cnhData);
  };

  const handleOpenEditor = (type: 'frente' | 'meio') => {
    setEditingImage(type);
    setShowEditor(true);
  };

  const handleEditorSave = (editedUrl: string) => {
    console.log('=== EDITOR SAVE ===');
    console.log('Edited URL received:', editedUrl);
    setFinalEditedUrl(editedUrl);
    console.log('Final edited URL set to state');
    setShowEditor(false);
    setEditingImage(null);
    
    toast({
      title: "CNH editada!",
      description: "Foto e assinatura posicionadas com sucesso. Esta versão será salva ao criar CNH.",
    });
  };

  const handleEditorClose = () => {
    setShowEditor(false);
    setEditingImage(null);
  };

  // Função simplificada - apenas voltar para edição sem salvar
  const handleAutoSaveAndEdit = async () => {
    console.log('=== VOLTANDO PARA EDIÇÃO (SEM AUTO-SAVE) ===');
    
    // Salvar dados temporários no localStorage para preservar estado - COMPLETO
    const tempData = {
      ...cnhData,
      previewGenerated: true,
      lastEdit: new Date().toISOString(),
      // Preservar informações de upload se existirem
      hasPhoto: !!cnhData.photoUrl || !!cnhData.foto,
      hasSignature: !!cnhData.signatureUrl || !!cnhData.assinatura,
      photoPath: cnhData.photoUrl || cnhData.foto || {},
      signaturePath: cnhData.signatureUrl || cnhData.assinatura || {},
      // Garantir campos importantes
      selectedFont: cnhData.selectedFont || 'Asul',
      obsLimpa1: cnhData.obsLimpa1 || cnhData.obs + ';' || '',
      obsLimpa2: cnhData.obsLimpa2 || cnhData.obs + ';' || '',
      obsCanvas: cnhData.obsCanvas || cnhData.obs + ';' || '',
      obsForCanvas: cnhData.obsForCanvas || cnhData.obs + ';' || ''
    };
    
    console.log('🔄 Salvando dados para preservação:', tempData);
    console.log('🔍 CAMPOS ESPECÍFICOS SENDO SALVOS:');
    console.log('  - dataNascimento:', tempData.dataNascimento);
    console.log('  - dataValidade:', tempData.dataValidade);
    console.log('  - dataEmissao:', tempData.dataEmissao);
    console.log('  - localEmissao:', tempData.localEmissao);
    console.log('  - matrizFinal:', tempData.matrizFinal);
    console.log('  - espelho:', tempData.espelho);
    console.log('  - hasPhoto:', tempData.hasPhoto);
    console.log('  - hasSignature:', tempData.hasSignature);
    localStorage.setItem('tempCnhData', JSON.stringify(tempData));
    
    toast({
      title: "Voltando para edição",
      description: "Dados e uploads preservados no formulário",
    });
    
    // Ir direto para edição
    if (onEdit) onEdit();
  };

  return (
    <Card className="animate-fade-in">
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-3">
            <div className="bg-blue-100 p-3 rounded-lg">
              <Eye className="text-blue-600 w-5 h-5" />
            </div>
            <div>
              <div className="text-lg">Preview da CNH</div>
              <div className="text-sm text-orange-600 font-normal">⚠️ CNH ainda não foi criada - apenas visualização</div>
            </div>
          </CardTitle>
          <div className="flex space-x-2">
            {onEdit && (
              <Button variant="outline" size="sm" onClick={handleAutoSaveAndEdit}>
                <Edit className="w-4 h-4 mr-2" />
                Voltar para Edição
              </Button>
            )}
            <Button variant="ghost" size="sm" onClick={onClose}>
              <X className="w-4 h-4" />
            </Button>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div className="text-center space-y-6">
          {/* Hidden canvas for generation */}
          <canvas
            ref={canvasRef}
            width={1011}
            height={740}
            className="hidden"
          />
          <canvas
            ref={canvasMeioRef}
            width={1011}
            height={740}
            className="hidden"
          />
          <canvas
            ref={canvasVersoRef}
            width={1011}
            height={740}
            className="hidden"
          />

          {loading ? (
            <div className="py-20">
              <div className="animate-spin rounded-full h-12 w-12 border-4 border-primary border-t-transparent mx-auto mb-4"></div>
              <p className="text-gray-700 font-medium">Gerando CNHs...</p>
            </div>
          ) : previewUrl && previewMeioUrl && previewVersoUrl ? (
            <>
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <h4 className="text-sm font-medium text-gray-600">CNH - Frente</h4>
                    <Button 
                      onClick={() => {
                        setModalImageUrl(previewUrl);
                        setModalImageTitle("CNH - Frente");
                        setShowImageModal(true);
                      }} 
                      variant="outline" 
                      size="sm"
                    >
                      <Eye className="w-3 h-3 mr-1" />
                      Visualizar
                    </Button>
                  </div>
                  <img
                    src={previewUrl}
                    alt="Preview da CNH gerada - Frente"
                    className="w-full max-w-sm h-auto border border-gray-200 rounded-md shadow-sm"
                  />
                </div>
                
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <h4 className="text-sm font-medium text-gray-600">CNH - Meio (Categorias)</h4>
                    <Button 
                      onClick={() => {
                        setModalImageUrl(previewMeioUrl);
                        setModalImageTitle("CNH - Meio (Categorias)");
                        setShowImageModal(true);
                      }} 
                      variant="outline" 
                      size="sm"
                    >
                      <Eye className="w-3 h-3 mr-1" />
                      Visualizar
                    </Button>
                  </div>
                  <img
                    src={previewMeioUrl}
                    alt="Preview da CNH gerada - Meio"
                    className="w-full max-w-sm h-auto border border-gray-200 rounded-md shadow-sm"
                  />
                </div>

                <div>
                  <div className="flex items-center justify-between mb-2">
                    <h4 className="text-sm font-medium text-gray-600">CNH - Verso (MRZ)</h4>
                    <Button 
                      onClick={() => {
                        setModalImageUrl(previewVersoUrl);
                        setModalImageTitle("CNH - Verso (MRZ)");
                        setShowImageModal(true);
                      }} 
                      variant="outline" 
                      size="sm"
                    >
                      <Eye className="w-3 h-3 mr-1" />
                      Visualizar
                    </Button>
                  </div>
                  <img
                    src={previewVersoUrl}
                    alt="Preview da CNH gerada - Verso"
                    className="w-full max-w-sm h-auto border border-gray-200 rounded-md shadow-sm"
                  />
                </div>
              </div>
              
              {/* Aviso importante sobre criação da CNH */}
              <div className="mt-6 p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg">
                <div className="flex items-start gap-3">
                  <div className="flex-shrink-0">
                    <div className="w-5 h-5 bg-red-500 rounded-full flex items-center justify-center">
                      <span className="text-white text-xs font-bold">!</span>
                    </div>
                  </div>
                  <div>
                    <h4 className="text-sm font-semibold text-red-800 dark:text-red-200 mb-1">
                      ⚠️ ATENÇÃO - LEIA ANTES DE CRIAR
                    </h4>
                    <ul className="text-sm text-red-700 dark:text-red-300 space-y-1">
                      <li>• <strong>Não é possível editar</strong> após criar a CNH</li>
                      <li>• <strong>Não estornamos créditos</strong> - verifique tudo antes</li>
                      <li>• Confira todos os dados e imagens cuidadosamente</li>
                      <li>• Esta ação cobrará 1 crédito da sua conta</li>
                    </ul>
                  </div>
                </div>
              </div>
              
              <div className="flex justify-center mt-4 space-x-4">
                <Button 
                  onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    
                    // ⚠️ PROTEÇÃO CONTRA DUPLO CLIQUE ⚠️
                    if (saveToDatabase.isPending || isCreatingCnh) {
                      console.log('🚫 BLOCKED: Already creating CNH, ignoring click');
                      return;
                    }
                    
                    console.log('🔥 EXPLICIT BUTTON CLICK - Creating CNH');
                    
                    // Marcar que esta é uma ação intencional do usuário
                    e.currentTarget.setAttribute('data-creating-cnh', 'true');
                    
                    // Desabilitar imediatamente para evitar cliques duplos
                    setIsCreatingCnh(true);
                    
                    handleSaveToDatabase();
                  }} 
                  className="px-8 py-2 bg-green-600 hover:bg-green-700"
                  disabled={saveToDatabase.isPending || isCreatingCnh}
                >
                  <Database className="w-4 h-4 mr-2" />
                  {isCreatingCnh ? 'Criando CNH...' : '✓ Criar CNH (cobra crédito)'}
                </Button>
                <p className="text-sm text-gray-600 self-center">
                  ← Só este botão cria a CNH no sistema
                </p>
              </div>
              {/* Visual Editor */}
              {showEditor && editingImage && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
                  <CnhEditor
                    cnhImageUrl={editingImage === 'frente' ? previewUrl! : previewMeioUrl!}
                    onSave={handleEditorSave}
                    onClose={handleEditorClose}
                  />
                </div>
              )}

              {/* Show final edited image if available */}
              {finalEditedUrl && (
                <div className="mt-6">
                  <h4 className="text-lg font-semibold mb-3">CNH Final Editada</h4>
                  <img
                    src={finalEditedUrl}
                    alt="CNH Final Editada"
                    className="mx-auto max-w-full h-auto border border-green-500 rounded-lg shadow-lg"
                  />
                </div>
              )}

              {/* Modal de visualização expandida */}
              {showImageModal && modalImageUrl && (
                <div className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center z-50" onClick={() => setShowImageModal(false)}>
                  <div className="relative max-w-5xl max-h-[90vh] overflow-auto bg-white rounded-lg shadow-2xl" onClick={(e) => e.stopPropagation()}>
                    <div className="flex items-center justify-between p-4 border-b">
                      <h3 className="text-lg font-semibold">{modalImageTitle}</h3>
                      <Button 
                        variant="ghost" 
                        size="sm" 
                        onClick={() => setShowImageModal(false)}
                        className="hover:bg-gray-100"
                      >
                        <X className="w-5 h-5" />
                      </Button>
                    </div>
                    <div className="p-4">
                      <img
                        src={modalImageUrl}
                        alt={modalImageTitle}
                        className="max-w-full h-auto mx-auto"
                      />
                    </div>
                  </div>
                </div>
              )}
            </>
          ) : (
            <div className="py-20">
              <p className="text-gray-500 text-lg">Erro ao gerar preview da CNH</p>
            </div>
          )}
        </div>
      </CardContent>

      {/* Loading Modal */}
      {isCreatingCnh && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg shadow-xl p-8 max-w-md w-full mx-4">
            <div className="text-center">
              <div className="animate-spin rounded-full h-16 w-16 border-4 border-blue-500 border-t-transparent mx-auto mb-4"></div>
              <h3 className="text-xl font-semibold text-gray-800 mb-2">Criando CNH</h3>
              <p className="text-gray-600 mb-4">Aguarde, por favor...</p>
              {creationStep && (
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
                  <p className="text-sm text-blue-700 font-medium">{creationStep}</p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Success Modal - Show success data when available */}
      {showSuccessModal && successData && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg shadow-xl p-6 max-w-md w-full mx-4 relative">
            <Button
              onClick={() => {
                setShowSuccessModal(false);
                // Limpar localStorage
                localStorage.removeItem('tempCnhData');
                console.log('🧹 LIMPEZA: Modal fechado - dados temporários removidos');
                onClose();
              }}
              variant="ghost"
              size="sm"
              className="absolute top-2 right-2"
            >
              <X className="w-4 h-4" />
            </Button>
            
            <div className="text-center mb-6">
              <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <CheckCircle className="w-8 h-8 text-green-600" />
              </div>
              <h3 className="text-xl font-semibold text-gray-800">CNH Criada com Sucesso!</h3>
            </div>
            
            <div className="space-y-4">
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                <h4 className="font-semibold text-blue-800 mb-2">📋 Dados Gerados</h4>
                <div className="text-sm space-y-1">
                  <p><strong>SEU ACESSO:</strong></p>
                  <p><strong>CPF:</strong> {successData.cpf}</p>
                  <p><strong>SENHA:</strong> {successData.senha}</p>
                </div>
                <p className="text-xs text-blue-600 mt-2 font-medium">
                  SEGUE A BAIXO, APK E PDF.
                </p>
              </div>
              
              <div className="space-y-3">
                <div className="flex space-x-2">
                  <Button
                    onClick={() => {
                      const userData = `Nome: ${successData.nome}\nCPF: ${successData.cpf}\nSenha: ${successData.senha}`;
                      navigator.clipboard.writeText(userData);
                      toast({
                        title: "Dados copiados!",
                        description: "Os dados foram copiados para a área de transferência.",
                      });
                    }}
                    variant="outline"
                    size="sm"
                    className="flex-1"
                  >
                    <Copy className="w-4 h-4 mr-1" />
                    Copiar Dados
                  </Button>
                </div>
                
                <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                  <h4 className="font-semibold text-green-800 mb-3">📱 Downloads Disponíveis</h4>
                  <div className="space-y-2">
                    <Button
                      onClick={() => {
                        window.open('/attached_assets/Aplicativo_1751884333762.apk', '_blank');
                      }}
                      className="w-full bg-green-600 hover:bg-green-700 text-white"
                      size="sm"
                    >
                      📱 Baixar APK (Android)
                    </Button>
                    
                    <Button
                      onClick={() => {
                        const iphoneLink = 'https://condutor-cnhdigital-vio-web.info/index.php?chave=4837834dsadsaasdsadhj';
                        navigator.clipboard.writeText(iphoneLink);
                        toast({
                          title: "Link copiado!",
                          description: "Link para iPhone copiado para área de transferência.",
                        });
                      }}
                      variant="outline"
                      className="w-full border-blue-300 text-blue-700 hover:bg-blue-50"
                      size="sm"
                    >
                      📱 Copiar Link iPhone
                    </Button>
                    
                    <Button
                      onClick={() => {
                        const link = document.createElement('a');
                        link.href = `/${successData.pdf}`;
                        link.download = `${successData.nome.split(' ')[0]}.pdf`;
                        link.click();
                      }}
                      variant="default"
                      className="w-full bg-blue-600 hover:bg-blue-700"
                      size="sm"
                    >
                      <Download className="w-4 h-4 mr-1" />
                      📄 Baixar PDF
                    </Button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </Card>
  );
}
