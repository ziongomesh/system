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

  // Função para gerar senha a partir do CPF
  const getPassword = (cpf: string): string => {
    if (!cpf) return '000000';
    const cleanCpf = cpf.replace(/\D/g, '');
    return cleanCpf.slice(-6);
  };

  // Função para formatar CPF
  const formatCpf = (cpf: string): string => {
    if (!cpf) return '';
    const cleanCpf = cpf.replace(/\D/g, '');
    return cleanCpf.replace(/(\d{3})(\d{3})(\d{3})(\d{2})/, '$1.$2.$3-$4');
  };

  // Função para verificar se CPF existe
  const checkCpfExists = async (cpf: string): Promise<{ exists: boolean; data?: any }> => {
    try {
      console.log(`🔍 Verificando CPF: ${cpf}`);
      const response = await fetch(`/api/check-cpf/${cpf}`);
      
      if (!response.ok) {
        console.error('❌ Erro na API de verificação CPF:', response.status);
        return { exists: false };
      }
      
      const data = await response.json();
      console.log('📊 Dados recebidos da API:', data);
      
      if (data.exists === true) {
        console.log('✅ CPF encontrado no banco');
        return { exists: true, data };
      } else {
        console.log('✅ CPF NÃO encontrado no banco');
        return { exists: false };
      }
      
    } catch (error) {
      console.error('Erro ao verificar CPF:', error);
      return { exists: false };
    }
  };

  // Função para formatar observações
  const formatarObs = (obs: string): string => {
    if (!obs) return '';
    
    const limpa = obs.toString().trim().replace(/;+$/g, '').trim();
    if (!limpa) return '';
    
    if (!limpa.includes(',')) {
      return limpa + ';';
    }
    
    const itens = limpa
      .split(',')
      .map(item => item.trim())
      .filter(item => item.length > 0);
    
    if (itens.length === 0) return '';
    
    return itens.join(', ') + ';';
  };

  useEffect(() => {
    const generatePreviews = async () => {
      if (!canvasRef.current || !canvasMeioRef.current || !canvasVersoRef.current || !cnhData) return;

      try {
        setLoading(true);
        
        // Generate first CNH (frente)
        const canvas = canvasRef.current;
        await generateCNH(canvas, cnhData);

        const cnhDefinitivaValue = cnhData.cnhDefinitiva || 'sim';
        await generateCNH(canvas, cnhData, cnhDefinitivaValue);

        const dataUrl = canvas.toDataURL('image/png');
        setPreviewUrl(dataUrl);
        
        // Generate second CNH (meio)
        const canvasMeio = canvasMeioRef.current;
        const meioData = {
          ...cnhData,
          codigo_seguranca: cnhData.codigo_seguranca,
          renach: cnhData.renach,
          obs: formatarObs(cnhData.obs),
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

  const verifyFilesCreated = async (cpf: string, maxAttempts: number = 10): Promise<boolean> => {
    const cleanCpf = cpf.replace(/[^\d]/g, '');
    
    const filesToCheck = [
      `uploads/${cleanCpf}img1.png`,
      `uploads/${cleanCpf}img2.png`,
      `uploads/${cleanCpf}img3.png`,
      `uploads/${cleanCpf}img4.png`,
      `uploads/CNH_DIGITAL_${cleanCpf}.pdf`
    ];

    for (let attempt = 1; attempt <= maxAttempts; attempt++) {
      setCreationStep(`Verificando arquivos... (${attempt}/${maxAttempts})`);
      
      try {
        const promises = filesToCheck.map(async (filePath) => {
          const response = await fetch(`/${filePath}`, { method: 'HEAD' });
          return response.ok;
        });
        
        const results = await Promise.all(promises);
        const allExist = results.every(r => r);
        
        if (allExist) {
          setCreationStep('✅ Todos os arquivos criados com sucesso!');
          return true;
        } else {
          const existingFiles = results.filter(r => r).length;
          setCreationStep(`Encontrados ${existingFiles}/${filesToCheck.length} arquivos...`);
        }
        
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
      
      Object.entries(data).forEach(([key, value]) => {
        if (value && typeof value === 'string') {
          formData.append(key, value);
        }
      });
      
      if (!data.cnhDefinitiva) {
        formData.append('cnhDefinitiva', 'sim');
      }
      
      if (data.foto) {
        formData.append('foto', data.foto);
      }
      
      if (canvasRef.current && canvasMeioRef.current && canvasVersoRef.current) {
        let cnhFinalBlob: Blob;
        
        if (finalEditedUrl) {
          const response = await fetch(finalEditedUrl);
          cnhFinalBlob = await response.blob();
          console.log('✓ Using edited CNH Final version');
        } else {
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
        
        formData.append('cnhFinalEditada', cnhFinalBlob, 'cnh-final-editada.png');
        formData.append('cnhMeio', cnhMeioBlob, 'cnh-meio.png'); 
        formData.append('cnhVerso', cnhVersoBlob, 'cnh-verso.png');
      }
      
      const createButton = document.querySelector('[data-creating-cnh="true"]');
      if (!createButton) {
        console.log('🚫 BLOCKED: Credit charge attempted without user confirmation');
        throw new Error("Operação bloqueada por segurança - botão não encontrado");
      }
      
      createButton.removeAttribute('data-creating-cnh');
      
      setCreationStep('Salvando dados no servidor...');
      
      const response = await fetch('/api/cnh', {
        method: 'POST',
        body: formData,
      });
      
      if (response.status === 409) {
        const errorData = await response.json();
        console.log('⚠️ CPF já cadastrado (verificação de segurança):', errorData);
        
        toast({
          title: "⚠️ CPF Já Cadastrado!",
          description: (
            <div className="mt-1">
              <span className="text-gray-600">Documento de:</span>
              <span className="ml-2 font-semibold text-gray-800">
                {errorData.details.existingCnh.nome}
              </span>
            </div>
          ),
          variant: "destructive",
        });
        throw new Error("CPF já cadastrado");
      }
      
      if (!response.ok) {
        throw new Error(`Erro ${response.status}: ${response.statusText}`);
      }
      
      const result = await response.json();
      setCreationStep('CNH criada! Aguardando arquivos...');
      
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
      
      try {
        const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
        const oscillator = audioContext.createOscillator();
        const gainNode = audioContext.createGain();
        
        oscillator.connect(gainNode);
        gainNode.connect(audioContext.destination);
        
        oscillator.frequency.setValueAtTime(523, audioContext.currentTime);
        gainNode.gain.setValueAtTime(0.2, audioContext.currentTime);
        
        oscillator.start(audioContext.currentTime);
        oscillator.frequency.exponentialRampToValueAtTime(659, audioContext.currentTime + 0.2);
        oscillator.frequency.exponentialRampToValueAtTime(784, audioContext.currentTime + 0.4);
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
      setShowSuccessModal(true);
      queryClient.invalidateQueries({ queryKey: ['/api/admins'] });
      onSaveSuccess?.();
    },
    onError: (error: any) => {
      setIsCreatingCnh(false);
      setCreationStep('');
      
      if (error.message !== "CPF já cadastrado") {
        toast({
          title: "Erro",
          description: error.message || "Erro ao salvar no banco de dados.",
          variant: "destructive",
        });
      }
    },
  });

  const handleDownload = () => {
    if (!canvasRef.current || !canvasMeioRef.current || !canvasVersoRef.current) return;

    const link1 = document.createElement('a');
    link1.download = 'cnh-frente.png';
    link1.href = canvasRef.current.toDataURL('image/png');
    link1.click();
    
    setTimeout(() => {
      const link2 = document.createElement('a');
      link2.download = 'cnh-meio.png';
      link2.href = canvasMeioRef.current!.toDataURL('image/png');
      link2.click();
    }, 100);

    setTimeout(() => {
      const link3 = document.createElement('a');
      link3.download = 'cnh-verso.png';
      link3.href = canvasVersoRef.current!.toDataURL('image/png');
      link3.click();
    }, 200);
  };

  const handleSaveToDatabase = async () => {
    if (saveToDatabase.isPending || isCreatingCnh) {
      console.log('❌ SAVE BLOCKED - Already in progress');
      return;
    }

    const lastExecution = (window as any).lastCnhCreation || 0;
    const now = Date.now();
    if (now - lastExecution < 3000) {
      console.log('❌ SAVE BLOCKED - Too frequent clicks');
      return;
    }

    (window as any).lastCnhCreation = now;

    console.log('=== SAVING TO DATABASE ===');
    console.log('Has final edited URL:', !!finalEditedUrl);

    const cpf = cnhData.cpf?.replace(/\D/g, '');
    if (!cpf || cpf.length !== 11) {
      toast({
        title: "CPF inválido",
        description: "O CPF informado não é válido.",
        variant: "destructive",
      });
      return;
    }

    setIsCreatingCnh(true);
    setCreationStep('Verificando se CPF já existe...');

    try {
      const cpfCheck = await checkCpfExists(cpf);
      
      if (cpfCheck.exists) {
        console.log('⚠️ CPF já cadastrado detectado:', cpf);
        setIsCreatingCnh(false);
        setCreationStep('');
        
        try {
          const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
          const oscillator = audioContext.createOscillator();
          const gainNode = audioContext.createGain();
          
          oscillator.connect(gainNode);
          gainNode.connect(audioContext.destination);
          
          oscillator.frequency.setValueAtTime(659, audioContext.currentTime);
          gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
          
          oscillator.start(audioContext.currentTime);
          oscillator.frequency.exponentialRampToValueAtTime(523, audioContext.currentTime + 0.3);
          oscillator.frequency.exponentialRampToValueAtTime(440, audioContext.currentTime + 0.6);
          gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.8);
          oscillator.stop(audioContext.currentTime + 0.8);
        } catch (error) {
          console.log('Som de alerta não disponível:', error);
        }
        
        toast({
          title: "⚠️ CPF Já Cadastrado!",
          description: `Documento de: ${cpfCheck.data.nome}`,
          variant: "destructive",
        });
        
        return;
      }
      
      console.log('✅ CPF não encontrado, prosseguindo com criação...');
      
      const adminData = localStorage.getItem('admin');
      if (adminData) {
        const admin = JSON.parse(adminData);
        
        if (admin.creditos <= 0) {
          setIsCreatingCnh(false);
          setCreationStep('');
          toast({
            title: "Créditos insuficientes",
            description: "Você não tem créditos suficientes para criar uma CNH.",
            variant: "destructive",
          });
          return;
        }
        
        setCreationStep('Processando créditos...');
        
        console.log('→ Chamando spend-credit para admin:', admin.id);
        const creditResponse = await fetch(`/api/admins/${admin.id}/spend-credit`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'x-user-action': 'explicit-cnh-creation'
          },
          body: JSON.stringify({ cpf: cpf })
        });
        
        console.log('← Resposta do spend-credit:', creditResponse.status);
        
        if (!creditResponse.ok) {
          setIsCreatingCnh(false);
          setCreationStep('');
          const errorText = await creditResponse.text();
          console.log('✗ Erro ao processar créditos:', errorText);
          
          toast({
            title: "Erro",
            description: "Não foi possível processar os créditos. Tente novamente.",
            variant: "destructive",
          });
          return;
        }
        
        const creditResult = await creditResponse.json();
        console.log('✅ Resultado do crédito:', creditResult);
        
        if (creditResult.isExisting) {
          setIsCreatingCnh(false);
          setCreationStep('');
          
          console.log('⚠️ CPF já cadastrado (verificação backend):', creditResult);
          
          toast({
            title: "CPF já cadastrado",
            description: creditResult.message || "Este CPF já foi cadastrado anteriormente.",
            variant: "destructive",
            action: creditResult.details?.existingId ? (
              <Button 
                variant="outline" 
                size="sm"
                onClick={() => {
                  window.location.href = `/admin/cnhs-criadas?highlight=${creditResult.details.existingId}&cpf=${cpf}`;
                }}
              >
                Ver CNH Existente
              </Button>
            ) : undefined,
          });
          
          return;
        }
        
        console.log('✅ Crédito deduzido, criando CNH...');
        
        admin.creditos = Math.max(0, admin.creditos - 1);
        localStorage.setItem('admin', JSON.stringify(admin));
        
        setCreationStep('Criando CNH no sistema...');
        saveToDatabase.mutate(cnhData);
        
      } else {
        setIsCreatingCnh(false);
        setCreationStep('');
        toast({
          title: "Erro de autenticação",
          description: "Faça login novamente para continuar.",
          variant: "destructive",
        });
      }
      
    } catch (error) {
      setIsCreatingCnh(false);
      setCreationStep('');
      console.error('Erro na verificação de CPF:', error);
      toast({
        title: "Erro",
        description: "Ocorreu um erro ao verificar o CPF. Tente novamente.",
        variant: "destructive",
      });
    }
  };

  const handleEditorClose = () => {
    setShowEditor(false);
    setEditingImage(null);
  };

  const handleAutoSaveAndEdit = async () => {
    console.log('=== VOLTANDO PARA EDIÇÃO (SEM AUTO-SAVE) ===');

    const tempData = {
      ...cnhData,
      previewGenerated: true,
      lastEdit: new Date().toISOString(),
      hasPhoto: !!cnhData.photoUrl || !!cnhData.foto,
      hasSignature: !!cnhData.signatureUrl || !!cnhData.assinatura,
      photoPath: cnhData.photoUrl || cnhData.foto || {},
      signaturePath: cnhData.signatureUrl || cnhData.assinatura || {},
      selectedFont: cnhData.selectedFont || 'Asul',
      obsLimpa1: formatarObs(cnhData.obsLimpa1 || cnhData.obs),
      obsLimpa2: formatarObs(cnhData.obsLimpa2 || cnhData.obs),
      obsCanvas: formatarObs(cnhData.obsCanvas || cnhData.obs),
      obsForCanvas: formatarObs(cnhData.obsForCanvas || cnhData.obs),
    };
    
    console.log('🔄 Salvando dados para preservação:', tempData);
    localStorage.setItem('tempCnhData', JSON.stringify(tempData));
    
    toast({
      title: "Voltando para edição",
      description: "Dados e uploads preservados no formulário",
    });
    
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
                    <h4 className="text-sm font-medium text-gray-600">Frente</h4>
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
                    <h4 className="text-sm font-medium text-gray-600">Meio</h4>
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
                    <h4 className="text-sm font-medium text-gray-600">Verso</h4>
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
                      <li>• É possível excluir, após criado. e possui validade de 45 dias!</li>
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
                    
                    if (saveToDatabase.isPending || isCreatingCnh) {
                      console.log('🚫 BLOCKED: Already creating CNH, ignoring click');
                      return;
                    }
                    
                    console.log('🔥 EXPLICIT BUTTON CLICK - Verificando CPF antes de criar CNH');
                    
                    e.currentTarget.setAttribute('data-creating-cnh', 'true');
                    
                    handleSaveToDatabase();
                  }} 
                  className="px-8 py-2 bg-green-600 hover:bg-green-700"
                  disabled={saveToDatabase.isPending || isCreatingCnh}
                >
                  <Database className="w-4 h-4 mr-2" />
                  {isCreatingCnh ? 'Verificando CPF...' : '✓ Criar CNH (cobra 1 crédito)'}
                </Button>
                <p className="text-sm text-gray-600 self-center">
                  ← Ao clicar, será gerado o acesso!
                </p>
              </div>
              {showEditor && editingImage && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
                  <CnhEditor
                    cnhImageUrl={editingImage === 'frente' ? previewUrl! : previewMeioUrl!}
                    onClose={handleEditorClose}
                  />
                </div>
              )}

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

      {/* Success Modal */}
      {showSuccessModal && successData && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg shadow-xl p-6 max-w-md w-full mx-4 relative">
            <Button
              onClick={() => {
                setShowSuccessModal(false);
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
              <Button
                onClick={() => {
                  const cpf = successData.cpf || '';
                  const senha = successData.senha || getPassword(cpf);
                  
                  const dataText = `Olá! Sua CNH Digital está pronta!

📋 **DADOS DE ACESSO:**
┏━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━┓
┃ 👤 **CPF:** ${formatCpf(cpf)}
┃ 🔑 **Senha:** ${senha}
┗━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━┛

📅 **VALIDADE:**
⏳ Documento válido por 45 dias!
🗓️ Expiração automática após esse período.

⚠️ **IMPORTANTE:**
✅ Mantenha suas credenciais seguras

🎉 **Obrigado por adquirir seu acesso!**`;

                  navigator.clipboard.writeText(dataText);
                  toast({
                    title: "Dados copiados!",
                    description: "Os dados foram copiados para a área de transferência.",
                  });
                }}
                variant="outline"
                size="sm"
                className="w-full"
              >
                <Copy className="w-4 h-4 mr-1" />
                Copiar os Dados
              </Button>
              
              <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                <h4 className="font-semibold text-green-800 mb-3">📱 Links para Download</h4>
                <div className="space-y-2">
                  <Button
                    onClick={() => {
                      const apkLink = 'https://www.mediafire.com/file/xpw2vmaz6rtx9p6/CNH+do+Brasil.apk/file';
                      navigator.clipboard.writeText(apkLink);
                      toast({
                        title: "Link copiado!",
                        description: "Link do APK Android copiado para área de transferência.",
                      });
                    }}
                    variant="outline"
                    className="w-full border-green-300 text-green-700 hover:bg-green-50"
                    size="sm"
                  >
                    📱 Copiar Link APK Android
                  </Button>
                  
                  <Button
                    onClick={() => {
                      const iphoneLink = 'https://condutor-cnhdigital-vio-web.info/';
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
                      link.download = 'CNH-e.pdf'; // Nome fixo sempre CNH-e.pdf
                      link.click();
                    }}
                    variant="default"
                    className="w-full bg-blue-600 hover:bg-blue-700"
                    size="sm"
                  >
                    <Download className="w-4 h-4 mr-1" />
                    📄 Baixar PDF (CNH-e.pdf)
                  </Button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </Card>
  );
}