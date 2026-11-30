import { prisma } from '@/lib/prisma';

export interface AlunosPorFaixa {
  faixa: string;
  total: number;
}

export class DashboardDAO {
  async getTotalAlunos(): Promise<{ total: number; ativos: number; inativos: number }> {
    const [total, ativos, inativos] = await Promise.all([
      prisma.aluno.count(),
      prisma.aluno.count({ where: { status: 'ATIVO' } }),
      prisma.aluno.count({ where: { status: 'INATIVO' } }),
    ]);

    return { total, ativos, inativos };
  }

  async getAlunosPorFaixa(): Promise<AlunosPorFaixa[]> {
    const agrupado = await prisma.alunoModalidade.groupBy({
      by: ['graduacaoTaekwondo'],
      where: {
        modalidade: 'TAEKWONDO',
        graduacaoTaekwondo: { not: null },
      },
      _count: {
        id: true,
      },
      orderBy: {
        graduacaoTaekwondo: 'asc',
      },
    });

    return agrupado
      .filter((item) => item.graduacaoTaekwondo !== null)
      .map((item) => ({
        faixa: item.graduacaoTaekwondo as string,
        total: item._count.id,
      }));
  }
}
