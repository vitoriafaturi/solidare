import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import Header from '../components/Header';
import SupportButton from '../components/SupportButton';
import DadosCadastroAba from '../components/DadosCadastroAba';
import ProfilePhotoUpload from '../components/ProfilePhotoUpload';
import ConversasAba from '../components/ConversasAba';
import ContadorMensagens from '../components/ContadorMensagens';
import useMensagensNaoLidas from '../hooks/useMensagensNaoLidas';
import { useAuth } from '../context/AuthContext';
import { minhasDoacoes, meuImpacto } from '../api/doacaoApi';
import { minhasInscricoes, listarAvaliacoesDoVoluntario } from '../api/voluntariadoApi';
import { formatarMoeda, formatarData, formatarDataHora, formatarDataCompleta, rotuloStatusDoacao, rotuloStatusInscricao } from '../utils/format';
import DoacaoDetalheInline from '../components/DoacaoDetalheInline';
import { Estrelas, ResumoNotas } from '../components/AvaliacoesInstituicao';

const DOACOES_POR_PAGINA = 8;
const INSCRICOES_POR_PAGINA = 8;

export default function Profile() {
  const { usuario } = useAuth();
  const location = useLocation();
  const [aba, setAba] = useState(location.state?.aba || 'painel');
  const mensagensNaoLidas = useMensagensNaoLidas();

  // Notificacoes do sino navegam para ca indicando a aba (e a vaga) a destacar.
  useEffect(() => {
    if (location.state?.aba) setAba(location.state.aba);
  }, [location.key]);

  return (
    <div>
      <Header active="perfil" />
      <div className="dash">
        <aside className="dash-side">
          <ProfilePhotoUpload />
          <div className="dash-profile-nome">{usuario.nome}</div>
          {usuario.cpf && <div className="dash-profile-doc">{usuario.cpf}</div>}
          <a className={aba === 'painel' ? 'active' : ''} onClick={() => setAba('painel')}> Painel</a>
          <a className={aba === 'doacoes' ? 'active' : ''} onClick={() => setAba('doacoes')}> Doações</a>
          <a className={aba === 'voluntariado' ? 'active' : ''} onClick={() => setAba('voluntariado')}> Voluntariado</a>
          <a className={aba === 'mensagens' ? 'active' : ''} onClick={() => setAba('mensagens')}> Mensagens<ContadorMensagens total={mensagensNaoLidas} /></a>
          <a className={aba === 'dados' ? 'active' : ''} onClick={() => setAba('dados')}> Meus dados</a>
        </aside>
        <div className="dash-main">
          <div className="dash-top">
            <h2>Olá, {usuario.nome}</h2>
          </div>
          {aba === 'painel' && <PainelDoadorAba />}
          {aba === 'doacoes' && <DoacoesAba />}
          {aba === 'voluntariado' && <VoluntariadoAba destaque={location.state?.vagaCodigo ? { codigo: location.state.vagaCodigo, chave: location.key } : null} />}
          {aba === 'mensagens' && <ConversasAba />}
          {aba === 'dados' && <DadosCadastroAba nomeLabel="Nome completo" documentoLabel="CPF" documentoValor={usuario.cpf} />}
        </div>
      </div>
      <SupportButton />
    </div>
  );
}

function PainelDoadorAba() {
  const [impacto, setImpacto] = useState(null);
  const [doacoes, setDoacoes] = useState([]);
  const [carregando, setCarregando] = useState(true);

  useEffect(() => {
    setCarregando(true);
    Promise.all([meuImpacto(), minhasDoacoes()])
      .then(([i, d]) => { setImpacto(i); setDoacoes(d); })
      .catch(() => { setImpacto(null); setDoacoes([]); })
      .finally(() => setCarregando(false));
  }, []);

  if (carregando) return <div className="page-loading">Carregando painel...</div>;

  const recentes = doacoes.slice(0, 5);

  return (
    <>
      <div className="kpis">
        <div className="kpi kpi-primary">
          <div className="lbl">Total doado</div><div className="val">{formatarMoeda(impacto?.totalDoado ?? 0)}</div></div>
        <div className="kpi card">
          <div className="lbl">Campanhas apoiadas</div><div className="val">{impacto?.campanhasApoiadas ?? 0}</div></div>
        <div className="kpi card">
          <div className="lbl">Voluntariados concluídos</div><div className="val">{impacto?.voluntariadosConcluidos ?? 0}</div></div>
        <div className="kpi kpi-dark">
          <div className="lbl">Doações realizadas</div><div className="val">{doacoes.length}</div></div>
      </div>

      <div className="table-card card">
        <table>
          <thead><tr><th>Campanha</th><th>Valor</th><th>Data</th><th>Status</th></tr></thead>
          <tbody>
            {recentes.map((d) => {
              const rotulo = rotuloStatusDoacao(d.status);
              return (
                <tr key={d.id}>
                  <td>{d.campanhaTitulo}</td><td>{formatarMoeda(d.valor)}</td><td>{formatarData(d.criadaEm)}</td>
                  <td><span className={`status ${rotulo.classe}`}>{rotulo.texto}</span></td>
                </tr>
              );
            })}
            {recentes.length === 0 && (
              <tr><td colSpan={4} className="muted">Você ainda não fez nenhuma doação.</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </>
  );
}

function DoacoesAba() {
  const [doacoes, setDoacoes] = useState([]);
  const [carregando, setCarregando] = useState(true);
  const [expandidaId, setExpandidaId] = useState(null);
  const [pagina, setPagina] = useState(1);

  function carregar() {
    setCarregando(true);
    minhasDoacoes().then((d) => setDoacoes(d)).catch(() => setDoacoes([])).finally(() => setCarregando(false));
  }

  useEffect(() => { setPagina(1); carregar(); }, []);

  const totalPaginas = Math.max(1, Math.ceil(doacoes.length / DOACOES_POR_PAGINA));
  const paginaAtual = Math.min(pagina, totalPaginas);
  const doacoesPagina = doacoes.slice((paginaAtual - 1) * DOACOES_POR_PAGINA, paginaAtual * DOACOES_POR_PAGINA);

  return (
    <div className="card" style={{ padding: 22 }}>
      <h3 style={{ fontFamily: 'var(--font-display)', fontSize: 16, marginBottom: 18 }}>Minhas doações</h3>
      {carregando && <div className="page-loading">Carregando...</div>}
      {!carregando && doacoes.length === 0 && <p className="muted">Você ainda não fez nenhuma doação.</p>}
      {!carregando && doacoesPagina.map((d) => {
        const rotulo = rotuloStatusDoacao(d.status);
        const expandida = expandidaId === d.id;
        return (
          <div key={d.id} className="my-item-row">
            <div className="my-item">
              <span><span style={{ fontSize: 13, fontWeight: 700 }}>{d.campanhaTitulo}</span><br /><span className="muted" style={{ fontSize: 11.5 }}>{formatarMoeda(d.valor)} · {formatarData(d.criadaEm)}</span></span>
              <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
                <span className={`status ${rotulo.classe}`}>{rotulo.texto}</span>
                <button type="button" className="chevron-toggle-btn" aria-label={expandida ? 'Recolher detalhes' : 'Ver detalhes'}
                  onClick={() => setExpandidaId(expandida ? null : d.id)}>
                  {expandida ? '▼' : '▲'}
                </button>
              </div>
            </div>
            {expandida && <DoacaoDetalheInline doacao={d} ehInstituicao={false} onAtualizado={carregar} />}
          </div>
        );
      })}
      {!carregando && totalPaginas > 1 && (
        <div className="pagination table-pagination">
          {Array.from({ length: totalPaginas }, (_, i) => i + 1).map((p) => (
            <button key={p} type="button" className={p === paginaAtual ? 'active' : ''}
              aria-label={`Página ${p}`} aria-current={p === paginaAtual ? 'page' : undefined}
              onClick={() => { setPagina(p); setExpandidaId(null); }}>{p}</button>
          ))}
        </div>
      )}
    </div>
  );
}

function VoluntariadoAba({ destaque }) {
  const { usuario } = useAuth();
  const [inscricoes, setInscricoes] = useState([]);
  const [reputacao, setReputacao] = useState({ media: null, total: 0, avaliacoes: [] });
  const [carregando, setCarregando] = useState(true);
  const [expandidaId, setExpandidaId] = useState(null);
  const [pagina, setPagina] = useState(1);

  useEffect(() => {
    setPagina(1);
    Promise.all([
      minhasInscricoes().then((l) => setInscricoes(l)).catch(() => setInscricoes([])),
      listarAvaliacoesDoVoluntario(usuario.id).then((r) => {
        const avaliacoes = r.avaliacoes;
        const media = avaliacoes.length ? avaliacoes.reduce((t, a) => t + a.nota, 0) / avaliacoes.length : null;
        setReputacao({ media, total: avaliacoes.length, avaliacoes });
      }).catch(() => setReputacao({ media: null, total: 0, avaliacoes: [] })),
    ]).finally(() => setCarregando(false));
  }, [usuario.id]);

  const totalPaginas = Math.max(1, Math.ceil(inscricoes.length / INSCRICOES_POR_PAGINA));
  const paginaAtual = Math.min(pagina, totalPaginas);
  const inscricoesPagina = inscricoes.slice((paginaAtual - 1) * INSCRICOES_POR_PAGINA, paginaAtual * INSCRICOES_POR_PAGINA);

  // Vindo de uma notificacao, abre a pagina em que a inscricao destacada esta.
  useEffect(() => {
    if (carregando || !destaque) return;
    const indice = inscricoes.findIndex((i) => i.vagaCodigo === destaque.codigo);
    if (indice >= 0) setPagina(Math.floor(indice / INSCRICOES_POR_PAGINA) + 1);
  }, [carregando, destaque?.codigo, destaque?.chave]);

  useEffect(() => {
    if (carregando || !destaque) return;
    document.getElementById(`inscricao-${destaque.codigo}`)?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }, [carregando, destaque?.codigo, destaque?.chave, paginaAtual]);

  const notas = reputacao.avaliacoes.map((a) => ({ nota: a.nota }));

  return (
    <>
      <div className="card" style={{ padding: 22, marginBottom: 20 }}>
        <h3 style={{ fontFamily: 'var(--font-display)', fontSize: 16, marginBottom: 6 }}>Sua reputação como voluntário</h3>
        <p className="muted" style={{ fontSize: 12.5, margin: '0 0 18px' }}>
          Avaliações que as instituições deixaram após seus voluntariados. A média é disponibilizada para visualização das instituições.
        </p>
        {carregando && <div className="page-loading">Carregando...</div>}
        {!carregando && (
          <>
            <ResumoNotas media={reputacao.media} total={reputacao.total} avaliacoes={notas} />
            {reputacao.total === 0 && (
              <p className="muted" style={{ fontSize: 13, margin: '18px 0 0' }}>Você ainda não recebeu avaliações de instituições.</p>
            )}
            {reputacao.avaliacoes.length > 0 && (
              <div className="review-list">
                {reputacao.avaliacoes.map((a) => (
                  <div key={a.id} className="review-item">
                    <div style={{ fontWeight: 700, fontSize: 14 }}>{a.ongNome}</div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 2, flexWrap: 'wrap' }}>
                      <Estrelas valor={a.nota} tamanho={13} />
                      <span className="muted" style={{ fontSize: 12 }}>{formatarDataCompleta(a.criadaEm)}</span>
                      <span className="badge badge-fern review-origem">
                        <Link to={`/voluntariado/${a.vagaCodigo}`}>{a.vagaTitulo}</Link>
                      </span>
                    </div>
                    {a.comentario && <p className="review-comment">{a.comentario}</p>}
                  </div>
                ))}
              </div>
            )}
          </>
        )}
      </div>

      <div className="card" style={{ padding: 22 }}>
        <h3 style={{ fontFamily: 'var(--font-display)', fontSize: 16, marginBottom: 18 }}>Minhas inscrições</h3>
        {carregando && <div className="page-loading">Carregando...</div>}
        {!carregando && inscricoes.length === 0 && <p className="muted">Você ainda não se inscreveu em nenhuma vaga.</p>}
        {!carregando && inscricoesPagina.map((i) => {
          const rotulo = rotuloStatusInscricao(i.status);
          return (
            <div
              key={i.id}
              id={`inscricao-${i.vagaCodigo}`}
              className="my-item-row"
              style={{ paddingBottom: 12 }}
            >
              <div className="my-item">
                <span>
                  <Link to={`/voluntariado/${i.vagaCodigo}`} style={{ color: 'inherit' }}>{i.vagaTitulo}</Link><br />
                  <span className="muted" style={{ fontSize: 11 }}>{i.ongNome} · {formatarDataHora(i.horarioInicio)} até {formatarDataHora(i.horarioFim)}</span>
                </span>
                <div style={{ display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap', justifyContent: 'flex-end' }}>
                  {i.avaliacaoDoVoluntario && (
                    <span className="rep-voluntario" title="Sua avaliação da instituição">
                      <span className="muted">Você avaliou</span>
                      <Estrelas valor={i.avaliacaoDoVoluntario.nota} tamanho={12} />
                    </span>
                  )}
                  {i.avaliacaoDaInstituicao && (
                    <button type="button" className="btn btn-line btn-sm"
                      aria-expanded={expandidaId === i.id}
                      onClick={() => setExpandidaId(expandidaId === i.id ? null : i.id)}>
                      {expandidaId === i.id ? 'Ocultar avaliação' : 'Ver avaliação da instituição'}
                    </button>
                  )}
                  {i.avaliacaoLiberada && !i.avaliacaoDoVoluntario && (
                    <Link to={`/voluntariado/${i.vagaCodigo}#avaliacoes`} className="btn btn-fill btn-sm">Avaliar instituição</Link>
                  )}
                  <span className={`status ${rotulo.classe}`}>{rotulo.texto}</span>
                </div>
              </div>
              {i.status === 'CANCELADA' && i.motivoRecusa && (
                <p className="muted" style={{ fontSize: 12, padding: '0 16px 2px' }}>
                  <b>Motivo da recusa:</b> {i.motivoRecusa}
                </p>
              )}
              {i.avaliacaoDaInstituicao && expandidaId === i.id && (
                <div className="inscricao-avaliacao">
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                    <b>Avaliação de {i.ongNome}</b>
                    <Estrelas valor={i.avaliacaoDaInstituicao.nota} tamanho={13} />
                  </div>
                  {i.avaliacaoDaInstituicao.comentario && <p className="review-comment">{i.avaliacaoDaInstituicao.comentario}</p>}
                </div>
              )}
            </div>
          );
        })}
        {!carregando && totalPaginas > 1 && (
          <div className="pagination table-pagination">
            {Array.from({ length: totalPaginas }, (_, i) => i + 1).map((p) => (
              <button key={p} type="button" className={p === paginaAtual ? 'active' : ''}
                aria-label={`Página ${p}`} aria-current={p === paginaAtual ? 'page' : undefined}
                onClick={() => { setPagina(p); setExpandidaId(null); }}>{p}</button>
            ))}
          </div>
        )}
      </div>
    </>
  );
}
