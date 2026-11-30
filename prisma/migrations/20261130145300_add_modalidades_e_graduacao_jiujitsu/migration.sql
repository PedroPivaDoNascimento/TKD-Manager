-- CreateEnum
CREATE TYPE "ModalidadeTipo" AS ENUM ('TAEKWONDO', 'JIU_JITSU', 'BALLET', 'GINASTICA_ARTISTICA', 'BOXE', 'FUNCIONAL_KIDS', 'FUNCIONAL_FIGHT');

-- CreateEnum
CREATE TYPE "GraduacaoJiuJitsu" AS ENUM ('BRANCA', 'CINZA_E_BRANCA', 'CINZA', 'CINZA_E_PRETA', 'AMARELA_E_BRANCA', 'AMARELA', 'AMARELA_E_PRETA', 'LARANJA_E_BRANCA', 'LARANJA', 'LARANJA_E_PRETA', 'VERDE_E_BRANCA', 'VERDE', 'VERDE_E_PRETA', 'AZUL', 'ROXA', 'MARROM', 'PRETA', 'VERMELHA_E_PRETA', 'VERMELHA_E_BRANCA', 'VERMELHA');

-- CreateTable
CREATE TABLE "aluno_modalidades" (
    "id" TEXT NOT NULL,
    "aluno_id" TEXT NOT NULL,
    "modalidade" "ModalidadeTipo" NOT NULL,
    "graduacao_taekwondo" "FaixaGraduacao",
    "graduacao_jiu_jitsu" "GraduacaoJiuJitsu",
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "aluno_modalidades_pkey" PRIMARY KEY ("id")
);

-- Backfill existing alunos with TAEKWONDO using their existing faixa_atual (if exists)
DO $$
BEGIN
    IF EXISTS (
        SELECT 1
        FROM information_schema.columns
        WHERE table_name = 'alunos' AND column_name = 'faixa_atual'
    ) THEN
        INSERT INTO "aluno_modalidades" ("id", "aluno_id", "modalidade", "graduacao_taekwondo", "created_at", "updated_at")
        SELECT gen_random_uuid()::text, "id", 'TAEKWONDO'::"ModalidadeTipo", "faixa_atual", NOW(), NOW()
        FROM "alunos";
    END IF;
END $$;

-- AlterTable
ALTER TABLE "alunos" DROP COLUMN "faixa_atual";

-- CreateIndex
CREATE INDEX "aluno_modalidades_aluno_id_idx" ON "aluno_modalidades"("aluno_id");

-- CreateIndex
CREATE INDEX "aluno_modalidades_modalidade_idx" ON "aluno_modalidades"("modalidade");

-- CreateIndex
CREATE UNIQUE INDEX "aluno_modalidades_aluno_id_modalidade_key" ON "aluno_modalidades"("aluno_id", "modalidade");

-- AddForeignKey
ALTER TABLE "aluno_modalidades" ADD CONSTRAINT "aluno_modalidades_aluno_id_fkey" FOREIGN KEY ("aluno_id") REFERENCES "alunos"("id") ON DELETE CASCADE ON UPDATE CASCADE;
