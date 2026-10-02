import { useEffect, useRef, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import Header from '../components/Header';
import Footer from '../components/Footer';
import { buscarInstituicao } from '../api/instituicaoApi';
import { listarCampanhasDaOng } from '../api/campanhaApi';
import { listarVagasDaOng } from '../api/voluntariadoApi';
import { iniciais, formatarDataCompleta, formatarMoeda, formatarData } from '../utils/format';
import AvaliacoesInstituicao, { Estrelas } from '../components/AvaliacoesInstituicao';

function ExpandIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M8 3H5a2 2 0 0 0-2 2v3" />
      <path d="M16 3h3a2 2 0 0 1 2 2v3" />
      <path d="M21 16v3a2 2 0 0 1-2 2h-3" />
      <path d="M8 21H5a2 2 0 0 1-2-2v-3" />
    </svg>
  );
}

export default function InstitutionDetail() {
  const { codigo } = useParams();
  const [instituicao, setInstituicao] = useState(null);
  const [campanhas, setCampanhas] = useState([]);
  const [vagas, setVagas] = useState([]);
  const [carregando, setCarregando] = useState(true);
  const [fotoComErro, setFotoComErro] = useState(false);
  const [fotoExpandida, setFotoExpandida] = useState(null);
  const [resumoAvaliacoes, setResumoAvaliacoes] = useState(null);
  const fotosRowRef = useRef(null);

  useEffect(() => {
    setCarregando(true);
    buscarInstituicao(codigo)
      .then((dados) => {
        setInstituicao(dados);
        listarCampanhasDaOng(dados.id).then(setCampanhas).catch(() => setCampanhas([]));
        listarVagasDaOng(dados.id).then(setVagas).catch(() => setVagas([]));
      })
      .catch(() => setInstituicao(null))
      .finally(() => setCarregando(false));
  }, [codigo]);

  function rolarFotos(direcao) {
    const el = fotosRowRef.current;
    if (!el) return;
    const item = el.querySelector('.photo-row-item');
    const passo = item ? item.getBoundingClientRect().width + 16 : el.clientWidth * 0.8;
    el.scrollBy({ left: direcao * passo, behavior: 'smooth' });
  }

  if (carregando) return <div className="page-loading">Carregando instituição...</div>;
  if (!instituicao) return <div className="page-empty">Instituição não encontrada.</div>;

  const foto = instituicao.fotoUrl;
  const fotosComplementares = instituicao.fotosComplementares || [];
  const colaboradores = (instituicao.colaboradores || '')
    .split(';')
    .map((nome) => nome.trim())
    .filter(Boolean);

  return (
    <div>
      <Header active="instituicoes" />
      <div className="crumb-row institution-detail-crumb">
        <Link to="/instituicoes" className="back-btn">← Voltar</Link>
        <div className="crumb">Instituições &nbsp;›&nbsp; {instituicao.nome}</div>
      </div>
      <div className="section institution-detail" style={{ paddingBottom: 36 }}>
        <div className="card inst-header">
          <div className="inst-header-id">
            <div className="institution-photo inst-header-photo">
              {foto && !fotoComErro
                ? <img src={foto} alt={instituicao.nome} onError={() => setFotoComErro(true)} />
                : <span>{iniciais(instituicao.nome)}</span>}
            </div>
            <div style={{ minWidth: 0 }}>
              <h1 className="inst-header-name">{instituicao.nome}</h1>
              <div className="muted" style={{ marginBottom: 8, fontSize: 13 }}>{instituicao.cnpj}</div>
              {resumoAvaliacoes?.total > 0 && (
                <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 8, fontSize: 12.5 }}>
                  <b>{resumoAvaliacoes.media.toLocaleString('pt-BR', { minimumFractionDigits: 1, maximumFractionDigits: 1 })}</b>
                  <Estrelas valor={resumoAvaliacoes.media} tamanho={13} />
                  <span className="muted">({resumoAvaliacoes.total})</span>
                </div>
              )}
              <div className="chip-row" style={{ margin: 0 }}>
                {instituicao.areaAtuacao && <span className="badge badge-tea">{instituicao.areaAtuacao}</span>}
              </div>
            </div>
          </div>

          <div className="inst-header-stats">
            {instituicao.dataFundacao && (
              <div>
                <div style={{ fontSize: 15, fontWeight: 700 }}>{formatarDataCompleta(instituicao.dataFundacao)}</div>
                <div className="muted" style={{ fontSize: 11.5 }}>data de início</div>
              </div>
            )}
            <div>
              <div style={{ fontSize: 15, fontWeight: 700 }}>{campanhas.length}</div>
              <div className="muted" style={{ fontSize: 11.5 }}>campanhas</div>
            </div>
            <div>
              <div style={{ fontSize: 15, fontWeight: 700 }}>{vagas.length}</div>
              <div className="muted" style={{ fontSize: 11.5 }}>vagas</div>
            </div>
          </div>
        </div>

        <div className="inst-row">
          <div className="card inst-card" style={{ flex: '1 1 420px' }}>
            <div style={{ background: 'var(--ink)', padding: '12px 18px' }}>
              <h3 style={{ fontFamily: 'var(--font-display)', fontSize: 15, color: '#fff' }}>Dados da instituição</h3>
            </div>
            <div style={{ padding: 18 }}>
            {instituicao.responsavelNome && (
              <div className="field">
                <label>Nome do responsável</label>
                <input value={instituicao.responsavelNome} disabled />
              </div>
            )}
            {instituicao.areaAtuacao && (
              <div className="field">
                <label>Área de atuação</label>
                <input value={instituicao.areaAtuacao} disabled />
              </div>
            )}
            {instituicao.descricao && (
              <div className="field">
                <label>Sobre a instituição</label>
                <textarea rows={3} value={instituicao.descricao} disabled />
              </div>
            )}
            {colaboradores.length > 0 && (
              <div className="field" style={{ marginBottom: 0 }}>
                <label>Colaboradores oficiais</label>
                <div className="chip-row" style={{ margin: '8px 0 0' }}>
                  {colaboradores.map((nome, indice) => (
                    <span key={indice} className="badge badge-tea">{nome}</span>
                  ))}
                </div>
              </div>
            )}
            </div>
          </div>

          {fotosComplementares.length > 0 && (
            <div className="card inst-fotos" style={{ flex: '2 1 400px' }}>
              <h3 style={{ fontSize: 14, margin: '0 0 14px' }}>Fotos</h3>
              <div className="carousel inst-fotos-carousel">
                <button className="carousel-arrow carousel-arrow-left" aria-label="Anterior" onClick={() => rolarFotos(-1)}>‹</button>
                <div className="photo-row" ref={fotosRowRef} style={{ height: '100%' }}>
                  {fotosComplementares.map((fotoComplementar, indice) => (
                    <div key={indice} className="qr-image-wrap photo-row-item" style={{ height: '100%' }}>
                      <img
                        src={fotoComplementar}
                        alt={`Foto complementar ${indice + 1} da instituição`}
                        className="qr-image"
                        style={{ width: '100%', maxWidth: 'none', height: '100%', objectFit: 'cover' }}
                      />
                      <button
                        type="button"
                        className="qr-expand-btn"
                        aria-label="Ampliar foto"
                        onClick={() => setFotoExpandida(fotoComplementar)}
                      >
                        <ExpandIcon />
                      </button>
                    </div>
                  ))}
                </div>
                <button className="carousel-arrow carousel-arrow-right" aria-label="Próximo" onClick={() => rolarFotos(1)}>›</button>
              </div>
            </div>
          )}
        </div>

        <div className="inst-row">
          <div className="card inst-card" style={{ flex: '1 1 380px' }}>
            <div style={{ background: 'var(--blush-dark)', padding: '12px 18px' }}>
              <h3 style={{ fontFamily: 'var(--font-display)', fontSize: 15, color: '#fff' }}>Campanhas</h3>
            </div>
            <div style={{ padding: 18 }}>
            {campanhas.length === 0 ? (
              <div className="muted" style={{ fontSize: 13 }}>Nenhuma campanha cadastrada.</div>
            ) : (
              <ul className="institution-activity-list">
                {campanhas.map((c) => (
                  <li key={c.id}>
                    <Link to={`/campanhas/${c.codigo}`}>
                      <span className="institution-activity-title">{c.titulo}</span>
                      <span className="muted">
                        {formatarMoeda(c.valorArrecadado)} de {formatarMoeda(c.metaValor)}
                      </span>
                    </Link>
                    <span className={`badge ${c.status === 'ATIVA' ? 'badge-fern' : 'badge-tea'}`}>
                      {c.status === 'ATIVA' ? 'Ativa' : 'Encerrada'}
                    </span>
                  </li>
                ))}
              </ul>
            )}
            </div>
          </div>

          <div className="card inst-card" style={{ flex: '1 1 380px' }}>
            <div style={{ background: 'var(--blush-dark)', padding: '12px 18px' }}>
              <h3 style={{ fontFamily: 'var(--font-display)', fontSize: 15, color: '#fff' }}>Voluntariados</h3>
            </div>
            <div style={{ padding: 18 }}>
            {vagas.length === 0 ? (
              <div className="muted" style={{ fontSize: 13 }}>Nenhum voluntariado cadastrado.</div>
            ) : (
              <ul className="institution-activity-list">
                {vagas.map((v) => (
                  <li key={v.id}>
                    <Link to={`/voluntariado/${v.codigo}`}>
                      <span className="institution-activity-title">{v.titulo}</span>
                      <span className="muted">
                        {[v.cidade, v.periodoInicio && formatarData(v.periodoInicio)].filter(Boolean).join(' · ')}
                      </span>
                    </Link>
                    {v.totalVagas != null && (
                      <span className="badge badge-tea">{v.vagasPreenchidas ?? 0}/{v.totalVagas} vagas</span>
                    )}
                  </li>
                ))}
              </ul>
            )}
            </div>
          </div>
        </div>

        <AvaliacoesInstituicao
          instituicaoId={instituicao.id}
          onExpandirFoto={setFotoExpandida}
          onResumo={setResumoAvaliacoes}
        />
      </div>

      {fotoExpandida && (
        <div className="image-lightbox" onClick={() => setFotoExpandida(null)}>
          <div className="image-lightbox-inner" onClick={(e) => e.stopPropagation()}>
            <button
              type="button"
              className="image-lightbox-close"
              aria-label="Fechar"
              onClick={() => setFotoExpandida(null)}
            >
              ✕
            </button>
            <img src={fotoExpandida} alt="Foto ampliada" />
          </div>
        </div>
      )}
      <Footer />
    </div>
  );
}
