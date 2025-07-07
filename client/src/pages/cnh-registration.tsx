import { useState } from "react";
import { IdCard } from "lucide-react";
import CnhForm from "@/components/cnh-form";
import CnhPreview from "@/components/cnh-preview";

export default function CnhRegistration() {
  const [cnhData, setCnhData] = useState(null);
  const [showPreview, setShowPreview] = useState(false);
  const [isEditing, setIsEditing] = useState(false);

  const handleEditData = () => {
    setIsEditing(true);
    setShowPreview(false);
  };

  const handleClosePreview = () => {
    setShowPreview(false);
    setCnhData(null);
    setIsEditing(false);
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-gradient-primary text-white shadow-lg">
        <div className="container mx-auto px-6 py-8">
          <div className="text-center">
            <h1 className="text-4xl font-bold mb-2">
              <IdCard className="inline-block mr-3 w-10 h-10" />
              Sistema de Cadastro CNH
            </h1>
            <p className="text-xl opacity-90">Geração moderna de documentos de habilitação</p>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-6 py-8">
        <div className="space-y-8">
          <CnhForm 
            initialData={isEditing ? cnhData : undefined}
            onFormSubmit={setCnhData}
            onPreviewGenerated={(data) => {
              setCnhData(data);
              setShowPreview(true);
              setIsEditing(false);
            }}
          />
          
          {showPreview && (
            <CnhPreview 
              cnhData={cnhData}
              onClose={handleClosePreview}
              onEdit={handleEditData}
            />
          )}
        </div>
      </main>
    </div>
  );
}
