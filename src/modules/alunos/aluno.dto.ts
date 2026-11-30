import { z } from 'zod';

/**
 * DTOs do módulo de Alunos (RULES.md §1.2):
 * - `matricula` única obrigatória;
 * - responsável opcional no payload, mas OBRIGATÓRIO para menores de idade
 *   (regra aplicada na Service Layer).
 * - modalidades: N:N com no mínimo 1 modalidade e regras específicas de graduação.
 */

export const responsavelInputSchema = z.object({
  id: z.string().uuid().optional(),
  nome: z.string().min(3, 'Nome do responsável muito curto.'),
  cpf: z.string().optional(),
  telefone: z
    .string()
    .min(10, 'Telefone inválido (DDD + número).')
    .regex(/^[\d\s()+-]+$/, 'Telefone deve conter apenas dígitos.'),
  parentesco: z.string().default('Responsável Legal'),
});

export type ResponsavelInputDTO = z.infer<typeof responsavelInputSchema>;

export const FAIXAS_GRADUACAO = [
  'BRANCA',
  'CINZA',
  'AMARELA',
  'LARANJA',
  'VERDE',
  'ROXA',
  'AZUL',
  'MARROM',
  'VERMELHA',
  'VERMELHA_PONTA_PRETA',
  'PRETA',
] as const;

export const MODALIDADES_TIPO = [
  'TAEKWONDO',
  'JIU_JITSU',
  'BALLET',
  'GINASTICA_ARTISTICA',
  'BOXE',
  'FUNCIONAL_KIDS',
  'FUNCIONAL_FIGHT',
] as const;

export const GRADUACOES_JIU_JITSU = [
  'BRANCA',
  'CINZA_E_BRANCA',
  'CINZA',
  'CINZA_E_PRETA',
  'AMARELA_E_BRANCA',
  'AMARELA',
  'AMARELA_E_PRETA',
  'LARANJA_E_BRANCA',
  'LARANJA',
  'LARANJA_E_PRETA',
  'VERDE_E_BRANCA',
  'VERDE',
  'VERDE_E_PRETA',
  'AZUL',
  'ROXA',
  'MARROM',
  'PRETA',
  'VERMELHA_E_PRETA',
  'VERMELHA_E_BRANCA',
  'VERMELHA',
] as const;

export const alunoModalidadeItemSchema = z.object({
  modalidade: z.enum(MODALIDADES_TIPO),
  graduacaoTaekwondo: z.enum(FAIXAS_GRADUACAO).nullable().optional(),
  graduacaoJiuJitsu: z.enum(GRADUACOES_JIU_JITSU).nullable().optional(),
});

export type AlunoModalidadeItemDTO = z.infer<typeof alunoModalidadeItemSchema>;

export function validateModalidadesList(modalidades?: AlunoModalidadeItemDTO[]) {
  if (!modalidades || modalidades.length === 0) {
    return false;
  }
  const tipos = new Set<string>();
  for (const item of modalidades) {
    if (tipos.has(item.modalidade)) {
      return false; // duplicata
    }
    tipos.add(item.modalidade);

    if (item.modalidade === 'TAEKWONDO') {
      if (!item.graduacaoTaekwondo || item.graduacaoJiuJitsu != null) {
        return false;
      }
    } else if (item.modalidade === 'JIU_JITSU') {
      if (!item.graduacaoJiuJitsu || item.graduacaoTaekwondo != null) {
        return false;
      }
    } else {
      if (item.graduacaoTaekwondo != null || item.graduacaoJiuJitsu != null) {
        return false;
      }
    }
  }
  return true;
}

export const alunoBaseSchema = z.object({
  matricula: z
    .string({ required_error: 'A matrícula é obrigatória.' })
    .min(3, 'Matrícula muito curta.')
    .max(40),
  nome: z.string({ required_error: 'Informe o nome do aluno.' }).min(3, 'Nome muito curto.'),
  dataNascimento: z.coerce.date({ required_error: 'Informe a data de nascimento.' }),
  sexo: z.enum(['M', 'F']).optional(),
  telefone: z.string().optional(),
  email: z.string().email('E-mail inválido.').optional().or(z.literal('')),
  endereco: z.string().optional(),
  dataUltimoExame: z.coerce.date().optional().nullable(),
  status: z.enum(['ATIVO', 'INATIVO']).default('ATIVO'),
  /** Valor da mensalidade em centavos (Int — nunca float!) */
  valorMensalidadeCents: z.coerce.number().int('Valor deve ser inteiro em centavos.').min(0),
  responsavel: responsavelInputSchema.optional().nullable(),
  idResponsavel: z.string().uuid().optional().nullable(),
  modalidades: z.array(alunoModalidadeItemSchema).min(1, 'Selecione pelo menos uma modalidade.'),
});

export const alunoCreateSchema = alunoBaseSchema.refine(
  (data) => validateModalidadesList(data.modalidades),
  {
    message:
      'Modalidades inválidas: Taekwondo exige graduação de Taekwondo, Jiu-Jitsu exige graduação de Jiu-Jitsu, demais devem ser nulas e não pode haver repetição.',
    path: ['modalidades'],
  }
);

export type AlunoCreateDTO = z.infer<typeof alunoCreateSchema>;

export const alunoUpdateSchema = alunoBaseSchema
  .partial()
  .omit({ matricula: true })
  .refine(
    (data) => {
      if (data.modalidades !== undefined) {
        return validateModalidadesList(data.modalidades);
      }
      return true;
    },
    {
      message:
        'Modalidades inválidas: Taekwondo exige graduação de Taekwondo, Jiu-Jitsu exige graduação de Jiu-Jitsu, demais devem ser nulas e não pode haver repetição.',
      path: ['modalidades'],
    }
  );

export type AlunoUpdateDTO = z.infer<typeof alunoUpdateSchema>;

export const alunoQuerySchema = z.object({
  busca: z.string().optional(), // busca por matrícula ou nome
  status: z.enum(['ATIVO', 'INATIVO']).optional(),
  faixa: z.enum(FAIXAS_GRADUACAO).optional(),
  modalidade: z.enum(MODALIDADES_TIPO).optional(),
});
export type AlunoQueryDTO = z.infer<typeof alunoQuerySchema>;
