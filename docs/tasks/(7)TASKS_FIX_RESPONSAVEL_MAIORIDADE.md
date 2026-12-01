# Plano de Correção: Ocultação e Limpeza Reativa do Bloco de Responsável Legal

**TKD Manager – Sincronização Reativa da Idade no Formulário CRUD de Alunos (`/alunos`)**

## ⚠️ Instruções Obrigatórias para Execução (LLM)

1. Antes de executar qualquer tarefa abaixo, leia obrigatoriamente `@RULES.md`, `@PRD.md`, `@ARCHITECTURE.md`, `@DESIGN.md` e `@GEMINI.md`.
2. **Proteção de Arquivos:** **NÃO** altere, sobrescreva ou apague o arquivo `.gitignore` existente na raiz do projeto.
3. **Arquitetura Estrita:** Respeite a separação de camadas (`API Route / Controller` $\rightarrow$ `Service` $\rightarrow$ `DAO` $\rightarrow$ `Prisma`), validações com **DTO + Zod**, e mantenha o sistema de acesso exclusivo do Professor Mestre.
4. Execute as tarefas sequencialmente, respeitando as convenções do Next.js (App Router) e a identidade visual oficial definida no `@DESIGN.md`.
5. À medida que concluir cada tarefa, atualize o status na tabela (`🔴 Não Iniciado` $\rightarrow$ `🟡 Em Andamento` $\rightarrow$ `🟢 Concluído`).
6. Ao finalizar todas as tarefas, registre as decisões no `@GEMINI.md` (como `ADR-012`) e atualize o contador de progresso.

## 📊 Métricas e Progresso Geral

* **Total de Tarefas:** 4
* **Concluídas:** 4 (100%)
* **Em Andamento:** 0 (0%)
* **Pendentes:** 0 (0%)

---

## 📋 Regras de Domínio da Correção

1. **Cálculo Reativo de Maioridade:** Sempre que o campo `dataNascimento` for alterado no formulário de cadastro ou edição de aluno (`/alunos`), a idade deve ser recalculada imediatamente.
2. **Transição Menor $\rightarrow$ Maior de Idade ($\ge 18$ anos):**
   * Se o professor inserir inicialmente uma data de menor de idade ($< 18$ anos) — exibindo a seção do Responsável Legal — e em seguida alterar a data para maior de idade ($\ge 18$ anos), o componente/seção do responsável deve ser **imediatamente ocultado** da tela.
   * Todos os campos preenchidos referentes ao responsável (nome, CPF, telefone/WhatsApp, parentesco, etc.) devem ser **limpos/resetados automaticamente** no estado do formulário (e na edição, desvinculados/zerados caso o aluno passe a ser maior de idade).
3. **Consistência no Back-end (DTO / Service / DAO):**
   * Garantir que, ao criar ou editar um aluno com idade $\ge 18$ anos, o DTO/Service descarte ou rejeite dados residuais de responsável legal, mantendo a integridade do banco de dados.

---

## 🛠️ Fases de Implementação

| # | Tarefa | Camada / Área | Prioridade | Status |
| :--- | :--- | :--- | :--- | :--- |
| 1.1 | **Diagnóstico e Reatividade no Formulário CRUD (`/alunos`):** Localizar o modal/formulário de criação e edição de aluno em `src/app/(dashboard)/alunos/` (e componentes associados) e verificar como a visibilidade da seção de Responsável Legal é controlada em relação ao estado `dataNascimento`. Corrigir a condição de renderização e adicionar efeito/handler reativo na mudança de `dataNascimento` para que, sempre que a idade calculada for $\ge 18$ anos (ou data inválida/vazia), a seção do responsável seja **ocultada** e todos os campos do responsável sejam **resetados para vazio/null** imediatamente. | Frontend / CRUD | Crítica | 🟢 Concluído |
| 1.2 | **Consistência na Edição de Alunos Existentes (`/alunos`):** Garantir que, ao abrir o modal de edição de um aluno previamente cadastrado como menor de idade (com responsável preenchido) e alterar sua `dataNascimento` para $\ge 18$ anos, os campos do responsável sejam ocultados, limpos no payload de envio e o registro antigo de responsável seja devidamente removido/desvinculado ao salvar. | Frontend / CRUD | Crítica | 🟢 Concluído |
| 1.3 | **Saneamento no DTO, Service e DAO (`aluno.dto.ts`, `aluno.service.ts`, `aluno.dao.ts`):** Revisar a validação Zod em `aluno.dto.ts` e a regra de negócio em `aluno.service.ts` / `aluno.dao.ts` para assegurar que, quando o aluno for maior de idade ($\ge 18$ anos), eventuais campos de responsável enviados no payload sejam normalizados/limpos (`null` ou removidos) tanto na criação (`POST /api/alunos`) quanto na atualização (`PUT /api/alunos/[id]`), impedindo erros de validação por campos ocultos ou persistência de dados órfãos. | Back-end / DTO & Service | Alta | 🟢 Concluído |
| 1.4 | **Validação (Dev & Prod) e Governança:** Testar os cenários em `npm run dev` (digitar data de menor $\rightarrow$ preencher responsável $\rightarrow$ corrigir data para maior de 18 anos $\rightarrow$ verificar ocultação e limpeza dos dados $\rightarrow$ salvar e reabrir edição) e executar `npm run build` para garantir ausência de erros de tipagem/build. Registrar `ADR-012` no `@GEMINI.md` e marcar todas as tarefas como concluídas. | QA / Governança | Crítica | 🟢 Concluído |