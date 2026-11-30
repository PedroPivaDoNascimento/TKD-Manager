# 🧠 Project Memory (Memória do Projeto e Arquivo de Decisões)

**TKD Manager – Registro Histórico de Decisões de Arquitetura (ADR)**

| Campo | Informação |
| :--- | :--- |
| **Última Atualização** | Novembro de 2026 |
| **Fase Atual** | MVP 100% Concluído e Validado |
| **Status Geral** | Concluído / Pronto para Produção |

---

## 📌 Registros de Decisões de Arquitetura (ADRs)

### ADR-001 — Escolha da Stack e Padrões de Projeto
- **Data:** Novembro de 2026
- **Status:** ✅ Aceito
- **Decisão:** Utilizar Next.js (App Router), TypeScript, Prisma e PostgreSQL, sob os padrões MVC, DAO, Service Layer e Strategy.

### ADR-002 — Escopo de Acesso Exclusivo para o Professor
- **Data:** Novembro de 2026
- **Status:** ✅ Aceito
- **Decisão:** Autenticação restrita unicamente ao perfil de Professor/Mestre.

### ADR-003 — Modelo de Cobrança via WhatsApp sem Gateway de Pagamento
- **Data:** Novembro de 2026
- **Status:** ✅ Aceito
- **Decisão:** Uso do Strategy Pattern para gerar links de redirecionamento `wa.me` para cobranças manuais.

### ADR-004 — Identidade Visual Baseada no Brasão Oficial da Academia
- **Data:** Novembro de 2026
- **Status:** ✅ Aceito
- **Decisão:** Adoção da paleta oficial do *Centro de Treinamento Miguetti Team* (`#D91A1A`, `#111111`, `#C4C9D4`).

### ADR-005 — Inclusão de Campo de Matrícula e Dashboard Analítico de Captação
- **Data:** Novembro de 2026
- **Status:** ✅ Aceito
- **Contexto:** Necessidade da cliente de visualizar métricas consolidadas em tabelas e gráficos sobre o total de alunos e quem realizou cada matrícula, além de padronizar um número de matrícula único por aluno.
- **Decisão:** Adicionar o campo `matricula` (identificador único) e o rastreio do captador (`registered_by` / `captadoPor`) na entidade de alunos, expondo esses dados em um Dashboard analítico com gráficos e tabelas dedicados na interface do professor.

### ADR-006 — Conclusão de Todos os Módulos do MVP e Containerização
- **Data:** Novembro de 2026
- **Status:** ✅ Aceito
- **Contexto:** Finalização das tarefas pendentes de infraestrutura, API, UI e containerização.
- **Decisões Implementadas:**
  1. Criação do script de seed (`prisma/seed.ts`) com Mestre Alexandre, instrutores auxiliares, alunos de teste com matrícula única e lançamentos financeiros em centavos.
  2. Implementação completa dos DAOs e Services de Mensalidades (`mensalidade.dao.ts`, `mensalidade.service.ts`) e Dashboard (`dashboard.dao.ts`, `dashboard.service.ts`).
  3. Implementação do **Strategy Pattern** para cobrança via WhatsApp (`whatsapp-link.strategy.ts` implementando `ICobrancaStrategy`).
  4. Implementação de todas as API Routes REST sob `src/app/api/` com validações Zod e desacoplamento de negócio.
  5. Construção de todas as interfaces no padrão Next.js App Router com Tailwind CSS e paleta oficial Miguetti Team:
     - `/login`: Autenticação restrita com prevenção de duplo clique;
     - `/`: Dashboard analítico com KPIs, tabela e gráfico Recharts de auditoria de matrículas por captador e graduação de faixas;
     - `/alunos`: Listagem com badges de faixa, filtros e modal com validação de menor de idade e seleção de captador;
     - `/financeiro`: Controle em centavos, geração de folha mensal e disparos em lote wa.me;
     - `/professores`: Gestão do corpo docente e captadores.
  6. Dockerfile multi-stage com compilação standalone do Next.js e criação do arquivo obrigatório `README.md`.

### ADR-007 — Correção Definitiva de Autenticação e Redirecionamento de Sessão
- **Data:** Novembro de 2026
- **Status:** ✅ Aceito
- **Contexto:** Identificados loops de redirecionamento infinito para usuários não autenticados, ausência de tratamento para `/` no matcher do middleware, e necessidade de centralizar credenciais mestre no `.env`.
- **Decisões Implementadas:**
  1. **Credenciais Mestre no `.env`:** Variáveis `MASTER_EMAIL` e `MASTER_PASSWORD` adicionadas ao `.env` e `.env.example`. Sincronização automática em `AuthService` e `prisma/seed.ts`.
  2. **Eliminação de Loops no `middleware.ts`:**
     - Matcher abrangente protegendo `/` e todas as rotas internas, exceto assets estáticos e `/api/auth/login`.
     - Usuários não autenticados redirecionados para `/login?from=<origem>`.
     - Tentativas de acesso a rotas `/api/*` sem sessão retornam estritamente `401 Unauthorized` JSON.
     - Limpeza explícita do cookie `tkd_session` em caso de token inválido/expirado para evitar loop no Edge Runtime.
     - Usuários autenticados acessando `/login` redirecionados para a tela inicial `/`.
  3. **Ajuste na Tela de Login (`/login`):**
     - Leitura do parâmetro `from` para redirecionamento após autenticação.
     - Limpeza preventiva de cookies residuais ao carregar a página.
     - Encapsulamento em `<Suspense>` para evitar *de-opt* de SSR no Next.js 14.
  4. **Validação Dev e Prod:**
     - Testado em modo de produção (`npm run build` e `next start`).
     - Testado em modo de desenvolvimento (`npm run dev`).
     - Zero loops e validação total dos endpoints com e sem cookie de sessão.

### ADR-008 — Refatoração Completa do MVP: Usabilidade, CRUDs, Graduações Oficiais e Cobrança Assistida
- **Data:** Novembro de 2026
- **Status:** ✅ Aceito
- **Contexto:** Adequação do sistema para operação de único professor mestre, refinamento de UI, expansão do espectro de graduações oficiais de Taekwondo, CRUDs flexíveis de alunos e mensalidades com sincronização automática baseada no valor individual de cada aluno, criação de mensalidades em lote e disparador assistido seguro de cobrança via WhatsApp com N templates configuráveis.
- **Decisões Implementadas:**
  1. **Limpeza e Ajuste de UI:** Remoção do subtítulo fixo na Sidebar. Remoção de tela e links de Professores & Equipe, e eliminação de elementos obsoletos no financeiro (botão de folha e campo de busca secundário).
  2. **Graduações Oficiais:** Enum `Graduacao` atualizado com 11 faixas oficiais (Branca, Cinza, Amarela, Laranja, Verde, Roxa, Azul, Marrom, Vermelha, Vermelha Ponta Preta e Preta) com identificação visual por cores e badges no dashboard e listagens.
  3. **Valor da Mensalidade Padrão por Aluno & Geração Automática:** Campo `valorMensalidadePadrao` no perfil de cada aluno. Cadastro de novo aluno gera automaticamente sua primeira mensalidade com esse valor.
  4. **CRUD Completo de Alunos & Mensalidades:** Edição, remoção, detalhes completos e gerenciamento individual e em massa de mensalidades.
  5. **Lançamento em Massa Flexível:** Endpoint e interface para gerar mensalidades para todos os alunos ou selecionados com base no valor individual, opção única ou recorrente (mensal).
  6. **N Templates Dinâmicos de Cobrança (`TemplateMensagem`):** Gestão completa de mensagens de WhatsApp com interpolação de tags dinâmicas sob `/configuracoes`.
  7. **Disparo Assistido via WhatsApp (Anti-Ban Safe):** Painel interativo com links `wa.me`, temporizador/cooldown configurável e navegação sequencial para mitigar risco de bloqueio de spam.
  8. **Homologação:** Build estático de produção compilado com sucesso (`npm run build`).

### ADR-010 — Refatoração de Branding e Alinhamento Visual Oficial Miguetti Team
- **Data:** Novembro de 2026
- **Status:** ✅ Aceito
- **Contexto:** Atualização integral da identidade visual e referências textuais para Centro de Treinamento Miguetti Team.

### ADR-011 — Suporte a Múltiplas Modalidades e Graduação Específica (Taekwondo e Jiu-Jitsu)
- **Data:** Novembro de 2026
- **Status:** ✅ Aceito
- **Contexto:** A academia expandiu sua grade esportiva para além do Taekwondo exclusivo, ofertando 7 modalidades (*Taekwondo, Jiu Jitsu, Ballet, Ginástica artística, Boxe, Funcional kids, Funcional fight*). Cada aluno pode cursar múltiplas modalidades (relação N:N) com obrigatoriedade de ao menos 1 modalidade matriculada.
- **Decisões Implementadas:**
  1. **Modelagem de Dados e Migração (Prisma):**
     - Criação dos enums `ModalidadeTipo` (7 opções) e `GraduacaoJiuJitsu` (20 faixas oficiais).
     - Criação da tabela pivô `aluno_modalidades` (`AlunoModalidade`) com restrição única `[alunoId, modalidade]` e `onDelete: Cascade`.
     - Remoção da coluna fixa antiga `faixa_atual` da tabela `alunos`.
     - Migração segura `20261130145300_add_modalidades_e_graduacao_jiujitsu` aplicada com backfill para alunos existentes.
     - Atualização do seed (`prisma/seed.ts`) com cenários completos de multi-modalidade e graduações.
  2. **Validação Estrita na Camada DTO (Zod):**
     - Inclusão do array `modalidades` nos schemas de criação e atualização de alunos com validação `.refine()`: exige min 1 modalidade sem repetições; se `TAEKWONDO`, exige faixa válida de Taekwondo; se `JIU_JITSU`, exige faixa válida de Jiu-Jitsu; para as outras 5 modalidades, ambas as graduações devem ser estritamente `null`.
  3. **Camada DAO & Service:**
     - `AlunoDAO`: queries com include de `modalidades`, filtro opcional por `modalidade` e `faixa`, e sincronização transacional (`$transaction`) das modalidades e graduações no `create` e `update`.
     - `AlunoService`: orquestração do fluxo preservando validação de menor de idade e geração de mensalidade em centavos.
     - `DashboardDAO`: adequação da agregação de graduações de Taekwondo lendo a tabela `AlunoModalidade`.
  4. **Frontend & Design System:**
     - Utilitário visual `src/lib/modalidades.ts` mapeando 7 modalidades com cores e badges distintos, 20 graduações de Jiu-Jitsu (com gradientes bicolores e listras) e 11 de Taekwondo.
     - Tela `/alunos`: seletor interativo múltiplo de modalidades no modal de criação/edição; selects condicionais de faixas exibidos exclusivamente quando `Taekwondo` e/ou `Jiu Jitsu` estiverem marcados; badges informativos na listagem e detalhes do aluno; novo filtro por modalidade na barra superior.
  5. **Garantia de Qualidade:**
     - Validação completa com compilação estática de produção (`npm run build`) sem erros e execução validada em `npm run dev`.
