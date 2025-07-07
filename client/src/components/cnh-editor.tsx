import React, { useState, useRef, useCallback, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Upload, Download, RotateCw, Move, ZoomIn, ZoomOut } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

interface CnhEditorProps {
  cnhImageUrl: string;
  onSave: (editedImageUrl: string) => void;
  onClose: () => void;
}

interface DraggableImage {
  id: string;
  src: string;
  x: number;
  y: number;
  width: number;
  height: number;
  rotation: number;
}

export default function CnhEditor({ cnhImageUrl, onSave, onClose }: CnhEditorProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isDragging, setIsDragging] = useState<string | null>(null);
  const [isResizing, setIsResizing] = useState<string | null>(null);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });
  const [images, setImages] = useState<DraggableImage[]>([]);
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const { toast } = useToast();

  // Load CNH background
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const img = new Image();
    img.onload = () => {
      canvas.width = img.width;
      canvas.height = img.height;
      redrawCanvas();
    };
    img.src = cnhImageUrl;
  }, [cnhImageUrl]);

  const redrawCanvas = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Clear canvas
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Draw background CNH
    const bgImg = new Image();
    bgImg.crossOrigin = 'anonymous';
    bgImg.onload = () => {
      ctx.drawImage(bgImg, 0, 0);

      // Draw all images with proper loading
      let loadedCount = 0;
      const totalImages = images.length;
      
      if (totalImages === 0) return;

      images.forEach((img) => {
        const image = new Image();
        image.crossOrigin = 'anonymous';
        image.onload = () => {
          ctx.save();
          
          // Apply transformations
          ctx.translate(img.x + img.width / 2, img.y + img.height / 2);
          ctx.rotate((img.rotation * Math.PI) / 180);
          ctx.drawImage(image, -img.width / 2, -img.height / 2, img.width, img.height);
          
          // Draw selection border if selected
          if (selectedImage === img.id) {
            ctx.strokeStyle = '#3b82f6';
            ctx.lineWidth = 2;
            ctx.strokeRect(-img.width / 2, -img.height / 2, img.width, img.height);
            
            // Draw resize handles
            const handleSize = 8;
            ctx.fillStyle = '#3b82f6';
            ctx.fillRect(-img.width / 2 - handleSize / 2, -img.height / 2 - handleSize / 2, handleSize, handleSize);
            ctx.fillRect(img.width / 2 - handleSize / 2, img.height / 2 - handleSize / 2, handleSize, handleSize);
          }
          
          ctx.restore();
          
          loadedCount++;
          if (loadedCount === totalImages) {
            // All images loaded, canvas is ready
          }
        };
        image.onerror = () => {
          console.error('Failed to load image:', img.src);
          loadedCount++;
        };
        image.src = img.src;
      });
    };
    bgImg.onerror = () => {
      console.error('Failed to load background image:', cnhImageUrl);
    };
    bgImg.src = cnhImageUrl;
  }, [images, selectedImage, cnhImageUrl]);

  useEffect(() => {
    redrawCanvas();
  }, [redrawCanvas]);

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>, type: 'photo' | 'signature') => {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
      const src = e.target?.result as string;
      const newImage: DraggableImage = {
        id: `${type}-${Date.now()}`,
        src,
        x: type === 'photo' ? 50 : 300, // Default positions
        y: type === 'photo' ? 100 : 400,
        width: type === 'photo' ? 120 : 200,
        height: type === 'photo' ? 160 : 80,
        rotation: 0,
      };
      
      setImages(prev => [...prev, newImage]);
      setSelectedImage(newImage.id);
      
      toast({
        title: "Imagem adicionada",
        description: `${type === 'photo' ? 'Foto' : 'Assinatura'} carregada. Arraste e redimensione conforme necessário.`,
      });
    };
    reader.readAsDataURL(file);
  };

  const handleMouseDown = (event: React.MouseEvent) => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const rect = canvas.getBoundingClientRect();
    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;

    // Check if clicking on an image
    const clickedImage = images.find(img => {
      return x >= img.x && x <= img.x + img.width && 
             y >= img.y && y <= img.y + img.height;
    });

    if (clickedImage) {
      setSelectedImage(clickedImage.id);
      setIsDragging(clickedImage.id);
      setDragStart({ x: x - clickedImage.x, y: y - clickedImage.y });
    } else {
      setSelectedImage(null);
    }
  };

  const handleMouseMove = (event: React.MouseEvent) => {
    if (!isDragging) return;

    const canvas = canvasRef.current;
    if (!canvas) return;

    const rect = canvas.getBoundingClientRect();
    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;

    setImages(prev => prev.map(img => 
      img.id === isDragging 
        ? { ...img, x: x - dragStart.x, y: y - dragStart.y }
        : img
    ));
  };

  const handleMouseUp = () => {
    setIsDragging(null);
    setIsResizing(null);
  };

  const resizeSelectedImage = (scale: number) => {
    if (!selectedImage) return;

    setImages(prev => prev.map(img => 
      img.id === selectedImage 
        ? { 
            ...img, 
            width: Math.max(20, img.width * scale),
            height: Math.max(20, img.height * scale)
          }
        : img
    ));
  };

  const rotateSelectedImage = () => {
    if (!selectedImage) return;

    setImages(prev => prev.map(img => 
      img.id === selectedImage 
        ? { ...img, rotation: (img.rotation + 90) % 360 }
        : img
    ));
  };

  const deleteSelectedImage = () => {
    if (!selectedImage) return;

    setImages(prev => prev.filter(img => img.id !== selectedImage));
    setSelectedImage(null);
  };

  const handleSave = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const dataUrl = canvas.toDataURL('image/png');
    onSave(dataUrl);
    
    toast({
      title: "CNH salva!",
      description: "Sua CNH editada foi salva com sucesso.",
    });
  };

  return (
    <Card className="w-full max-w-6xl mx-auto">
      <CardHeader>
        <CardTitle className="flex items-center justify-between">
          <span>Editor de CNH - Posicione Foto e Assinatura</span>
          <Button variant="ghost" onClick={onClose}>
            ✕
          </Button>
        </CardTitle>
      </CardHeader>
      
      <CardContent className="space-y-4">
        {/* Upload Controls */}
        <div className="flex gap-4 mb-4">
          <div>
            <label className="cursor-pointer">
              <Button variant="outline" className="flex items-center gap-2">
                <Upload className="w-4 h-4" />
                Carregar Foto
              </Button>
              <input
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => handleFileUpload(e, 'photo')}
              />
            </label>
          </div>
          
          <div>
            <label className="cursor-pointer">
              <Button variant="outline" className="flex items-center gap-2">
                <Upload className="w-4 h-4" />
                Carregar Assinatura
              </Button>
              <input
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => handleFileUpload(e, 'signature')}
              />
            </label>
          </div>
        </div>

        {/* Edit Controls */}
        {selectedImage && (
          <div className="flex gap-2 p-2 bg-blue-50 rounded">
            <Button size="sm" onClick={() => resizeSelectedImage(1.1)}>
              <ZoomIn className="w-4 h-4" />
            </Button>
            <Button size="sm" onClick={() => resizeSelectedImage(0.9)}>
              <ZoomOut className="w-4 h-4" />
            </Button>
            <Button size="sm" onClick={rotateSelectedImage}>
              <RotateCw className="w-4 h-4" />
            </Button>
            <Button size="sm" variant="destructive" onClick={deleteSelectedImage}>
              Excluir
            </Button>
          </div>
        )}

        {/* Canvas */}
        <div className="border border-gray-300 overflow-auto max-h-96 bg-gray-100 p-4">
          <canvas
            ref={canvasRef}
            className="border cursor-crosshair max-w-full"
            onMouseDown={handleMouseDown}
            onMouseMove={handleMouseMove}
            onMouseUp={handleMouseUp}
            onMouseLeave={handleMouseUp}
          />
        </div>

        {/* Action Buttons */}
        <div className="flex gap-4 justify-end">
          <Button variant="outline" onClick={onClose}>
            Cancelar
          </Button>
          <Button onClick={handleSave} className="flex items-center gap-2">
            <Download className="w-4 h-4" />
            Salvar CNH Editada
          </Button>
        </div>

        {/* Instructions */}
        <div className="text-sm text-gray-600 bg-gray-50 p-3 rounded">
          <p><strong>Instruções:</strong></p>
          <ul className="list-disc list-inside space-y-1">
            <li>Carregue sua foto e assinatura usando os botões acima</li>
            <li>Clique numa imagem para selecioná-la</li>
            <li>Arraste para mover, use os botões para redimensionar e girar</li>
            <li>Posicione até ficar no lugar correto na CNH</li>
            <li>Clique em "Salvar CNH Editada" quando terminar</li>
          </ul>
        </div>
      </CardContent>
    </Card>
  );
}