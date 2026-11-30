import { ModalidadeTipo, FaixaGraduacao, GraduacaoJiuJitsu } from '@prisma/client';

export interface ModalidadeVisual {
  label: string;
  badgeBg: string;
  badgeText: string;
  badgeBorder: string;
}

export interface GraduacaoVisual {
  label: string;
  badgeBg: string;
  badgeText: string;
  badgeBorder: string;
  gradient?: string; // Para faixas bicolores/listradas
}

export const MODALIDADES_CONFIG: Record<ModalidadeTipo, ModalidadeVisual> = {
  TAEKWONDO: {
    label: 'Taekwondo',
    badgeBg: 'bg-red-50',
    badgeText: 'text-red-700',
    badgeBorder: 'border-red-200',
  },
  JIU_JITSU: {
    label: 'Jiu Jitsu',
    badgeBg: 'bg-blue-50',
    badgeText: 'text-blue-700',
    badgeBorder: 'border-blue-200',
  },
  BALLET: {
    label: 'Ballet',
    badgeBg: 'bg-pink-50',
    badgeText: 'text-pink-700',
    badgeBorder: 'border-pink-200',
  },
  GINASTICA_ARTISTICA: {
    label: 'Ginástica Artística',
    badgeBg: 'bg-emerald-50',
    badgeText: 'text-emerald-700',
    badgeBorder: 'border-emerald-200',
  },
  BOXE: {
    label: 'Boxe',
    badgeBg: 'bg-amber-50',
    badgeText: 'text-amber-700',
    badgeBorder: 'border-amber-200',
  },
  FUNCIONAL_KIDS: {
    label: 'Funcional Kids',
    badgeBg: 'bg-indigo-50',
    badgeText: 'text-indigo-700',
    badgeBorder: 'border-indigo-200',
  },
  FUNCIONAL_FIGHT: {
    label: 'Funcional Fight',
    badgeBg: 'bg-violet-50',
    badgeText: 'text-violet-700',
    badgeBorder: 'border-violet-200',
  },
};

export const GRADUACOES_TAEKWONDO_CONFIG: Record<FaixaGraduacao, GraduacaoVisual> = {
  BRANCA: { label: 'Branca', badgeBg: 'bg-gray-100', badgeText: 'text-gray-800', badgeBorder: 'border-gray-300' },
  CINZA: { label: 'Cinza', badgeBg: 'bg-slate-200', badgeText: 'text-slate-800', badgeBorder: 'border-slate-400' },
  AMARELA: { label: 'Amarela', badgeBg: 'bg-yellow-100', badgeText: 'text-yellow-800', badgeBorder: 'border-yellow-400' },
  LARANJA: { label: 'Laranja', badgeBg: 'bg-orange-100', badgeText: 'text-orange-800', badgeBorder: 'border-orange-400' },
  VERDE: { label: 'Verde', badgeBg: 'bg-green-100', badgeText: 'text-green-800', badgeBorder: 'border-green-400' },
  ROXA: { label: 'Roxa', badgeBg: 'bg-purple-100', badgeText: 'text-purple-800', badgeBorder: 'border-purple-400' },
  AZUL: { label: 'Azul', badgeBg: 'bg-blue-100', badgeText: 'text-blue-800', badgeBorder: 'border-blue-400' },
  MARROM: { label: 'Marrom', badgeBg: 'bg-amber-100', badgeText: 'text-amber-900', badgeBorder: 'border-amber-700' },
  VERMELHA: { label: 'Vermelha', badgeBg: 'bg-red-100', badgeText: 'text-red-800', badgeBorder: 'border-red-400' },
  VERMELHA_PONTA_PRETA: {
    label: 'Vermelha Ponta Preta',
    badgeBg: 'bg-red-200',
    badgeText: 'text-zinc-950 font-black',
    badgeBorder: 'border-zinc-900',
  },
  PRETA: { label: 'Preta', badgeBg: 'bg-zinc-900', badgeText: 'text-white', badgeBorder: 'border-black' },
};

export const GRADUACOES_JIU_JITSU_CONFIG: Record<GraduacaoJiuJitsu, GraduacaoVisual> = {
  BRANCA: {
    label: 'Branca',
    badgeBg: 'bg-gray-100',
    badgeText: 'text-gray-800',
    badgeBorder: 'border-gray-300',
  },
  CINZA_E_BRANCA: {
    label: 'Cinza e Branca',
    badgeBg: 'bg-gradient-to-r from-slate-300 via-gray-100 to-slate-300',
    badgeText: 'text-slate-900 font-medium',
    badgeBorder: 'border-slate-400',
  },
  CINZA: {
    label: 'Cinza',
    badgeBg: 'bg-slate-200',
    badgeText: 'text-slate-800',
    badgeBorder: 'border-slate-400',
  },
  CINZA_E_PRETA: {
    label: 'Cinza e Preta',
    badgeBg: 'bg-gradient-to-r from-slate-400 via-zinc-800 to-slate-400',
    badgeText: 'text-white font-medium',
    badgeBorder: 'border-zinc-700',
  },
  AMARELA_E_BRANCA: {
    label: 'Amarela e Branca',
    badgeBg: 'bg-gradient-to-r from-yellow-200 via-white to-yellow-200',
    badgeText: 'text-yellow-900 font-medium',
    badgeBorder: 'border-yellow-400',
  },
  AMARELA: {
    label: 'Amarela',
    badgeBg: 'bg-yellow-100',
    badgeText: 'text-yellow-800',
    badgeBorder: 'border-yellow-400',
  },
  AMARELA_E_PRETA: {
    label: 'Amarela e Preta',
    badgeBg: 'bg-gradient-to-r from-yellow-300 via-zinc-800 to-yellow-300',
    badgeText: 'text-zinc-950 font-bold',
    badgeBorder: 'border-zinc-800',
  },
  LARANJA_E_BRANCA: {
    label: 'Laranja e Branca',
    badgeBg: 'bg-gradient-to-r from-orange-200 via-white to-orange-200',
    badgeText: 'text-orange-900 font-medium',
    badgeBorder: 'border-orange-400',
  },
  LARANJA: {
    label: 'Laranja',
    badgeBg: 'bg-orange-100',
    badgeText: 'text-orange-800',
    badgeBorder: 'border-orange-400',
  },
  LARANJA_E_PRETA: {
    label: 'Laranja e Preta',
    badgeBg: 'bg-gradient-to-r from-orange-300 via-zinc-800 to-orange-300',
    badgeText: 'text-zinc-950 font-bold',
    badgeBorder: 'border-zinc-800',
  },
  VERDE_E_BRANCA: {
    label: 'Verde e Branca',
    badgeBg: 'bg-gradient-to-r from-green-200 via-white to-green-200',
    badgeText: 'text-green-900 font-medium',
    badgeBorder: 'border-green-400',
  },
  VERDE: {
    label: 'Verde',
    badgeBg: 'bg-green-100',
    badgeText: 'text-green-800',
    badgeBorder: 'border-green-400',
  },
  VERDE_E_PRETA: {
    label: 'Verde e Preta',
    badgeBg: 'bg-gradient-to-r from-green-300 via-zinc-800 to-green-300',
    badgeText: 'text-zinc-950 font-bold',
    badgeBorder: 'border-zinc-800',
  },
  AZUL: {
    label: 'Azul',
    badgeBg: 'bg-blue-100',
    badgeText: 'text-blue-800',
    badgeBorder: 'border-blue-400',
  },
  ROXA: {
    label: 'Roxa',
    badgeBg: 'bg-purple-100',
    badgeText: 'text-purple-800',
    badgeBorder: 'border-purple-400',
  },
  MARROM: {
    label: 'Marrom',
    badgeBg: 'bg-amber-100',
    badgeText: 'text-amber-900',
    badgeBorder: 'border-amber-700',
  },
  PRETA: {
    label: 'Preta',
    badgeBg: 'bg-zinc-900',
    badgeText: 'text-white',
    badgeBorder: 'border-black',
  },
  VERMELHA_E_PRETA: {
    label: 'Vermelha e Preta',
    badgeBg: 'bg-gradient-to-r from-red-600 via-zinc-900 to-red-600',
    badgeText: 'text-white font-medium',
    badgeBorder: 'border-zinc-900',
  },
  VERMELHA_E_BRANCA: {
    label: 'Vermelha e Branca',
    badgeBg: 'bg-gradient-to-r from-red-600 via-white to-red-600',
    badgeText: 'text-red-950 font-bold',
    badgeBorder: 'border-red-400',
  },
  VERMELHA: {
    label: 'Vermelha',
    badgeBg: 'bg-red-600',
    badgeText: 'text-white',
    badgeBorder: 'border-red-700',
  },
};
