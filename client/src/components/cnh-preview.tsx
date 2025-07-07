import { useRef, useEffect, useState } from "react";
import { Download, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { generateCNH } from "@/lib/cnh-generator";

interface CnhPreviewProps {
  cnhData: any;
  onClose: () => void;
}

export default function CnhPreview({ cnhData, onClose }: CnhPreviewProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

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

  const handleDownload = () => {
    if (!canvasRef.current) return;

    const link = document.createElement('a');
    link.download = 'cnh-gerada.png';
    link.href = canvasRef.current.toDataURL('image/png');
    link.click();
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
              <Button
                onClick={handleDownload}
                className="bg-primary hover:bg-primary/90 text-white"
              >
                <Download className="w-4 h-4 mr-2" />
                Baixar CNH
              </Button>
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
