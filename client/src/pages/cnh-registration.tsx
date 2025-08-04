import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { ArrowLeft, IdCard, FileText } from "lucide-react";
import CnhForm from "@/components/cnh-form";
import CnhPreview from "@/components/cnh-preview";
import CnhSuccess from "@/components/cnh-success";
import Logo from "@/components/logo";

export default function CnhRegistration() {
  const [cnhData, setCnhData] = useState(null);
  const [showPreview, setShowPreview] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const [successData, setSuccessData] = useState(null);
  const [isEditing, setIsEditing] = useState(false);
  const [admin, setAdmin] = useState(null);
  const [, setLocation] = useLocation();

  useEffect(() => {
    document.title = "Criar CNH";
    const storedAdmin = localStorage.getItem('admin');
    if (!storedAdmin) {
      setLocation("/login");
      return;
    }
    setAdmin(JSON.parse(storedAdmin));
  }, [setLocation]);

  const handleFormSubmit = (data: any) => {
    console.log("🔍 handleFormSubmit received data:", data);
    console.log("🔍 Senha in handleFormSubmit:", data.senha);
    setCnhData(data);
    setSuccessData(data);
    setShowSuccess(true);
    setShowPreview(false);
  };

  const handlePreviewGenerated = (data: any) => {
    setCnhData(data);
    setShowPreview(true);
    setIsEditing(false);
  };

  const handleEditData = () => {
    setIsEditing(true);
    setShowPreview(false);
  };

  const handleClosePreview = () => {
    setShowPreview(false);
    setCnhData(null);
    setIsEditing(false);
  };

  const handleSuccessReset = () => {
    setShowSuccess(false);
    setSuccessData(null);
    setCnhData(null);
    setShowPreview(false);
    setIsEditing(false);
  };

  if (!admin) return null;

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-gray-900 dark:to-gray-800">
      {/* Header */}
      <div className="bg-white dark:bg-gray-800 shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center space-x-4">
              <Button 
                variant="ghost" 
                size="sm"
                onClick={() => setLocation("/dashboard")}
              >
                <ArrowLeft className="h-4 w-4 mr-2" />
                Voltar ao Dashboard
              </Button>
              <Logo size={24} />
              <div className="flex items-center space-x-2">
                <FileText className="h-6 w-6 text-blue-600" />
                <h1 className="text-xl font-bold text-gray-900 dark:text-white">
                  Criar CNH
                </h1>
              </div>
            </div>
            <div className="text-sm text-gray-600 dark:text-gray-400">
              {admin?.creditos || 0} créditos disponíveis
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <main className="container mx-auto px-6 py-8">
        <div className="text-center mb-8">
          <div className="flex items-center justify-center space-x-2 mb-4">
            <IdCard className="h-8 w-8 text-blue-600" />
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
              Sistema CNH
            </h1>
          </div>
          <p className="text-gray-600 dark:text-gray-400">
            Geração de Carteira Nacional de Habilitação
          </p>
        </div>

        <div className="space-y-8">
          {showSuccess && successData ? (
            <CnhSuccess
              data={successData}
              onReset={handleSuccessReset}
            />
          ) : !showPreview ? (
            <CnhForm
              onFormSubmit={handleFormSubmit}
              onPreviewGenerated={handlePreviewGenerated}
              initialData={isEditing ? cnhData : undefined}
            />
          ) : (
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
