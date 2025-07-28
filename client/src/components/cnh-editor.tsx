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
  const photoInputRef = useRef<HTMLInputElement>(null);
  const signatureInputRef = useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = useState<string | null>(null);
  const [isResizing, setIsResizing] = useState<string | null>(null);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0, originalWidth: 0, originalHeight: 0 });
  const [images, setImages] = useState<DraggableImage[]>([]);
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [editMode, setEditMode] = useState<'move' | 'resize'>('move');
  const [canvasZoom, setCanvasZoom] = useState(1);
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
    if (!canvas) {
      console.log('Canvas not found');
      return;
    }

    const ctx = canvas.getContext('2d');
    if (!ctx) {
      console.log('Canvas context not found');
      return;
    }

    console.log('Redrawing canvas with', images.length, 'images');

    // Clear canvas
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Draw background CNH
    const bgImg = new Image();
    bgImg.crossOrigin = 'anonymous';
    bgImg.onload = () => {
      console.log('Background image loaded');
      ctx.drawImage(bgImg, 0, 0);

      // Draw all images with proper loading
      let loadedCount = 0;
      const totalImages = images.length;
      
      if (totalImages === 0) {
        console.log('No images to draw');
        return;
      }

      images.forEach((img, index) => {
        console.log(`Loading image ${index}:`, img.id);
        const image = new Image();
        image.crossOrigin = 'anonymous';
        image.onload = () => {
          console.log(`Image ${index} loaded successfully`);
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
          console.log(`Images loaded: ${loadedCount}/${totalImages}`);
          if (loadedCount === totalImages) {
            console.log('All images loaded and drawn');
          }
        };
        image.onerror = (error) => {
          console.error(`Failed to load image ${index}:`, img.src, error);
          loadedCount++;
        };
        image.src = img.src;
      });
    };
    bgImg.onerror = (error) => {
      console.error('Failed to load background image:', cnhImageUrl, error);
    };
    bgImg.src = cnhImageUrl;
  }, [images, selectedImage, cnhImageUrl]);

  useEffect(() => {
    redrawCanvas();
  }, [redrawCanvas]);

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>, type: 'photo' | 'signature') => {
    const file = event.target.files?.[0];
    if (!file) {
      console.log('No file selected');
      return;
    }

    console.log('File selected:', file.name, file.type, file.size);

    // Validate file type
    if (!file.type.startsWith('image/')) {
      toast({
        title: "Erro",
        description: "Por favor, selecione apenas arquivos de imagem.",
        variant: "destructive",
      });
      return;
    }

    const reader = new FileReader();
    reader.onload = (e) => {
      console.log('FileReader onload triggered');
      const src = e.target?.result as string;
      if (!src) {
        console.error('Failed to read file');
        return;
      }

      const newImage: DraggableImage = {
        id: `${type}-${Date.now()}`,
        src,
        x: type === 'photo' ? 70 : 400, // Default positions for CNH
        y: type === 'photo' ? 150 : 520,
        width: type === 'photo' ? 140 : 250,
        height: type === 'photo' ? 180 : 60,
        rotation: 0,
      };
      
      console.log('Adding new image:', newImage);
      setImages(prev => {
        const updated = [...prev, newImage];
        console.log('Images updated:', updated);
        return updated;
      });
      setSelectedImage(newImage.id);
      
      toast({
        title: "Imagem adicionada",
        description: `${type === 'photo' ? 'Foto' : 'Assinatura'} carregada. Arraste e redimensione conforme necessário.`,
      });
    };
    reader.onerror = (error) => {
      console.error('FileReader error:', error);
      toast({
        title: "Erro",
        description: "Erro ao carregar a imagem. Tente novamente.",
        variant: "destructive",
      });
    };
    
    console.log('Starting to read file as DataURL');
    reader.readAsDataURL(file);
    
    // Clear the input value to allow re-uploading the same file
    event.target.value = '';
  };

  const handleMouseDown = (event: React.MouseEvent) => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const rect = canvas.getBoundingClientRect();
    const scaleX = (canvas.width / rect.width) / canvasZoom;
    const scaleY = (canvas.height / rect.height) / canvasZoom;
    const x = (event.clientX - rect.left) * scaleX;
    const y = (event.clientY - rect.top) * scaleY;

    // Check if clicking on an image
    const clickedImage = images.find(img => {
      return x >= img.x && x <= img.x + img.width && 
             y >= img.y && y <= img.y + img.height;
    });

    if (clickedImage) {
      setSelectedImage(clickedImage.id);
      
      // Use current edit mode (move or resize)
      if (editMode === 'move') {
        setIsDragging(clickedImage.id);
        setDragStart({ x: x - clickedImage.x, y: y - clickedImage.y, originalWidth: 0, originalHeight: 0 });
      } else {
        setIsResizing(clickedImage.id);
        setDragStart({ x, y, originalWidth: clickedImage.width, originalHeight: clickedImage.height });
      }
    } else {
      setSelectedImage(null);
    }
  };

  const handleMouseMove = (event: React.MouseEvent) => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const rect = canvas.getBoundingClientRect();
    const scaleX = (canvas.width / rect.width) / canvasZoom;
    const scaleY = (canvas.height / rect.height) / canvasZoom;
    const x = (event.clientX - rect.left) * scaleX;
    const y = (event.clientY - rect.top) * scaleY;

    if (isDragging) {
      // Move image
      setImages(prev => prev.map(img => 
        img.id === isDragging 
          ? { ...img, x: x - dragStart.x, y: y - dragStart.y }
          : img
      ));
    } else if (isResizing) {
      // Resize image based on vertical mouse movement
      const deltaY = dragStart.y - y; // Up = positive (increase), Down = negative (decrease)
      const scaleFactor = 1 + (deltaY / 150); // Adjust sensitivity
      const newScale = Math.max(0.2, Math.min(5, scaleFactor)); // Limit scale between 0.2x and 5x
      
      setImages(prev => prev.map(img => 
        img.id === isResizing 
          ? { 
              ...img, 
              width: Math.max(20, dragStart.originalWidth * newScale),
              height: Math.max(20, dragStart.originalHeight * newScale)
            }
          : img
      ));
    }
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

  const zoomIn = () => {
    setCanvasZoom(prev => Math.min(prev + 0.2, 3)); // Max zoom 3x
  };

  const zoomOut = () => {
    setCanvasZoom(prev => Math.max(prev - 0.2, 0.5)); // Min zoom 0.5x
  };

  const resetZoom = () => {
    setCanvasZoom(1);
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
        <div className="flex gap-4 mb-4 p-3 bg-gray-50 rounded-lg">
          <div>
            <Button 
              variant="outline" 
              className="flex items-center gap-2"
              onClick={() => {
                console.log('Photo button clicked');
                photoInputRef.current?.click();
              }}
            >
              <Upload className="w-4 h-4" />
              📸 Carregar Foto
            </Button>
            <input
              ref={photoInputRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => {
                console.log('Photo input change triggered');
                handleFileUpload(e, 'photo');
              }}
            />
          </div>
          
          <div>
            <Button 
              variant="outline" 
              className="flex items-center gap-2"
              onClick={() => {
                console.log('Signature button clicked');
                signatureInputRef.current?.click();
              }}
            >
              <Upload className="w-4 h-4" />
              ✍️ Carregar Assinatura
            </Button>
            <input
              ref={signatureInputRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => {
                console.log('Signature input change triggered');
                handleFileUpload(e, 'signature');
              }}
            />
          </div>
        </div>

        {/* Debug Info */}
        {images.length > 0 && (
          <div className="mb-4 p-2 bg-blue-50 rounded text-xs">
            <strong>Debug:</strong> {images.length} imagem(ns) carregada(s)
            {images.map((img, i) => (
              <div key={img.id}>
                {i + 1}. {img.id} - {img.width}x{img.height} at ({img.x}, {img.y})
              </div>
            ))}
          </div>
        )}

        {/* Edit Controls */}
        <div className="flex gap-2 p-3 bg-blue-50 rounded-lg border border-blue-200 mb-4">
          <span className="text-sm font-medium text-blue-700 mr-2">Modo de edição:</span>
          <Button 
            size="sm" 
            variant={editMode === 'move' ? 'default' : 'outline'}
            onClick={() => setEditMode('move')}
          >
            🤏 Mover
          </Button>
          <Button 
            size="sm" 
            variant={editMode === 'resize' ? 'default' : 'outline'}
            onClick={() => setEditMode('resize')}
          >
            🔍 Redimensionar
          </Button>
          
          <div className="border-l border-blue-300 mx-2"></div>
          <span className="text-sm font-medium text-blue-700 mr-2">Zoom:</span>
          <Button size="sm" variant="outline" onClick={zoomIn} title="Aproximar (Zoom In)">
            <ZoomIn className="w-4 h-4" />
          </Button>
          <Button size="sm" variant="outline" onClick={zoomOut} title="Afastar (Zoom Out)">
            <ZoomOut className="w-4 h-4" />
          </Button>
          <Button size="sm" variant="outline" onClick={resetZoom} title="Resetar Zoom" className="text-xs">
            {Math.round(canvasZoom * 100)}%
          </Button>
        </div>

        {selectedImage && (
          <div className="flex gap-2 p-3 bg-green-50 rounded-lg border border-green-200">
            <span className="text-sm font-medium text-green-700 mr-2">Imagem selecionada:</span>
            <Button size="sm" onClick={rotateSelectedImage} title="Girar 90°">
              <RotateCw className="w-4 h-4" />
            </Button>
            <Button size="sm" variant="destructive" onClick={deleteSelectedImage} title="Excluir">
              🗑️
            </Button>
            <span className="text-xs text-gray-600 ml-2">
              Modo atual: {editMode === 'move' ? 'Mover' : 'Redimensionar (⬆️ aumenta, ⬇️ diminui)'}
            </span>
          </div>
        )}

        {/* Canvas - Compact Work Area */}
        <div className="border border-gray-300 overflow-auto bg-gray-100 p-4 rounded-lg" style={{ maxHeight: '50vh' }}>
          <div className="flex justify-center">
            <div className="relative">
              <canvas
                ref={canvasRef}
                width={1011}
                height={740}
                className="border cursor-crosshair bg-white shadow-lg rounded cnh-canvas"
                onMouseDown={handleMouseDown}
                onMouseMove={handleMouseMove}
                onMouseUp={handleMouseUp}
                onMouseLeave={handleMouseUp}
                style={{ 
                  maxWidth: '100%', 
                  maxHeight: '45vh', 
                  height: 'auto',
                  transform: `scale(${canvasZoom})`,
                  transformOrigin: 'center'
                }}
              />
              <div className="absolute top-2 left-2 bg-black bg-opacity-70 text-white px-2 py-1 rounded text-xs">
                Editor de CNH
              </div>
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex gap-4 justify-end">
          <Button variant="outline" onClick={onClose}>
            Cancelar
          </Button>
          <Button 
            onClick={handleSave} 
            className="flex items-center gap-2"
            disabled={selectedImage !== null}
            title={selectedImage ? "Desselecione a imagem antes de salvar" : "Salvar CNH Editada"}
          >
            <Download className="w-4 h-4" />
            Salvar CNH Editada
          </Button>
        </div>

        {/* Instructions */}
        <div className="text-sm text-gray-600 bg-gray-50 p-3 rounded">
          <p><strong>Instruções:</strong></p>
          <ul className="list-disc list-inside space-y-1">
            <li>Carregue sua foto e assinatura usando os botões acima</li>
            <li>Escolha o modo de edição: Mover ou Redimensionar</li>
            <li>Clique numa imagem para selecioná-la</li>
            <li>Arraste a imagem conforme o modo selecionado (redimensionar: ⬆️ aumenta, ⬇️ diminui)</li>
            <li>Use o botão de rotação para girar em 90°</li>
            <li>Posicione até ficar no lugar correto na CNH</li>
            <li>Use os botões de zoom para aproximar/afastar a visualização</li>
            <li>⚠️ Desselecione qualquer imagem clicando em área vazia antes de salvar</li>
            <li>Clique em "Salvar CNH Editada" quando terminar</li>
          </ul>
        </div>
      </CardContent>
    </Card>
  );
}