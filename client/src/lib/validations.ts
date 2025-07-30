import { z } from "zod";

export const cnhFormSchema = z.object({
  cpf: z.string()
    .min(14, "CPF deve ter 11 dígitos")
    .regex(/^\d{3}\.\d{3}\.\d{3}-\d{2}$/, "Formato de CPF inválido"),
  nome: z.string().min(2, "Nome deve ter pelo menos 2 caracteres"),
  uf: z.string().min(2, "UF é obrigatório"),
  sexo: z.enum(["M", "F"], { required_error: "Sexo é obrigatório" }),
  categoria: z.string().min(1, "Categoria é obrigatória"),
  dataValidade: z.string()
    .min(1, "Data de validade é obrigatória")
    .regex(/^\d{2}\/\d{2}\/\d{4}$/, "Data deve estar no formato DD/MM/AAAA"),
  dataEmissao: z.string()
    .min(1, "Data de emissão é obrigatória")
    .regex(/^\d{2}\/\d{2}\/\d{4}$/, "Data deve estar no formato DD/MM/AAAA"),
  numeroHabilitacao: z.string().optional(),
  numeroRegistro: z.string().min(1, "Número de registro é obrigatório"),
  nomePai: z.string().optional(),
  nomeMae: z.string().optional(),
  dataNascimento: z.string()
    .min(1, "Data de nascimento é obrigatória")
    .regex(/^[A-ZÁÀÂÃÉÊÍÓÔÕÚÛÇ0-9\s,\/]+$/, "Deve conter apenas números, letras com acentos, espaços, vírgulas e barras"),
  docIdentidade: z.string()
    .min(1, "RG é obrigatório")
    .regex(/^[A-Z0-9\s\/\.\-]+$/, "RG deve conter apenas números, letras maiúsculas, espaços, pontos, traços e barras"),
  pai: z.string().min(1, "Nome do pai é obrigatório"),
  mae: z.string().min(1, "Nome da mãe é obrigatório"),
  obs: z.string().min(1, "Observações são obrigatórias"),
  hab: z.string()
    .min(1, "Data de 1ª habilitação é obrigatória")
    .regex(/^\d{2}\/\d{2}\/\d{4}$/, "Data deve estar no formato DD/MM/AAAA"),
  codigo_seguranca: z.string().min(1, "Código de segurança é obrigatório"),
  renach: z.string().min(1, "RENACH é obrigatório"),
  espelho: z.string().min(1, "Número do espelho é obrigatório"),
  localEmissao: z.string()
    .min(1, "Local de emissão é obrigatório")
    .regex(/^[A-Z0-9\s\/]+$/, "Deve conter apenas números e letras maiúsculas"),
  numeroRenach: z.string().optional(),
  estadoExtenso: z.string()
    .min(1, "Estado por extenso é obrigatório")
    .regex(/^[A-Z\s]+$/, "Deve conter apenas letras maiúsculas"),
  matrizFinal: z.string().optional(),
});

export type CnhFormData = z.infer<typeof cnhFormSchema>;
