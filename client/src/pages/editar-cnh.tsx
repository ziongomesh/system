import { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useRoute } from "wouter";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { ArrowLeft, Save, Upload, User, Edit } from "lucide-react";
import { Link } from "wouter";
import { format } from "date-fns";

export default function EditarCnh() {
  const [, params] = useRoute("/editar-cnh/:id");
  const cnhId = params?.id ? parseInt(params.id) : null;
  const { toast } = useToast();
  const queryClient = useQueryClient();
  
  const [formData, setFormData] = useState({
    nome: "",
    cpf: "",
    uf: "",
    sexo: "",
    senha: "",
    categoria: "",
    dataValidade: "",
    dataEmissao: "",
    dataNascimento: "",
    docIdentidade: "",
    numeroRegistro: "",
    numeroHabilitacao: "",
    pai: "",
    mae: "",
    obs: "",
    espelho: "",
    localEmissao: "",
    estadoPorExtenso: "",
    matrizFinal: "",
    codigo_seguranca: "",
    renach: "",
    hab: ""
  });

  const [files, setFiles] = useState({
    foto: null as File | null,
    assinatura: null as File | null,
    cnhFinal: null as File | null,
    cnhMeio: null as File | null,
    cnhVerso: null as File | null
  });

  // Fetch CNH data
  const { data: cnhData, isLoading } = useQuery({
    queryKey: [`/api/cnh/${cnhId}`],
    enabled: !!cnhId,
  });

  // Load data into form when fetched
  useEffect(() => {
    if (cnhData) {
      const formatDateForInput = (dateString: string | Date) => {
        if (!dateString) return '';
        try {
          const date = new Date(dateString);
          return format(date, 'yyyy-MM-dd');
        } catch {
          return '';
        }
      };

      setFormData({
        nome: cnhData.nome || "",
        cpf: cnhData.cpf || "",
        uf: cnhData.uf || "",
        sexo: cnhData.sexo || "",
        senha: cnhData.senha || "",
        categoria: cnhData.categoria || "",
        dataValidade: formatDateForInput(cnhData.dataValidade),
        dataEmissao: formatDateForInput(cnhData.dataEmissao),
        dataNascimento: formatDateForInput(cnhData.dataNascimento),
        docIdentidade: cnhData.docIdentidade || "",
        numeroRegistro: cnhData.numeroRegistro || "",
        numeroHabilitacao: cnhData.numeroHabilitacao || "",
        pai: cnhData.pai || "",
        mae: cnhData.mae || "",
        obs: cnhData.obs || "",
        espelho: cnhData.nomePai || "", // nomePai stores espelho
        localEmissao: cnhData.nomeMae || "", // nomeMae stores localEmissao
        estadoPorExtenso: cnhData.estadoPorExtenso || "",
        matrizFinal: cnhData.matrizFinal || "",
        codigo_seguranca: cnhData.codigo_seguranca || "",
        renach: cnhData.renach || "",
        hab: cnhData.hab || ""
      });
    }
  }, [cnhData]);

  // Update CNH mutation
  const updateCnhMutation = useMutation({
    mutationFn: async (data: any) => {
      const formDataToSend = new FormData();
      
      // Add form fields
      Object.keys(formData).forEach(key => {
        formDataToSend.append(key, formData[key as keyof typeof formData]);
      });

      // Add files if selected
      Object.entries(files).forEach(([key, file]) => {
        if (file) {
          formDataToSend.append(key, file);
        }
      });

      const response = await fetch(`/api/cnh/${cnhId}`, {
        method: 'PUT',
        body: formDataToSend,
      });

      if (!response.ok) {
        throw new Error('Erro ao atualizar CNH');
      }

      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Sucesso!",
        description: "CNH atualizada com sucesso. PDF foi regenerado automaticamente.",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/cnh-criadas"] });
      queryClient.invalidateQueries({ queryKey: [`/api/cnh/${cnhId}`] });
    },
    onError: (error: Error) => {
      toast({
        title: "Erro",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleFileChange = (field: string, file: File | null) => {
    setFiles(prev => ({ ...prev, [field]: file }));
  };

  // Função para gerar RG baseado no estado
  const generateRG = () => {
    const uf = formData.uf;
    let rg = "";
    
    switch (uf) {
      case "SP":
        // SP: XX.XXX.XXX-X
        rg = Math.floor(Math.random() * 90000000 + 10000000).toString();
        rg = `${rg.slice(0,2)}.${rg.slice(2,5)}.${rg.slice(5,8)}-${Math.floor(Math.random() * 10)}`;
        break;
      case "RJ":
        // RJ: XX.XXX.XXX-X DETRAN/RJ
        const num = Math.floor(Math.random() * 90000000 + 10000000).toString();
        rg = `${num.slice(0,2)}.${num.slice(2,5)}.${num.slice(5,8)}-${Math.floor(Math.random() * 10)} DETRAN/RJ`;
        break;
      case "MG":
        // MG: MG-XX.XXX.XXX
        rg = `MG-${Math.floor(Math.random() * 90000000 + 10000000).toString().slice(0,2)}.${Math.floor(Math.random() * 900 + 100)}.${Math.floor(Math.random() * 900 + 100)}`;
        break;
      case "RS":
        // RS: XXXXXXXXXX
        rg = Math.floor(Math.random() * 9000000000 + 1000000000).toString();
        break;
      case "PR":
        // PR: XX.XXX.XXX-X
        const prNum = Math.floor(Math.random() * 90000000 + 10000000).toString();
        rg = `${prNum.slice(0,2)}.${prNum.slice(2,5)}.${prNum.slice(5,8)}-${Math.floor(Math.random() * 10)}`;
        break;
      case "BA":
        // BA: XXXXXXXX-XX
        const baNum = Math.floor(Math.random() * 90000000 + 10000000).toString();
        rg = `${baNum}-${Math.floor(Math.random() * 90 + 10)}`;
        break;
      case "PE":
        // PE: X.XXX.XXX
        rg = `${Math.floor(Math.random() * 9 + 1)}.${Math.floor(Math.random() * 900 + 100)}.${Math.floor(Math.random() * 900 + 100)}`;
        break;
      default:
        // Outros estados: formato padrão XX.XXX.XXX-X SSP/UF
        const defaultNum = Math.floor(Math.random() * 90000000 + 10000000).toString();
        rg = `${defaultNum.slice(0,2)}.${defaultNum.slice(2,5)}.${defaultNum.slice(5,8)}-${Math.floor(Math.random() * 10)} SSP/${uf}`;
    }
    
    handleInputChange('docIdentidade', rg);
  };

  // Função para gerar espelho da CNH (9 dígitos)
  const generateEspelho = () => {
    const espelho = Math.floor(Math.random() * 900000000 + 100000000).toString();
    handleInputChange('espelho', espelho);
  };

  // Função para gerar RENACH com prefixo UF
  const generateRenach = () => {
    const uf = formData.uf;
    const numero = Math.floor(Math.random() * 900000000 + 100000000).toString();
    const renach = `${uf}${numero}`;
    handleInputChange('renach', renach);
  };

  // Função para gerar número de registro CNH (sempre iniciando com 0, 11 dígitos)
  const generateNumeroRegistro = () => {
    const numero = "0" + Math.floor(Math.random() * 90000000000 + 10000000000).toString().slice(1);
    handleInputChange('numeroRegistro', numero);
  };

  // Função para gerar código de segurança (11 dígitos numéricos)
  const generateCodigoSeguranca = () => {
    const codigo = Math.floor(Math.random() * 90000000000 + 10000000000).toString();
    handleInputChange('codigo_seguranca', codigo);
  };

  // Função para gerar número de habilitação
  const generateNumeroHabilitacao = () => {
    const numero = Math.floor(Math.random() * 900000000000 + 100000000000).toString();
    handleInputChange('numeroHabilitacao', numero);
  };

  // Função para preencher estado por extenso baseado na UF
  const fillEstadoPorExtenso = (uf: string) => {
    const estados: { [key: string]: string } = {
      "AC": "ACRE", "AL": "ALAGOAS", "AP": "AMAPÁ", "AM": "AMAZONAS",
      "BA": "BAHIA", "CE": "CEARÁ", "DF": "DISTRITO FEDERAL", "ES": "ESPÍRITO SANTO",
      "GO": "GOIÁS", "MA": "MARANHÃO", "MT": "MATO GROSSO", "MS": "MATO GROSSO DO SUL",
      "MG": "MINAS GERAIS", "PA": "PARÁ", "PB": "PARAÍBA", "PR": "PARANÁ",
      "PE": "PERNAMBUCO", "PI": "PIAUÍ", "RJ": "RIO DE JANEIRO", "RN": "RIO GRANDE DO NORTE",
      "RS": "RIO GRANDE DO SUL", "RO": "RONDÔNIA", "RR": "RORAIMA", "SC": "SANTA CATARINA",
      "SP": "SÃO PAULO", "SE": "SERGIPE", "TO": "TOCANTINS"
    };
    
    const estadoCompleto = estados[uf] || "";
    handleInputChange('estadoPorExtenso', estadoCompleto);
  };

  // Auto-preenche estado por extenso quando UF muda
  const handleUfChange = (uf: string) => {
    handleInputChange('uf', uf);
    fillEstadoPorExtenso(uf);
  };

  // Função para gerar matriz final (MRZ) baseada no nome
  const generateMatrizFinal = () => {
    if (!formData.nome) {
      toast({
        title: "Erro",
        description: "Digite o nome completo primeiro",
        variant: "destructive",
      });
      return;
    }

    const nome = formData.nome.toUpperCase();
    const nomeFormatted = nome.replace(/\s+/g, '<<');
    const matrizFinal = `${nomeFormatted}<<<<`;
    handleInputChange('matrizFinal', matrizFinal);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    updateCnhMutation.mutate(formData);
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
            <p className="text-gray-600 dark:text-gray-300 mt-4">Carregando dados da CNH...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 dark:from-slate-900 dark:via-slate-800 dark:to-slate-900 p-6">
      <div className="max-w-4xl mx-auto">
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
            Edite os dados da CNH. O CPF não pode ser alterado. Após salvar, um novo PDF será gerado automaticamente.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Personal Information */}
          <Card className="bg-white/80 dark:bg-slate-800/80 backdrop-blur-sm">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <User className="h-5 w-5" />
                Informações Pessoais
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="nome">Nome Completo</Label>
                  <Input
                    id="nome"
                    value={formData.nome}
                    onChange={(e) => handleInputChange('nome', e.target.value)}
                    placeholder="Nome completo"
                    required
                  />
                </div>
                
                <div>
                  <Label htmlFor="cpf">CPF</Label>
                  <Input
                    id="cpf"
                    value={cnhData?.cpf || ""}
                    disabled
                    className="bg-gray-100 dark:bg-slate-700"
                    placeholder="CPF não pode ser alterado"
                  />
                </div>

                <div>
                  <Label htmlFor="dataNascimento">Data de Nascimento</Label>
                  <Input
                    id="dataNascimento"
                    type="date"
                    value={formData.dataNascimento}
                    onChange={(e) => handleInputChange('dataNascimento', e.target.value)}
                    required
                  />
                </div>

                <div>
                  <Label htmlFor="sexo">Sexo</Label>
                  <Select value={formData.sexo} onValueChange={(value) => handleInputChange('sexo', value)}>
                    <SelectTrigger>
                      <SelectValue placeholder="Selecione o sexo" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="M">Masculino</SelectItem>
                      <SelectItem value="F">Feminino</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label htmlFor="pai">Nome do Pai</Label>
                  <Input
                    id="pai"
                    value={formData.pai}
                    onChange={(e) => handleInputChange('pai', e.target.value)}
                    placeholder="Nome do pai"
                  />
                </div>

                <div>
                  <Label htmlFor="mae">Nome da Mãe</Label>
                  <Input
                    id="mae"
                    value={formData.mae}
                    onChange={(e) => handleInputChange('mae', e.target.value)}
                    placeholder="Nome da mãe"
                  />
                </div>
              </div>
            </CardContent>
          </Card>

          {/* CNH Information */}
          <Card className="bg-white/80 dark:bg-slate-800/80 backdrop-blur-sm">
            <CardHeader>
              <CardTitle>Informações da CNH</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="categoria">Categoria</Label>
                  <Input
                    id="categoria"
                    value={formData.categoria}
                    onChange={(e) => handleInputChange('categoria', e.target.value.toUpperCase())}
                    placeholder="Ex: AB"
                    required
                  />
                </div>

                <div className="flex gap-2">
                  <div className="flex-1">
                    <Label htmlFor="numeroRegistro">Número de Registro</Label>
                    <Input
                      id="numeroRegistro"
                      value={formData.numeroRegistro}
                      onChange={(e) => handleInputChange('numeroRegistro', e.target.value)}
                      placeholder="Número de registro"
                      required
                    />
                  </div>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    className="mt-6"
                    onClick={generateNumeroRegistro}
                  >
                    Gerar
                  </Button>
                </div>

                <div>
                  <Label htmlFor="dataEmissao">Data de Emissão</Label>
                  <Input
                    id="dataEmissao"
                    type="date"
                    value={formData.dataEmissao}
                    onChange={(e) => handleInputChange('dataEmissao', e.target.value)}
                    required
                  />
                </div>

                <div>
                  <Label htmlFor="dataValidade">Data de Validade</Label>
                  <Input
                    id="dataValidade"
                    type="date"
                    value={formData.dataValidade}
                    onChange={(e) => handleInputChange('dataValidade', e.target.value)}
                    required
                  />
                </div>

                <div className="flex gap-2">
                  <div className="flex-1">
                    <Label htmlFor="docIdentidade">RG</Label>
                    <Input
                      id="docIdentidade"
                      value={formData.docIdentidade}
                      onChange={(e) => handleInputChange('docIdentidade', e.target.value)}
                      placeholder="RG"
                      required
                    />
                  </div>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    className="mt-6"
                    onClick={generateRG}
                  >
                    Gerar
                  </Button>
                </div>

                <div>
                  <Label htmlFor="uf">UF</Label>
                  <Select value={formData.uf} onValueChange={handleUfChange}>
                    <SelectTrigger>
                      <SelectValue placeholder="Selecione o estado" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="AC">AC</SelectItem>
                      <SelectItem value="AL">AL</SelectItem>
                      <SelectItem value="AP">AP</SelectItem>
                      <SelectItem value="AM">AM</SelectItem>
                      <SelectItem value="BA">BA</SelectItem>
                      <SelectItem value="CE">CE</SelectItem>
                      <SelectItem value="DF">DF</SelectItem>
                      <SelectItem value="ES">ES</SelectItem>
                      <SelectItem value="GO">GO</SelectItem>
                      <SelectItem value="MA">MA</SelectItem>
                      <SelectItem value="MT">MT</SelectItem>
                      <SelectItem value="MS">MS</SelectItem>
                      <SelectItem value="MG">MG</SelectItem>
                      <SelectItem value="PA">PA</SelectItem>
                      <SelectItem value="PB">PB</SelectItem>
                      <SelectItem value="PR">PR</SelectItem>
                      <SelectItem value="PE">PE</SelectItem>
                      <SelectItem value="PI">PI</SelectItem>
                      <SelectItem value="RJ">RJ</SelectItem>
                      <SelectItem value="RN">RN</SelectItem>
                      <SelectItem value="RS">RS</SelectItem>
                      <SelectItem value="RO">RO</SelectItem>
                      <SelectItem value="RR">RR</SelectItem>
                      <SelectItem value="SC">SC</SelectItem>
                      <SelectItem value="SP">SP</SelectItem>
                      <SelectItem value="SE">SE</SelectItem>
                      <SelectItem value="TO">TO</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="flex gap-2">
                  <div className="flex-1">
                    <Label htmlFor="codigo_seguranca">Código de Segurança</Label>
                    <Input
                      id="codigo_seguranca"
                      value={formData.codigo_seguranca}
                      onChange={(e) => handleInputChange('codigo_seguranca', e.target.value)}
                      placeholder="Código de segurança"
                      maxLength={11}
                    />
                  </div>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    className="mt-6"
                    onClick={generateCodigoSeguranca}
                  >
                    Gerar
                  </Button>
                </div>

                <div className="flex gap-2">
                  <div className="flex-1">
                    <Label htmlFor="renach">RENACH</Label>
                    <Input
                      id="renach"
                      value={formData.renach}
                      onChange={(e) => handleInputChange('renach', e.target.value)}
                      placeholder="RENACH"
                      maxLength={11}
                    />
                  </div>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    className="mt-6"
                    onClick={generateRenach}
                  >
                    Gerar
                  </Button>
                </div>

                <div className="flex gap-2">
                  <div className="flex-1">
                    <Label htmlFor="espelho">Espelho da CNH</Label>
                    <Input
                      id="espelho"
                      value={formData.espelho}
                      onChange={(e) => handleInputChange('espelho', e.target.value)}
                      placeholder="Número do espelho"
                    />
                  </div>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    className="mt-6"
                    onClick={generateEspelho}
                  >
                    Gerar
                  </Button>
                </div>

                <div>
                  <Label htmlFor="localEmissao">Local de Emissão</Label>
                  <Input
                    id="localEmissao"
                    value={formData.localEmissao}
                    onChange={(e) => handleInputChange('localEmissao', e.target.value)}
                    placeholder="Local de emissão"
                  />
                </div>

                <div>
                  <Label htmlFor="estadoPorExtenso">Estado por Extenso</Label>
                  <Input
                    id="estadoPorExtenso"
                    value={formData.estadoPorExtenso}
                    onChange={(e) => handleInputChange('estadoPorExtenso', e.target.value)}
                    placeholder="Estado por extenso"
                  />
                </div>

                <div>
                  <Label htmlFor="numeroHabilitacao">Número de Habilitação</Label>
                  <Input
                    id="numeroHabilitacao"
                    value={formData.numeroHabilitacao}
                    onChange={(e) => handleInputChange('numeroHabilitacao', e.target.value)}
                    placeholder="Número de habilitação"
                  />
                </div>

                <div>
                  <Label htmlFor="hab">Data da Primeira Habilitação</Label>
                  <Input
                    id="hab"
                    type="date"
                    value={formData.hab}
                    onChange={(e) => handleInputChange('hab', e.target.value)}
                  />
                </div>
              </div>

              <div className="space-y-4">
                <div className="flex gap-2">
                  <div className="flex-1">
                    <Label htmlFor="matrizFinal">Matriz Final (MRZ)</Label>
                    <Input
                      id="matrizFinal"
                      value={formData.matrizFinal}
                      onChange={(e) => handleInputChange('matrizFinal', e.target.value)}
                      placeholder="Matriz final"
                    />
                  </div>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    className="mt-6"
                    onClick={generateMatrizFinal}
                  >
                    Gerar
                  </Button>
                </div>
              </div>

              <div>
                <Label htmlFor="obs">Observações</Label>
                <Textarea
                  id="obs"
                  value={formData.obs}
                  onChange={(e) => handleInputChange('obs', e.target.value)}
                  placeholder="Observações adicionais"
                  rows={3}
                />
              </div>
            </CardContent>
          </Card>

          {/* File Uploads */}
          <Card className="bg-white/80 dark:bg-slate-800/80 backdrop-blur-sm">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Upload className="h-5 w-5" />
                Arquivos (Opcional)
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="foto">Nova Foto</Label>
                  <Input
                    id="foto"
                    type="file"
                    accept="image/*"
                    onChange={(e) => handleFileChange('foto', e.target.files?.[0] || null)}
                  />
                  <p className="text-xs text-gray-500 mt-1">
                    Deixe em branco para manter a foto atual
                  </p>
                </div>

                <div>
                  <Label htmlFor="assinatura">Nova Assinatura</Label>
                  <Input
                    id="assinatura"
                    type="file"
                    accept="image/*"
                    onChange={(e) => handleFileChange('assinatura', e.target.files?.[0] || null)}
                  />
                  <p className="text-xs text-gray-500 mt-1">
                    Deixe em branco para manter a assinatura atual
                  </p>
                </div>

                <div>
                  <Label htmlFor="cnhFinal">Nova Matriz Final</Label>
                  <Input
                    id="cnhFinal"
                    type="file"
                    accept="image/*"
                    onChange={(e) => handleFileChange('cnhFinal', e.target.files?.[0] || null)}
                  />
                </div>

                <div>
                  <Label htmlFor="cnhMeio">Nova Matriz Meio</Label>
                  <Input
                    id="cnhMeio"
                    type="file"
                    accept="image/*"
                    onChange={(e) => handleFileChange('cnhMeio', e.target.files?.[0] || null)}
                  />
                </div>

                <div>
                  <Label htmlFor="cnhVerso">Nova Matriz Verso</Label>
                  <Input
                    id="cnhVerso"
                    type="file"
                    accept="image/*"
                    onChange={(e) => handleFileChange('cnhVerso', e.target.files?.[0] || null)}
                  />
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Actions */}
          <div className="flex justify-end gap-4">
            <Link href="/cnh-criadas">
              <Button variant="outline" type="button">
                Cancelar
              </Button>
            </Link>
            
            <Button 
              type="submit" 
              disabled={updateCnhMutation.isPending}
              className="gap-2"
            >
              {updateCnhMutation.isPending ? (
                <>
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  Salvando...
                </>
              ) : (
                <>
                  <Save className="h-4 w-4" />
                  Salvar Alterações
                </>
              )}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}