import { useEffect, useState } from 'react';
import LogoMark from '../components/Logo';
import { useAuth } from '../context/AuthContext';
import { buscarEstatisticas } from '../api/dashboardApi';
import { criarCampanha, listarCampanhasDaOng } from '../api/campanhaApi';
import { inscricoesDaOng, atualizarStatusInscricao } from '../api/voluntariadoApi';
import { formatarMoeda, formatarData } from '../utils/format';

const CORES_CATEGORIA = ['var(--fern)', 'var(--gold)', 'var(--blush-mid)', 'var(--tea)'];

export default function Dashboard() {
  const { usuario } = useAuth();
  const [aba, setAba] = useState('painel');

  return (
    <div className="dash">
      <aside className="dash-side">
        <div className="logo"><span className="mark"><LogoMark /></span> Solidare</div>
        <a className={aba === 'painel' ? 'active' : ''} onClick={() => setAba('painel')}>📊 Painel</a>
        <a className={aba === 'campanhas' ? 'active' : ''} onClick={() => setAba('campanhas')}>📣 Campanhas</a>
        <a className={aba === 'voluntarios' ? 'active' : ''} onClick={() => setAba('voluntarios')}>👥 Voluntários</a>
      </aside>
      <div className="dash-main">
        <div className="dash-top">
          <h2>Olá, {usuario.nome}</h2>
          <span className="badge badge-tea">Últimos 30 dias ▾</span>
        </div>
        {aba === 'painel' && <PainelAba />}
        {aba === 'campanhas' && <CampanhasAba ongId={usuario.id} />}
        {aba === 'voluntarios' && <VoluntariosAba />}
      </div>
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
        <div className="kpi card"><div className="icon-circle" style={{ background: 'var(--tea-light)' }}>💰</div>
          <div><div className="lbl">Total arrecadado</div><div className="val">{formatarMoeda(stats.totalArrecadado)}</div></div></div>
        <div className="kpi card"><div className="icon-circle" style={{ background: 'var(--gold-light)' }}>🧑</div>
          <div><div className="lbl">Doadores ativos</div><div className="val">{stats.doadoresAtivos}</div></div></div>
        <div className="kpi card"><div className="icon-circle" style={{ background: '#EFE7DC' }}>📣</div>
          <div><div className="lbl">Campanhas ativas</div><div className="val">{stats.campanhasAtivas}</div></div></div>
        <div className="kpi card"><div className="icon-circle" style={{ background: 'var(--tea-light)' }}>📈</div>
          <div><div className="lbl">Conversão</div><div className="val">{stats.taxaConversao.toFixed(1)}%</div></div></div>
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
        <div className="chart-card card">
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
  const [mostrarForm, setMostrarForm] = useState(false);
  const [form, setForm] = useState({ titulo: '', descricao: '', categoria: 'Educação', metaValor: '', imagemUrl: '' });
  const [erro, setErro] = useState('');

  function carregar() {
    setCarregando(true);
    listarCampanhasDaOng(ongId).then(setCampanhas).catch(() => setCampanhas([])).finally(() => setCarregando(false));
  }

  useEffect(() => { carregar(); }, [ongId]);

  async function aoCriar(evento) {
    evento.preventDefault();
    setErro('');
    try {
      await criarCampanha({ ...form, metaValor: Number(form.metaValor) });
      setForm({ titulo: '', descricao: '', categoria: 'Educação', metaValor: '', imagemUrl: '' });
      setMostrarForm(false);
      carregar();
    } catch (e) {
      setErro(e.message);
    }
  }

  return (
    <div className="card" style={{ padding: 22 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 18 }}>
        <h3 style={{ fontFamily: 'var(--font-display)', fontSize: 16 }}>Minhas campanhas</h3>
        <button className="btn btn-fill btn-sm" onClick={() => setMostrarForm((v) => !v)}>
          {mostrarForm ? 'Cancelar' : '+ Nova campanha'}
        </button>
      </div>

      {mostrarForm && (
        <form onSubmit={aoCriar} style={{ marginBottom: 24, paddingBottom: 24, borderBottom: '1px solid var(--line)' }}>
          {erro && <div className="alert alert-error">{erro}</div>}
          <div className="field"><label>Título</label>
            <input required value={form.titulo} onChange={(e) => setForm({ ...form, titulo: e.target.value })} /></div>
          <div className="field"><label>Descrição</label>
            <textarea required rows={3} value={form.descricao} onChange={(e) => setForm({ ...form, descricao: e.target.value })} /></div>
          <div className="field"><label>Categoria</label>
            <input required value={form.categoria} onChange={(e) => setForm({ ...form, categoria: e.target.value })} /></div>
          <div className="field"><label>Meta (R$)</label>
            <input required type="number" min="1" value={form.metaValor} onChange={(e) => setForm({ ...form, metaValor: e.target.value })} /></div>
          <button className="btn btn-fill" type="submit">Publicar campanha</button>
        </form>
      )}

      {carregando && <div className="page-loading">Carregando...</div>}
      {!carregando && campanhas.length === 0 && <p className="muted">Nenhuma campanha publicada ainda.</p>}
      {!carregando && campanhas.map((c) => (
        <div key={c.id} className="doc-row">
          <span>{c.titulo} · {c.categoria}</span>
          <span className="muted">{formatarMoeda(c.valorArrecadado)} de {formatarMoeda(c.metaValor)}</span>
        </div>
      ))}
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
          <span>{i.voluntarioNome}<br /><span className="muted" style={{ fontSize: 11 }}>{i.vagaTitulo} · {i.vagaHorario}</span></span>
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
