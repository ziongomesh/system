import { z } from "zod";

// Schema principal para criação
export const cnhFormSchema = z.object({
  cpf: z.string()
    .min(14, "CPF deve ter 11 dígitos")
    .regex(/^\d{3}\.\d{3}\.\d{3}-\d{2}$/, "Formato de CPF inválido"),
  nome: z.string().min(2, "Nome deve ter pelo menos 2 caracteres"),
  uf: z.string().min(2, "UF é obrigatório"),
  sexo: z.enum(["M", "F"], { required_error: "Sexo é obrigatório" }),
  nacionalidade: z.string().min(1, "Nacionalidade é obrigatória"),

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
    .regex(/^\d{2}\/\d{2}\/\d{4},\s*[A-ZÀ-Ÿ\s]+,\s*[A-Z]{2}$/, "Formato deve ser: DD/MM/AAAA, CIDADE, UF (ex: 01/02/2000, SÃO PAULO, SP)"),
  docIdentidade: z.string()
    .min(1, "RG é obrigatório")
    .regex(/^[A-Z0-9\s]+$/, "RG deve conter apenas números, letras maiúsculas e espaços"),
  pai: z.string().optional(),
  mae: z.string().optional(),
  obs: z.string().optional(),
  hab: z.string()
    .min(1, "Data de 1ª habilitação é obrigatória")
    .regex(/^\d{2}\/\d{2}\/\d{4}$/, "Data deve estar no formato DD/MM/AAAA"),
  codigo_seguranca: z.string().min(1, "Código de segurança é obrigatório"),
  renach: z.string().min(1, "RENACH é obrigatório"),
  espelho: z.string().min(1, "Número do espelho é obrigatório"),
  cnhDefinitiva: z.string().min(1, "CNH definitiva ou provisória é obrigatório"),
  localEmissao: z.string()
    .min(1, "Local de emissão é obrigatório")
    .regex(/^[A-ZÀ-Ÿ0-9\s\/,]+$/, "Deve conter apenas números e letras maiúsculas"),
  numeroRenach: z.string().optional(),
  estadoExtenso: z.string()
    .min(1, "Estado por extenso é obrigatório")
    .regex(/^[A-ZÀ-Ÿ\s]+$/, "Deve conter apenas letras maiúsculas"),
  matrizFinal: z.string().min(1, "Matriz Final (MRZ) é obrigatória"),
});

// Schema específico para edição - apenas nome, data nascimento e matriz final obrigatórios
export const cnhEditSchema = z.object({
  cpf: z.string().optional(),
  nome: z.string().min(2, "Nome deve ter pelo menos 2 caracteres"),
  uf: z.string().optional(),
  sexo: z.string().optional(),
  nacionalidade: z.string().min(1, "Nacionalidade é obrigatória"),
  categoria: z.string().optional(),
  cnhDefinitiva: z.enum(['sim', 'nao']),
  dataValidade: z.string().optional(),
  dataEmissao: z.string().optional(),
  numeroHabilitacao: z.string().optional(),
  numeroRegistro: z.string().optional(),
  nomePai: z.string().optional(),
  nomeMae: z.string().optional(),
  dataNascimento: z.string()
    .min(1, "Data de nascimento é obrigatória")
    .regex(/^\d{2}\/\d{2}\/\d{4},\s*[A-ZÀ-Ÿ\s]+,\s*[A-Z]{2}$/, "Formato deve ser: DD/MM/AAAA, CIDADE, UF (ex: 01/02/2000, SÃO PAULO, SP)"),
  docIdentidade: z.string().optional(),
  pai: z.string().optional(),
  mae: z.string().optional(),
  obs: z.string().optional(),
  hab: z.string().optional(),
  codigo_seguranca: z.string().optional(),
  renach: z.string().optional(),
  espelho: z.string().optional(),
  localEmissao: z.string().optional(),
  numeroRenach: z.string().optional(),
  estadoExtenso: z.string().optional(),
  matrizFinal: z.string().min(1, "Matriz Final (MRZ) é obrigatória"),
});

export type CnhFormData = z.infer<typeof cnhFormSchema> & {
  cnhDefinitiva: 'sim' | 'nao';
};