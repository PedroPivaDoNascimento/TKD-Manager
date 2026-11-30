# Plano de Implementação: Múltiplas Modalidades e Graduação por Modalidade

**TKD Manager – Suporte a Múltiplas Modalidades no CRUD de Alunos e Graduação Específica (Taekwondo & Jiu-Jitsu)**

## ⚠️ Instruções Obrigatórias para Execução (LLM)

1. Antes de executar qualquer tarefa abaixo, leia obrigatoriamente `@RULES.md`, `@PRD.md`, `@ARCHITECTURE.md`, `@DESIGN.md` e `@GEMINI.md`.
2. **Proteção de Arquivos:** **NÃO** altere, sobrescreva ou apague o arquivo `.gitignore` existente na raiz do projeto.
3. **Arquitetura Estrita:** Respeite rigorosamente a separação de camadas (`Controller / API Route` $\rightarrow$ `Service` $\rightarrow$ `DAO` $\rightarrow$ `Prisma`), validações com **DTO + Zod**, e mantenha o sistema de acesso exclusivo do Professor Mestre.
4. Execute as tarefas sequencialmente, respeitando as convenções do Next.js (App Router) e a identidade visual oficial definida no `@DESIGN.md` (`#D91A1A`, `#111111`, `#C4C9D4`).
5. À medida que concluir cada tarefa, atualize o status na tabela (`🔴 Não Iniciado` $\rightarrow$ `🟡 Em Andamento` $\rightarrow$ `🟢 Concluído`).
6. Ao finalizar todas as tarefas, registre as decisões no `@GEMINI.md` (como `ADR-011`) e atualize o contador de progresso.

## 📊 Métricas e Progresso Geral

* **Total de Tarefas:** 9
* **Concluídas:** 9 (100%)
* **Em Andamento:** 0 (0%)
* **Pendentes:** 0 (0%)

---

## 📋 Regras de Domínio da Feature

1. **Modalidades Suportadas (7 opções fixas):**
   * `Taekwondo`
   * `Jiu Jitsu`
   * `Ballet`
   * `Ginástica artística`
   * `Boxe`
   * `Funcional kids`
   * `Funcional fight`
2. **Cardinalidade (N:N):** Todo aluno deve estar matriculado em **pelo menos 1 modalidade** (`min(1)`), podendo acumular múltiplas modalidades simultaneamente.
3. **Regra de Graduação (Faixas):**
   * **Somente** `Taekwondo` e `Jiu Jitsu` possuem graduação (faixa).
   * Para `Ballet`, `Ginástica artística`, `Boxe`, `Funcional kids` e `Funcional fight`, o campo de graduação deve ser obrigatoriamente `null` (não aplicável).
   * Se o aluno praticar tanto `Taekwondo` quanto `Jiu Jitsu`, ele possuirá duas graduações independentes (uma para cada modalidade vinculada).
4. **Graduações de Taekwondo (11 faixas mantidas):**
   * `Branca`, `Cinza`, `Amarela`, `Laranja`, `Verde`, `Roxa`, `Azul`, `Marrom`, `Vermelha`, `Vermelha Ponta Preta`, `Preta`.
5. **Graduações de Jiu-Jitsu (20 faixas oficiais — seleção manual livre pelo professor):**
   * `Branca`, `Cinza e Branca`, `Cinza`, `Cinza e Preta`, `Amarela e Branca`, `Amarela`, `Amarela e Preta`, `Laranja e Branca`, `Laranja`, `Laranja e Preta`, `Verde e Branca`, `Verde`, `Verde e Preta`, `Azul`, `Roxa`, `Marrom`, `Preta`, `Vermelha e Preta`, `Vermelha e Branca`, `Vermelha`.

---

## 🛠️ Fases de Implementação

| # | Tarefa | Camada / Área | Prioridade | Status |
| :--- | :--- | :--- | :--- | :--- |
| 1.1 | **Modelagem Relacional no Prisma (`prisma/schema.prisma`):** Criar os enums `ModalidadeTipo` (com os 7 valores: `TAEKWONDO`, `JIU_JITSU`, `BALLET`, `GINASTICA_ARTISTICA`, `BOXE`, `FUNCIONAL_KIDS`, `FUNCIONAL_FIGHT`) e `GraduacaoJiuJitsu` (com as 20 faixas oficiais), mantendo `Graduacao` (ou `GraduacaoTaekwondo`) para as 11 faixas de Taekwondo. Criar a tabela relacional/pivô `AlunoModalidade` (`aluno_modalidades`) contendo `id`, `alunoId`, `modalidade` (`ModalidadeTipo`), `graduacaoTaekwondo` (`Graduacao?`), `graduacaoJiuJitsu` (`GraduacaoJiuJitsu?`), e restrição `@@unique([alunoId, modalidade])` com `onDelete: Cascade`. Migrar/remover o vínculo único antigo de graduação direta na tabela `alunos`. | Banco de Dados / Prisma | Crítica | 🟢 Concluído |
| 1.2 | **Migration e Atualização do Seed (`prisma/seed.ts`):** Gerar e aplicar a migration do Prisma (`npx prisma migrate dev --name add_modalidades_e_graduacao_jiujitsu`). Atualizar o script `prisma/seed.ts` para vincular os alunos de teste a uma ou mais modalidades na tabela `AlunoModalidade`, preenchendo as graduações correspondentes apenas para Taekwondo e Jiu-Jitsu (e `null` para as demais). | Banco de Dados / Seed | Crítica | 🟢 Concluído |
| 1.3 | **DTOs e Validação Zod (`src/modules/alunos/aluno.dto.ts`):** Atualizar os schemas de criação e edição de aluno para receber `modalidades: Array<{ modalidade: ModalidadeTipo, graduacaoTaekwondo?: Graduacao | null, graduacaoJiuJitsu?: GraduacaoJiuJitsu | null }>`. Adicionar refinamento `.refine()` no Zod garantindo que: (a) exista **pelo menos 1 modalidade** no array e sem duplicatas; (b) se `modalidade === 'TAEKWONDO'`, exige `graduacaoTaekwondo` válida e `graduacaoJiuJitsu` nula; (c) se `modalidade === 'JIU_JITSU'`, exige `graduacaoJiuJitsu` válida e `graduacaoTaekwondo` nula; (d) para as outras 5 modalidades, ambas as graduações sejam estritamente `null`. | Back-end / DTO | Crítica | 🟢 Concluído |
| 1.4 | **Camada DAO (`src/modules/alunos/aluno.dao.ts`):** Atualizar as queries do Prisma no `AlunoDAO` para incluir `modalidades: true` nas listagens e buscas por ID, suportar filtro opcional por `modalidade` na consulta de listagem, e realizar a persistência/sincronização transacional (`$transaction`) dos registros em `AlunoModalidade` durante a criação e atualização do aluno (removendo vínculos desmarcados e inserindo/atualizando os selecionados). | Back-end / DAO | Crítica | 🟢 Concluído |
| 1.5 | **Camada Service e API Routes (`aluno.service.ts` & `src/app/api/alunos/**`):** Adequar o `AlunoService` para orquestrar as regras de negócio de modalidades e graduações (mantendo intacta a validação de menor de idade e geração automática da primeira mensalidade). Atualizar os endpoints `GET /api/alunos` (aceitando query param `?modalidade=`), `POST /api/alunos` e `PUT /api/alunos/[id]` para trafegar o novo DTO validado sem vazar lógica para os Controllers. | Back-end / Service & API | Crítica | 🟢 Concluído |
| 1.6 | **Mapeamento Visual de Badges (`Design System`):** Criar utilitário/constantes no frontend mapeando rótulos amigáveis e cores oficiais para as **7 modalidades** (badges distintos) e para as **20 faixas de Jiu-Jitsu** (incluindo estilização bicolor/listrada para faixas compostas como *Cinza e Branca*, *Vermelha e Preta*, etc.), preservando as 11 badges existentes de Taekwondo. | Frontend / UI | Alta | 🟢 Concluído |
| 1.7 | **Formulário CRUD de Alunos — Criação e Edição (`/alunos`):** Atualizar o modal de cadastro e edição de aluno para exibir seleção múltipla (checkboxes/cards interativos) das 7 modalidades (*Taekwondo, Jiu Jitsu, Ballet, Ginástica artística, Boxe, Funcional kids, Funcional fight*), exigindo pelo menos 1 selecionada. Renderizar condicionalmente o seletor de graduação **apenas** quando `Taekwondo` e/ou `Jiu Jitsu` estiverem marcados (exibindo dois selects independentes caso ambos estejam marcados, com seleção manual livre pelo professor e prevenção de duplo clique no submit). | Frontend / CRUD | Crítica | 🟢 Concluído |
| 1.8 | **Listagem, Filtro por Modalidade e Detalhes do Aluno (`/alunos`):** Adicionar filtro por modalidade na barra de filtros da tela `/alunos` (ao lado dos filtros existentes), exibir os badges das modalidades vinculadas e suas respectivas graduações (quando houver) na tabela/cards mobile-first e no modal de visualização detalhada do aluno. | Frontend / UI | Alta | 🟢 Concluído |
| 1.9 | **Ajuste de Compatibilidade no Dashboard, Validação (Dev & Prod) e Governança:** Verificar e ajustar o `dashboard.dao.ts` / `dashboard.service.ts` e o componente do Dashboard (`/`) caso referenciem o campo antigo de graduação direta do aluno (adequando a leitura para a relação `AlunoModalidade`). Executar `npm run build` e testar todos os fluxos em `npm run dev`. Atualizar `@PRD.md`, `@ARCHITECTURE.md`, `@DESIGN.md`, registrar `ADR-011` no `@GEMINI.md` e marcar todas as tarefas como concluídas. | QA / Governança | Crítica | 🟢 Concluído |
| 1.7 | **Formulário CRUD de Alunos — Criação e Edição (`/alunos`):** Atualizar o modal de cadastro e edição de aluno para exibir seleção múltipla (checkboxes/cards interativos) das 7 modalidades (*Taekwondo, Jiu Jitsu, Ballet, Ginástica artística, Boxe, Funcional kids, Funcional fight*), exigindo pelo menos 1 selecionada. Renderizar condicionalmente o seletor de graduação **apenas** quando `Taekwondo` e/ou `Jiu Jitsu` estiverem marcados (exibindo dois selects independentes caso ambos estejam marcados, com seleção manual livre pelo professor e prevenção de duplo clique no submit). | Frontend / CRUD | Crítica | 🔴 Não Iniciado |
| 1.8 | **Listagem, Filtro por Modalidade e Detalhes do Aluno (`/alunos`):** Adicionar filtro por modalidade na barra de filtros da tela `/alunos` (ao lado dos filtros existentes), exibir os badges das modalidades vinculadas e suas respectivas graduações (quando houver) na tabela/cards mobile-first e no modal de visualização detalhada do aluno. | Frontend / UI | Alta | 🔴 Não Iniciado |
| 1.9 | **Ajuste de Compatibilidade no Dashboard, Validação (Dev & Prod) e Governança:** Verificar e ajustar o `dashboard.dao.ts` / `dashboard.service.ts` e o componente do Dashboard (`/`) caso referenciem o campo antigo de graduação direta do aluno (adequando a leitura para a relação `AlunoModalidade`). Executar `npm run build` e testar todos os fluxos em `npm run dev`. Atualizar `@PRD.md`, `@ARCHITECTURE.md`, `@DESIGN.md`, registrar `ADR-011` no `@GEMINI.md` e marcar todas as tarefas como concluídas. | QA / Governança | Crítica | 🔴 Não Iniciado |
