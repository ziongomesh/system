import { useRef, useEffect, useState } from "react";
import { Download, X, Database } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { generateCNH } from "@/lib/cnh-generator";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

interface CnhPreviewProps {
  cnhData: any;
  onClose: () => void;
  onSaveSuccess?: () => void;
}

export default function CnhPreview({ cnhData, onClose, onSaveSuccess }: CnhPreviewProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  useEffect(() => {
    const generatePreview = async () => {
      if (!canvasRef.current || !cnhData) return;

      try {
        setLoading(true);
        const canvas = canvasRef.current;
        await generateCNH(canvas, cnhData);
        
        // Convert canvas to image URL for preview
        const dataUrl = canvas.toDataURL('image/png');
        setPreviewUrl(dataUrl);
      } catch (error) {
        console.error('Error generating CNH preview:', error);
      } finally {
        setLoading(false);
      }
    };

    generatePreview();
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
      
      // Add photo and signature files if they exist
      if (data.foto) {
        formData.append('foto', data.foto);
      }
      if (data.assinatura) {
        formData.append('foto1', data.assinatura);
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
        description: "CNH cadastrada no banco de dados com sucesso.",
      });
      queryClient.invalidateQueries({ queryKey: ['/api/cnh'] });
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
    if (!canvasRef.current) return;

    const link = document.createElement('a');
    link.download = 'cnh-gerada.png';
    link.href = canvasRef.current.toDataURL('image/png');
    link.click();
  };

  const handleSaveToDatabase = () => {
    saveToDatabase.mutate(cnhData);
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
          <Button variant="ghost" size="sm" onClick={onClose}>
            <X className="w-4 h-4" />
          </Button>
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

          {loading ? (
            <div className="py-20">
              <div className="animate-spin rounded-full h-12 w-12 border-4 border-primary border-t-transparent mx-auto mb-4"></div>
              <p className="text-gray-700 font-medium">Gerando CNH...</p>
            </div>
          ) : previewUrl ? (
            <>
              <img
                src={previewUrl}
                alt="Preview da CNH gerada"
                className="mx-auto max-w-full h-auto border border-gray-200 rounded-lg shadow-md"
              />
              <div className="flex gap-4 justify-center">
                <Button
                  onClick={handleDownload}
                  className="bg-primary hover:bg-primary/90 text-white"
                >
                  <Download className="w-4 h-4 mr-2" />
                  Baixar CNH
                </Button>
                <Button 
                  onClick={handleSaveToDatabase} 
                  className="bg-green-600 hover:bg-green-700 text-white"
                  disabled={saveToDatabase.isPending}
                >
                  <Database className="w-4 h-4 mr-2" />
                  {saveToDatabase.isPending ? "Salvando..." : "Salvar no Banco"}
                </Button>
              </div>
            </>
          ) : (
            <div className="py-20">
              <p className="text-gray-500 text-lg">Erro ao gerar preview da CNH</p>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
