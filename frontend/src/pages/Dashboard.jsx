import { useEffect, useState } from 'react';
import Header from '../components/Header';
import SupportButton from '../components/SupportButton';
import DadosCadastroAba from '../components/DadosCadastroAba';
import ConversasAba from '../components/ConversasAba';
import ProfilePhotoUpload from '../components/ProfilePhotoUpload';
import { useAuth } from '../context/AuthContext';
import { buscarEstatisticas } from '../api/dashboardApi';
import { listarCampanhasDaOng, buscarCampanha } from '../api/campanhaApi';
import { doacoesPorCampanha } from '../api/doacaoApi';
import { inscricoesDaOng, atualizarStatusInscricao } from '../api/voluntariadoApi';
import { formatarMoeda, formatarData, formatarDataCompleta, formatarDataHora, rotuloStatusDoacao } from '../utils/format';
import DoacaoDetalheInline from '../components/DoacaoDetalheInline';

const CORES_CATEGORIA = ['var(--fern)', 'var(--gold)', 'var(--blush-mid)', 'var(--tea)'];

export default function Dashboard() {
  const { usuario } = useAuth();
  const [aba, setAba] = useState('painel');

  return (
    <div>
      <Header active="painel" />
      <div className="dash">
        <aside className="dash-side">
          <ProfilePhotoUpload />
          <div className="dash-profile-nome">{usuario.nome}</div>
          {usuario.cnpj && <div className="dash-profile-doc">{usuario.cnpj}</div>}
          <a className={aba === 'painel' ? 'active' : ''} onClick={() => setAba('painel')}> Painel</a>
          <a className={aba === 'campanhas' ? 'active' : ''} onClick={() => setAba('campanhas')}> Campanhas</a>
          <a className={aba === 'voluntarios' ? 'active' : ''} onClick={() => setAba('voluntarios')}> Voluntários</a>
          <a className={aba === 'mensagens' ? 'active' : ''} onClick={() => setAba('mensagens')}> Mensagens</a>
          <a className={aba === 'dados' ? 'active' : ''} onClick={() => setAba('dados')}> Meus dados</a>
        </aside>
        <div className="dash-main">
          <div className="dash-top">
            <h2>Olá, {usuario.nome}</h2>
            {aba !== 'dados' && (
              <span className="period-select">Últimos 30 dias <span className="chevron">⌄</span></span>
            )}
          </div>
          {aba === 'painel' && <PainelAba />}
          {aba === 'campanhas' && <CampanhasAba ongId={usuario.id} />}
          {aba === 'voluntarios' && <VoluntariosAba />}
          {aba === 'mensagens' && <ConversasAba />}
          {aba === 'dados' && <DadosCadastroAba nomeLabel="Nome da instituição" documentoLabel="CNPJ" documentoValor={usuario.cnpj} isInstituicao />}
        </div>
      </div>
      <SupportButton />
    </div>
  );
}

function PainelAba() {
  const [stats, setStats] = useState(null);

  useEffect(() => {
    buscarEstatisticas().then(setStats).catch(() => setStats(null));
  }, []);

  if (!stats) return <div className="page-loading">Carregando painel...</div>;

  const maxMensal = Math.max(1, ...stats.arrecadacaoMensal.map(Number));
  const categorias = Object.entries(stats.doacoesPorCategoria);
  let acumulado = 0;
  const fatias = categorias.map(([, pct], i) => {
    const inicio = acumulado;
    acumulado += pct;
    return `${CORES_CATEGORIA[i % CORES_CATEGORIA.length]} ${inicio}% ${acumulado}%`;
  });

  return (
    <>
      <div className="kpis">
        <div className="kpi kpi-primary">
          <div className="lbl">Total arrecadado</div><div className="val">{formatarMoeda(stats.totalArrecadado)}</div></div>
        <div className="kpi card">
          <div className="lbl">Doadores ativos</div><div className="val">{stats.doadoresAtivos}</div></div>
        <div className="kpi card">
          <div className="lbl">Campanhas ativas</div><div className="val">{stats.campanhasAtivas}</div></div>
        <div className="kpi kpi-dark">
          <div className="lbl">Conversão</div><div className="val">{stats.taxaConversao.toFixed(1)}%</div></div>
      </div>

      <div className="charts">
        <div className="chart-card card">
          <h3>Arrecadação mensal</h3>
          <div className="bars">
            {stats.arrecadacaoMensal.map((valor, i) => (
              <div key={i} className="bar" style={{ height: `${Math.max(4, (Number(valor) / maxMensal) * 100)}%` }} />
            ))}
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
            {stats.mesesLabel.map((mes) => <span key={mes} className="bar-lbl">{mes}</span>)}
          </div>
        </div>
        <div className="chart-card card chart-card-dark">
          <h3>Doações por categoria</h3>
          {categorias.length > 0 ? (
            <>
              <div className="donut" style={{ background: `conic-gradient(${fatias.join(', ')})` }} />
              <div className="legend">
                {categorias.map(([nome, pct], i) => (
                  <div key={nome}><span style={{ background: CORES_CATEGORIA[i % CORES_CATEGORIA.length] }} />{nome} — {pct.toFixed(0)}%</div>
                ))}
              </div>
            </>
          ) : <p className="muted" style={{ fontSize: 13 }}>Ainda sem doações registradas.</p>}
        </div>
      </div>

      <div className="table-card card">
        <table>
          <thead><tr><th>Doador</th><th>Campanha</th><th>Valor</th><th>Data</th><th>Status</th></tr></thead>
          <tbody>
            {stats.doacoesRecentes.map((d) => (
              <tr key={d.id}>
                <td>{d.doadorNome}</td><td>{d.campanhaTitulo}</td><td>{formatarMoeda(d.valor)}</td>
                <td>{formatarData(d.criadaEm)}</td>
                <td><span className={`status ${d.status === 'CONFIRMADA' ? 'ok' : 'pend'}`}>
                  {d.status === 'CONFIRMADA' ? 'Confirmado' : 'Processando'}
                </span></td>
              </tr>
            ))}
            {stats.doacoesRecentes.length === 0 && (
              <tr><td colSpan={5} className="muted">Nenhuma doação recebida ainda.</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </>
  );
}

function CampanhasAba({ ongId }) {
  const [campanhas, setCampanhas] = useState([]);
  const [carregando, setCarregando] = useState(true);
  const [campanhaSelecionadaId, setCampanhaSelecionadaId] = useState(null);

  function carregar() {
    setCarregando(true);
    listarCampanhasDaOng(ongId).then(setCampanhas).catch(() => setCampanhas([])).finally(() => setCarregando(false));
  }

  useEffect(() => { carregar(); }, [ongId]);

  if (campanhaSelecionadaId) {
    return <CampanhaDetalheAba campanhaId={campanhaSelecionadaId} onVoltar={() => setCampanhaSelecionadaId(null)} />;
  }

  return (
    <div className="table-card card">
      {carregando && <div className="page-loading">Carregando...</div>}
      {!carregando && campanhas.length === 0 && <p className="muted" style={{ padding: 22 }}>Nenhuma campanha publicada ainda.</p>}
      {!carregando && campanhas.length > 0 && (
        <table>
          <thead>
            <tr><th>Campanha</th><th>Arrecadado</th><th>Progresso</th><th>Prazo</th><th>Status</th><th /></tr>
          </thead>
          <tbody>
            {campanhas.map((c) => {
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
                  <td><span className={`status ${finalizada ? 'finalizada' : 'em-andamento'}`}>{finalizada ? 'Finalizada' : 'Em andamento'}</span></td>
                  <td><button className="btn btn-line btn-sm" onClick={() => setCampanhaSelecionadaId(c.id)}>Ver detalhes</button></td>
                </tr>
              );
            })}
          </tbody>
        </table>
      )}
    </div>
  );
}

function CampanhaDetalheAba({ campanhaId, onVoltar }) {
  const [campanha, setCampanha] = useState(null);
  const [doacoes, setDoacoes] = useState([]);
  const [carregando, setCarregando] = useState(true);
  const [expandidaId, setExpandidaId] = useState(null);

  function carregar() {
    setCarregando(true);
    Promise.all([buscarCampanha(campanhaId), doacoesPorCampanha(campanhaId)])
      .then(([c, d]) => { setCampanha(c); setDoacoes(d); })
      .catch(() => { setCampanha(null); setDoacoes([]); })
      .finally(() => setCarregando(false));
  }

  useEffect(() => { carregar(); }, [campanhaId]);

  if (carregando) return <div className="page-loading">Carregando campanha...</div>;
  if (!campanha) return <div className="page-empty">Campanha não encontrada.</div>;

  const percentual = Math.min(100, Math.round((campanha.valorArrecadado / campanha.metaValor) * 100));
  const finalizada = campanha.status === 'ENCERRADA';

  return (
    <div>
      <button type="button" className="back-btn" style={{ border: 'none', cursor: 'pointer', marginBottom: 16 }} onClick={onVoltar}>
        ← Voltar
      </button>

      <div className="card" style={{ padding: 22, marginBottom: 20 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 12, flexWrap: 'wrap' }}>
          <div>
            <span className="badge badge-fern" style={{ marginBottom: 10, display: 'inline-block' }}>{campanha.categoria}</span>
            <h3 style={{ fontFamily: 'var(--font-display)', fontSize: 19 }}>{campanha.titulo}</h3>
          </div>
          <span className={`status ${finalizada ? 'finalizada' : 'em-andamento'}`}>{finalizada ? 'Finalizada' : 'Em andamento'}</span>
        </div>

        {campanha.imagemUrl && (
          <img src={campanha.imagemUrl} alt={campanha.titulo}
            style={{ width: '100%', maxHeight: 240, objectFit: 'cover', borderRadius: 14, margin: '16px 0' }} />
        )}

        <p className="muted" style={{ fontSize: 13.5, lineHeight: 1.6, marginTop: campanha.imagemUrl ? 0 : 16 }}>
          {campanha.descricao}
        </p>

        <div className="progress-wrap" style={{ marginTop: 16 }}><div className="progress-fill" style={{ width: `${percentual}%` }} /></div>
        <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 8, fontSize: 12.5, marginTop: 8, color: 'var(--ink-soft)' }}>
          <span>{formatarMoeda(campanha.valorArrecadado)} arrecadado</span>
          <span>Meta: {formatarMoeda(campanha.metaValor)}</span>
          <span>{campanha.totalDoadores} doadores</span>
          <span>{campanha.prazo ? `Encerra em ${formatarDataCompleta(campanha.prazo)}` : 'Sem prazo definido'}</span>
        </div>
      </div>

      {campanha.atualizacoes?.length > 0 && (
        <div className="card" style={{ padding: 22, marginBottom: 20 }}>
          <h3 style={{ fontFamily: 'var(--font-display)', fontSize: 16, marginBottom: 4 }}>Atualizações</h3>
          <div className="timeline">
            {campanha.atualizacoes.map((a) => (
              <div key={a.id} className="tl-item">
                <div className="tl-date">{formatarData(a.data)}</div>
                <div className="tl-body">{a.texto}</div>
              </div>
            ))}
          </div>
        </div>
      )}

      {campanha.documentos?.length > 0 && (
        <div className="card" style={{ padding: 22, marginBottom: 20 }}>
          <h3 style={{ fontFamily: 'var(--font-display)', fontSize: 16, marginBottom: 14 }}>Prestação de contas</h3>
          {campanha.documentos.map((d) => (
            <div key={d.id} className="doc-row">
              <span>🧾 {d.descricao} ({formatarMoeda(d.valor)})</span>
              <span className="muted">{formatarData(d.data)}</span>
            </div>
          ))}
        </div>
      )}

      <div className="card" style={{ padding: 22 }}>
        <h3 style={{ fontFamily: 'var(--font-display)', fontSize: 16, marginBottom: 18 }}>Doações</h3>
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
  );
}

function VoluntariosAba() {
  const [inscricoes, setInscricoes] = useState([]);
  const [carregando, setCarregando] = useState(true);

  function carregar() {
    setCarregando(true);
    inscricoesDaOng().then(setInscricoes).catch(() => setInscricoes([])).finally(() => setCarregando(false));
  }

  useEffect(() => { carregar(); }, []);

  async function mudarStatus(id, status) {
    await atualizarStatusInscricao(id, status);
    carregar();
  }

  return (
    <div className="card" style={{ padding: 22 }}>
      <h3 style={{ fontFamily: 'var(--font-display)', fontSize: 16, marginBottom: 18 }}>Inscrições de voluntariado</h3>
      {carregando && <div className="page-loading">Carregando...</div>}
      {!carregando && inscricoes.length === 0 && <p className="muted">Nenhuma inscrição recebida ainda.</p>}
      {!carregando && inscricoes.map((i) => (
        <div key={i.id} className="my-item">
          <span>{i.voluntarioNome}<br /><span className="muted" style={{ fontSize: 11 }}>{i.vagaTitulo} · {formatarDataHora(i.horarioInicio)} até {formatarDataHora(i.horarioFim)}</span></span>
          {i.status === 'PENDENTE' && (
            <div style={{ display: 'flex', gap: 8 }}>
              <button className="btn btn-fill btn-sm" onClick={() => mudarStatus(i.id, 'CONFIRMADA')}>Confirmar</button>
              <button className="btn btn-line btn-sm" onClick={() => mudarStatus(i.id, 'CANCELADA')}>Recusar</button>
            </div>
          )}
          {i.status === 'CONFIRMADA' && (
            <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
              <span className="status ok">Confirmado</span>
              <button className="btn btn-gold btn-sm" onClick={() => mudarStatus(i.id, 'CONCLUIDA')}>Concluir</button>
            </div>
          )}
          {i.status === 'CONCLUIDA' && <span className="status ok">Concluído</span>}
          {i.status === 'CANCELADA' && <span className="status pend">Recusado</span>}
        </div>
      ))}
    </div>
  );
}
