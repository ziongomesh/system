import { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation } from "@tanstack/react-query";
import { User, IdCard, Users, Eye, HelpCircle, Shuffle, Camera, FileSignature, Calendar, MapPin, Fingerprint, Shield, QrCode } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { cnhFormSchema, cnhEditSchema, type CnhFormData } from "@/lib/validations";
import { 
  generateMRZ, 
  getStateFullName, 
  generateEspelhoNumber, 
  generateRenach, 
  generateRegistroCNH, 
  generateCodigoSeguranca 
} from "@/lib/utils";


const BRAZILIAN_STATES = [
  { value: "AC", label: "Acre", capital: "Rio Branco" },
  { value: "AL", label: "Alagoas", capital: "Maceió" },
  { value: "AP", label: "Amapá", capital: "Macapá" },
  { value: "AM", label: "Amazonas", capital: "Manaus" },
  { value: "BA", label: "Bahia", capital: "Salvador" },
  { value: "CE", label: "Ceará", capital: "Fortaleza" },
  { value: "DF", label: "Distrito Federal", capital: "Brasília" },
  { value: "ES", label: "Espírito Santo", capital: "Vitória" },
  { value: "GO", label: "Goiás", capital: "Goiânia" },
  { value: "MA", label: "Maranhão", capital: "São Luís" },
  { value: "MT", label: "Mato Grosso", capital: "Cuiabá" },
  { value: "MS", label: "Mato Grosso do Sul", capital: "Campo Grande" },
  { value: "MG", label: "Minas Gerais", capital: "Belo Horizonte" },
  { value: "PA", label: "Pará", capital: "Belém" },
  { value: "PB", label: "Paraíba", capital: "João Pessoa" },
  { value: "PR", label: "Paraná", capital: "Curitiba" },
  { value: "PE", label: "Pernambuco", capital: "Recife" },
  { value: "PI", label: "Piauí", capital: "Teresina" },
  { value: "RJ", label: "Rio de Janeiro", capital: "Rio de Janeiro" },
  { value: "RN", label: "Rio Grande do Norte", capital: "Natal" },
  { value: "RS", label: "Rio Grande do Sul", capital: "Porto Alegre" },
  { value: "RO", label: "Rondônia", capital: "Porto Velho" },
  { value: "RR", label: "Roraima", capital: "Boa Vista" },
  { value: "SC", label: "Santa Catarina", capital: "Florianópolis" },
  { value: "SP", label: "São Paulo", capital: "São Paulo" },
  { value: "SE", label: "Sergipe", capital: "Aracaju" },
  { value: "TO", label: "Tocantins", capital: "Palmas" },
];

const CNH_CATEGORIES = [
  { value: "A", label: "A" },
  { value: "B", label: "B" },
  { value: "AB", label: "AB" },
  { value: "AC", label: "AC" },
  { value: "C", label: "C" },
  { value: "AD", label: "AD" },
  { value: "D", label: "D" },
  { value: "AE", label: "AE" },
  { value: "E", label: "E" },
];

const CNH_OBSERVACOES = [
  { value: "EAR", label: "EAR" },
  { value: "99", label: "99" },
  { value: "MOPP", label: "MOPP" },
  { value: "15", label: "15" },
  { value: "A", label: "A" },
  { value: "D", label: "D" },
  { value: "E", label: "E" },
  { value: "F", label: "F" },
];

// Use window.sessionToken - set by login page
declare global {
  interface Window {
    sessionToken?: string;
  }
}

const getSessionToken = (): string | null => {
  const token = window.sessionToken;
  console.log('Window token access:', {
    exists: !!token,
    length: token?.length || 0,
    value: token ? `${token.substring(0, 8)}...` : 'null'
  });
  return token || null;
};

// Gerador de RG por estado
const generateRGByState = (uf: string): string => {
  const rgPatterns: Record<string, { digits: number; suffix: string }> = {
    "AC": { digits: 7, suffix: "SSP AC" },
    "AL": { digits: 7, suffix: "SSP AL" },
    "AP": { digits: 7, suffix: "SSP AP" },
    "AM": { digits: 7, suffix: "SSP AM" },
    "BA": { digits: 8, suffix: "SSP BA" },
    "CE": { digits: 8, suffix: "SSP CE" },
    "DF": { digits: 7, suffix: "SSP DF" },
    "ES": { digits: 7, suffix: "SSP ES" },
    "GO": { digits: 7, suffix: "SSP GO" },
    "MA": { digits: 8, suffix: "SSP MA" },
    "MT": { digits: 8, suffix: "SSP MT" },
    "MS": { digits: 8, suffix: "SSP MS" },
    "MG": { digits: 8, suffix: "SSP MG" },
    "PA": { digits: 7, suffix: "SSP PA" },
    "PB": { digits: 7, suffix: "SSP PB" },
    "PR": { digits: 8, suffix: "SSP PR" },
    "PE": { digits: 7, suffix: "SSP PE" },
    "PI": { digits: 7, suffix: "SSP PI" },
    "RJ": { digits: 8, suffix: "DETRAN/RJ" },
    "RN": { digits: 7, suffix: "SSP RN" },
    "RS": { digits: 10, suffix: "SSP RS" },
    "RO": { digits: 7, suffix: "SSP RO" },
    "RR": { digits: 7, suffix: "SSP RR" },
    "SC": { digits: 7, suffix: "SSP SC" },
    "SP": { digits: 8, suffix: "SSP SP" },
    "SE": { digits: 7, suffix: "SSP SE" },
    "TO": { digits: 7, suffix: "SSP TO" },
  };

  const pattern = rgPatterns[uf];
  if (!pattern) return "";

  let rg = "";
  for (let i = 0; i < pattern.digits; i++) {
    rg += Math.floor(Math.random() * 10).toString();
  }

  return `${rg} ${pattern.suffix}`;
};

// Sistema usa EXCLUSIVAMENTE fonte Asul - fonte oficial das CNHs brasileiras

interface CnhFormProps {
  onFormSubmit?: (data: any) => void;
  onPreviewGenerated?: (data: any) => void;
  initialData?: any;
  editingData?: any;
  onSuccess?: () => void;
  onCancel?: () => void;
}

export default function CnhForm({ onFormSubmit, onPreviewGenerated, initialData, editingData, onSuccess, onCancel }: CnhFormProps) {
  const { toast } = useToast();
  const [selectedPhoto, setSelectedPhoto] = useState<File | null>(null);
  const [selectedSignature, setSelectedSignature] = useState<File | null>(null);
  const [isFormValid, setIsFormValid] = useState(false);
  // Removido dialog de fonte - sempre usa Asul
  const [fontStatus, setFontStatus] = useState<'checking' | 'available' | 'missing' | 'loading' | 'loaded'>('checking');
  const selectedFont = 'Asul'; // SEMPRE Asul - fonte oficial obrigatória
  const [selectedObservacoes, setSelectedObservacoes] = useState<string[]>([]);

  const [fullCnhData, setFullCnhData] = useState<any>(null);
  const [isLoadingCnh, setIsLoadingCnh] = useState(false);

  // Converter data de formato ISO (AAAA-MM-DD) para DD/MM/AAAA
  const convertToDateFormat = (dateString: string | Date) => {
    if (!dateString) return "";

    try {
      const date = typeof dateString === 'string' ? new Date(dateString) : dateString;
      if (isNaN(date.getTime())) return "";

      const day = String(date.getDate()).padStart(2, '0');
      const month = String(date.getMonth() + 1).padStart(2, '0');
      const year = date.getFullYear();

      return `${day}/${month}/${year}`;
    } catch (error) {
      console.error('Error converting date:', error);
      return "";
    }
  };



  // Fetch full CNH data when editing
  useEffect(() => {
    if (editingData?.id) {
      setIsLoadingCnh(true);
      fetch(`/api/cnhs/${editingData.id}`, {
        credentials: 'include', // Include cookies for authorization
        headers: {
          'Content-Type': 'application/json',
        }
      })
        .then(res => {
          if (!res.ok) {
            throw new Error(`HTTP ${res.status}: ${res.statusText}`);
          }
          return res.json();
        })
        .then(data => {
          console.log('📋 Dados da CNH carregados:', data);
          console.log('📋 UF da CNH:', data.uf);
          console.log('📋 Sexo da CNH:', data.sexo);
          setFullCnhData(data);
          setIsLoadingCnh(false);
        })
        .catch(err => {
          console.error('Error fetching CNH data:', err);
          toast({
            title: "Erro ao carregar CNH",
            description: "Não foi possível carregar os dados da CNH para edição.",
            variant: "destructive"
          });
          setIsLoadingCnh(false);
        });
    }
  }, [editingData, toast]);

  const form = useForm<CnhFormData>({
    resolver: zodResolver(editingData ? cnhEditSchema : cnhFormSchema),
    mode: "onChange", // Valida em tempo real conforme usuário digita
    reValidateMode: "onChange", // Revalida quando campo muda
    criteriaMode: "firstError", // Mostra apenas o primeiro erro por campo
    defaultValues: initialData || {
      cpf: "",
      nome: "",
      uf: "",
      sexo: "",
      categoria: "",
      dataValidade: "",
      dataEmissao: "",
      numeroHabilitacao: "",
      numeroRegistro: "",
      nomePai: "",
      nomeMae: "",
      dataNascimento: "",
      docIdentidade: "",
      cnhDefinitiva: "",
      nacionalidade: "",
      codigo_seguranca: "",
      renach: "",
      pai: "",
      mae: "",
      obs: "",
      hab: "",
      espelho: "",
      localEmissao: "",
      numeroRenach: "",
      estadoExtenso: "",
      matrizFinal: "",
    },
  });

  // Restaurar dados do preview quando voltando da edição
  useEffect(() => {
    const savedPreviewData = localStorage.getItem('tempCnhData');
    console.log('🔍 VERIFICANDO DADOS SALVOS:', savedPreviewData ? 'ENCONTRADOS' : 'NENHUM');
    if (savedPreviewData) {
      try {
        const previewData = JSON.parse(savedPreviewData);
        console.log('🔄 Restaurando dados do preview:', previewData);
        console.log('🔍 VERIFICAÇÃO ESPECÍFICA:');
        console.log('  - previewData.hasPhoto:', previewData.hasPhoto);
        console.log('  - previewData.hasSignature:', previewData.hasSignature);
        console.log('  - previewData.espelho:', previewData.espelho);

        // Mapear dados do preview para o formulário - TODOS os campos
        const formData = {
          cpf: previewData.cpf || "",
          nome: previewData.nome || "",
          uf: previewData.uf || "",
          sexo: previewData.sexo || "",
          categoria: previewData.categoria || "",
          dataValidade: previewData.dataValidade || "",
          dataEmissao: previewData.dataEmissao || "",
          numeroHabilitacao: previewData.numeroHabilitacao || "",
          numeroRegistro: previewData.numeroRegistro || "",
          nomePai: previewData.nomePai || previewData.pai || "",
          nomeMae: previewData.nomeMae || previewData.mae || "",
          dataNascimento: previewData.dataNascimento || "",
          docIdentidade: previewData.docIdentidade || previewData.rg || "",
          codigo_seguranca: previewData.codigo_seguranca || "",
          cnhDefinitiva: previewData.cnhDefinitiva || "",
          nacionalidade: previewData.nacionalidade || "",
          renach: previewData.renach || "",
          obs: previewData.obs || "",
          hab: previewData.hab || "",
          espelho: previewData.espelho || "",
          localEmissao: previewData.localEmissao || "",
          numeroRenach: previewData.numeroRenach || "",
          estadoExtenso: previewData.estadoExtenso || "",
          matrizFinal: previewData.matrizFinal || previewData.mrz || "",
          // Campos adicionais que podem estar no preview
          pai: previewData.pai || "",
          mae: previewData.mae || "",
        };

        // Resetar formulário com dados salvos - COM LOG DETALHADO
        console.log('🔧 Form data sendo aplicado:', formData);
        form.reset(formData);
        
        // FORÇAR atualização com timeout para garantir
        setTimeout(() => {
          form.reset(formData);
          console.log('🔧 SEGUNDA aplicação do form.reset para garantir');
        }, 100);

        // Restaurar observações selecionadas (checkboxes)
        let obsArray: string[] = [];
        if (previewData.obs) {
          obsArray = previewData.obs.split(',').map((obs: string) => obs.trim()).filter((obs: string) => obs);
        } else if (previewData.obsCanvas) {
          obsArray = previewData.obsCanvas.split(',').map((obs: string) => obs.trim()).filter((obs: string) => obs);
        } else if (previewData.obsForCanvas) {
          obsArray = previewData.obsForCanvas.split(',').map((obs: string) => obs.trim()).filter((obs: string) => obs);
        }

        if (obsArray.length > 0) {
          setSelectedObservacoes(obsArray);
          console.log('🔄 Observações restauradas (checkboxes):', obsArray);
        }

        // Restaurar uploads se existirem - FORÇAR RESTAURAÇÃO
        if (previewData.hasPhoto || previewData.foto || previewData.photoPath) {
          console.log('📷 RESTAURANDO FOTO - hasPhoto:', previewData.hasPhoto);
          // Simular file object para mostrar que tem foto carregada
          const mockPhotoFile = new File([''], 'foto-carregada.png', { type: 'image/png' });
          Object.defineProperty(mockPhotoFile, 'size', { value: 1024 });
          setSelectedPhoto(mockPhotoFile);
          console.log('✅ Foto mock criada e definida');
        }

        if (previewData.hasSignature || previewData.assinatura || previewData.signaturePath) {
          console.log('✍️ RESTAURANDO ASSINATURA - hasSignature:', previewData.hasSignature);
          // Simular file object para mostrar que tem assinatura carregada
          const mockSignatureFile = new File([''], 'assinatura-carregada.png', { type: 'image/png' });
          Object.defineProperty(mockSignatureFile, 'size', { value: 1024 });
          setSelectedSignature(mockSignatureFile);
          console.log('✅ Assinatura mock criada e definida');
        }

        // FORÇAR com timeout adicional para garantir que apareça na UI
        setTimeout(() => {
          if (previewData.hasPhoto) {
            const mockPhotoFile = new File([''], 'foto-carregada.png', { type: 'image/png' });
            Object.defineProperty(mockPhotoFile, 'size', { value: 2048 });
            setSelectedPhoto(mockPhotoFile);
            console.log('🔄 FOTO: Segunda aplicação forçada');
          }
          if (previewData.hasSignature) {
            const mockSignatureFile = new File([''], 'assinatura-carregada.png', { type: 'image/png' });
            Object.defineProperty(mockSignatureFile, 'size', { value: 2048 });
            setSelectedSignature(mockSignatureFile);
            console.log('🔄 ASSINATURA: Segunda aplicação forçada');
          }
        }, 200);

        // NÃO limpar dados temporários ainda - só quando criar CNH ou sair definitivo
        // localStorage.removeItem('tempCnhData'); // Comentado para preservar dados

        toast({
          title: "✅ Dados restaurados",
          description: `Formulário preenchido: ${Object.keys(formData).filter(k => formData[k as keyof typeof formData]).length} campos`,
        });
      } catch (error) {
        console.error('Erro ao restaurar dados do preview:', error);
      }
    }
  }, [form, toast, editingData]);

  // Update form when CNH data is loaded - MAS APENAS SE NÃO HÁ DADOS TEMPORÁRIOS
  useEffect(() => {
    const hasTemporaryData = localStorage.getItem('tempCnhData');
    if (fullCnhData && editingData && !hasTemporaryData) {
      console.log('🔄 Atualizando formulário com dados carregados');
      const formData = {
        cpf: fullCnhData.cpf || "",
        nome: fullCnhData.nome || "",
        uf: fullCnhData.uf || "",
        sexo: fullCnhData.sexo || "",
        categoria: fullCnhData.categoria || "",
        dataValidade: fullCnhData.dataValidade ? convertToDateFormat(fullCnhData.dataValidade) : "",
        dataEmissao: fullCnhData.dataEmissao ? convertToDateFormat(fullCnhData.dataEmissao) : "",
        numeroHabilitacao: fullCnhData.numeroHabilitacao || "",
        numeroRegistro: fullCnhData.numeroRegistro || "",
        nomePai: fullCnhData.nomePai || "",
        nomeMae: fullCnhData.nomeMae || "",
        dataNascimento: fullCnhData.dataNascimento ? convertToDateFormat(fullCnhData.dataNascimento) : "",
        docIdentidade: fullCnhData.docIdentidade || "",
        codigo_seguranca: fullCnhData.codigo_seguranca || "",
        cnhDefinitiva: fullCnhData.cnhDefinitiva || "",
        nacionalidade: fullCnhData.nacionalidade || "",
        renach: fullCnhData.renach || "",
        pai: fullCnhData.pai || "",
        mae: fullCnhData.mae || "",
        obs: fullCnhData.obs || "",
        hab: fullCnhData.hab ? convertToDateFormat(fullCnhData.hab) : "",
        espelho: fullCnhData.nomePai || "", // Espelho está no nomePai
        localEmissao: fullCnhData.nomeMae || "", // Local emissão está no nomeMae
        numeroRenach: fullCnhData.renach || "",
        estadoExtenso: fullCnhData.uf ? getStateFullName(fullCnhData.uf) : "",
        matrizFinal: "",
      };

      // Reset form with loaded data
      form.reset(formData);
      console.log('✅ Formulário atualizado com sucesso');
      
      // ALERTA para reenviar foto e assinatura quando estiver editando
      toast({
        title: "⚠️ Atenção - Modo de Edição",
        description: "É necessário fazer upload da foto e assinatura novamente para atualizar a CNH!",
        variant: "destructive",
        duration: 6000,
      });

      // Carregar imagens existentes se disponíveis
      const cleanCpf = fullCnhData.cpf.replace(/\D/g, '');
      
      // Verificar se existe foto
      if (fullCnhData.foto || fullCnhData.photoPath) {
        const photoPath = fullCnhData.foto || fullCnhData.photoPath;
        console.log('📷 Carregando foto existente:', photoPath);
        
        // Criar um arquivo mockado para mostrar que tem foto
        const mockPhotoFile = new File([''], `${cleanCpf}img1.png`, { type: 'image/png' });
        Object.defineProperty(mockPhotoFile, 'size', { value: 1024 });
        setSelectedPhoto(mockPhotoFile);
      }
      
      // Verificar se existe assinatura  
      if (fullCnhData.assinatura || fullCnhData.signaturePath) {
        const signaturePath = fullCnhData.assinatura || fullCnhData.signaturePath;
        console.log('✍️ Carregando assinatura existente:', signaturePath);
        
        // Criar um arquivo mockado para mostrar que tem assinatura
        const mockSignatureFile = new File([''], `${cleanCpf}assinatura.png`, { type: 'image/png' });
        Object.defineProperty(mockSignatureFile, 'size', { value: 1024 });
        setSelectedSignature(mockSignatureFile);
      }
    }
  }, [fullCnhData, editingData, form]);

  // Carregar dados temporários do localStorage (auto-save)
  useEffect(() => {
    const tempData = localStorage.getItem('tempCnhData');
    if (tempData) {
      try {
        const parsedData = JSON.parse(tempData);
        console.log('📋 Carregando dados temporários do auto-save:', parsedData);

        // Aplicar dados temporários ao formulário
        form.reset({
          foto: parsedData.foto || "",
          assinatura: parsedData.assinatura || "",
          cpf: parsedData.cpf || "",
          nome: parsedData.nome || "",
          uf: parsedData.uf || "",
          sexo: parsedData.sexo || "",
          categoria: parsedData.categoria || "",
          dataValidade: parsedData.dataValidade ? convertToDateFormat(parsedData.dataValidade) : "",
          dataEmissao: parsedData.dataEmissao ? convertToDateFormat(parsedData.dataEmissao) : "",
          numeroHabilitacao: parsedData.numeroHabilitacao || "",
          numeroRegistro: parsedData.numeroRegistro || "",
          nomePai: parsedData.nomePai || "",
          nomeMae: parsedData.nomeMae || "",
          dataNascimento: parsedData.dataNascimento ? convertToDateFormat(parsedData.dataNascimento) : "",
          docIdentidade: parsedData.docIdentidade || "",
          codigo_seguranca: parsedData.codigo_seguranca || "",
          cnhDefinitiva: parsedData.cnhDefinitiva || "",
          nacionalidade: parsedData.nacionalidade || "",
          renach: parsedData.renach || "",
          pai: parsedData.pai || "",
          mae: parsedData.mae || "",
          obs: parsedData.obs || "",
          hab: parsedData.hab ? convertToDateFormat(parsedData.hab) : "",
          espelho: parsedData.nomePai || "",
          localEmissao: parsedData.nomeMae || "",
          numeroRenach: parsedData.renach || "",
          estadoExtenso: parsedData.uf ? getStateFullName(parsedData.uf) : "",
          matrizFinal: "",
        });

        // NÃO limpar dados temporários ainda - preservar para múltiplas edições
        // localStorage.removeItem('tempCnhData'); // Comentado

        toast({
          title: "Dados restaurados",
          description: "Formulário carregado com as alterações anteriores",
        });

        return; // Usar dados temporários em vez dos dados normais
      } catch (error) {
        console.error('Erro ao carregar dados temporários:', error);
        // localStorage.removeItem('tempCnhData'); // Preservar dados mesmo com erro
      }
    }

    // Usar dados normais se não há dados temporários
    const dataToUse = fullCnhData || initialData;
    if (dataToUse) {
      // Reset form with new data
      form.reset({
        cpf: dataToUse.cpf || "",
        nome: dataToUse.nome || "",
        uf: dataToUse.uf || "",
        sexo: dataToUse.sexo || "",
        categoria: dataToUse.categoria || "",
        dataValidade: dataToUse.dataValidade ? convertToDateFormat(dataToUse.dataValidade) : "",
        dataEmissao: dataToUse.dataEmissao ? convertToDateFormat(dataToUse.dataEmissao) : "",
        numeroHabilitacao: dataToUse.numeroHabilitacao || "",
        numeroRegistro: dataToUse.numeroRegistro || "",
        nomePai: dataToUse.nomePai || "",
        nomeMae: dataToUse.nomeMae || "",
        dataNascimento: dataToUse.dataNascimento ? convertToDateFormat(dataToUse.dataNascimento) : "",
        docIdentidade: dataToUse.docIdentidade || "",
        codigo_seguranca: dataToUse.codigo_seguranca || "",
        cnhDefinitiva: dataToUse.cnhDefinitiva || "",
        nacionalidade: dataToUse.nacionalidade || "",
        renach: dataToUse.renach || "",
        pai: dataToUse.pai || "",
        mae: dataToUse.mae || "",
        obs: dataToUse.obs || "",
        hab: dataToUse.hab ? convertToDateFormat(dataToUse.hab) : "",
        espelho: dataToUse.nomePai || "", // Espelho está no nomePai
        localEmissao: dataToUse.nomeMae || "", // Local emissão está no nomeMae
        numeroRenach: dataToUse.renach || "",
        estadoExtenso: dataToUse.uf ? getStateFullName(dataToUse.uf) : "",
        matrizFinal: "",
      });
    }
  }, [fullCnhData, initialData]);

  // AUTOMAÇÃO: Nome completo -> MRZ automático
  useEffect(() => {
    const subscription = form.watch((value, { name }) => {
      if (name === 'nome' && value.nome) {
        const mrzGenerated = generateMRZ(value.nome);
        form.setValue('matrizFinal', mrzGenerated);
      }
    });
    return () => subscription.unsubscribe();
  }, [form]);

  // AUTOMAÇÃO: UF -> Estado por extenso + cidade/estado automático
  useEffect(() => {
    const subscription = form.watch((value, { name }) => {
      if (name === 'uf' && value.uf) {
        const stateFullName = getStateFullName(value.uf);
        form.setValue('estadoExtenso', stateFullName);

        // Auto-detecção de capital por UF - cidade/estado (SEMPRE MAIÚSCULO)
        const selectedState = BRAZILIAN_STATES.find(state => state.value === value.uf);
        if (selectedState) {
          const cityState = `${selectedState.capital.toUpperCase()}, ${value.uf}`;
          form.setValue('localEmissao', cityState);
        }

        // Se já existe RENACH, atualizar com nova UF
        const currentRenach = form.getValues('renach');
        if (currentRenach && currentRenach.length > 2) {
          const newRenach = generateRenach(value.uf);
          form.setValue('renach', newRenach);
        }
      }
    });
    return () => subscription.unsubscribe();
  }, [form]);

  // AUTOSAVE CONDICIONAL: Só salvar se estiver voltando para edição (não em formulário novo)
  useEffect(() => {
    const subscription = form.watch((values) => {
      // Só fazer autosave se há dados temporários existentes (voltando para edição)
      const hasTemporaryData = localStorage.getItem('tempCnhData');
      const hasData = Object.values(values).some(value => 
        value && value.toString().trim() !== ''
      );
      
      // SÓ salva se: já existe dados temporários (está editando) E tem dados preenchidos
      if (hasTemporaryData && hasData) {
        const autoSaveData = {
          ...values,
          selectedFont: selectedFont,
          obsLimpa1: selectedObservacoes.join(',') + ',',
          obsLimpa2: selectedObservacoes.join(',') + ',', 
          obsCanvas: selectedObservacoes.join(',') + ',',
          obsForCanvas: selectedObservacoes.join(',') + ',',
          hasPhoto: !!selectedPhoto,
          hasSignature: !!selectedSignature,
          photoPath: selectedPhoto ? {} : null,
          signaturePath: selectedSignature ? {} : null,
          lastEdit: new Date().toISOString(),
          autoSaved: true
        };
        
        localStorage.setItem('tempCnhData', JSON.stringify(autoSaveData));
        console.log('💾 AUTOSAVE CONDICIONAL: Dados salvos (edição):', autoSaveData);
      }
    });

    return () => subscription.unsubscribe();
  }, [form, selectedFont, selectedObservacoes, selectedPhoto, selectedSignature]);

  // Limpar erros específicos quando campos obrigatórios forem preenchidos
  useEffect(() => {
    const subscription = form.watch((values, { name, type }) => {
      if (name && type === 'change') {
        const fieldValue = values[name as keyof CnhFormData];
        
        // Se o campo foi preenchido e tem valor válido, limpar erro específico
        if (fieldValue && fieldValue.toString().trim() !== '') {
          // Limpar erro do campo específico
          form.clearErrors(name as any);
        }
      }
    });
    return () => subscription.unsubscribe();
  }, [form]);

  // Check form validity for required fields - pai/mae agora opcionais
  useEffect(() => {
    const watchSubscription = form.watch((values) => {
      if (editingData) {
        // No modo de edição, o formulário é sempre válido
        // Pode editar qualquer campo individual
        setIsFormValid(true);
      } else {
        // No modo de criação, validar todos os campos obrigatórios
        const requiredFields = [
          'cpf', 'nome', 'uf', 'sexo', 'dataNascimento',
          'numeroRegistro', 'categoria', 'hab', 'dataEmissao', 'dataValidade',
          'localEmissao', 'estadoExtenso', 'docIdentidade', 'espelho'
          // pai/mae e obs removidos - agora são opcionais
        ];

        const allRequiredFieldsFilled = requiredFields.every(field => {
          const value = values[field as keyof CnhFormData];
          return value && value.toString().trim() !== '';
        });

        setIsFormValid(allRequiredFieldsFilled && selectedPhoto !== null);
      }
    });

    return () => watchSubscription.unsubscribe();
  }, [form.watch, selectedPhoto, editingData]);

  // Mutation para criar CNH (existente)
  const submitMutation = useMutation({
    mutationFn: async (data: CnhFormData) => {
      console.log("Form submitted with data:", data);
      console.log("Selected photo state:", selectedPhoto?.name, selectedPhoto?.size);
      const formData = new FormData();

      // Add form fields
      Object.entries(data).forEach(([key, value]) => {
        if (value) formData.append(key, value);
      });

      // Add photo if selected
      console.log('=== FORM SUBMISSION CHECK ===');
      console.log('Selected photo state:', selectedPhoto);
      if (selectedPhoto) {
        console.log('✓ Adding photo to formData:');
        console.log('  - Name:', selectedPhoto.name);
        console.log('  - Size:', selectedPhoto.size);
        console.log('  - Type:', selectedPhoto.type);
        formData.append('foto', selectedPhoto);
        console.log('✓ Photo added to FormData');
      }

      // Add signature if selected
      console.log('Selected signature state:', selectedSignature);
      if (selectedSignature) {
        console.log('✓ Adding signature to formData:');
        console.log('  - Name:', selectedSignature.name);
        console.log('  - Size:', selectedSignature.size);
        console.log('  - Type:', selectedSignature.type);
        formData.append('assinatura', selectedSignature);
        console.log('✓ Signature added to FormData');

        // Verify FormData contents
        console.log('FormData entries:');
        formData.forEach((value, key) => {
          if (value instanceof File) {
            console.log(`  ${key}: File(${value.name}, ${value.size} bytes)`);
          } else {
            console.log(`  ${key}: ${value}`);
          }
        });
      } else {
        console.log('✗ No photo selected for upload');
      }
      console.log('=== END FORM SUBMISSION CHECK ===');

      const response = await fetch("/api/cnh", {
        method: "POST",
        credentials: 'include',
        body: formData,
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || "Failed to submit form");
      }

      return response.json();
    },
    onSuccess: (data) => {
      console.log("🔍 API Response data received:", data);
      console.log("🔍 Senha from API:", data.senha);
      console.log("🔍 Full data object:", JSON.stringify(data, null, 2));

      // LIMPAR localStorage após criação bem-sucedida
      localStorage.removeItem('tempCnhData');
      console.log('🗑️ LIMPEZA: Dados temporários removidos após criação da CNH');

      // LIMPAR FORMULÁRIO COMPLETAMENTE
      form.reset({
        cpf: "",
        nome: "",
        uf: "",
        sexo: "",
        categoria: "",
        dataValidade: "",
        dataEmissao: "",
        numeroHabilitacao: "",
        numeroRegistro: "",
        nomePai: "",
        nomeMae: "",
        dataNascimento: "",
        docIdentidade: "",
        codigo_seguranca: "",
        cnhDefinitiva: "",
        nacionalidade: "",
        renach: "",
        pai: "",
        mae: "",
        obs: "",
        hab: "",
        espelho: "",
        localEmissao: "",
        numeroRenach: "",
        estadoExtenso: "",
        matrizFinal: "",
      });

      // Limpar uploads também
      setSelectedPhoto(null);
      setSelectedSignature(null);
      setSelectedObservacoes([]);
      console.log('🧹 FORMULÁRIO COMPLETAMENTE LIMPO APÓS CRIAÇÃO');

      toast({
        title: "Sucesso",
        description: "CNH cadastrada com sucesso!",
      });
      onFormSubmit?.(data);
    },
    onError: (error) => {
      toast({
        title: "Erro",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  // Mutation para atualizar CNH existente
  const updateMutation = useMutation({
    mutationFn: async (data: CnhFormData) => {
      console.log("Updating CNH with data:", data);
      console.log("Original CNH data:", fullCnhData);

      const formData = new FormData();

      // EDIÇÃO INTELIGENTE: Só envia campos que foram alterados ou têm valor
      // Mescla dados novos com os existentes
      Object.entries(data).forEach(([key, value]) => {
        if (value && value.toString().trim() !== '') {
          // Campo tem valor novo - usar o novo
          formData.append(key, value);
          console.log(`✓ Campo ${key} atualizado: ${value}`);
        } else if (fullCnhData && fullCnhData[key]) {
          // Campo vazio mas existe valor original - manter o original
          const originalValue = fullCnhData[key];
          if (typeof originalValue === 'object' && originalValue instanceof Date) {
            formData.append(key, originalValue.toISOString().split('T')[0]);
          } else {
            formData.append(key, originalValue.toString());
          }
          console.log(`◦ Campo ${key} mantido original: ${originalValue}`);
        }
      });

      // Add photo if selected (nova foto)
      if (selectedPhoto) {
        console.log('✓ Adding updated photo to formData');
        formData.append('foto', selectedPhoto);
      }

      // Add signature if selected (nova assinatura)
      if (selectedSignature) {
        console.log('✓ Adding updated signature to formData');
        formData.append('assinatura', selectedSignature);
      }

      // Log final data being sent
      console.log('=== DADOS SENDO ENVIADOS PARA UPDATE ===');
      formData.forEach((value, key) => {
        if (value instanceof File) {
          console.log(`${key}: [FILE] ${value.name}`);
        } else {
          console.log(`${key}: ${value}`);
        }
      });
      console.log('=== FIM DOS DADOS ===');

      const response = await fetch(`/api/cnhs/${editingData.id}`, {
        method: "PUT",
        credentials: 'include',
        body: formData,
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || "Failed to update CNH");
      }

      return response.json();
    },
    onSuccess: async (data) => {
      console.log("CNH updated successfully:", data);

      // Se nova foto foi enviada, atualizar matriz automaticamente
      if (selectedPhoto && fullCnhData?.cpf) {
        try {
          console.log('🔄 Atualizando matriz com nova foto...');
          const matrixResponse = await fetch(`/api/update-matrix/${fullCnhData.cpf}`, {
            method: 'POST',
            credentials: 'include',
            headers: { 
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({ 
              dataNascimento: data.dataNascimento || fullCnhData.dataNascimento 
            })
          });

          if (matrixResponse.ok) {
            console.log('✓ Matriz atualizada automaticamente');
          }
        } catch (error) {
          console.log('⚠️ Erro ao atualizar matriz:', error);
        }
      }

      // NOVA FUNCIONALIDADE: Regenerar PDF automaticamente sempre que CNH for editada
      if (data.cpf || fullCnhData?.cpf) {
        try {
          const cpfToRegenerate = data.cpf || fullCnhData.cpf;
          console.log('🔄 Regenerando PDF automaticamente após edição...');
          const regenerateResponse = await fetch('/api/regenerate-pdf', {
            method: 'POST',
            credentials: 'include',
            headers: { 
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({ cpf: cpfToRegenerate })
          });

          if (regenerateResponse.ok) {
            const result = await regenerateResponse.json();
            console.log('✓ PDF regenerado automaticamente:', result.timestamp);
          } else {
            console.log('⚠️ Falha na regeneração automática do PDF');
          }
        } catch (error) {
          console.log('⚠️ Erro ao regenerar PDF:', error);
        }
      }

      toast({
        title: "Sucesso",
        description: "CNH atualizada com sucesso! PDF regenerado automaticamente.",
      });
      onSuccess?.();
    },
    onError: (error) => {
      toast({
        title: "Erro",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  // Função simplificada - sempre carrega Asul
  const loadAsulFont = async (): Promise<boolean> => {
    try {
      console.log('🔄 Carregando fonte Asul oficial...');

      // Google Fonts
      const link = document.createElement('link');
      link.href = 'https://fonts.googleapis.com/css2?family=Asul:wght@700&display=swap';
      link.rel = 'stylesheet';
      if (!document.querySelector(`link[href="${link.href}"]`)) {
        document.head.appendChild(link);
      }

      // FontFace API
      const font = new FontFace('Asul', 'url(https://fonts.gstatic.com/s/asul/v22/VuJxdNjKxYr40U8qSKHdOQ.woff2)');
      const loadedFont = await font.load();
      document.fonts.add(loadedFont);

      // CSS Fallback
      const style = document.createElement('style');
      style.id = 'asul-only-font';
      style.textContent = `
        @import url('https://fonts.googleapis.com/css2?family=Asul:wght@700&display=swap');
        @font-face {
          font-family: 'Asul';
          src: url('https://fonts.gstatic.com/s/asul/v22/VuJxdNjKxYr40U8qSKHdOQ.woff2') format('woff2');
          font-weight: 700;
          font-style: normal;
          font-display: swap;
        }
      `;

      if (!document.getElementById('asul-only-font')) {
        document.head.appendChild(style);
      }

      await document.fonts.ready;
      await new Promise(resolve => setTimeout(resolve, 1500));

      const fontLoaded = document.fonts.check('20px Asul');
      console.log(fontLoaded ? '✅ Fonte Asul carregada!' : '⚠️ Fonte Asul não detectada');
      return fontLoaded;
    } catch (error) {
      console.error('❌ Erro ao carregar Asul:', error);
      return false;
    }
  };

  const handlePreview = async () => {
    const formData = form.getValues();

    // Validate required fields
    if (!formData.cpf || !formData.nome) {
      toast({
        title: "Campos obrigatórios",
        description: "Preencha todos os campos obrigatórios antes de gerar o preview.",
        variant: "destructive",
      });
      return;
    }

    setFontStatus('loading');

    toast({
      title: "Preparando CNH",
      description: "Carregando fonte oficial Asul e preparando geração...",
    });

    // FORÇA carregamento da fonte Asul ANTES da geração
    await loadAsulFont();

    setFontStatus('loaded');

    toast({
      title: "Gerando CNH",
      description: "Gerando CNH com fonte oficial brasileira Asul...",
    });

    // Gerar preview SEMPRE com Asul, incluindo foto e assinatura
    const previewData = { 
      ...formData, 
      selectedFont: 'Asul',
      foto: selectedPhoto, // Incluir foto na estrutura de preview
      assinatura: selectedSignature, // Incluir assinatura na estrutura de preview
      // Formatar observações para limpa1 (com ; no final)
      obsLimpa1: formatObservacoes(selectedObservacoes, 'limpa1'),
      // Formatar observações para limpa2 (com ; entre itens)
      obsLimpa2: formatObservacoes(selectedObservacoes, 'limpa2'),
      // Observações para CANVAS - sempre com ponto-vírgula e espaço no final
      obsCanvas: selectedObservacoes.length > 0 ? selectedObservacoes.join(', ') + ',' : '',
      // Para visualização da CNH, usar formato canvas (ponto-vírgula)
      obsForCanvas: selectedObservacoes.length > 0 ? selectedObservacoes.join(', ') : ''
    };
    console.log('Preview data with photo:', previewData.foto?.name);
    console.log('Preview data with signature:', previewData.assinatura?.name);
    console.log('Observações formatadas - SQL (banco):', formData.obs);
    console.log('Observações formatadas - Canvas (visualização):', previewData.obsCanvas);
    console.log('Observações formatadas - Limpa1:', previewData.obsLimpa1);
    console.log('Observações formatadas - Limpa2:', previewData.obsLimpa2);
    onPreviewGenerated?.(previewData);
  };

  // Funções removidas - sistema simplificado usa apenas Asul

  const formatCpf = (value: string) => {
    const numbers = value.replace(/\D/g, '');
    return numbers.replace(/(\d{3})(\d{3})(\d{3})(\d{2})/, '$1.$2.$3-$4');
  };

  // ========================================
  // FUNÇÕES DE GERAÇÃO ALEATÓRIA
  // ========================================

  const handleGenerateEspelho = () => {
    const espelho = generateEspelhoNumber();
    form.setValue('espelho', espelho);
    toast({
      title: "Espelho gerado",
      description: `Número: ${espelho}`,
    });
  };

  const handleGenerateRenach = () => {
    const uf = form.getValues('uf');
    if (!uf) {
      toast({
        title: "UF necessária",
        description: "Selecione o estado (UF) primeiro para gerar RENACH",
        variant: "destructive",
      });
      return;
    }
    const renach = generateRenach(uf);
    form.setValue('renach', renach);
    toast({
      title: "RENACH gerado",
      description: `Número: ${renach}`,
    });
  };

  const handleGenerateRegistro = () => {
    const registro = generateRegistroCNH();
    form.setValue('numeroRegistro', registro);
    toast({
      title: "Registro gerado",
      description: `Número: ${registro}`,
    });
  };

  const handleGenerateCodigoSeguranca = () => {
    const codigo = generateCodigoSeguranca();
    form.setValue('codigo_seguranca', codigo);
    toast({
      title: "Código gerado",
      description: `Código: ${codigo}`,
    });
  };

  // Gerador de RG por estado
  const handleGenerateRG = () => {
    const uf = form.getValues('uf');
    if (!uf) {
      toast({
        title: "UF necessária",
        description: "Selecione o estado (UF) primeiro para gerar RG",
        variant: "destructive",
      });
      return;
    }

    const rg = generateRGByState(uf);
    form.setValue('docIdentidade', rg);
    toast({
      title: "RG gerado",
      description: `RG: ${rg}`,
    });
  };

  // Função para converter texto em maiúsculo (mantendo acentos)
  const toUpperCase = (value: string) => {
    return value.toUpperCase();
  };

  // Função para formatar observações
  const formatObservacoes = (observacoes: string[], tipo: 'limpa1' | 'limpa2' | 'sql'): string => {
    if (!observacoes.length) return '';

    switch (tipo) {
      case 'limpa1':
        // Mantém lógica original: se um valor só, adiciona ; no final, se múltiplos, junta com ; sem ; final
        return observacoes.length === 1 ? observacoes[0] + ',' : observacoes.join(', ');
      case 'limpa2':
        // SEMPRE ponto e vírgula no final: VALOR; VALOR; VALOR;
        return observacoes.join(', ') + ',';
      case 'sql':
        return observacoes.join(', ');
      default:
        return observacoes.join(', ');
    }
  };

  // Handler para mudança nas observações
  const handleObservacaoChange = (value: string, checked: boolean) => {
    let newObservacoes: string[];

    if (checked) {
      newObservacoes = [...selectedObservacoes, value];
    } else {
      newObservacoes = selectedObservacoes.filter(obs => obs !== value);
    }

    setSelectedObservacoes(newObservacoes);

    // Atualizar o campo do formulário com formato SQL (vírgulas sem espaço final)
    const sqlFormatted = newObservacoes.join(', '); // SQL: VALOR, VALOR, VALOR
    form.setValue('obs', sqlFormatted);
  };

  // Get current admin info
  const storedAdmin = localStorage.getItem('admin');
  const currentAdmin = storedAdmin ? JSON.parse(storedAdmin) : null;

  // Show loading indicator when editing and data is being fetched
  if (editingData && isLoadingCnh) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center space-y-4">
          <div className="w-16 h-16 border-4 border-blue-200 dark:border-blue-800 border-t-blue-600 dark:border-t-blue-400 rounded-full animate-spin mx-auto"></div>
          <h2 className="text-xl font-semibold text-gray-700 dark:text-gray-300">
            Carregando dados da CNH...
          </h2>
          <p className="text-gray-500 dark:text-gray-400">
            Aguarde enquanto buscamos os dados para edição
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="relative min-h-screen bg-gradient-to-br from-blue-50 via-white to-green-50">
        <div className="absolute inset-0 bg-grid-pattern opacity-[0.02]"></div>
        <div className="relative">
          <div className="container mx-auto px-4 py-8 max-w-4xl">
            {/* Header com identificação do editor */}
            <div className="text-center mb-8">
              {editingData && currentAdmin && (
                <div className="mt-4 p-3 bg-blue-50 border border-blue-200 rounded-lg inline-block">
                  <p className="text-sm text-blue-700">
                    👤 <strong>Editando como:</strong> {currentAdmin.nome} (ID: {currentAdmin.id})
                  </p>
                </div>
              )}
            </div>

            <Form {...form}>
              <form onSubmit={form.handleSubmit((data) => {
                if (editingData) {
                  updateMutation.mutate(data);
                } else {
                  submitMutation.mutate(data);
                }
              })} className="space-y-8">
        {/* Access CNH Section */}
        <Card className="animate-fade-in bg-gradient-to-r from-blue-50 to-indigo-50 border-blue-200">
          <CardHeader>
            <CardTitle className="flex items-center gap-3 text-blue-700">
              <div className="bg-blue-100 p-3 rounded-lg">
                <IdCard className="text-blue-600 w-5 h-5" />
              </div>
              
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="cpf"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>CPF <span className="text-destructive">*</span></FormLabel>
                    <FormControl>
                      <Input
                        {...field}
                        placeholder="000.000.000-00"
                        disabled={!!editingData} // CPF não pode ser editado
                        onChange={(e) => {
                          const formatted = formatCpf(e.target.value);
                          field.onChange(formatted);
                        }}
                        maxLength={14}
                        className={editingData ? "bg-gray-100" : ""}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />


            </div>
          </CardContent>
        </Card>

        <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-8">
          {/* Personal Data Section */}
          <Card className="animate-fade-in hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1">
            <CardHeader>
              <CardTitle className="flex items-center gap-3">
                <div className="bg-primary/10 p-3 rounded-lg">
                  <User className="text-primary w-5 h-5" />
                </div>
                Seção 1
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <FormField
                control={form.control}
                name="nome"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Nome Completo <span className="text-destructive">*</span></FormLabel>
                    <FormControl>
                      <Input 
                        {...field} 
                        placeholder="Ex: PEDRO DA SILVA GOMES"
                        onChange={(e) => {
                          let value = e.target.value.toUpperCase();
                          // Mantém letras com acentos e espaços
                          value = value.replace(/[^A-ZÁÀÂÃÇÉÊÍÓÔÕÚÜ\s]/g, '');
                          field.onChange(value);
                        }}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />



              <div className="grid grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="uf"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>UF <span className="text-destructive">*</span></FormLabel>
                      <Select onValueChange={field.onChange} value={field.value}>
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Selecione" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {BRAZILIAN_STATES.map((state) => (
                            <SelectItem key={state.value} value={state.value}>
                              {state.label}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="sexo"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Gênero <span className="text-destructive">*</span></FormLabel>
                      <Select onValueChange={field.onChange} value={field.value}>
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Selecione" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="M">Masculino</SelectItem>
                          <SelectItem value="F">Feminino</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <FormField
                control={form.control}
                name="nacionalidade"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Nacionalidade <span className="text-destructive">*</span></FormLabel>
                    <Select onValueChange={field.onChange} value={field.value}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Selecione" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="brasileiro">Brasileiro</SelectItem>
                        <SelectItem value="estrangeiro">Estrangeiro</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="dataNascimento"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Data de Nascimento / Local <span className="text-destructive">*</span></FormLabel>
                    <FormControl>
                      <Input 
                        {...field} 
                        placeholder="EX: 12/02/2000, RIO DE JANEIRO, RJ"
                        type="text"
                        onChange={(e) => {
                          let value = e.target.value;

                          // Primeiro aplicar máscara de data automaticamente nos primeiros 10 caracteres
                          let dateSection = value.slice(0, 10);
                          let locationSection = value.slice(10);

                          // Formatar apenas a parte da data (DD/MM/AAAA)
                          let dateOnly = dateSection.replace(/\D/g, '');
                          if (dateOnly.length >= 2) dateOnly = dateOnly.slice(0,2) + '/' + dateOnly.slice(2);
                          if (dateOnly.length >= 5) dateOnly = dateOnly.slice(0,5) + '/' + dateOnly.slice(5,9);

                          // Combinar data formatada + resto do texto (local)
                          let fullValue = dateOnly + locationSection.toUpperCase();

                          // Permitir números, letras maiúsculas com acentos, espaços, vírgulas e barras
                          fullValue = fullValue.replace(/[^A-ZÁÀÂÃÇÉÊÍÓÔÕÚÜ0-9\s,\/]/g, '');

                          field.onChange(fullValue);
                        }}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {/* Upload de Foto */}
              <div className="space-y-2">
                <FormLabel>Foto de Perfil</FormLabel>

                {/* Mostrar foto atual quando editando */}
                {editingData && fullCnhData?.foto && !selectedPhoto && (
                  <div className="mb-4 p-4 border rounded-lg bg-blue-50">
                    <p className="text-sm text-blue-700 mb-2">📷 Foto atual:</p>
                    <img 
                      src={`/${fullCnhData.foto}`} 
                      alt="Foto atual da CNH" 
                      className="max-w-[120px] max-h-[120px] object-cover rounded border"
                    />
                    <p className="text-xs text-blue-600 mt-1">Deixe vazio para manter esta foto</p>
                  </div>
                )}

                <div className="border-2 border-dashed border-gray-300 rounded-lg p-4 bg-gray-50">
                  <div className="text-center">
                    <svg className="mx-auto h-12 w-12 text-gray-400" stroke="currentColor" fill="none" viewBox="0 0 48 48">
                      <path d="M28 8H12a4 4 0 00-4 4v20m32-12v8m0 0v8a4 4 0 01-4 4H12a4 4 0 01-4-4v-4m32-4l-3.172-3.172a4 4 0 00-5.656 0L28 28M8 32l9.172-9.172a4 4 0 015.656 0L28 28m0 0l4 4m4-24h8m-4-4v8m-12 4h.02" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                    <div className="mt-4">
                      <label htmlFor="foto-input" className="cursor-pointer">
                        <span className="mt-2 block text-sm font-medium text-gray-900">
                          {editingData ? "Clique para alterar a foto" : "Clique para fazer upload"}
                        </span>
                        <span className="mt-1 block text-xs text-gray-500">
                          PNG, JPG, JPEG até 10MB
                        </span>
                      </label>
                      <input
                        id="foto-input"
                        name="foto"
                        type="file"
                        accept="image/*"
                        className="sr-only"
                        onChange={async (e) => {
                          console.log('=== FILE UPLOAD ===');
                          const file = e.target.files?.[0] || null;
                          console.log('File selected:', file?.name, file?.size);

                          if (file) {
                            setSelectedPhoto(file);

                            // Pre-upload to backend immediately
                            const formData = new FormData();
                            formData.append('foto', file);
                            formData.append('cpf', form.getValues('cpf') || 'temp');

                            try {
                              const response = await fetch('/api/upload-photo', {
                                method: 'POST',
                                credentials: 'include',
                                body: formData,
                              });

                              if (response.ok) {
                                const result = await response.json();
                                console.log('✓ Photo pre-uploaded successfully:', result.path);
                                toast({
                                  title: "Foto carregada com sucesso!",
                                  description: `Arquivo salvo: ${result.filename}`,
                                });
                              } else {
                                const errorText = await response.text();
                                console.log('✗ Photo pre-upload failed:', errorText);
                                toast({
                                  title: "Deu erro ao subir a foto, veja se está em PNG ou se já preencheu o CPF antes..",
                                  description: response.status === 401 ? "Sessão expirada, faça login novamente" : "Falha ao enviar foto. Tente novamente.",
                                  variant: "destructive",
                                });
                              }
                            } catch (error) {
                              console.log('✗ Photo pre-upload error:', error);
                              toast({
                                title: "Erro de conexão",
                                description: "Verifique sua conexão e tente novamente.",
                                variant: "destructive",
                              });
                            }
                          } else {
                            setSelectedPhoto(null);
                          }
                          // Trigger form validation update
                          setTimeout(() => form.trigger(), 100);
                        }}
                      />
                    </div>
                  </div>
                </div>
                {selectedPhoto && (
                  <div className="mt-2 p-2 bg-green-50 border border-green-200 rounded">
                    <p className="text-sm text-green-700">
                      ✓ {selectedPhoto.name} ({Math.round(selectedPhoto.size / 1024)}KB)
                    </p>
                  </div>
                )}
              </div>

              {/* Upload de Assinatura */}
              <div className="space-y-2">
                <FormLabel>Assinatura Digital</FormLabel>

                {/* Mostrar assinatura atual quando editando */}
                {editingData && fullCnhData?.cpf && !selectedSignature && (
                  <div className="mb-4 p-4 border rounded-lg bg-green-50">
                    <p className="text-sm text-green-700 mb-2">✍️ Assinatura atual:</p>
                    <img 
                      src={`/uploads/${fullCnhData.cpf.replace(/[^\d]/g, '')}assinatura.png`} 
                      alt="Assinatura atual da CNH" 
                      className="max-w-[200px] max-h-[80px] object-contain rounded border bg-white p-2"
                      onError={(e) => {
                        // Se não conseguir carregar a imagem, mostrar texto
                        e.currentTarget.style.display = 'none';
                        const textDiv = document.createElement('div');
                        textDiv.innerHTML = `<span class="text-sm font-mono bg-gray-100 px-2 py-1 rounded">Criada por: Admin #${fullCnhData.adminId || 'Sistema'}</span>`;
                        e.currentTarget.parentNode?.appendChild(textDiv);
                      }}
                    />
                    <p className="text-xs text-green-600 mt-1">Deixe vazio para manter assinatura atual</p>
                  </div>
                )}

                <div className="border-2 border-dashed border-gray-300 rounded-lg p-4 bg-gray-50">
                  <div className="text-center">
                    <svg className="mx-auto h-12 w-12 text-gray-400" stroke="currentColor" fill="none" viewBox="0 0 48 48">
                      <path d="M8 14s0-2 2-2h28s2 0 2 2v22s0 2-2 2H10s-2 0-2-2V14z" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                      <path d="M15 22l3 3 6-6" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                    <div className="mt-4">
                      <label htmlFor="assinatura-input" className="cursor-pointer">
                        <span className="mt-2 block text-sm font-medium text-gray-900">
                          {editingData ? "Clique para alterar a assinatura" : "Clique para fazer upload"}
                        </span>
                        <span className="mt-1 block text-xs text-gray-500">
                          PNG, JPG, JPEG até 10MB
                        </span>
                      </label>
                      <input
                        id="assinatura-input"
                        name="assinatura"
                        type="file"
                        accept="image/*"
                        className="sr-only"
                        onChange={async (e) => {
                          console.log('=== SIGNATURE UPLOAD ===');
                          const file = e.target.files?.[0] || null;
                          console.log('Signature file selected:', file?.name, file?.size);

                          if (file) {
                            setSelectedSignature(file);

                            // Pre-upload signature to backend immediately
                            const formData = new FormData();
                            formData.append('assinatura', file);
                            formData.append('cpf', form.getValues('cpf') || 'temp');

                            try {
                              console.log('=== VERIFICANDO TOKEN ANTES DO UPLOAD ===');
                              const rawData = localStorage.getItem('admin');
                              console.log('Raw localStorage data:', rawData);

                              if (rawData) {
                                const parsed = JSON.parse(rawData);
                                console.log('Parsed admin data:', parsed);
                                console.log('Direct sessionToken from localStorage:', parsed.sessionToken);
                              }

                              // Remove token from header - use cookies instead
                              const response = await fetch('/api/upload-signature', {
                                method: 'POST',
                                credentials: 'include', // Include cookies
                                body: formData,
                              });

                              if (response.ok) {
                                const result = await response.json();
                                console.log('✓ Signature pre-uploaded successfully:', result.path);
                                toast({
                                  title: "Assinatura carregada com sucesso!",
                                  description: `Arquivo salvo: ${result.filename}`,
                                });
                              } else {
                                const errorText = await response.text();
                                console.log('✗ Signature pre-upload failed:', errorText);
                                toast({
                                  title: "Erro ao subir assinatura, veja se está em PNG a assinatura ou se inseriu o CPF no campo..",
                                  description: response.status === 401 ? "Sessão expirada, faça login novamente" : "Falha ao enviar assinatura. Tente novamente.",
                                  variant: "destructive",
                                });
                              }
                            } catch (error) {
                              console.log('✗ Signature pre-upload error:', error);
                              toast({
                                title: "Erro de conexão",
                                description: "Verifique sua conexão e tente novamente.",
                                variant: "destructive",
                              });
                            }
                          } else {
                            setSelectedSignature(null);
                          }
                          // Trigger form validation update
                          setTimeout(() => form.trigger(), 100);
                        }}
                      />
                    </div>
                  </div>
                </div>
                {selectedSignature && (
                  <div className="mt-2 p-2 bg-blue-50 border border-blue-200 rounded">
                    <p className="text-sm text-blue-700">
                      ✓ {selectedSignature.name} ({Math.round(selectedSignature.size / 1024)}KB)
                    </p>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>

          {/* CNH Data Section */}
          <Card className="animate-fade-in-delay-1 hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1">
            <CardHeader>
              <CardTitle className="flex items-center gap-3">
                <div className="bg-accent/10 p-3 rounded-lg">
                  <IdCard className="text-accent w-5 h-5" />
                </div>
                Seção 2
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <FormField
                control={form.control}
                name="numeroRegistro"
                render={({ field }) => (
                  <FormItem>
                    <div className="flex items-center gap-2">
                      <FormLabel>REGISTRO DA CNH <span className="text-xs text-gray-500 font-normal">(11 DÍGITOS)</span> <span className="text-destructive">*</span></FormLabel>
                      <TooltipProvider>
                        <Tooltip>
                          <TooltipTrigger asChild>
                            <span className="text-blue-500 cursor-help font-bold">Onde fica?</span>
                          </TooltipTrigger>
                          <TooltipContent side="top" className="max-w-sm">
                            <div className="space-y-3">
                              <p className="font-medium">Número de Registro da CNH:</p>
                              <p className="text-sm">É o número que aparece no campo "5 Nº REGISTRO" da CNH, destacado em vermelho na imagem:</p>
                              <div className="flex justify-center">
                                <img 
                                  src="/images/registro_exemplo.png" 
                                  alt="Exemplo do número de registro da CNH" 
                                  className="max-w-[250px] max-h-[200px] object-contain border rounded"
                                />
                              </div>
                              <p className="text-xs text-gray-600">Exemplo: "00397731618" - É um número único de identificação da CNH.</p>
                            </div>
                          </TooltipContent>
                        </Tooltip>
                      </TooltipProvider>
                    </div>
                    <FormControl>
                      <div className="flex gap-2">
                        <Input 
                          {...field} 
                          placeholder="00397731618" 
                          maxLength={11}
                          onChange={(e) => {
                            let value = e.target.value.replace(/[^0-9]/g, ''); // Apenas números
                            field.onChange(value);
                          }}
                        />
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={handleGenerateRegistro}
                          className="flex items-center gap-1 px-3"
                        >
                          <Shuffle className="w-4 h-4" />
                          Gerar
                        </Button>
                      </div>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <div className="grid grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="categoria"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Categoria da CNH <span className="text-destructive">*</span></FormLabel>
                      <FormControl>
                        <Select onValueChange={field.onChange} value={field.value}>
                          <SelectTrigger>
                            <SelectValue placeholder="Selecione a categoria" />
                          </SelectTrigger>
                          <SelectContent>
                            {CNH_CATEGORIES.map((category) => (
                              <SelectItem key={category.value} value={category.value}>
                                {category.label}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

              {/* ⭐⭐ ADICIONE AQUI O NOVO CAMPO CNH DEFINITIVA ⭐⭐ */}
              <FormField
                control={form.control}
                name="cnhDefinitiva"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>CNH Definitiva? <span className="text-destructive">*</span></FormLabel>
                    <Select onValueChange={field.onChange} value={field.value}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Selecione" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="sim">Sim</SelectItem>
                        <SelectItem value="nao">Não</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />

                <FormField
                  control={form.control}
                  name="hab"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Data de 1ª Habilitação <span className="text-destructive">*</span></FormLabel>
                      <FormControl>
                        <Input 
                          {...field} 
                          type="text"
                          placeholder="DD/MM/AAAA"
                          onChange={(e) => {
                            // Formatar data DD/MM/AAAA
                            let value = e.target.value.replace(/\D/g, '');
                            if (value.length >= 2) value = value.slice(0,2) + '/' + value.slice(2);
                            if (value.length >= 5) value = value.slice(0,5) + '/' + value.slice(5,9);
                            field.onChange(value);
                          }}
                          maxLength={10}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="dataEmissao"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Data de Emissão <span className="text-destructive">*</span></FormLabel>
                      <FormControl>
                        <Input 
                          {...field} 
                          type="text"
                          placeholder="DD/MM/AAAA"
                          onChange={(e) => {
                            // Formatar data DD/MM/AAAA
                            let value = e.target.value.replace(/\D/g, '');
                            if (value.length >= 2) value = value.slice(0,2) + '/' + value.slice(2);
                            if (value.length >= 5) value = value.slice(0,5) + '/' + value.slice(5,9);
                            field.onChange(value);
                          }}
                          maxLength={10}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="dataValidade"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Data de Validade <span className="text-destructive">*</span></FormLabel>
                      <FormControl>
                        <Input 
                          {...field} 
                          type="text"
                          placeholder="DD/MM/AAAA"
                          onChange={(e) => {
                            // Formatar data DD/MM/AAAA
                            let value = e.target.value.replace(/\D/g, '');
                            if (value.length >= 2) value = value.slice(0,2) + '/' + value.slice(2);
                            if (value.length >= 5) value = value.slice(0,5) + '/' + value.slice(5,9);
                            field.onChange(value);
                          }}
                          maxLength={10}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <FormField
                control={form.control}
                name="localEmissao"
                render={({ field }) => (
                  <FormItem>
                    <div className="flex items-center gap-2">
                      <FormLabel>Cidade / Estado da CNH <span className="text-destructive">*</span></FormLabel>
                      <TooltipProvider>
                        <Tooltip>
                          <TooltipTrigger asChild>
                            <span className="text-blue-500 cursor-help font-bold">Onde fica?</span>
                          </TooltipTrigger>
                          <TooltipContent side="top" className="max-w-sm">
                            <div className="space-y-3">
                              <p className="font-medium">Local de Emissão da CNH:</p>
                              <p className="text-sm">É a cidade e estado onde a CNH foi emitida, que aparece no campo "LOCAL" da CNH:</p>
                              <div className="flex justify-center">
                                <img 
                                  src="/images/local_emissao_exemplo.png" 
                                  alt="Exemplo do local de emissão na CNH" 
                                  className="max-w-[200px] max-h-[120px] object-contain border rounded"
                                />
                              </div>
                              <p className="text-xs text-gray-600">Exemplo: "FLORIANÓPOLIS, SC" - Digite a cidade e sigla do estado separados por vírgula.</p>
                            </div>
                          </TooltipContent>
                        </Tooltip>
                      </TooltipProvider>
                    </div>
                    <FormControl>
                      <Input 
                        {...field} 
                        placeholder="RIO DE JANEIRO, RJ"
                        onChange={(e) => {
                          // Números, letras maiúsculas com acentos, espaços, vírgulas e barras
                          let value = e.target.value.toUpperCase();
                          value = value.replace(/[^A-ZÁÀÂÃÇÉÊÍÓÔÕÚÜ0-9\s,\/]/g, '');
                          field.onChange(value);
                        }}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="estadoExtenso"
                render={({ field }) => (
                  <FormItem>
                    <div className="flex items-center gap-2">
                      <FormLabel>Estado por Extenso <span className="text-destructive">*</span></FormLabel>
                      <TooltipProvider>
                        <Tooltip>
                          <TooltipTrigger asChild>
                            <span className="text-blue-500 cursor-help font-bold">Onde fica?</span>
                          </TooltipTrigger>
                          <TooltipContent side="top" className="max-w-lg">
                            <div className="space-y-3">
                              <p className="font-medium">Estado por Extenso:</p>
                              <p className="text-sm">É o nome completo do estado que aparece na parte inferior da CNH, conforme destacado na imagem:</p>
                              <div className="flex justify-center">
                                <img 
                                  src="/images/estado_extenso_melhor.png" 
                                  alt="Exemplo do estado por extenso na CNH" 
                                  className="max-w-[300px] max-h-[200px] object-contain border rounded"
                                />
                              </div>
                              <p className="text-xs text-gray-600">Exemplo: "SANTA CATARINA" - Digite o nome completo do estado em maiúsculas.</p>
                            </div>
                          </TooltipContent>
                        </Tooltip>
                      </TooltipProvider>
                    </div>
                    <FormControl>
                      <Input 
                        {...field} 
                        placeholder="Ex: MINAS GERAIS"
                        onChange={(e) => {
                          // Letras maiúsculas com acentos e espaços
                          let value = e.target.value.toUpperCase();
                          value = value.replace(/[^A-ZÁÀÂÃÇÉÊÍÓÔÕÚÜ\s]/g, '');
                          field.onChange(value);
                        }}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="matrizFinal"
                render={({ field }) => (
                  <FormItem>
                    <div className="flex items-center gap-2">
                      <FormLabel>Zona de Leitura Óptica <span className="text-destructive">*</span></FormLabel>
                      <TooltipProvider>
                        <Tooltip>
                          <TooltipTrigger asChild>
                            <span className="text-blue-500 cursor-help font-bold">Onde fica?</span>
                          </TooltipTrigger>
                          <TooltipContent side="top" className="max-w-lg">
                            <div className="space-y-3">
                              <p className="font-medium">Matriz Final (MRZ):</p>
                              <p className="text-sm">MRZ (Machine Readable Zone) é o código que aparece na parte inferior da CNH, com três linhas de texto codificado:</p>
                              <div className="flex justify-center">
                                <img 
                                  src="/images/matriz_final_exemplo.png" 
                                  alt="Exemplo da Matriz Final MRZ na CNH" 
                                  className="max-w-[350px] max-h-[250px] object-contain border rounded"
                                />
                              </div>
                              <p className="text-xs text-gray-600">Exemplo: "NOME&lt;&lt;DO&lt;&lt;CLIENTE&lt;&lt;AQUI&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;" - Use &lt;&lt; para separar partes do nome.</p>
                            </div>
                          </TooltipContent>
                        </Tooltip>
                      </TooltipProvider>
                    </div>
                    <FormControl>
                      <Input 
                        {...field} 
                        placeholder="FELIPE<<DA<<SILVA<<<<<<<" 
                        onChange={(e) => {
                          let value = e.target.value.toUpperCase();
                          // Remove números, mantém apenas letras, espaços e símbolos MRZ (<)
                          value = value.replace(/[^A-ZÁÀÂÃÇÉÊÍÓÔÕÚÜ\s<]/g, '');
                          field.onChange(value);
                        }}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="docIdentidade"
                render={({ field }) => (
                  <FormItem>
                    <div className="flex items-center gap-2">
                      <FormLabel>RG <span className="text-destructive">*</span></FormLabel>
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={handleGenerateRG}
                        className="bg-green-50 hover:bg-green-100 text-green-700 border-green-200"
                      >
                        <Shuffle className="w-4 h-4 mr-1" />
                        Gerar
                      </Button>
                    </div>
                    <FormControl>
                      <Input 
                        {...field} 
                        placeholder="Ex: 3674826 SSP AL"
                        onChange={(e) => {
                          // Apenas números e letras maiúsculas
                          let value = e.target.value.toUpperCase();
                          value = value.replace(/[^A-Z0-9\s]/g, '');
                          field.onChange(value);
                        }}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="codigo_seguranca"
                render={({ field }) => (
                  <FormItem>
                    <div className="flex items-center gap-2">
                      <FormLabel>CÓDIGO DE SEGURANÇA <span className="text-destructive">*</span></FormLabel>
                      <TooltipProvider>
                        <Tooltip>
                          <TooltipTrigger asChild>
                            <span className="text-blue-500 cursor-help font-bold">Onde fica?</span>
                          </TooltipTrigger>
                          <TooltipContent side="top" className="max-w-sm">
                            <div className="space-y-3">
                              <p className="font-medium">Código de Segurança:</p>
                              <p className="text-sm">É o código numérico que aparece na lateral direita da CNH, destacado com bordas na imagem:</p>
                              <div className="flex justify-center">
                                <img 
                                  src="/images/codigo_seguranca_exemplo.png" 
                                  alt="Exemplo do código de segurança na CNH" 
                                  className="max-w-[200px] max-h-[150px] object-contain border rounded"
                                />
                              </div>
                              <p className="text-xs text-gray-600">Exemplo: "96972197651" - Número de segurança digital da CNH.</p>
                            </div>
                          </TooltipContent>
                        </Tooltip>
                      </TooltipProvider>
                    </div>
                    <FormControl>
                      <div className="flex gap-2">
                        <Input 
                          {...field} 
                          placeholder="Ex: 96972197651" 
                          maxLength={11}
                          onChange={(e) => {
                            let value = e.target.value.replace(/[^0-9]/g, ''); // Apenas números
                            field.onChange(value);
                          }}
                        />
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={handleGenerateCodigoSeguranca}
                          className="flex items-center gap-1 px-3"
                        >
                          <Shuffle className="w-4 h-4" />
                          Gerar
                        </Button>
                      </div>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="renach"
                render={({ field }) => (
                  <FormItem>
                    <div className="flex items-center gap-2">
                      <FormLabel>RENACH <span className="text-destructive">*</span></FormLabel>
                      <TooltipProvider>
                        <Tooltip>
                          <TooltipTrigger asChild>
                            <span className="text-blue-500 cursor-help font-bold">Onde fica?</span>
                          </TooltipTrigger>
                          <TooltipContent side="top" className="max-w-sm">
                            <div className="space-y-3">
                              <p className="font-medium">RENACH:</p>
                              <p className="text-sm">É o código RENACH que aparece na lateral direita da CNH, destacado com bordas na imagem:</p>
                              <div className="flex justify-center">
                                <img 
                                  src="/images/renach_exemplo.png" 
                                  alt="Exemplo do código RENACH na CNH" 
                                  className="max-w-[200px] max-h-[150px] object-contain border rounded"
                                />
                              </div>
                              <p className="text-xs text-gray-600">Exemplo: "SC975697214" - Código de identificação do RENACH.</p>
                            </div>
                          </TooltipContent>
                        </Tooltip>
                      </TooltipProvider>
                    </div>
                    <FormControl>
                      <div className="flex gap-2">
                        <Input 
                          {...field} 
                          placeholder="Ex: SC975697214" 
                          maxLength={11}
                          onChange={(e) => {
                            let value = e.target.value.toUpperCase();
                            // Remove caracteres não alfanuméricos
                            value = value.replace(/[^A-Z0-9]/g, '');
                            // Garante que os primeiros 2 caracteres sejam letras e o resto números
                            if (value.length > 2) {
                              const letters = value.slice(0, 2).replace(/[^A-Z]/g, '');
                              const numbers = value.slice(2).replace(/[^0-9]/g, '');
                              value = letters + numbers;
                            }
                            field.onChange(value);
                          }}
                        />
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={handleGenerateRenach}
                          className="flex items-center gap-1 px-3"
                        >
                          <Shuffle className="w-4 h-4" />
                          Gerar
                        </Button>
                      </div>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </CardContent>
          </Card>

          {/* Family Data Section */}
          <Card className="animate-fade-in-delay-2 hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1">
            <CardHeader>
              <CardTitle className="flex items-center gap-3">
                <div className="bg-secondary/10 p-3 rounded-lg">
                  <Users className="text-secondary w-5 h-5" />
                </div>
Seção 3
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <FormField
                control={form.control}
                name="espelho"
                render={({ field }) => (
                  <FormItem>
                    <div className="flex items-center gap-2">
                      <FormLabel>Nº do espelho da CNH <span className="text-destructive">*</span></FormLabel>
                      <TooltipProvider>
                        <Tooltip>
                          <TooltipTrigger asChild>
                            <span className="text-blue-500 cursor-help font-bold">Onde fica?</span>
                          </TooltipTrigger>
                          <TooltipContent side="top" className="max-w-sm">
                            <div className="space-y-3">
                              <p className="font-medium">Número do espelho da CNH:</p>
                              <p className="text-sm">É o número que aparece verticalmente na lateral esquerda da CNH, conforme mostrado na imagem:</p>
                              <div className="flex justify-center">
                                <img 
                                  src="/images/espelho_exemplo.png" 
                                  alt="Exemplo do número do espelho da CNH" 
                                  className="max-w-[200px] max-h-[150px] object-contain border rounded"
                                />
                              </div>
                              <p className="text-xs text-gray-600">Normalmente é um número de 8 dígitos.</p>
                            </div>
                          </TooltipContent>
                        </Tooltip>
                      </TooltipProvider>
                    </div>
                    <FormControl>
                      <div className="flex gap-2">
                        <Input 
                          {...field} 
                          placeholder="32131277" 
                          maxLength={10}
                          onChange={(e) => {
                            let value = e.target.value.replace(/[^0-9]/g, '');
                            field.onChange(value);
                          }}
                        />
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={handleGenerateEspelho}
                          className="flex items-center gap-1 px-3"
                        >
                          <Shuffle className="w-4 h-4" />
                          Gerar
                        </Button>
                      </div>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="obs"
                render={({ field }) => (
                  <FormItem>
                    <div className="flex items-center gap-2">
                      <FormLabel className="text-gray-900 dark:text-gray-100 font-medium">Observações</FormLabel>
                      <TooltipProvider>
                        <Tooltip>
                          <TooltipTrigger asChild>
                            <span className="text-blue-500 cursor-help font-bold">Onde fica?</span>
                          </TooltipTrigger>
                          <TooltipContent side="top" className="max-w-sm">
                            <div className="space-y-3">
                              <p className="font-medium">Campo Observações:</p>
                              <p className="text-sm">Este campo contém informações sobre as restrições da CNH, como mostrado na imagem:</p>
                              <div className="flex justify-center">
                                <img 
                                  src="/images/observacoes_exemplo.png" 
                                  alt="Exemplo do campo observações da CNH" 
                                  className="max-w-[200px] max-h-[150px] object-contain border rounded"
                                />
                              </div>
                              <p className="text-xs text-gray-600">Exemplo: "EAR" (Exerce Atividade Remunerada), "A" (Óculos ou lentes), etc.</p>
                            </div>
                          </TooltipContent>
                        </Tooltip>
                      </TooltipProvider>
                    </div>
                    <FormControl>
                      <div className="space-y-3">
                        <div className="grid grid-cols-2 gap-3">
                          {CNH_OBSERVACOES.map((obs) => (
                            <div key={obs.value} className="flex items-center space-x-2">
                              <input
                                type="checkbox"
                                id={`obs-${obs.value}`}
                                checked={selectedObservacoes.includes(obs.value)}
                                onChange={(e) => handleObservacaoChange(obs.value, e.target.checked)}
                                className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 dark:border-gray-600 dark:bg-gray-700 rounded"
                              />
                              <label
                                htmlFor={`obs-${obs.value}`}
                                className="text-sm font-medium text-gray-900 dark:text-gray-100 cursor-pointer"
                              >
                                {obs.label}
                              </label>
                            </div>
                          ))}
                        </div>
                        <Input
                          {...field}
                          placeholder="Selecionadas aparecem aqui automaticamente"
                          readOnly
                          className="bg-gray-50 dark:bg-gray-700 dark:text-gray-100"
                        />
                      </div>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="pai"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-gray-900 dark:text-gray-100 font-medium">Nome Pai</FormLabel>
                    <FormControl>
                      <Input 
                        {...field} 
                        placeholder="Ex: PEDRO DA SILVA GOMES"
                        onChange={(e) => {
                          let value = e.target.value.toUpperCase();
                          // Mantém letras com acentos e espaços
                          value = value.replace(/[^A-ZÁÀÂÃÇÉÊÍÓÔÕÚÜ\s]/g, '');
                          field.onChange(value);
                        }}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="mae"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-gray-900 dark:text-gray-100 font-medium">Nome Mãe</FormLabel>
                    <FormControl>
                      <Input 
                        {...field} 
                        placeholder="Ex: MARIA DA SILVA GOMES"
                        onChange={(e) => {
                          let value = e.target.value.toUpperCase();
                          // Mantém letras com acentos e espaços
                          value = value.replace(/[^A-ZÁÀÂÃÇÉÊÍÓÔÕÚÜ\s]/g, '');
                          field.onChange(value);
                        }}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />


            </CardContent>
          </Card>
        </div>

        {/* Form Actions */}
        <Card>
          <CardContent className="pt-6">
            {editingData ? (
              // Modo de edição
              <div className="flex justify-center gap-4">
                <Button
                  type="button"
                  variant="outline"
                  onClick={onCancel}
                >
                  Cancelar
                </Button>
                <Button
                  type="submit"
                  disabled={updateMutation.isPending || isLoadingCnh}
                  className="bg-green-600 hover:bg-green-700 text-white"
                >
                  {updateMutation.isPending ? "Salvando..." : "Salvar Alterações"}
                </Button>
              </div>
            ) : (
              // Modo de criação
              <div className="flex justify-center">
                <Button
                  type="button"
                  variant="outline"
                  onClick={handlePreview}
                  disabled={!isFormValid || fontStatus === 'loading'}
                  className="bg-accent hover:bg-accent/90 text-white border-accent disabled:bg-gray-400 disabled:text-gray-200 disabled:border-gray-400"
                  title={!isFormValid ? "Preencha todos os campos obrigatórios e selecione uma foto" : "Gerar Preview"}
                >
                  <Eye className="w-4 h-4 mr-2" />
                  {fontStatus === 'loading' ? "Carregando fonte..." : "Ver Preview (sem salvar)"}
                </Button>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Fonte Asul sempre carregada automaticamente */}
              </form>
            </Form>
          </div>
        </div>
      </div>
    </div>
  );
}
