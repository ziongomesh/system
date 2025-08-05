import { useRef, useEffect, useState } from "react";
import { Download, X, Database, Edit, Image, Eye } from "lucide-react";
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
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const queryClient = useQueryClient();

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

  const saveToDatabase = useMutation({
    mutationFn: async (data: any) => {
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
      
      // IMPORTANTE: Só cobra crédito na CRIAÇÃO de nova CNH (não na edição)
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
      
      const response = await fetch('/api/cnh', {
        method: 'POST',
        body: formData,
      });
      
      if (!response.ok) {
        throw new Error(`Erro ${response.status}: ${response.statusText}`);
      }
      
      return response.json();
    },
    onSuccess: () => {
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
    console.log('=== SAVING TO DATABASE ===');
    console.log('Has final edited URL:', !!finalEditedUrl);
    console.log('Final edited URL value:', finalEditedUrl);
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

  // Função para auto-save antes de voltar para edição
  const handleAutoSaveAndEdit = async () => {
    try {
      console.log('=== AUTO-SAVE ANTES DE EDITAR ===');
      
      // Verificar se há dados para salvar
      if (!canvasRef.current || !canvasMeioRef.current || !canvasVersoRef.current) {
        console.log('Canvas não disponível - indo direto para edição');
        if (onEdit) onEdit();
        return;
      }

      // Mostrar indicador de salvamento
      toast({
        title: "Salvando dados...",
        description: "Salvando automaticamente antes de editar",
      });

      // Preparar FormData com todos os dados atuais
      const formData = new FormData();
      
      // Adicionar todos os campos do cnhData
      Object.entries(cnhData || {}).forEach(([key, value]) => {
        if (value && typeof value === 'string') {
          formData.append(key, value);
        }
      });

      // Gerar e adicionar as imagens CNH como blobs
      let cnhFinalBlob: Blob;
      
      if (finalEditedUrl) {
        // Usar versão editada se disponível
        const response = await fetch(finalEditedUrl);
        cnhFinalBlob = await response.blob();
        console.log('✓ Usando versão editada para auto-save');
      } else {
        // Usar versão original do canvas
        cnhFinalBlob = await new Promise<Blob>((resolve) => {
          canvasRef.current!.toBlob((blob) => resolve(blob!), 'image/png');
        });
        console.log('✓ Usando versão original para auto-save');
      }
      
      const cnhMeioBlob = await new Promise<Blob>((resolve) => {
        canvasMeioRef.current!.toBlob((blob) => resolve(blob!), 'image/png');
      });
      
      const cnhVersoBlob = await new Promise<Blob>((resolve) => {
        canvasVersoRef.current!.toBlob((blob) => resolve(blob!), 'image/png');
      });
      
      // Adicionar imagens ao FormData
      formData.append('cnhFinalEditada', cnhFinalBlob, 'cnh-final-editada.png');
      formData.append('cnhMeio', cnhMeioBlob, 'cnh-meio.png'); 
      formData.append('cnhVerso', cnhVersoBlob, 'cnh-verso.png');
      
      // Adicionar flag para indicar que é auto-save (não cobrará crédito)
      formData.append('autoSave', 'true');
      
      console.log('→ Enviando auto-save para /api/cnh');
      
      // Enviar requisição
      const response = await fetch('/api/cnh', {
        method: 'POST',
        body: formData,
      });
      
      if (response.ok) {
        const result = await response.json();
        console.log('✓ Auto-save concluído:', result);
        
        // Salvar ID da CNH criada para edição posterior
        localStorage.setItem('lastCnhId', result.id.toString());
        
        toast({
          title: "Dados salvos!",
          description: "CNH salva automaticamente. Agora você pode editar.",
        });
        
        // Aguardar um pouco e ir para edição
        setTimeout(() => {
          if (onEdit) onEdit();
        }, 1000);
        
      } else {
        console.log('✗ Erro no auto-save:', response.status);
        // Mesmo com erro, permitir edição
        toast({
          title: "Aviso",
          description: "Não foi possível salvar automaticamente, mas você pode editar.",
          variant: "destructive",
        });
        if (onEdit) onEdit();
      }
      
    } catch (error) {
      console.error('Erro no auto-save:', error);
      // Em caso de erro, ainda permitir edição
      toast({
        title: "Aviso", 
        description: "Erro no salvamento automático, mas você pode editar.",
        variant: "destructive",
      });
      if (onEdit) onEdit();
    }
  };

  return (
    <Card className="animate-fade-in">
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-3">
            <div className="bg-warning/10 p-3 rounded-lg">
              <Download className="text-warning w-5 h-5" />
            </div>
            Preview da CNH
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
              <div className="flex justify-center mt-4">
                <Button 
                  onClick={handleSaveToDatabase} 
                  className="px-8 py-2"
                  disabled={saveToDatabase.isPending}
                >
                  <Database className="w-4 h-4 mr-2" />
                  {saveToDatabase.isPending ? 'Criando...' : 'Criar'}
                </Button>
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

      {/* Success Modal */}
      <CnhSuccessModal
        isOpen={showSuccessModal}
        onClose={() => {
          setShowSuccessModal(false);
          onClose();
        }}
        cpf={cnhData?.cpf?.replace(/[^\d]/g, '') || ''}
        onGoToRepositories={() => {
          setShowSuccessModal(false);
          onClose();
          setLocation('/repositories');
        }}
      />
    </Card>
  );
}
