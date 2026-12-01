'use client';

import { useState, useEffect } from 'react';
import {
  Users,
  Search,
  Plus,
  RefreshCw,
  Edit2,
  Trash2,
  Eye,
  X,
  Phone,
  Mail,
  MapPin,
  Calendar,
  AlertCircle,
  Loader2,
  CheckCircle,
} from 'lucide-react';
import { formatCentsToBRL, parseBRLToCents } from '@/lib/money';
import {
  MODALIDADES_CONFIG,
  GRADUACOES_TAEKWONDO_CONFIG,
  GRADUACOES_JIU_JITSU_CONFIG,
} from '@/lib/modalidades';
import { ModalidadeTipo, FaixaGraduacao, GraduacaoJiuJitsu } from '@prisma/client';

export default function AlunosPage() {
  const [alunos, setAlunos] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [busca, setBusca] = useState('');
  const [filtroModalidade, setFiltroModalidade] = useState('');
  const [filtroFaixa, setFiltroFaixa] = useState('');
  const [filtroStatus, setFiltroStatus] = useState('');

  // Modal de Cadastro/Edição
  const [modalOpen, setModalOpen] = useState(false);
  const [editingAluno, setEditingAluno] = useState<any | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  // Visualização Detalhada
  const [viewingAluno, setViewingAluno] = useState<any | null>(null);
  const [modalViewOpen, setModalViewOpen] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  // Form states
  const [matricula, setMatricula] = useState('');
  const [nome, setNome] = useState('');
  const [dataNascimento, setDataNascimento] = useState('');
  const [sexo, setSexo] = useState<'M' | 'F'>('M');
  const [telefone, setTelefone] = useState('');
  const [email, setEmail] = useState('');
  const [endereco, setEndereco] = useState('');
  const [dataUltimoExame, setDataUltimoExame] = useState('');
  const [status, setStatus] = useState<'ATIVO' | 'INATIVO'>('ATIVO');
  const [valorMensalidade, setValorMensalidade] = useState('150,00');

  // Modalidades & Graduações no Form
  const [selectedModalidades, setSelectedModalidades] = useState<ModalidadeTipo[]>(['TAEKWONDO']);
  const [graduacaoTaekwondo, setGraduacaoTaekwondo] = useState<FaixaGraduacao>('BRANCA');
  const [graduacaoJiuJitsu, setGraduacaoJiuJitsu] = useState<GraduacaoJiuJitsu>('BRANCA');

  // Responsável (se menor de idade)
  const [temResponsavel, setTemResponsavel] = useState(false);
  const [respNome, setRespNome] = useState('');
  const [respCpf, setRespCpf] = useState('');
  const [respTelefone, setRespTelefone] = useState('');
  const [respParentesco, setRespParentesco] = useState('Pai');

  const loadData = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (busca) params.set('busca', busca);
      if (filtroModalidade) params.set('modalidade', filtroModalidade);
      if (filtroFaixa) params.set('faixa', filtroFaixa);
      if (filtroStatus) params.set('status', filtroStatus);

      const resAlunos = await fetch(`/api/alunos?${params.toString()}`);
      const jsonAlunos = await resAlunos.json();

      setAlunos(jsonAlunos.data || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [busca, filtroModalidade, filtroFaixa, filtroStatus]);

  // Checar se a data informada caracteriza menor de idade (< 18)
  const checkIsMinor = (dateStr: string) => {
    if (!dateStr) return false;
    const birth = new Date(dateStr);
    if (isNaN(birth.getTime())) return false;
    const cutoff = new Date();
    cutoff.setFullYear(cutoff.getFullYear() - 18);
    return birth > cutoff;
  };

  const handleNascimentoChange = (val: string) => {
    setDataNascimento(val);
    if (checkIsMinor(val)) {
      setTemResponsavel(true);
    } else {
      setTemResponsavel(false);
      setRespNome('');
      setRespCpf('');
      setRespTelefone('');
      setRespParentesco('Responsável Legal');
    }
  };

  const toggleModalidade = (mod: ModalidadeTipo) => {
    if (selectedModalidades.includes(mod)) {
      if (selectedModalidades.length === 1) {
        return; // não permitir desmarcar a única
      }
      setSelectedModalidades(selectedModalidades.filter((m) => m !== mod));
    } else {
      setSelectedModalidades([...selectedModalidades, mod]);
    }
  };

  const openNewModal = async () => {
    setEditingAluno(null);
    setFormError(null);
    setNome('');
    setDataNascimento('');
    setSexo('M');
    setTelefone('');
    setEmail('');
    setEndereco('');
    setDataUltimoExame('');
    setStatus('ATIVO');
    setValorMensalidade('150,00');
    setSelectedModalidades(['TAEKWONDO']);
    setGraduacaoTaekwondo('BRANCA');
    setGraduacaoJiuJitsu('BRANCA');
    setTemResponsavel(false);
    setRespNome('');
    setRespCpf('');
    setRespTelefone('');
    setRespParentesco('Pai');

    // Buscar sugestão de matrícula
    try {
      const res = await fetch('/api/alunos?suggestMatricula=true');
      const json = await res.json();
      setMatricula(json.data?.matricula || `MT-${new Date().getFullYear()}-0001`);
    } catch {
      setMatricula(`MT-${new Date().getFullYear()}-0001`);
    }

    setModalOpen(true);
  };

  const openEditModal = (aluno: any) => {
    setEditingAluno(aluno);
    setFormError(null);
    setMatricula(aluno.matricula);
    setNome(aluno.nome);
    setDataNascimento(aluno.dataNascimento ? aluno.dataNascimento.slice(0, 10) : '');
    setSexo(aluno.sexo || 'M');
    setTelefone(aluno.telefone || '');
    setEmail(aluno.email || '');
    setEndereco(aluno.endereco || '');
    setDataUltimoExame(aluno.dataUltimoExame ? aluno.dataUltimoExame.slice(0, 10) : '');
    setStatus(aluno.status);
    setValorMensalidade((aluno.valorMensalidadeCents / 100).toFixed(2).replace('.', ','));

    // Configurar modalidades e graduações existentes
    if (aluno.modalidades && aluno.modalidades.length > 0) {
      const mods = aluno.modalidades.map((m: any) => m.modalidade as ModalidadeTipo);
      setSelectedModalidades(mods);

      const tkdItem = aluno.modalidades.find((m: any) => m.modalidade === 'TAEKWONDO');
      if (tkdItem && tkdItem.graduacaoTaekwondo) {
        setGraduacaoTaekwondo(tkdItem.graduacaoTaekwondo);
      } else {
        setGraduacaoTaekwondo('BRANCA');
      }

      const bjjItem = aluno.modalidades.find((m: any) => m.modalidade === 'JIU_JITSU');
      if (bjjItem && bjjItem.graduacaoJiuJitsu) {
        setGraduacaoJiuJitsu(bjjItem.graduacaoJiuJitsu);
      } else {
        setGraduacaoJiuJitsu('BRANCA');
      }
    } else {
      setSelectedModalidades(['TAEKWONDO']);
      setGraduacaoTaekwondo('BRANCA');
      setGraduacaoJiuJitsu('BRANCA');
    }

    if (aluno.responsavel) {
      setTemResponsavel(true);
      setRespNome(aluno.responsavel.nome || '');
      setRespCpf(aluno.responsavel.cpf || '');
      setRespTelefone(aluno.responsavel.telefone || '');
      setRespParentesco(aluno.responsavel.parentesco || 'Responsável Legal');
    } else {
      setTemResponsavel(checkIsMinor(aluno.dataNascimento));
      setRespNome('');
      setRespCpf('');
      setRespTelefone('');
      setRespParentesco('Responsável Legal');
    }

    setModalOpen(true);
  };

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return; // Prevenção de duplo clique

    setFormError(null);
    setSubmitting(true);

    try {
      if (selectedModalidades.length === 0) {
        throw new Error('Selecione pelo menos uma modalidade para o aluno.');
      }

      const isMenor = checkIsMinor(dataNascimento);
      if (isMenor && (!respNome || !respTelefone)) {
        throw new Error('Alunos menores de 18 anos exigem nome e telefone do responsável.');
      }

      const modalidadesPayload = selectedModalidades.map((mod) => {
        return {
          modalidade: mod,
          graduacaoTaekwondo: mod === 'TAEKWONDO' ? graduacaoTaekwondo : null,
          graduacaoJiuJitsu: mod === 'JIU_JITSU' ? graduacaoJiuJitsu : null,
        };
      });

      const payload: any = {
        matricula,
        nome,
        dataNascimento,
        sexo,
        telefone: telefone || undefined,
        email: email || undefined,
        endereco: endereco || undefined,
        dataUltimoExame: dataUltimoExame || undefined,
        status,
        valorMensalidadeCents: parseBRLToCents(valorMensalidade),
        modalidades: modalidadesPayload,
      };

      if (isMenor && temResponsavel && respNome) {
        payload.responsavel = {
          nome: respNome,
          cpf: respCpf || undefined,
          telefone: respTelefone,
          parentesco: respParentesco,
        };
      } else if (!isMenor) {
        payload.responsavel = null;
        payload.idResponsavel = null;
      }

      const url = editingAluno ? `/api/alunos/${editingAluno.id}` : '/api/alunos';
      const method = editingAluno ? 'PUT' : 'POST';

      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Erro ao salvar aluno.');
      }

      setModalOpen(false);
      loadData();
    } catch (err: any) {
      setFormError(err.message || 'Falha ao processar formulário.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteAluno = async (id: string, alunoNome: string) => {
    if (
      !confirm(
        `Tem certeza que deseja excluir o aluno "${alunoNome}"? Todas as suas mensalidades também serão excluídas.`
      )
    ) {
      return;
    }
    setDeletingId(id);
    try {
      const res = await fetch(`/api/alunos/${id}`, { method: 'DELETE' });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Erro ao excluir aluno.');
      loadData();
      if (modalViewOpen && viewingAluno?.id === id) {
        setModalViewOpen(false);
      }
    } catch (err: any) {
      alert(err.message || 'Erro ao excluir aluno.');
    } finally {
      setDeletingId(null);
    }
  };

  const openViewModal = (aluno: any) => {
    setViewingAluno(aluno);
    setModalViewOpen(true);
  };

  return (
    <div className="space-y-6">
      {/* Cabeçalho */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-miguetti-silver/20 pb-4">
        <div>
          <h1 className="text-2xl font-black font-display text-miguetti-dark uppercase tracking-tight flex items-center gap-2">
            <Users className="w-7 h-7 text-miguetti-red" />
            Quadro de Alunos & Matrículas
          </h1>
          <p className="text-xs text-gray-500 mt-1">
            Gestão cadastral, múltiplas modalidades esportivas e graduações oficiais de Taekwondo e Jiu-Jitsu.
          </p>
        </div>

        <button
          onClick={openNewModal}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-miguetti-red text-white text-xs font-bold hover:bg-miguetti-red-hover active:scale-[0.98] transition-all shadow-md shadow-miguetti-red/20 self-start md:self-auto"
        >
          <Plus className="w-4 h-4" />
          Nova Matrícula
        </button>
      </div>

      {/* Barra de Filtros e Busca */}
      <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3 bg-white p-3 rounded-2xl border border-miguetti-silver/30 shadow-sm">
        <div className="relative flex-1">
          <Search className="w-4 h-4 absolute left-3 top-2.5 text-gray-400" />
          <input
            type="text"
            placeholder="Buscar por matrícula ou nome..."
            value={busca}
            onChange={(e) => setBusca(e.target.value)}
            className="w-full pl-9 pr-3 py-2 text-xs border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-miguetti-red"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2 w-full md:w-auto">
          {/* Filtro por Modalidade */}
          <select
            value={filtroModalidade}
            onChange={(e) => setFiltroModalidade(e.target.value)}
            className="text-xs border border-gray-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-miguetti-red bg-white"
          >
            <option value="">Todas as Modalidades</option>
            {Object.entries(MODALIDADES_CONFIG).map(([chave, val]) => (
              <option key={chave} value={chave}>
                {val.label}
              </option>
            ))}
          </select>

          {/* Filtro por Faixa de Taekwondo */}
          <select
            value={filtroFaixa}
            onChange={(e) => setFiltroFaixa(e.target.value)}
            className="text-xs border border-gray-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-miguetti-red bg-white"
          >
            <option value="">Todas as Faixas TKD</option>
            {Object.entries(GRADUACOES_TAEKWONDO_CONFIG).map(([chave, val]) => (
              <option key={chave} value={chave}>
                TKD: Faixa {val.label}
              </option>
            ))}
          </select>

          <select
            value={filtroStatus}
            onChange={(e) => setFiltroStatus(e.target.value)}
            className="text-xs border border-gray-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-miguetti-red bg-white"
          >
            <option value="">Todos os Status</option>
            <option value="ATIVO">Ativo</option>
            <option value="INATIVO">Inativo</option>
          </select>

          <button
            onClick={loadData}
            className="p-2 border border-gray-200 rounded-lg text-gray-600 hover:bg-gray-50"
            title="Recarregar"
          >
            <RefreshCw className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Tabela de Alunos */}
      <div className="bg-white rounded-2xl border border-miguetti-silver/30 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="bg-gray-50/70 border-b border-gray-200 text-gray-500 uppercase tracking-wider font-semibold">
                <th className="py-3 px-4">Matrícula</th>
                <th className="py-3 px-4">Aluno</th>
                <th className="py-3 px-4">Modalidades & Graduação</th>
                <th className="py-3 px-4">Mensalidade</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4 text-right">Ações</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {loading ? (
                <tr>
                  <td colSpan={6} className="py-8 text-center text-gray-400">
                    <Loader2 className="w-6 h-6 animate-spin mx-auto text-miguetti-red mb-2" />
                    Carregando fichas de alunos...
                  </td>
                </tr>
              ) : alunos.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-8 text-center text-gray-400">
                    Nenhum aluno encontrado.
                  </td>
                </tr>
              ) : (
                alunos.map((aluno) => {
                  return (
                    <tr key={aluno.id} className="hover:bg-gray-50/70 transition-colors">
                      <td className="py-3 px-4 font-mono font-bold text-gray-900">
                        {aluno.matricula}
                      </td>
                      <td className="py-3 px-4">
                        <div className="font-semibold text-gray-900">{aluno.nome}</div>
                        <div className="text-[11px] text-gray-500 flex items-center gap-2 mt-0.5">
                          {aluno.telefone && (
                            <span className="flex items-center gap-1">
                              <Phone className="w-3 h-3 text-gray-400" />
                              {aluno.telefone}
                            </span>
                          )}
                          {aluno.responsavel && (
                            <span className="text-blue-600 bg-blue-50 px-1.5 py-0.2 rounded font-medium">
                              Resp: {aluno.responsavel.nome}
                            </span>
                          )}
                        </div>
                      </td>
                      <td className="py-3 px-4">
                        <div className="flex flex-wrap gap-1.5 items-center">
                          {aluno.modalidades && aluno.modalidades.length > 0 ? (
                            aluno.modalidades.map((m: any) => {
                              const modConfig = MODALIDADES_CONFIG[m.modalidade as ModalidadeTipo];
                              const tkdBadge = m.graduacaoTaekwondo
                                ? GRADUACOES_TAEKWONDO_CONFIG[m.graduacaoTaekwondo as FaixaGraduacao]
                                : null;
                              const bjjBadge = m.graduacaoJiuJitsu
                                ? GRADUACOES_JIU_JITSU_CONFIG[m.graduacaoJiuJitsu as GraduacaoJiuJitsu]
                                : null;

                              return (
                                <div
                                  key={m.id || m.modalidade}
                                  className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md border text-[10px] font-medium bg-gray-50/80 border-gray-200"
                                >
                                  <span
                                    className={`px-1.5 py-0.2 rounded font-semibold ${
                                      modConfig?.badgeBg || 'bg-gray-100'
                                    } ${modConfig?.badgeText || 'text-gray-800'}`}
                                  >
                                    {modConfig?.label || m.modalidade}
                                  </span>

                                  {tkdBadge && (
                                    <span
                                      className={`px-1.5 py-0.2 rounded border text-[9px] font-bold ${tkdBadge.badgeBg} ${tkdBadge.badgeText} ${tkdBadge.badgeBorder}`}
                                    >
                                      {tkdBadge.label}
                                    </span>
                                  )}

                                  {bjjBadge && (
                                    <span
                                      className={`px-1.5 py-0.2 rounded border text-[9px] font-bold ${bjjBadge.badgeBg} ${bjjBadge.badgeText} ${bjjBadge.badgeBorder}`}
                                    >
                                      {bjjBadge.label}
                                    </span>
                                  )}
                                </div>
                              );
                            })
                          ) : (
                            <span className="text-gray-400 italic">Sem modalidades</span>
                          )}
                        </div>
                      </td>
                      <td className="py-3 px-4 font-semibold text-gray-900">
                        {formatCentsToBRL(aluno.valorMensalidadeCents)}
                      </td>
                      <td className="py-3 px-4">
                        <span
                          className={`inline-block px-2 py-0.5 rounded text-[10px] font-bold ${
                            aluno.status === 'ATIVO'
                              ? 'bg-green-100 text-green-800'
                              : 'bg-gray-200 text-gray-700'
                          }`}
                        >
                          {aluno.status}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-right">
                        <div className="flex items-center justify-end gap-1">
                          <button
                            onClick={() => openViewModal(aluno)}
                            className="p-1.5 text-gray-500 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                            title="Visualizar Ficha"
                          >
                            <Eye className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => openEditModal(aluno)}
                            className="p-1.5 text-gray-500 hover:text-miguetti-red hover:bg-gray-100 rounded-lg transition-colors"
                            title="Editar Aluno"
                          >
                            <Edit2 className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => handleDeleteAluno(aluno.id, aluno.nome)}
                            disabled={deletingId === aluno.id}
                            className="p-1.5 text-gray-500 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors disabled:opacity-50"
                            title="Excluir Aluno"
                          >
                            {deletingId === aluno.id ? (
                              <Loader2 className="w-4 h-4 animate-spin text-red-600" />
                            ) : (
                              <Trash2 className="w-4 h-4" />
                            )}
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal de Cadastro / Edição */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 overflow-y-auto">
          <div className="bg-white rounded-2xl max-w-2xl w-full p-6 shadow-2xl border border-gray-200 my-8">
            <div className="flex items-center justify-between pb-4 border-b border-gray-100">
              <h3 className="text-lg font-bold font-display text-miguetti-dark">
                {editingAluno ? 'Editar Aluno' : 'Cadastrar Novo Aluno'}
              </h3>
              <button
                onClick={() => setModalOpen(false)}
                className="text-gray-400 hover:text-gray-700"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {formError && (
              <div className="mt-4 p-3 rounded-lg bg-red-50 border border-red-200 text-red-700 text-xs">
                {formError}
              </div>
            )}

            <form onSubmit={handleFormSubmit} className="mt-4 space-y-4 text-xs">
              {/* Identificação Básica */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block font-semibold text-gray-700 mb-1">
                    Número de Matrícula *
                  </label>
                  <input
                    type="text"
                    required
                    disabled={!!editingAluno}
                    value={matricula}
                    onChange={(e) => setMatricula(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-200 rounded-lg font-mono font-bold focus:ring-2 focus:ring-miguetti-red focus:outline-none disabled:bg-gray-100"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block font-semibold text-gray-700 mb-1">
                    Nome Completo do Aluno *
                  </label>
                  <input
                    type="text"
                    required
                    value={nome}
                    onChange={(e) => setNome(e.target.value)}
                    placeholder="Nome do atleta"
                    className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-miguetti-red focus:outline-none"
                  />
                </div>
              </div>

              {/* Data Nascimento e Sexo */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block font-semibold text-gray-700 mb-1">
                    Data de Nascimento *
                  </label>
                  <input
                    type="date"
                    required
                    value={dataNascimento}
                    onChange={(e) => handleNascimentoChange(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-miguetti-red focus:outline-none"
                  />
                  {checkIsMinor(dataNascimento) && (
                    <span className="text-[10px] text-amber-600 font-semibold block mt-0.5">
                      Menor de 18 anos (exige responsável)
                    </span>
                  )}
                </div>

                <div>
                  <label className="block font-semibold text-gray-700 mb-1">Sexo</label>
                  <select
                    value={sexo}
                    onChange={(e) => setSexo(e.target.value as any)}
                    className="w-full px-3 py-2 border border-gray-200 rounded-lg bg-white focus:ring-2 focus:ring-miguetti-red focus:outline-none"
                  >
                    <option value="M">Masculino</option>
                    <option value="F">Feminino</option>
                  </select>
                </div>

                <div>
                  <label className="block font-semibold text-gray-700 mb-1">
                    Telefone WhatsApp
                  </label>
                  <input
                    type="text"
                    value={telefone}
                    onChange={(e) => setTelefone(e.target.value)}
                    placeholder="5511999998888"
                    className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-miguetti-red focus:outline-none"
                  />
                </div>
              </div>

              {/* Seletor Múltiplo de Modalidades */}
              <div className="p-3 bg-gray-50 rounded-xl border border-gray-200 space-y-2">
                <label className="block font-bold text-gray-800">
                  Modalidades Praticadas * (Selecione pelo menos 1)
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {(Object.keys(MODALIDADES_CONFIG) as ModalidadeTipo[]).map((mod) => {
                    const isSelected = selectedModalidades.includes(mod);
                    const config = MODALIDADES_CONFIG[mod];
                    return (
                      <button
                        type="button"
                        key={mod}
                        onClick={() => toggleModalidade(mod)}
                        className={`px-3 py-2 rounded-lg text-xs font-semibold border text-left transition-all flex items-center justify-between ${
                          isSelected
                            ? 'bg-miguetti-red text-white border-miguetti-red shadow-sm'
                            : 'bg-white text-gray-700 border-gray-200 hover:bg-gray-100'
                        }`}
                      >
                        <span>{config.label}</span>
                        {isSelected && <CheckCircle className="w-3.5 h-3.5 text-white" />}
                      </button>
                    );
                  })}
                </div>

                {/* Seletores Condicionais de Graduação */}
                {(selectedModalidades.includes('TAEKWONDO') ||
                  selectedModalidades.includes('JIU_JITSU')) && (
                  <div className="pt-2 border-t border-gray-200 grid grid-cols-1 sm:grid-cols-2 gap-3 mt-2">
                    {selectedModalidades.includes('TAEKWONDO') && (
                      <div>
                        <label className="block font-semibold text-gray-700 mb-1">
                          Faixa de Taekwondo *
                        </label>
                        <select
                          value={graduacaoTaekwondo}
                          onChange={(e) => setGraduacaoTaekwondo(e.target.value as FaixaGraduacao)}
                          className="w-full px-3 py-2 border border-gray-200 rounded-lg bg-white focus:ring-2 focus:ring-miguetti-red focus:outline-none font-semibold"
                        >
                          {Object.entries(GRADUACOES_TAEKWONDO_CONFIG).map(([chave, val]) => (
                            <option key={chave} value={chave}>
                              Faixa {val.label}
                            </option>
                          ))}
                        </select>
                      </div>
                    )}

                    {selectedModalidades.includes('JIU_JITSU') && (
                      <div>
                        <label className="block font-semibold text-gray-700 mb-1">
                          Faixa de Jiu-Jitsu * (20 faixas)
                        </label>
                        <select
                          value={graduacaoJiuJitsu}
                          onChange={(e) => setGraduacaoJiuJitsu(e.target.value as GraduacaoJiuJitsu)}
                          className="w-full px-3 py-2 border border-gray-200 rounded-lg bg-white focus:ring-2 focus:ring-miguetti-red focus:outline-none font-semibold"
                        >
                          {Object.entries(GRADUACOES_JIU_JITSU_CONFIG).map(([chave, val]) => (
                            <option key={chave} value={chave}>
                              Faixa {val.label}
                            </option>
                          ))}
                        </select>
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* Mensalidade e Status */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-gray-700 mb-1">
                    Valor Mensalidade (R$) *
                  </label>
                  <input
                    type="text"
                    required
                    value={valorMensalidade}
                    onChange={(e) => setValorMensalidade(e.target.value)}
                    placeholder="150,00"
                    className="w-full px-3 py-2 border border-gray-200 rounded-lg font-bold text-gray-900 focus:ring-2 focus:ring-miguetti-red focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-gray-700 mb-1">Status</label>
                  <select
                    value={status}
                    onChange={(e) => setStatus(e.target.value as any)}
                    className="w-full px-3 py-2 border border-gray-200 rounded-lg bg-white focus:ring-2 focus:ring-miguetti-red focus:outline-none"
                  >
                    <option value="ATIVO">Ativo</option>
                    <option value="INATIVO">Inativo</option>
                  </select>
                </div>
              </div>

              {/* Dados do Responsável */}
              {(temResponsavel || checkIsMinor(dataNascimento)) && (
                <div className="p-3 bg-blue-50/50 rounded-xl border border-blue-200 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-blue-950">
                      Dados do Responsável Legal (Cobranças serão enviadas para cá)
                    </span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-gray-700 mb-0.5">Nome do Responsável *</label>
                      <input
                        type="text"
                        required
                        value={respNome}
                        onChange={(e) => setRespNome(e.target.value)}
                        placeholder="Nome do pai/mãe/tutor"
                        className="w-full px-3 py-1.5 border border-gray-200 rounded-lg bg-white focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-gray-700 mb-0.5">Telefone WhatsApp *</label>
                      <input
                        type="text"
                        required
                        value={respTelefone}
                        onChange={(e) => setRespTelefone(e.target.value)}
                        placeholder="5511999998888"
                        className="w-full px-3 py-1.5 border border-gray-200 rounded-lg bg-white focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-gray-700 mb-0.5">Parentesco</label>
                      <input
                        type="text"
                        value={respParentesco}
                        onChange={(e) => setRespParentesco(e.target.value)}
                        placeholder="Pai, Mãe, Tutor"
                        className="w-full px-3 py-1.5 border border-gray-200 rounded-lg bg-white focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-gray-700 mb-0.5">CPF (Opcional)</label>
                      <input
                        type="text"
                        value={respCpf}
                        onChange={(e) => setRespCpf(e.target.value)}
                        placeholder="000.000.000-00"
                        className="w-full px-3 py-1.5 border border-gray-200 rounded-lg bg-white focus:outline-none"
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* Botões de Ação */}
              <div className="flex items-center justify-end gap-3 pt-3 border-t border-gray-100">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2 border border-gray-200 rounded-lg text-gray-700 hover:bg-gray-50"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-5 py-2 rounded-lg bg-miguetti-red text-white font-semibold hover:bg-miguetti-red-hover active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-md shadow-miguetti-red/20 flex items-center gap-2"
                >
                  {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
                  {editingAluno ? 'Atualizar Aluno' : 'Salvar Matrícula'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal de Visualização Detalhada */}
      {modalViewOpen && viewingAluno && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
          <div className="bg-white rounded-2xl max-w-xl w-full p-6 shadow-2xl border border-gray-200">
            <div className="flex items-start justify-between pb-4 border-b border-gray-100">
              <div>
                <span className="font-mono text-xs font-bold text-miguetti-red bg-red-50 px-2 py-0.5 rounded">
                  {viewingAluno.matricula}
                </span>
                <h3 className="text-xl font-bold font-display text-miguetti-dark mt-1">
                  {viewingAluno.nome}
                </h3>
              </div>
              <button
                onClick={() => setModalViewOpen(false)}
                className="text-gray-400 hover:text-gray-700"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="mt-5 space-y-4 text-xs">
              <div className="bg-gray-50 p-3 rounded-xl border border-gray-100 space-y-2">
                <span className="text-gray-500 block text-[10px] uppercase font-bold tracking-wider">
                  Modalidades & Graduações
                </span>
                <div className="flex flex-wrap gap-2">
                  {viewingAluno.modalidades && viewingAluno.modalidades.length > 0 ? (
                    viewingAluno.modalidades.map((m: any) => {
                      const modConfig = MODALIDADES_CONFIG[m.modalidade as ModalidadeTipo];
                      const tkdBadge = m.graduacaoTaekwondo
                        ? GRADUACOES_TAEKWONDO_CONFIG[m.graduacaoTaekwondo as FaixaGraduacao]
                        : null;
                      const bjjBadge = m.graduacaoJiuJitsu
                        ? GRADUACOES_JIU_JITSU_CONFIG[m.graduacaoJiuJitsu as GraduacaoJiuJitsu]
                        : null;

                      return (
                        <div
                          key={m.id || m.modalidade}
                          className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg border bg-white border-gray-200 shadow-sm"
                        >
                          <span
                            className={`px-1.5 py-0.5 rounded font-bold ${
                              modConfig?.badgeBg || 'bg-gray-100'
                            } ${modConfig?.badgeText || 'text-gray-800'}`}
                          >
                            {modConfig?.label || m.modalidade}
                          </span>

                          {tkdBadge && (
                            <span
                              className={`px-2 py-0.5 rounded border text-[10px] font-bold ${tkdBadge.badgeBg} ${tkdBadge.badgeText} ${tkdBadge.badgeBorder}`}
                            >
                              Faixa {tkdBadge.label}
                            </span>
                          )}

                          {bjjBadge && (
                            <span
                              className={`px-2 py-0.5 rounded border text-[10px] font-bold ${bjjBadge.badgeBg} ${bjjBadge.badgeText} ${bjjBadge.badgeBorder}`}
                            >
                              Faixa {bjjBadge.label}
                            </span>
                          )}
                        </div>
                      );
                    })
                  ) : (
                    <span className="text-gray-400 italic">Nenhuma modalidade cadastrada</span>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 bg-gray-50 p-3 rounded-xl border border-gray-100">
                <div>
                  <span className="text-gray-500 block mb-0.5">Status</span>
                  <span
                    className={`inline-block px-2 py-0.5 rounded text-[10px] font-bold ${
                      viewingAluno.status === 'ATIVO'
                        ? 'bg-green-100 text-green-800'
                        : 'bg-gray-200 text-gray-700'
                    }`}
                  >
                    {viewingAluno.status}
                  </span>
                </div>
                <div>
                  <span className="text-gray-500 block mb-0.5">Mensalidade Padrão</span>
                  <span className="font-bold text-gray-900 text-sm">
                    {formatCentsToBRL(viewingAluno.valorMensalidadeCents)}
                  </span>
                </div>
                <div>
                  <span className="text-gray-500 block mb-0.5">Data de Nascimento</span>
                  <span className="font-semibold text-gray-800">
                    {viewingAluno.dataNascimento
                      ? new Date(viewingAluno.dataNascimento).toLocaleDateString('pt-BR')
                      : 'Não informada'}
                  </span>
                </div>
                <div>
                  <span className="text-gray-500 block mb-0.5">Sexo</span>
                  <span className="font-semibold text-gray-800">
                    {viewingAluno.sexo === 'M'
                      ? 'Masculino'
                      : viewingAluno.sexo === 'F'
                      ? 'Feminino'
                      : 'Não informado'}
                  </span>
                </div>
              </div>

              <div className="space-y-2">
                <h4 className="font-bold text-gray-800 uppercase text-[11px] tracking-wider">
                  Contato & Localização
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-gray-700">
                  <div className="flex items-center gap-2">
                    <Phone className="w-3.5 h-3.5 text-gray-400" />
                    <span>{viewingAluno.telefone || 'Sem telefone'}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Mail className="w-3.5 h-3.5 text-gray-400" />
                    <span>{viewingAluno.email || 'Sem e-mail'}</span>
                  </div>
                  <div className="flex items-center gap-2 sm:col-span-2">
                    <MapPin className="w-3.5 h-3.5 text-gray-400" />
                    <span>{viewingAluno.endereco || 'Sem endereço'}</span>
                  </div>
                </div>
              </div>

              {viewingAluno.responsavel && (
                <div className="p-3 bg-blue-50/60 rounded-xl border border-blue-200 space-y-1.5">
                  <h4 className="font-bold text-blue-950 uppercase text-[11px] tracking-wider">
                    Responsável Legal (Cobranças)
                  </h4>
                  <div className="grid grid-cols-2 gap-2 text-blue-900">
                    <div>
                      <span className="text-blue-600 block text-[10px]">Nome</span>
                      <span className="font-semibold">{viewingAluno.responsavel.nome}</span>
                    </div>
                    <div>
                      <span className="text-blue-600 block text-[10px]">WhatsApp</span>
                      <span className="font-semibold">{viewingAluno.responsavel.telefone}</span>
                    </div>
                    <div>
                      <span className="text-blue-600 block text-[10px]">Parentesco</span>
                      <span>{viewingAluno.responsavel.parentesco}</span>
                    </div>
                    {viewingAluno.responsavel.cpf && (
                      <div>
                        <span className="text-blue-600 block text-[10px]">CPF</span>
                        <span>{viewingAluno.responsavel.cpf}</span>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>

            <div className="mt-6 flex items-center justify-between pt-3 border-t border-gray-100">
              <button
                onClick={() => handleDeleteAluno(viewingAluno.id, viewingAluno.nome)}
                disabled={deletingId === viewingAluno.id}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-red-600 hover:bg-red-50 rounded-lg text-xs font-semibold transition-colors disabled:opacity-50"
              >
                {deletingId === viewingAluno.id ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <Trash2 className="w-3.5 h-3.5" />
                )}
                Excluir Aluno
              </button>
              <div className="flex gap-2">
                <button
                  onClick={() => {
                    setModalViewOpen(false);
                    openEditModal(viewingAluno);
                  }}
                  className="px-3 py-1.5 bg-gray-100 text-gray-700 hover:bg-gray-200 rounded-lg text-xs font-semibold transition-colors"
                >
                  Editar
                </button>
                <button
                  onClick={() => setModalViewOpen(false)}
                  className="px-4 py-1.5 bg-miguetti-dark text-white hover:bg-black rounded-lg text-xs font-semibold transition-colors"
                >
                  Fechar
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
