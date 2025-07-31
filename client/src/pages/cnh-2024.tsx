import { useEffect, useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { ScrollArea } from "@/components/ui/scroll-area";
import { useToast } from "@/hooks/use-toast";
import { useWebSocket } from "@/hooks/useWebSocket";
import { Calendar, FileText, User, IdCard, MapPin, Clock, Image, Upload, CheckCircle } from "lucide-react";

export default function CNH2024() {
  const [formData, setFormData] = useState({
    nome: '',
    cpf: '',
    rg: '',
    dataNascimento: '',
    localNascimento: '',
    pai: '',
    mae: '',
    categoria: '',
    dataEmissao: '',
    dataValidade: '',
    numeroRegistro: '',
    espelho: '',
    observacoes: '',
    codigoSeguranca: '',
    renach: '',
    uf: '',
    foto: null as File | null,
    assinatura: null as File | null
  });
  
  const [fotoPreview, setFotoPreview] = useState<string>('');
  const [assinaturaPreview, setAssinaturaPreview] = useState<string>('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { toast } = useToast();
  const { isConnected } = useWebSocket();

  useEffect(() => {
    document.title = "CNH 2024";
  }, []);

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleFotoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setFormData(prev => ({ ...prev, foto: file }));
      const reader = new FileReader();
      reader.onload = (e) => setFotoPreview(e.target?.result as string);
      reader.readAsDataURL(file);
    }
  };

  const handleAssinaturaChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setFormData(prev => ({ ...prev, assinatura: file }));
      const reader = new FileReader();
      reader.onload = (e) => setAssinaturaPreview(e.target?.result as string);
      reader.readAsDataURL(file);
    }
  };

  const generateEspelho = () => {
    const espelho = Math.floor(Math.random() * 900000000) + 100000000;
    handleInputChange('espelho', espelho.toString());
  };

  const generateRegistro = () => {
    const registro = '0' + Math.floor(Math.random() * 90000000000) + 10000000000;
    handleInputChange('numeroRegistro', registro);
  };

  const generateSeguranca = () => {
    const codigo = Math.floor(Math.random() * 90000000000) + 10000000000;
    handleInputChange('codigoSeguranca', codigo.toString());
  };

  const generateRenach = () => {
    const uf = formData.uf || 'SP';
    const numero = Math.floor(Math.random() * 90000000000) + 10000000000;
    handleInputChange('renach', `${uf}${numero}`);
  };

  const isFormValid = () => {
    const requiredFields = ['nome', 'cpf', 'rg', 'dataNascimento', 'categoria', 'dataEmissao', 'dataValidade', 'uf'];
    return requiredFields.every(field => formData[field]) && formData.foto && formData.assinatura;
  };

  const handleSubmit = async () => {
    if (!isFormValid()) {
      toast({
        title: "Campos obrigatórios",
        description: "Preencha todos os campos obrigatórios e adicione foto e assinatura.",
        variant: "destructive"
      });
      return;
    }

    setIsSubmitting(true);
    
    try {
      const submitFormData = new FormData();
      
      // Adicionar todos os campos
      Object.entries(formData).forEach(([key, value]) => {
        if (value !== null && value !== undefined && value !== '') {
          if (key === 'foto' || key === 'assinatura') {
            submitFormData.append(key, value as File);
          } else {
            submitFormData.append(key, value.toString());
          }
        }
      });

      const response = await fetch('/api/cnh-registrations', {
        method: 'POST',
        body: submitFormData
      });

      if (!response.ok) {
        throw new Error('Erro ao criar CNH');
      }

      const result = await response.json();
      
      toast({
        title: "CNH criada com sucesso!",
        description: `CNH para ${formData.nome} foi criada e salva no sistema.`,
      });

      // Reset form
      setFormData({
        nome: '',
        cpf: '',
        rg: '',
        dataNascimento: '',
        localNascimento: '',
        pai: '',
        mae: '',
        categoria: '',
        dataEmissao: '',
        dataValidade: '',
        numeroRegistro: '',
        espelho: '',
        observacoes: '',
        codigoSeguranca: '',
        renach: '',
        uf: '',
        foto: null,
        assinatura: null
      });
      setFotoPreview('');
      setAssinaturaPreview('');

    } catch (error) {
      console.error('Error submitting form:', error);
      toast({
        title: "Erro",
        description: "Erro ao criar CNH. Tente novamente.",
        variant: "destructive"
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-blue-950 dark:to-indigo-900 p-3 sm:p-6">
      <div className="max-w-6xl mx-auto space-y-4 sm:space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 mb-8">
          <div className="flex items-center gap-4">
            <div className="p-3 bg-blue-600 rounded-full shadow-lg">
              <IdCard className="w-8 h-8 text-white" />
            </div>
            <div>
              <h1 className="text-4xl font-bold bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
                CNH 2024
              </h1>
              <p className="text-blue-700 dark:text-blue-300 font-medium text-lg">
                Gerador de CNH Digital 2024 com recursos avançados
              </p>
            </div>
          </div>
          
          <div className="flex items-center gap-2">
            <Badge variant={isConnected ? "default" : "secondary"} className="bg-blue-600 text-white">
              {isConnected ? "🟢 Online" : "🔴 Offline"}
            </Badge>
          </div>
        </div>

        <Card className="border-blue-200 shadow-lg bg-white/80 backdrop-blur-sm">
          <CardHeader className="p-4 sm:p-6 bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-blue-900/30 dark:to-indigo-900/30 rounded-t-lg">
            <CardTitle className="flex items-center gap-2 text-lg sm:text-xl text-blue-800 dark:text-blue-200">
              <User className="w-5 h-5 text-blue-600" />
              Informações Pessoais
            </CardTitle>
            <CardDescription className="text-sm text-blue-600 dark:text-blue-300">
              Preencha as informações básicas do documento
            </CardDescription>
          </CardHeader>
          
          <CardContent className="p-4 sm:p-6 pt-0 space-y-4 sm:space-y-6">
            {/* Dados Pessoais */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="nome" className="text-sm font-medium">Nome Completo *</Label>
                <Input
                  id="nome"
                  value={formData.nome}
                  onChange={(e) => handleInputChange('nome', e.target.value)}
                  placeholder="Nome completo sem abreviações"
                  className="mt-1"
                />
              </div>
              
              <div>
                <Label htmlFor="cpf" className="text-sm font-medium">CPF *</Label>
                <Input
                  id="cpf"
                  value={formData.cpf}
                  onChange={(e) => handleInputChange('cpf', e.target.value)}
                  placeholder="000.000.000-00"
                  className="mt-1"
                />
              </div>
              
              <div>
                <Label htmlFor="rg" className="text-sm font-medium">RG *</Label>
                <Input
                  id="rg"
                  value={formData.rg}
                  onChange={(e) => handleInputChange('rg', e.target.value)}
                  placeholder="00.000.000-0"
                  className="mt-1"
                />
              </div>
              
              <div>
                <Label htmlFor="uf" className="text-sm font-medium">UF *</Label>
                <Select value={formData.uf} onValueChange={(value) => handleInputChange('uf', value)}>
                  <SelectTrigger className="mt-1">
                    <SelectValue placeholder="Selecione o estado" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="SP">São Paulo</SelectItem>
                    <SelectItem value="RJ">Rio de Janeiro</SelectItem>
                    <SelectItem value="MG">Minas Gerais</SelectItem>
                    <SelectItem value="RS">Rio Grande do Sul</SelectItem>
                    <SelectItem value="PR">Paraná</SelectItem>
                    <SelectItem value="SC">Santa Catarina</SelectItem>
                    <SelectItem value="BA">Bahia</SelectItem>
                    <SelectItem value="GO">Goiás</SelectItem>
                    <SelectItem value="PE">Pernambuco</SelectItem>
                    <SelectItem value="CE">Ceará</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <Separator />

            {/* Dados da CNH */}
            <div className="space-y-4">
              <h3 className="text-lg font-semibold flex items-center gap-2 text-blue-800 dark:text-blue-200">
                <IdCard className="w-5 h-5 text-blue-600" />
                Informações da CNH
              </h3>
              
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="categoria" className="text-sm font-medium">Categoria de CNH *</Label>
                  <Select value={formData.categoria} onValueChange={(value) => handleInputChange('categoria', value)}>
                    <SelectTrigger className="mt-1">
                      <SelectValue placeholder="Digite a categoria (ex: A, B...)" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="A">A</SelectItem>
                      <SelectItem value="B">B</SelectItem>
                      <SelectItem value="AB">AB</SelectItem>
                      <SelectItem value="C">C</SelectItem>
                      <SelectItem value="D">D</SelectItem>
                      <SelectItem value="E">E</SelectItem>
                      <SelectItem value="ACC">ACC</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                
                <div>
                  <Label htmlFor="dataNascimento" className="text-sm font-medium">Data de Nascimento *</Label>
                  <Input
                    id="dataNascimento"
                    type="date"
                    value={formData.dataNascimento}
                    onChange={(e) => handleInputChange('dataNascimento', e.target.value)}
                    className="mt-1"
                  />
                </div>
                
                <div>
                  <Label htmlFor="dataEmissao" className="text-sm font-medium">Data de Emissão *</Label>
                  <Input
                    id="dataEmissao"
                    type="date"
                    value={formData.dataEmissao}
                    onChange={(e) => handleInputChange('dataEmissao', e.target.value)}
                    className="mt-1"
                  />
                </div>
                
                <div>
                  <Label htmlFor="dataValidade" className="text-sm font-medium">Data de Validade *</Label>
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

            <Separator />

            {/* Códigos e Identificação */}
            <div className="space-y-4">
              <h3 className="text-lg font-semibold flex items-center gap-2 text-blue-800 dark:text-blue-200">
                <FileText className="w-5 h-5 text-blue-600" />
                Códigos de Identificação
              </h3>
              
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="flex gap-2">
                  <div className="flex-1">
                    <Label htmlFor="espelho" className="text-sm font-medium">Espelho CNH</Label>
                    <Input
                      id="espelho"
                      value={formData.espelho}
                      onChange={(e) => handleInputChange('espelho', e.target.value)}
                      placeholder="000000000"
                      className="mt-1"
                    />
                  </div>
                  <Button 
                    type="button" 
                    variant="outline" 
                    onClick={generateEspelho}
                    className="mt-6 px-3 border-blue-300 text-blue-600 hover:bg-blue-50"
                  >
                    Gerar
                  </Button>
                </div>
                
                <div className="flex gap-2">
                  <div className="flex-1">
                    <Label htmlFor="numeroRegistro" className="text-sm font-medium">Número de Registro</Label>
                    <Input
                      id="numeroRegistro"
                      value={formData.numeroRegistro}
                      onChange={(e) => handleInputChange('numeroRegistro', e.target.value)}
                      placeholder="00000000000"
                      className="mt-1"
                    />
                  </div>
                  <Button 
                    type="button" 
                    variant="outline" 
                    onClick={generateRegistro}
                    className="mt-6 px-3 border-blue-300 text-blue-600 hover:bg-blue-50"
                  >
                    Gerar
                  </Button>
                </div>
                
                <div className="flex gap-2">
                  <div className="flex-1">
                    <Label htmlFor="codigoSeguranca" className="text-sm font-medium">Código de Segurança</Label>
                    <Input
                      id="codigoSeguranca"
                      value={formData.codigoSeguranca}
                      onChange={(e) => handleInputChange('codigoSeguranca', e.target.value)}
                      placeholder="00000000000"
                      className="mt-1"
                    />
                  </div>
                  <Button 
                    type="button" 
                    variant="outline" 
                    onClick={generateSeguranca}
                    className="mt-6 px-3 border-blue-300 text-blue-600 hover:bg-blue-50"
                  >
                    Gerar
                  </Button>
                </div>
                
                <div className="flex gap-2">
                  <div className="flex-1">
                    <Label htmlFor="renach" className="text-sm font-medium">RENACH</Label>
                    <Input
                      id="renach"
                      value={formData.renach}
                      onChange={(e) => handleInputChange('renach', e.target.value)}
                      placeholder="SP00000000000"
                      className="mt-1"
                    />
                  </div>
                  <Button 
                    type="button" 
                    variant="outline" 
                    onClick={generateRenach}
                    className="mt-6 px-3 border-blue-300 text-blue-600 hover:bg-blue-50"
                  >
                    Gerar
                  </Button>
                </div>
              </div>
            </div>

            <Separator />

            {/* Observações */}
            <div>
              <Label htmlFor="observacoes" className="text-sm font-medium">Observações</Label>
              <Textarea
                id="observacoes"
                value={formData.observacoes}
                onChange={(e) => handleInputChange('observacoes', e.target.value)}
                placeholder="EAR; A; B; (sempre termine com ;)"
                className="mt-1 h-20"
              />
            </div>

            <Separator />

            {/* Upload de Arquivos */}
            <div className="space-y-4">
              <h3 className="text-lg font-semibold flex items-center gap-2">
                <Upload className="w-5 h-5" />
                Documentos
              </h3>
              
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="foto" className="text-sm font-medium">Foto 3x4 *</Label>
                  <Input
                    id="foto"
                    type="file"
                    accept="image/*"
                    onChange={handleFotoChange}
                    className="mt-1"
                  />
                  {fotoPreview && (
                    <div className="mt-2">
                      <img src={fotoPreview} alt="Preview" className="w-20 h-20 object-cover rounded border" />
                    </div>
                  )}
                </div>
                
                <div>
                  <Label htmlFor="assinatura" className="text-sm font-medium">Assinatura *</Label>
                  <Input
                    id="assinatura"
                    type="file"
                    accept="image/*"
                    onChange={handleAssinaturaChange}
                    className="mt-1"
                  />
                  {assinaturaPreview && (
                    <div className="mt-2">
                      <img src={assinaturaPreview} alt="Preview" className="w-32 h-16 object-cover rounded border" />
                    </div>
                  )}
                </div>
              </div>
            </div>

            <Separator />

            {/* Submit Button */}
            <div className="flex justify-center pt-4">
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
          </CardContent>
        </Card>
      </div>
    </div>
  );
}