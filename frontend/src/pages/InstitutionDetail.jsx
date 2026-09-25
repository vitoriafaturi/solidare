import { useEffect, useRef, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import Header from '../components/Header';
import Footer from '../components/Footer';
import { buscarInstituicao } from '../api/instituicaoApi';
import { listarCampanhasDaOng } from '../api/campanhaApi';
import { listarVagasDaOng } from '../api/voluntariadoApi';
import { iniciais, formatarDataCompleta } from '../utils/format';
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
  const { id } = useParams();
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
    buscarInstituicao(id)
      .then((dados) => {
        setInstituicao(dados);
        listarCampanhasDaOng(dados.id).then(setCampanhas).catch(() => setCampanhas([]));
        listarVagasDaOng(dados.id).then(setVagas).catch(() => setVagas([]));
      })
      .catch(() => setInstituicao(null))
      .finally(() => setCarregando(false));
  }, [id]);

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
      <div className="crumb-row">
        <Link to="/instituicoes" className="back-btn">← Voltar</Link>
        <div className="crumb">Instituições &nbsp;›&nbsp; {instituicao.nome}</div>
      </div>
      <div className="section" style={{ paddingBottom: 40 }}>
        <div className="card" style={{ padding: 26, display: 'flex', gap: 20, alignItems: 'center', flexWrap: 'wrap', marginBottom: 20 }}>
          <div style={{ display: 'flex', gap: 18, alignItems: 'center', flex: '1 1 320px' }}>
            <div className="institution-photo" style={{ width: 88, height: 88, flexShrink: 0 }}>
              {foto && !fotoComErro
                ? <img src={foto} alt={instituicao.nome} onError={() => setFotoComErro(true)} />
                : <span style={{ fontSize: 26 }}>{iniciais(instituicao.nome)}</span>}
            </div>
            <div>
              <h1 style={{ fontSize: 22, marginBottom: 4 }}>{instituicao.nome}</h1>
              <div className="muted" style={{ marginBottom: 10 }}>{instituicao.cnpj}</div>
              {resumoAvaliacoes?.total > 0 && (
                <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 10, fontSize: 13 }}>
                  <b>{resumoAvaliacoes.media.toLocaleString('pt-BR', { minimumFractionDigits: 1, maximumFractionDigits: 1 })}</b>
                  <Estrelas valor={resumoAvaliacoes.media} tamanho={14} />
                  <span className="muted">({resumoAvaliacoes.total})</span>
                </div>
              )}
              <div className="chip-row" style={{ margin: 0 }}>
                {instituicao.areaAtuacao && <span className="badge badge-tea">{instituicao.areaAtuacao}</span>}
              </div>
            </div>
          </div>

          <div style={{ display: 'flex', gap: 28, flexWrap: 'wrap' }}>
            {instituicao.dataFundacao && (
              <div>
                <div style={{ fontSize: 16, fontWeight: 700 }}>{formatarDataCompleta(instituicao.dataFundacao)}</div>
                <div className="muted" style={{ fontSize: 12 }}>data de início</div>
              </div>
            )}
            <div>
              <div style={{ fontSize: 16, fontWeight: 700 }}>{campanhas.length}</div>
              <div className="muted" style={{ fontSize: 12 }}>campanhas</div>
            </div>
            <div>
              <div style={{ fontSize: 16, fontWeight: 700 }}>{vagas.length}</div>
              <div className="muted" style={{ fontSize: 12 }}>vagas</div>
            </div>
          </div>
        </div>

        <div style={{ display: 'flex', gap: 20, alignItems: 'stretch', flexWrap: 'wrap', marginBottom: 20 }}>
          <div className="card" style={{ flex: '1 1 420px', padding: 26 }}>
            <h3 style={{ fontSize: 15, margin: '0 0 16px' }}>Dados da instituição</h3>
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

          {fotosComplementares.length > 0 && (
            <div className="card" style={{ flex: '3 1 480px', padding: 26, display: 'flex', flexDirection: 'column' }}>
              <h3 style={{ fontSize: 15, margin: '0 0 16px' }}>Fotos</h3>
              <div className="carousel" style={{ flex: 1 }}>
                <button className="carousel-arrow carousel-arrow-left" aria-label="Anterior" onClick={() => rolarFotos(-1)}>‹</button>
                <div className="photo-row" ref={fotosRowRef} style={{ height: '100%' }}>
                  {fotosComplementares.map((fotoComplementar, indice) => (
                    <div key={indice} className="qr-image-wrap photo-row-item" style={{ height: '100%' }}>
                      <img
                        src={fotoComplementar}
                        alt={`Foto complementar ${indice + 1} da instituição`}
                        className="qr-image"
                        style={{ width: '100%', maxWidth: 'none', height: '100%', minHeight: 200, objectFit: 'cover' }}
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
