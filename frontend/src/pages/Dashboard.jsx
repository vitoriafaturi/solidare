import { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import Header from '../components/Header';
import ChatModal from '../components/ChatModal';
import PeriodoFiltro, { periodoInicial, filtrarPorPeriodo } from '../components/PeriodoFiltro';
import SupportButton from '../components/SupportButton';
import DadosCadastroAba from '../components/DadosCadastroAba';
import ConversasAba from '../components/ConversasAba';
import ProfilePhotoUpload from '../components/ProfilePhotoUpload';
import { useAuth } from '../context/AuthContext';
import { buscarEstatisticas } from '../api/dashboardApi';
import { listarCampanhasDaOng, buscarCampanha } from '../api/campanhaApi';
import { doacoesPorCampanha } from '../api/doacaoApi';
import { listarVagasDaOng, buscarVaga, inscricoesPorVaga } from '../api/voluntariadoApi';
import { formatarMoeda, formatarData, formatarDataCompleta, formatarDataHora, formatarPeriodo, formatarEndereco, rotuloStatusDoacao, rotuloStatusInscricao } from '../utils/format';
import DoacaoDetalheInline from '../components/DoacaoDetalheInline';
import InscricaoDetalheInline, { ReputacaoVoluntario } from '../components/InscricaoDetalheInline';
import AtualizacoesCard from '../components/AtualizacoesCard';
import PrestacaoContasCard from '../components/PrestacaoContasCard';
import { GraficoMensal, GraficoCategorias, GraficoStatusDoacoes, TopCampanhas, GraficoVoluntariado, Relatorio, exportarCsv } from '../components/PainelAnalitico';

export default function Dashboard() {
  const { usuario } = useAuth();
  const location = useLocation();
  const [aba, setAba] = useState(location.state?.aba || 'painel');
  const [menuAberto, setMenuAberto] = useState(false);
  const [periodo, setPeriodo] = useState(periodoInicial);

  // Notificacoes do sino navegam para ca indicando a aba (e a vaga) a abrir.
  useEffect(() => {
    if (location.state?.aba) setAba(location.state.aba);
  }, [location.key]);

  function selecionarAba(valor) {
    setAba(valor);
    setMenuAberto(false);
  }

  return (
    <div>
      <Header active="painel" />
      <div className="dash">
        {menuAberto && <div className="dash-side-backdrop" onClick={() => setMenuAberto(false)} />}
        <aside className={`dash-side${menuAberto ? ' open' : ''}`}>
          <button
            type="button"
            className="dash-side-close"
            aria-label="Fechar menu"
            onClick={() => setMenuAberto(false)}
          >
            ✕
          </button>
          <ProfilePhotoUpload />
          <div className="dash-profile-nome">{usuario.nome}</div>
          {usuario.cnpj && <div className="dash-profile-doc">{usuario.cnpj}</div>}
          <a className={aba === 'painel' ? 'active' : ''} onClick={() => selecionarAba('painel')}> Painel</a>
          <a className={aba === 'campanhas' ? 'active' : ''} onClick={() => selecionarAba('campanhas')}> Campanhas</a>
          <a className={aba === 'voluntarios' ? 'active' : ''} onClick={() => selecionarAba('voluntarios')}> Voluntariado</a>
          <a className={aba === 'mensagens' ? 'active' : ''} onClick={() => selecionarAba('mensagens')}> Mensagens</a>
          <a className={aba === 'dados' ? 'active' : ''} onClick={() => selecionarAba('dados')}> Meus dados</a>
        </aside>
        <div className="dash-main">
          <div className="dash-top">
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <button
                type="button"
                className="dash-menu-btn"
                aria-label="Abrir menu"
                aria-expanded={menuAberto}
                onClick={() => setMenuAberto(true)}
              >
                ☰
              </button>
              <h2>Olá, {usuario.nome}</h2>
            </div>
            {aba !== 'dados' && (
              <PeriodoFiltro valor={periodo} onChange={setPeriodo} />
            )}
          </div>
          {aba === 'painel' && <PainelAba periodo={periodo} />}
          {aba === 'campanhas' && <CampanhasAba ongId={usuario.id} periodo={periodo} />}
          {aba === 'voluntarios' && <VagasAba ongId={usuario.id} periodo={periodo} abrirVaga={location.state?.vagaCodigo ? { codigo: location.state.vagaCodigo, chave: location.key } : null} />}
          {aba === 'mensagens' && <ConversasAba periodo={periodo} />}
          {aba === 'dados' && <DadosCadastroAba nomeLabel="Nome da instituição" documentoLabel="CNPJ" documentoValor={usuario.cnpj} isInstituicao />}
        </div>
      </div>
      <SupportButton />
    </div>
  );
}

const DOACOES_POR_PAGINA = 5;
const INSCRICOES_POR_PAGINA = 5;

function PainelAba({ periodo }) {
  const { usuario } = useAuth();
  const [stats, setStats] = useState(null);
  const [paginaDoacoes, setPaginaDoacoes] = useState(1);
  const [paginaInscricoes, setPaginaInscricoes] = useState(1);

  useEffect(() => {
    setStats(null);
    setPaginaDoacoes(1);
    setPaginaInscricoes(1);
    buscarEstatisticas(periodo.inicio, periodo.fim).then(setStats).catch(() => setStats(null));
  }, [periodo.inicio, periodo.fim]);

  if (!stats) return <div className="page-loading">Carregando painel...</div>;

  const totalPaginasDoacoes = Math.max(1, Math.ceil(stats.doacoesRecentes.length / DOACOES_POR_PAGINA));
  const paginaAtualDoacoes = Math.min(paginaDoacoes, totalPaginasDoacoes);
  const doacoesPagina = stats.doacoesRecentes.slice(
    (paginaAtualDoacoes - 1) * DOACOES_POR_PAGINA, paginaAtualDoacoes * DOACOES_POR_PAGINA);

  const inscricoesRecentes = stats.inscricoesRecentes ?? [];
  const totalPaginasInscricoes = Math.max(1, Math.ceil(inscricoesRecentes.length / INSCRICOES_POR_PAGINA));
  const paginaAtualInscricoes = Math.min(paginaInscricoes, totalPaginasInscricoes);
  const inscricoesPagina = inscricoesRecentes.slice(
    (paginaAtualInscricoes - 1) * INSCRICOES_POR_PAGINA, paginaAtualInscricoes * INSCRICOES_POR_PAGINA);

  return (
    <>
      <div className="kpis">
        <div className="kpi kpi-primary">
          <div className="lbl">Total arrecadado</div><div className="val">{formatarMoeda(stats.totalArrecadado)}</div></div>
        <div className="kpi card">
          <div className="lbl">Campanhas ativas</div><div className="val">{stats.campanhasAtivas}</div></div>
        <div className="kpi kpi-dark">
          <div className="lbl">Campanhas encerradas</div><div className="val">{stats.campanhasEncerradas}</div></div>
        <div className="kpi card">
          <div className="lbl">Doadores ativos</div><div className="val">{stats.doadoresAtivos}</div></div>
        <div className="kpi card">
          <div className="lbl">Doadores recorrentes</div><div className="val">{stats.doadoresRecorrentes}</div></div>
        <div className="kpi card">
          <div className="lbl">Vagas de voluntariado ativas</div><div className="val">{stats.vagasAtivas ?? Math.max(0, (stats.vagasPublicadas ?? 0) - (stats.vagasEncerradas ?? 0))}</div></div>
        <div className="kpi kpi-dark">
          <div className="lbl">Vagas de voluntariado encerradas</div><div className="val">{stats.vagasEncerradas}</div></div>
      </div>

      <div className="charts">
        <GraficoMensal stats={stats} />
        <GraficoCategorias stats={stats} />
      </div>
      <div className="charts charts-triple">
        <TopCampanhas stats={stats} />
        <GraficoStatusDoacoes stats={stats} />
        <GraficoVoluntariado stats={stats} />
      </div>
      <div className="chart-card card" style={{ marginBottom: 20 }}>
        <h3>Relatório</h3>
        <p className="muted" style={{ fontSize: 13, marginBottom: 14 }}>Gere um relatório com todos os indicadores acima para prestação de contas ou reuniões.</p>
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
          <button type="button" className="btn btn-fill" onClick={() => window.print()}>Gerar relatório (PDF)</button>
          <button type="button" className="btn btn-line" onClick={() => exportarCsv(stats, usuario?.nome ?? 'Instituição')}>Exportar CSV</button>
        </div>
      </div>
      <Relatorio stats={stats} nomeOng={usuario?.nome ?? 'Instituição'} />

      <h3 className="table-title">Últimas doações</h3>
      <div className="table-card card">
        <table>
          <thead><tr><th>Doador</th><th>Campanha</th><th>Valor</th><th>Data</th><th>Status</th></tr></thead>
          <tbody>
            {doacoesPagina.map((d) => {
              const rotulo = rotuloStatusDoacao(d.status);
              return (
                <tr key={d.id}>
                  <td>{d.doadorNome}</td><td>{d.campanhaTitulo}</td><td>{formatarMoeda(d.valor)}</td>
                  <td>{formatarData(d.criadaEm)}</td>
                  <td><span className={`status ${rotulo.classe}`}>{rotulo.texto}</span></td>
                </tr>
              );
            })}
            {stats.doacoesRecentes.length === 0 && (
              <tr><td colSpan={5} className="muted">Nenhuma doação recebida ainda.</td></tr>
            )}
          </tbody>
        </table>
        {totalPaginasDoacoes > 1 && (
          <div className="pagination table-pagination">
            {Array.from({ length: totalPaginasDoacoes }, (_, i) => i + 1).map((p) => (
              <button key={p} type="button" className={p === paginaAtualDoacoes ? 'active' : ''}
                aria-label={`Página ${p}`} aria-current={p === paginaAtualDoacoes ? 'page' : undefined}
                onClick={() => setPaginaDoacoes(p)}>{p}</button>
            ))}
          </div>
        )}
      </div>

      <h3 className="table-title" style={{ marginTop: 20 }}>Últimas inscrições em vagas de voluntariado</h3>
      <div className="table-card card">
        <table>
          <thead><tr><th>Voluntário</th><th>Vaga</th><th>Participação</th><th>Inscrito em</th><th>Status</th></tr></thead>
          <tbody>
            {inscricoesPagina.map((i) => {
              const rotulo = rotuloStatusInscricao(i.status);
              return (
                <tr key={i.id}>
                  <td>{i.voluntarioNome}</td><td>{i.vagaTitulo}</td>
                  <td>{formatarData(i.horarioInicio)}</td>
                  <td>{formatarData(i.criadaEm)}</td>
                  <td><span className={`status ${rotulo.classe}`}>{rotulo.texto}</span></td>
                </tr>
              );
            })}
            {inscricoesRecentes.length === 0 && (
              <tr><td colSpan={5} className="muted">Nenhuma inscrição recebida ainda.</td></tr>
            )}
          </tbody>
        </table>
        {totalPaginasInscricoes > 1 && (
          <div className="pagination table-pagination">
            {Array.from({ length: totalPaginasInscricoes }, (_, n) => n + 1).map((p) => (
              <button key={p} type="button" className={p === paginaAtualInscricoes ? 'active' : ''}
                aria-label={`Página ${p}`} aria-current={p === paginaAtualInscricoes ? 'page' : undefined}
                onClick={() => setPaginaInscricoes(p)}>{p}</button>
            ))}
          </div>
        )}
      </div>
    </>
  );
}

function CampanhasAba({ ongId, periodo }) {
  const [campanhas, setCampanhas] = useState([]);
  const [carregando, setCarregando] = useState(true);
  const [campanhaSelecionada, setCampanhaSelecionada] = useState(null);

  function carregar() {
    setCarregando(true);
    listarCampanhasDaOng(ongId).then(setCampanhas).catch(() => setCampanhas([])).finally(() => setCarregando(false));
  }

  useEffect(() => { carregar(); }, [ongId]);

  const campanhasFiltradas = filtrarPorPeriodo(campanhas, periodo);

  if (campanhaSelecionada) {
    return (
      <CampanhaDetalheAba
        campanhaId={campanhaSelecionada.id}
        campanhaCodigo={campanhaSelecionada.codigo}
        periodo={periodo}
        onVoltar={() => setCampanhaSelecionada(null)}
      />
    );
  }

  return (
    <div className="table-card card">
      {carregando && <div className="page-loading">Carregando...</div>}
      {!carregando && campanhasFiltradas.length === 0 && <p className="muted" style={{ padding: 22 }}>{campanhas.length === 0 ? 'Nenhuma campanha publicada ainda.' : 'Nenhuma campanha criada neste período.'}</p>}
      {!carregando && campanhasFiltradas.length > 0 && (
        <table>
          <thead>
            <tr><th>Campanha</th><th>Arrecadado</th><th>Progresso</th><th>Prazo</th><th>Status</th><th /></tr>
          </thead>
          <tbody>
            {campanhasFiltradas.map((c) => {
              const percentual = Math.min(100, Math.round((c.valorArrecadado / c.metaValor) * 100));
              const finalizada = c.status === 'ENCERRADA';
              return (
                <tr key={c.id}>
                  <td>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
                      <span style={{ fontWeight: 700 }}>{c.titulo}</span>
                      <span className="badge badge-fern" style={{ width: 'fit-content' }}>{c.categoria}</span>
                    </div>
                  </td>
                  <td>{formatarMoeda(c.valorArrecadado)} de {formatarMoeda(c.metaValor)}</td>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <div className="progress-wrap" style={{ width: 70 }}><div className="progress-fill" style={{ width: `${percentual}%` }} /></div>
                      <span className="muted" style={{ fontSize: 11.5 }}>{percentual}%</span>
                    </div>
                  </td>
                  <td className="muted">{c.prazo ? `Encerra em ${formatarDataCompleta(c.prazo)}` : 'Sem prazo definido'}</td>
                  <td>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 5, alignItems: 'flex-start' }}>
                      <span className={`status ${finalizada ? 'finalizada' : 'em-andamento'}`}>{finalizada ? 'Finalizada' : 'Em andamento'}</span>
                      {c.prestacaoContasPendente && (
                        <span className="status pend" title="Adicione uma atualização e a prestação de contas para os doadores">
                          Pendente prestação de contas
                        </span>
                      )}
                    </div>
                  </td>
                  <td><button className="btn btn-line btn-sm" onClick={() => setCampanhaSelecionada(c)}>Ver detalhes</button></td>
                </tr>
              );
            })}
          </tbody>
        </table>
      )}
    </div>
  );
}

function CampanhaDetalheAba({ campanhaId, campanhaCodigo, periodo, onVoltar }) {
  const [campanha, setCampanha] = useState(null);
  const [doacoes, setDoacoes] = useState([]);
  const [carregando, setCarregando] = useState(true);
  const [expandidaId, setExpandidaId] = useState(null);

  function carregar() {
    setCarregando(true);
    Promise.all([buscarCampanha(campanhaCodigo), doacoesPorCampanha(campanhaId)])
      .then(([c, d]) => { setCampanha(c); setDoacoes(filtrarPorPeriodo(d, periodo)); })
      .catch(() => { setCampanha(null); setDoacoes([]); })
      .finally(() => setCarregando(false));
  }

  useEffect(() => { carregar(); }, [campanhaId, periodo.inicio, periodo.fim]);

  if (carregando) return <div className="page-loading">Carregando campanha...</div>;
  if (!campanha) return <div className="page-empty">Campanha não encontrada.</div>;

  const percentual = Math.min(100, Math.round((campanha.valorArrecadado / campanha.metaValor) * 100));
  const finalizada = campanha.status === 'ENCERRADA';

  return (
    <div>
      <button type="button" className="back-btn" style={{ border: 'none', cursor: 'pointer', marginBottom: 16 }} onClick={onVoltar}>
        ← Voltar
      </button>

      {finalizada && campanha.atualizacoes?.length === 0 && campanha.documentos?.length === 0 && (
        <div className="alert alert-success">
          Esta campanha foi encerrada. Registre uma atualização e a prestação de contas para mostrar aos doadores como as doações foram utilizadas.
        </div>
      )}

      <div className="card" style={{ padding: 0, marginBottom: 20, overflow: 'hidden' }}>
        <div style={{ background: 'var(--ink)', padding: '16px 22px' }}>
          <h3 style={{ fontFamily: 'var(--font-display)', fontSize: 16, color: '#fff' }}>Detalhes</h3>
        </div>
        <div style={{ padding: 22 }}>
        {campanha.imagemUrl && (
          <img src={campanha.imagemUrl} alt={campanha.titulo}
            style={{ width: '100%', maxHeight: 240, objectFit: 'cover', borderRadius: 14, marginBottom: 16 }} />
        )}

        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 12, flexWrap: 'wrap' }}>
          <div>
            <span className="badge badge-fern" style={{ marginBottom: 10, display: 'inline-block' }}>{campanha.categoria}</span>
            <h3 style={{ fontFamily: 'var(--font-display)', fontSize: 19 }}>{campanha.titulo}</h3>
          </div>
          <span className={`status ${finalizada ? 'finalizada' : 'em-andamento'}`}>{finalizada ? 'Finalizada' : 'Em andamento'}</span>
        </div>

        <div className="progress-wrap" style={{ marginTop: 16 }}><div className="progress-fill" style={{ width: `${percentual}%` }} /></div>
        <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 8, fontSize: 12.5, marginTop: 8, color: 'var(--ink-soft)' }}>
          <span>{formatarMoeda(campanha.valorArrecadado)} arrecadado</span>
          <span>Meta: {formatarMoeda(campanha.metaValor)}</span>
          <span>{campanha.totalDoadores} doadores</span>
          <span>{campanha.prazo ? `Encerra em ${formatarDataCompleta(campanha.prazo)}` : 'Sem prazo definido'}</span>
        </div>

        <p className="muted" style={{ fontSize: 13.5, lineHeight: 1.6, marginTop: 16 }}>
          {campanha.descricao}
        </p>

        <hr className="form-divider" />
        <AtualizacoesCard campanha={campanha} onAtualizado={carregar} embutido />

        <hr className="form-divider" />
        <PrestacaoContasCard campanha={campanha} onAtualizado={carregar} embutido />
        </div>
      </div>

      <div className="card" style={{ padding: 0, marginTop: 20, overflow: 'hidden' }}>
        <div style={{ background: 'var(--blush-dark)', padding: '16px 22px' }}>
          <h3 style={{ fontFamily: 'var(--font-display)', fontSize: 16, color: '#fff' }}>Doações</h3>
        </div>
        <div style={{ padding: 22 }}>
        {doacoes.length === 0 && <p className="muted">Nenhuma doação recebida ainda.</p>}
        {doacoes.map((d) => {
          const rotulo = rotuloStatusDoacao(d.status);
          const expandida = expandidaId === d.id;
          return (
            <div key={d.id} className="my-item-row">
              <div className="my-item">
                <span><span style={{ fontSize: 13, fontWeight: 700 }}>{d.doadorNome}</span><br /><span className="muted" style={{ fontSize: 11.5 }}>{formatarMoeda(d.valor)} · {formatarData(d.criadaEm)}</span></span>
                <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
                  <span className={`status ${rotulo.classe}`}>{rotulo.texto}</span>
                  <button type="button" className="chevron-toggle-btn" aria-label={expandida ? 'Recolher detalhes' : 'Ver detalhes'}
                    onClick={() => setExpandidaId(expandida ? null : d.id)}>
                    {expandida ? '▼' : '▲'}
                  </button>
                </div>
              </div>
              {expandida && <DoacaoDetalheInline doacao={d} ehInstituicao={true} onAtualizado={carregar} />}
            </div>
          );
        })}
        </div>
      </div>
    </div>
  );
}

function VagasAba({ ongId, periodo, abrirVaga }) {
  const [vagas, setVagas] = useState([]);
  const [carregando, setCarregando] = useState(true);
  const [vagaSelecionada, setVagaSelecionada] = useState(null);

  function carregar() {
    setCarregando(true);
    listarVagasDaOng(ongId).then(setVagas).catch(() => setVagas([])).finally(() => setCarregando(false));
  }

  useEffect(() => { carregar(); }, [ongId]);

  useEffect(() => {
    if (!abrirVaga || vagas.length === 0) return;
    const alvo = vagas.find((v) => v.codigo === abrirVaga.codigo);
    if (alvo) setVagaSelecionada(alvo);
  }, [abrirVaga?.codigo, abrirVaga?.chave, vagas]);

  // Vagas não têm data de criação: o período é aplicado ao início da atividade.
  const vagasFiltradas = filtrarPorPeriodo(vagas, periodo, 'periodoInicio');

  if (vagaSelecionada) {
    return (
      <VagaDetalheAba
        vagaId={vagaSelecionada.id}
        vagaCodigo={vagaSelecionada.codigo}
        periodo={periodo}
        onVoltar={() => setVagaSelecionada(null)}
      />
    );
  }

  return (
    <div className="table-card card">
      {carregando && <div className="page-loading">Carregando...</div>}
      {!carregando && vagasFiltradas.length === 0 && <p className="muted" style={{ padding: 22 }}>{vagas.length === 0 ? 'Nenhuma vaga publicada ainda.' : 'Nenhuma vaga com início neste período.'}</p>}
      {!carregando && vagasFiltradas.length > 0 && (
        <table>
          <thead>
            <tr><th>Vaga</th><th>Vagas preenchidas</th><th>Período</th><th /></tr>
          </thead>
          <tbody>
            {vagasFiltradas.map((v) => {
              const total = v.totalVagas ?? 0;
              const preenchidas = v.vagasPreenchidas ?? 0;
              const percentual = total > 0 ? Math.min(100, Math.round((preenchidas / total) * 100)) : 0;
              return (
                <tr key={v.id}>
                  <td>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
                      <span style={{ fontWeight: 700 }}>{v.titulo}</span>
                      <span className="badge badge-fern" style={{ width: 'fit-content' }}>{v.categoria}</span>
                    </div>
                  </td>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <div className="progress-wrap" style={{ width: 70 }}><div className="progress-fill" style={{ width: `${percentual}%` }} /></div>
                      <span className="muted" style={{ fontSize: 11.5 }}>{preenchidas} de {total}</span>
                    </div>
                  </td>
                  <td className="muted">{formatarPeriodo(v.periodoInicio, v.periodoFim)}</td>
                  <td><button className="btn btn-line btn-sm" onClick={() => setVagaSelecionada(v)}>Ver detalhes</button></td>
                </tr>
              );
            })}
          </tbody>
        </table>
      )}
    </div>
  );
}

function ChatIcon() {
  return (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M4 4h16a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H9l-5 4v-4H4a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2z" />
    </svg>
  );
}

function VagaDetalheAba({ vagaId, vagaCodigo, periodo, onVoltar }) {
  const [vaga, setVaga] = useState(null);
  const [inscricoes, setInscricoes] = useState([]);
  const [carregando, setCarregando] = useState(true);
  const [expandidaId, setExpandidaId] = useState(null);
  const [chatVoluntario, setChatVoluntario] = useState(null);

  function carregar() {
    setCarregando(true);
    Promise.all([buscarVaga(vagaCodigo), inscricoesPorVaga(vagaId)])
      .then(([v, i]) => { setVaga(v); setInscricoes(filtrarPorPeriodo(i, periodo)); })
      .catch(() => { setVaga(null); setInscricoes([]); })
      .finally(() => setCarregando(false));
  }

  useEffect(() => { carregar(); }, [vagaId, periodo.inicio, periodo.fim]);

  if (carregando) return <div className="page-loading">Carregando vaga...</div>;
  if (!vaga) return <div className="page-empty">Vaga não encontrada.</div>;

  const total = vaga.totalVagas ?? 0;
  const preenchidas = vaga.vagasPreenchidas ?? 0;
  const percentual = total > 0 ? Math.min(100, Math.round((preenchidas / total) * 100)) : 0;

  return (
    <div>
      <button type="button" className="back-btn" style={{ border: 'none', cursor: 'pointer', marginBottom: 16 }} onClick={onVoltar}>
        ← Voltar
      </button>

      <div className="card" style={{ padding: 0, marginBottom: 20, overflow: 'hidden' }}>
        <div style={{ background: 'var(--ink)', padding: '16px 22px' }}>
          <h3 style={{ fontFamily: 'var(--font-display)', fontSize: 16, color: '#fff' }}>Detalhes</h3>
        </div>
        <div style={{ padding: 22 }}>
        <div style={{ display: 'grid', gridTemplateColumns: vaga.imagens?.length > 0 ? '1.6fr 1fr' : '1fr', gap: 24, alignItems: 'start' }}>
          <div>
            <span className="badge badge-fern" style={{ marginBottom: 10, display: 'inline-block' }}>{vaga.categoria}</span>
            <h3 style={{ fontFamily: 'var(--font-display)', fontSize: 19 }}>{vaga.titulo}</h3>

            <div className="progress-wrap" style={{ marginTop: 16 }}><div className="progress-fill" style={{ width: `${percentual}%` }} /></div>
            <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 8, fontSize: 12.5, marginTop: 8, color: 'var(--ink-soft)' }}>
              <span>{preenchidas} de {total} vagas preenchidas</span>
              <span>{formatarPeriodo(vaga.periodoInicio, vaga.periodoFim)}</span>
            </div>

            <hr className="form-divider" style={{ margin: '18px 0' }} />

            <p className="muted" style={{ fontSize: 13.5, lineHeight: 1.6 }}>
              {vaga.descricao}
            </p>
            {vaga.requisitos && (
              <div className="muted" style={{ fontSize: 13.5 }}>
                <b>Requisitos:</b>
                <ul className="vol-list" style={{ marginTop: 4 }}>
                  {vaga.requisitos.split(';').map((r) => r.trim()).filter(Boolean).map((r, i) => <li key={i}>{r}</li>)}
                </ul>
              </div>
            )}
            {formatarEndereco(vaga) && (
              <p className="muted" style={{ fontSize: 13.5 }}>{formatarEndereco(vaga)}</p>
            )}
          </div>

          {vaga.imagens?.length > 0 && (
            <div className="vol-gallery" style={{ margin: 0, gridTemplateColumns: 'repeat(2, 1fr)' }}>
              {vaga.imagens.map((url, i) => (
                <img key={i} src={url} alt={`${vaga.titulo} — foto ${i + 1}`} />
              ))}
            </div>
          )}
        </div>
        </div>
      </div>

      <div className="card" style={{ padding: 0, marginTop: 20, overflow: 'hidden' }}>
        <div style={{ background: 'var(--blush-dark)', padding: '16px 22px' }}>
          <h3 style={{ fontFamily: 'var(--font-display)', fontSize: 16, color: '#fff' }}>Inscrições</h3>
        </div>
        <div style={{ padding: 22 }}>
        {inscricoes.length === 0 && <p className="muted">Nenhuma inscrição recebida ainda.</p>}
        {inscricoes.map((i) => {
          const rotulo = rotuloStatusInscricao(i.status);
          const expandida = expandidaId === i.id;
          return (
            <div key={i.id} className="my-item-row">
              <div className="my-item">
                <span><span style={{ fontSize: 13, fontWeight: 700, marginRight: 8 }}>{i.voluntarioNome}</span><ReputacaoVoluntario reputacao={i.reputacaoVoluntario} tamanho={11} naoComparecimentos={i.naoComparecimentosVoluntario} /><br /><span className="muted" style={{ fontSize: 11.5 }}>{formatarDataHora(i.horarioInicio)} até {formatarDataHora(i.horarioFim)}</span></span>
                <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
                  <span className={`status ${rotulo.classe}`}>{rotulo.texto}</span>
                  <button type="button" className="chevron-toggle-btn" aria-label={`Conversar com ${i.voluntarioNome}`} title="Conversar com o voluntário"
                    onClick={() => setChatVoluntario({ id: i.voluntarioId, nome: i.voluntarioNome })}>
                    <ChatIcon />
                  </button>
                  <button type="button" className="chevron-toggle-btn" aria-label={expandida ? 'Recolher detalhes' : 'Ver detalhes'}
                    onClick={() => setExpandidaId(expandida ? null : i.id)}>
                    {expandida ? '▼' : '▲'}
                  </button>
                </div>
              </div>
              {expandida && <InscricaoDetalheInline inscricao={i} ehInstituicao={true} onAtualizado={carregar} />}
            </div>
          );
        })}
        </div>
      </div>

      <ChatModal
        aberto={Boolean(chatVoluntario)}
        onFechar={() => setChatVoluntario(null)}
        voluntarioId={chatVoluntario?.id}
        voluntarioNome={chatVoluntario?.nome}
      />
    </div>
  );
}
