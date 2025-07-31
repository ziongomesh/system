import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { CheckCircle, FileText, User, Calendar } from "lucide-react";

export default function CNH2024Simple() {
  const [formData, setFormData] = useState({
    nome: '',
    cpf: '',
    rg: '',
    dataNascimento: '',
    categoria: '',
    dataEmissao: '',
    dataValidade: ''
  });

  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleSubmit = async () => {
    setIsSubmitting(true);
    
    try {
      // Simular criação de CNH
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      alert('CNH 2024 criada com sucesso!');
    } catch (error) {
      console.error('Erro ao criar CNH:', error);
      alert('Erro ao criar CNH');
    } finally {
      setIsSubmitting(false);
    }
  };

  const isFormValid = () => {
    return formData.nome && formData.cpf && formData.categoria;
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-blue-50 p-4">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-blue-800 mb-2">
            Sistema CNH 2024
          </h1>
          <p className="text-gray-600">
            Versão Simplificada - Sistema Funcionando
          </p>
        </div>

        {/* Main Form Card */}
        <Card className="max-w-4xl mx-auto bg-white shadow-lg">
          <CardHeader>
            <CardTitle className="text-2xl font-bold text-blue-800 text-center flex items-center justify-center gap-2">
              <FileText className="w-6 h-6" />
              Formulário CNH 2024
            </CardTitle>
          </CardHeader>
          <CardContent className="p-6">
            <div className="space-y-6">
              
              {/* Dados Pessoais */}
              <div className="space-y-4">
                <h3 className="text-lg font-semibold flex items-center gap-2 text-blue-800">
                  <User className="w-5 h-5" />
                  Dados Pessoais
                </h3>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="nome" className="text-sm font-medium">Nome Completo</Label>
                    <Input
                      id="nome"
                      value={formData.nome}
                      onChange={(e) => handleInputChange('nome', e.target.value)}
                      placeholder="Nome completo do portador"
                      className="mt-1"
                    />
                  </div>
                  
                  <div>
                    <Label htmlFor="cpf" className="text-sm font-medium">CPF</Label>
                    <Input
                      id="cpf"
                      value={formData.cpf}
                      onChange={(e) => handleInputChange('cpf', e.target.value)}
                      placeholder="000.000.000-00"
                      maxLength={14}
                      className="mt-1"
                    />
                  </div>
                  
                  <div>
                    <Label htmlFor="rg" className="text-sm font-medium">RG</Label>
                    <Input
                      id="rg"
                      value={formData.rg}
                      onChange={(e) => handleInputChange('rg', e.target.value)}
                      placeholder="00.000.000-0"
                      className="mt-1"
                    />
                  </div>
                  
                  <div>
                    <Label htmlFor="dataNascimento" className="text-sm font-medium">Data de Nascimento</Label>
                    <Input
                      id="dataNascimento"
                      type="date"
                      value={formData.dataNascimento}
                      onChange={(e) => handleInputChange('dataNascimento', e.target.value)}
                      className="mt-1"
                    />
                  </div>
                </div>
              </div>

              {/* Dados da CNH */}
              <div className="space-y-4">
                <h3 className="text-lg font-semibold flex items-center gap-2 text-blue-800">
                  <Calendar className="w-5 h-5" />
                  Dados da CNH
                </h3>
                
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <Label htmlFor="categoria" className="text-sm font-medium">Categoria</Label>
                    <Select value={formData.categoria} onValueChange={(value) => handleInputChange('categoria', value)}>
                      <SelectTrigger className="mt-1">
                        <SelectValue placeholder="Selecione a categoria" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="A">A</SelectItem>
                        <SelectItem value="B">B</SelectItem>
                        <SelectItem value="AB">AB</SelectItem>
                        <SelectItem value="C">C</SelectItem>
                        <SelectItem value="D">D</SelectItem>
                        <SelectItem value="E">E</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  
                  <div>
                    <Label htmlFor="dataEmissao" className="text-sm font-medium">Data de Emissão</Label>
                    <Input
                      id="dataEmissao"
                      type="date"
                      value={formData.dataEmissao}
                      onChange={(e) => handleInputChange('dataEmissao', e.target.value)}
                      className="mt-1"
                    />
                  </div>
                  
                  <div>
                    <Label htmlFor="dataValidade" className="text-sm font-medium">Data de Validade</Label>
                    <Input
                      id="dataValidade"
                      type="date"
                      value={formData.dataValidade}
                      onChange={(e) => handleInputChange('dataValidade', e.target.value)}
                      className="mt-1"
                    />
                  </div>
                </div>
              </div>

              {/* Category Info */}
              {formData.categoria && (
                <div className="p-4 bg-blue-50 rounded-lg border border-blue-200">
                  <p className="text-sm font-medium text-blue-800 mb-2">
                    Categoria Selecionada: {formData.categoria}
                  </p>
                  <div className="text-sm text-blue-600">
                    {formData.categoria === 'A' && 'Motocicletas, motonetas e triciclos'}
                    {formData.categoria === 'B' && 'Automóveis e camionetes'}
                    {formData.categoria === 'AB' && 'Motocicletas e automóveis'}
                    {formData.categoria === 'C' && 'Veículos de carga'}
                    {formData.categoria === 'D' && 'Veículos de passageiros'}
                    {formData.categoria === 'E' && 'Veículos articulados'}
                  </div>
                </div>
              )}

              {/* Submit Button */}
              <div className="flex justify-center pt-6">
                <Button 
                  onClick={handleSubmit}
                  disabled={!isFormValid() || isSubmitting}
                  className="w-full sm:w-auto px-8 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white shadow-lg"
                  size="lg"
                >
                  {isSubmitting ? (
                    <>
                      <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2" />
                      Criando CNH...
                    </>
                  ) : (
                    <>
                      <CheckCircle className="w-4 h-4 mr-2" />
                      Criar CNH 2024
                    </>
                  )}
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}