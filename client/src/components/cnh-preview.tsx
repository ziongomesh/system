import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Download } from "lucide-react";

interface CnhPreviewProps {
  frontImage: string;
  onDownload: () => void;
  showActions?: boolean;
}

export function CnhPreview({ frontImage, onDownload, showActions = true }: CnhPreviewProps) {
  return (
    <Card className="w-full max-w-2xl mx-auto">
      <CardContent className="p-6">
        <div className="text-center space-y-4">
          <h3 className="text-lg font-semibold text-blue-800">Preview da CNH</h3>
          
          <div className="flex justify-center">
            <img 
              src={frontImage} 
              alt="Preview CNH" 
              className="max-w-full h-auto border-2 border-blue-200 rounded-lg shadow-lg"
            />
          </div>
          
          {showActions && (
            <div className="flex justify-center gap-4">
              <Button
                onClick={onDownload}
                className="bg-green-600 hover:bg-green-700 text-white"
              >
                <Download className="w-4 h-4 mr-2" />
                Download PDF
              </Button>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}