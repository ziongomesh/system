import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useRoute } from "wouter";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";
import { ArrowLeft, Edit, Download } from "lucide-react";
import { Link } from "wouter";
import { format } from "date-fns";
import CnhForm from "@/components/cnh-form";
import { apiRequest } from "@/lib/queryClient";

export default function EditarCnh() {
  const [, params] = useRoute("/editar-cnh/:id");
  const cnhId = params?.id ? parseInt(params.id) : null;
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [showSuccessDialog, setShowSuccessDialog] = useState(false);
  const [pdfPath, setPdfPath] = useState("");

  // Fetch CNH data
  const { data: cnhData, isLoading } = useQuery({
    queryKey: [`/api/cnh/${cnhId}`],
    enabled: !!cnhId,
  });

  // Prepare initial data for the form
  const initialData = cnhData ? {
    cpf: cnhData.cpf || "",
    nome: cnhData.nome || "",
    uf: cnhData.uf || "",
    sexo: cnhData.sexo || "",
    categoria: cnhData.categoria || "",
    dataValidade: cnhData.dataValidade ? format(new Date(cnhData.dataValidade), 'yyyy-MM-dd') : "",
    dataEmissao: cnhData.dataEmissao ? format(new Date(cnhData.dataEmissao), 'yyyy-MM-dd') : "",
    dataNascimento: cnhData.dataNascimento ? format(new Date(cnhData.dataNascimento), 'yyyy-MM-dd') : "",
    docIdentidade: cnhData.docIdentidade || "",
    numeroRegistro: cnhData.numeroRegistro || "",
    numeroHabilitacao: cnhData.numeroHabilitacao || "",
    nomePai: cnhData.pai || "",
    nomeMae: cnhData.mae || "",
    obs: cnhData.obs || "",
    espelho: cnhData.nomePai || "", // nomePai stores espelho
    localEmissao: cnhData.nomeMae || "", // nomeMae stores localEmissao
    estadoExtenso: cnhData.estadoPorExtenso || "",
    matrizFinal: cnhData.matrizFinal || "",
    codigo_seguranca: cnhData.codigo_seguranca || "",
    renach: cnhData.renach || "",
    hab: cnhData.hab ? format(new Date(cnhData.hab), 'yyyy-MM-dd') : ""
  } : null;

  // Handle form submission for editing
  const handleFormSubmit = async (data: any) => {
    try {
      const response = await apiRequest(`/api/cnh/${cnhId}`, {
        method: 'PUT',
        body: data,
      });
      
      if (response.ok) {
        const result = await response.json();
        toast({
          title: "Sucesso!",
          description: "CNH atualizada com sucesso!",
        });
        
        // Show success dialog with PDF download option
        setPdfPath(result.pdfPath || "");
        setShowSuccessDialog(true);
        
        queryClient.invalidateQueries({ queryKey: ["/api/cnh-criadas"] });
        queryClient.invalidateQueries({ queryKey: [`/api/cnh/${cnhId}`] });
      }
    } catch (error) {
      toast({
        title: "Erro",
        description: "Erro ao atualizar CNH",
        variant: "destructive",
      });
    }
  };

  // Handle preview generation (same as form submit for editing)
  const handlePreviewGenerated = (data: any) => {
    handleFormSubmit(data);
  };

  // Download PDF function
  const downloadPdf = () => {
    if (cnhData?.cpf) {
      const cpfClean = cnhData.cpf.replace(/[^\d]/g, '');
      const link = document.createElement('a');
      link.href = `/api/download-pdf/${cpfClean}`;
      link.download = `CNH_DIGITAL_${cnhData.nome?.toUpperCase()?.replace(/\s+/g, '_')}.pdf`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    }
  };

  if (!cnhId) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 dark:from-slate-900 dark:via-slate-800 dark:to-slate-900 p-6">
        <div className="max-w-4xl mx-auto">
          <Card>
            <CardContent className="py-12 text-center">
              <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
                CNH não encontrada
              </h3>
              <p className="text-gray-500 dark:text-gray-400 mb-4">
                O ID da CNH não é válido.
              </p>
              <Link href="/cnh-criadas">
                <Button variant="outline">
                  <ArrowLeft className="h-4 w-4 mr-2" />
                  Voltar para CNH Criadas
                </Button>
              </Link>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 dark:from-slate-900 dark:via-slate-800 dark:to-slate-900 p-6">
        <div className="max-w-4xl mx-auto">
          <div className="text-center py-12">
            <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
            <p className="text-gray-600 dark:text-gray-300 mt-4">Carregando dados da CNH ID {cnhId}...</p>
          </div>
        </div>
      </div>
    );
  }

  if (!cnhData && !isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 dark:from-slate-900 dark:via-slate-800 dark:to-slate-900 p-6">
        <div className="max-w-4xl mx-auto">
          <Card>
            <CardContent className="py-12 text-center">
              <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
                CNH não encontrada
              </h3>
              <p className="text-gray-500 dark:text-gray-400 mb-4">
                A CNH com ID {cnhId} não foi encontrada no banco de dados.
              </p>
              <Link href="/cnh-criadas">
                <Button variant="outline">
                  <ArrowLeft className="h-4 w-4 mr-2" />
                  Voltar para CNH Criadas
                </Button>
              </Link>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 dark:from-slate-900 dark:via-slate-800 dark:to-slate-900 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center gap-3 mb-4">
            <Link href="/cnh-criadas">
              <Button variant="outline" size="sm">
                <ArrowLeft className="h-4 w-4 mr-2" />
                Voltar
              </Button>
            </Link>
            <Edit className="h-8 w-8 text-blue-600" />
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
              Editar CNH
            </h1>
          </div>
          <p className="text-gray-600 dark:text-gray-300">
            Use o formulário completo para editar qualquer campo individualmente. CPF não pode ser alterado. Após salvar, as matrizes específicas serão regeneradas automaticamente.
          </p>
        </div>

        {/* Use the same form component as creation */}
        {initialData && (
          <CnhForm
            onFormSubmit={handleFormSubmit}
            onPreviewGenerated={handlePreviewGenerated}
            initialData={initialData}
          />
        )}

        {/* Success Dialog */}
        <Dialog open={showSuccessDialog} onOpenChange={setShowSuccessDialog}>
          <DialogContent className="sm:max-w-md">
            <DialogHeader>
              <DialogTitle>CNH Atualizada com Sucesso!</DialogTitle>
              <DialogDescription>
                As matrizes foram regeneradas e salvas automaticamente. Deseja baixar o PDF editado?
              </DialogDescription>
            </DialogHeader>
            <div className="flex gap-3 mt-4">
              <Button
                variant="outline"
                onClick={() => setShowSuccessDialog(false)}
                className="flex-1"
              >
                Fechar
              </Button>
              <Button
                onClick={() => {
                  downloadPdf();
                  setShowSuccessDialog(false);
                }}
                className="flex-1 bg-blue-600 hover:bg-blue-700"
              >
                <Download className="h-4 w-4 mr-2" />
                Baixar PDF
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>
    </div>
  );
}