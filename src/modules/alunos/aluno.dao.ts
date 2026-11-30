import { Prisma } from '@prisma/client';
import { prisma } from '@/lib/prisma';
import { AlunoQueryDTO, AlunoModalidadeItemDTO } from './aluno.dto';

/**
 * DAO de Alunos — todas as interações com o Prisma deste módulo (RULES.md §1.1).
 */
export class AlunoDAO {
  readonly alunoInclude = {
    responsavel: true,
    modalidades: true,
  } satisfies Prisma.AlunoInclude;

  async findByMatricula(matricula: string) {
    return prisma.aluno.findUnique({
      where: { matricula },
      include: this.alunoInclude,
    });
  }

  async findById(id: string) {
    return prisma.aluno.findUnique({ where: { id }, include: this.alunoInclude });
  }

  async findAll(query: AlunoQueryDTO = {}) {
    const where: Prisma.AlunoWhereInput = {};
    if (query.status) where.status = query.status;
    if (query.modalidade) {
      where.modalidades = {
        some: {
          modalidade: query.modalidade,
        },
      };
    }
    if (query.faixa) {
      where.modalidades = {
        some: {
          graduacaoTaekwondo: query.faixa,
        },
      };
    }
    if (query.busca) {
      where.OR = [
        { matricula: { contains: query.busca, mode: 'insensitive' } },
        { nome: { contains: query.busca, mode: 'insensitive' } },
      ];
    }
    return prisma.aluno.findMany({
      where,
      include: this.alunoInclude,
      orderBy: { createdAt: 'desc' },
    });
  }

  /** Lista alunos ATIVOS com dados de contato para disparo de cobrança. */
  async findActiveForBilling() {
    return prisma.aluno.findMany({
      where: { status: 'ATIVO' },
      include: this.alunoInclude,
      orderBy: { nome: 'asc' },
    });
  }

  async create(
    data: Prisma.AlunoUncheckedCreateInput,
    modalidades?: AlunoModalidadeItemDTO[]
  ) {
    return prisma.$transaction(async (tx) => {
      const aluno = await tx.aluno.create({
        data,
      });

      if (modalidades && modalidades.length > 0) {
        await tx.alunoModalidade.createMany({
          data: modalidades.map((m) => ({
            alunoId: aluno.id,
            modalidade: m.modalidade,
            graduacaoTaekwondo: m.graduacaoTaekwondo ?? null,
            graduacaoJiuJitsu: m.graduacaoJiuJitsu ?? null,
          })),
        });
      }

      return tx.aluno.findUniqueOrThrow({
        where: { id: aluno.id },
        include: this.alunoInclude,
      });
    });
  }

  async update(
    id: string,
    data: Prisma.AlunoUncheckedUpdateInput,
    modalidades?: AlunoModalidadeItemDTO[]
  ) {
    return prisma.$transaction(async (tx) => {
      await tx.aluno.update({
        where: { id },
        data,
      });

      if (modalidades !== undefined) {
        await tx.alunoModalidade.deleteMany({
          where: { alunoId: id },
        });

        if (modalidades.length > 0) {
          await tx.alunoModalidade.createMany({
            data: modalidades.map((m) => ({
              alunoId: id,
              modalidade: m.modalidade,
              graduacaoTaekwondo: m.graduacaoTaekwondo ?? null,
              graduacaoJiuJitsu: m.graduacaoJiuJitsu ?? null,
            })),
          });
        }
      }

      return tx.aluno.findUniqueOrThrow({
        where: { id },
        include: this.alunoInclude,
      });
    });
  }

  async delete(id: string) {
    return prisma.aluno.delete({ where: { id } });
  }

  async countActive(): Promise<number> {
    return prisma.aluno.count({ where: { status: 'ATIVO' } });
  }

  async countTotal(): Promise<number> {
    return prisma.aluno.count();
  }

  /** Cria um responsável legal vinculado a um aluno menor de idade. */
  async createResponsavel(data: Prisma.ResponsavelUncheckedCreateInput) {
    return prisma.responsavel.create({ data });
  }

  async findResponsavelById(id: string) {
    return prisma.responsavel.findUnique({ where: { id } });
  }
}
