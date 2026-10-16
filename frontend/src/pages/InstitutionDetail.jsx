import BackLink from '../components/BackLink';
import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import Header from '../components/Header';
import Footer from '../components/Footer';
import { buscarInstituicao } from '../api/instituicaoApi';
import { listarCampanhasDaOng } from '../api/campanhaApi';
import { listarVagasDaOng } from '../api/voluntariadoApi';
import { iniciais, formatarDataCompleta, formatarMoeda, formatarData } from '../utils/format';
import AvaliacoesInstituicao from '../components/AvaliacoesInstituicao';

const ITENS_POR_PAGINA = 5;

function EyeIcon() {
  return (
    <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8S1 12 1 12z" />
      <circle cx="12" cy="12" r="3" />
    </svg>
  );
}

// A instituicao informa somente o usuario (com ou sem "@"); o link e montado aqui.
function usuarioRede(valor) {
  return (valor || '').trim().replace(/^@/, '');
}

function linkRede(valor, base) {
  const usuario = usuarioRede(valor);
  return usuario ? `${base}${encodeURIComponent(usuario)}` : null;
}

function rotuloRede(valor) {
  return `@${usuarioRede(valor)}`;
}

const NAO_CADASTRADO = 'Não cadastrado pela instituição';

// Linha do card "Dados da instituicao": mostra o valor ou, se vazio, "Não cadastrado pela instituição".
function LinhaDado({ rotulo, valor }) {
  const preenchido = Boolean((valor || '').trim());
  return (
    <div className="inst-data-row">
      <span className="inst-data-lbl">{rotulo}</span>
      {preenchido
        ? <span className="inst-data-val">{valor}</span>
        : <span className="inst-data-vazio">{NAO_CADASTRADO}</span>}
    </div>
  );
}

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
  const [aba, setAba] = useState('campanhas');
  const [todasFotos, setTodasFotos] = useState(false);
  const [pagina, setPagina] = useState(1);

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

  function trocarAba(nova) {
    setAba(nova);
    setPagina(1);
  }

  if (carregando) return <div className="page-loading">Carregando instituição...</div>;
  if (!instituicao) return <div className="page-empty">Instituição não encontrada.</div>;

  const foto = instituicao.fotoUrl;
  const fotosComplementares = instituicao.fotosComplementares || [];
  const colaboradores = (instituicao.colaboradores || '')
    .split(';')
    .map((nome) => nome.trim())
    .filter(Boolean);
  const linhaRua = [instituicao.endereco, instituicao.numero].filter(Boolean).join(', ');
  const linhaCidade = [instituicao.cidade, instituicao.estado].filter(Boolean).join(' - ');
  const enderecoResumo = [linhaRua, instituicao.complemento, instituicao.bairro, linhaCidade].filter(Boolean).join(' · ');
  const linkInstagram = linkRede(instituicao.instagram, 'https://www.instagram.com/');
  const linkFacebook = linkRede(instituicao.facebook, 'https://www.facebook.com/');
  const totalFotos = fotosComplementares.length;
  const fotosVisiveis = todasFotos ? fotosComplementares : fotosComplementares.slice(0, 5);
  const agora = new Date();
  const itensAba = aba === 'campanhas' ? campanhas : vagas;
  const totalPaginas = Math.max(1, Math.ceil(itensAba.length / ITENS_POR_PAGINA));
  const paginaAtual = Math.min(pagina, totalPaginas);
  const paginaItens = itensAba.slice((paginaAtual - 1) * ITENS_POR_PAGINA, paginaAtual * ITENS_POR_PAGINA);

  return (
    <div>
      <Header active="instituicoes" />
      <div className="crumb-row institution-detail-crumb">
        <BackLink fallback="/instituicoes" />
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
              <div className="inst-header-meta">
                <span>CNPJ {instituicao.cnpj}</span>
                {resumoAvaliacoes?.total > 0 && (
                  <>
                    <span className="inst-dot">•</span>
                    <span className="inst-star">★</span>
                    <b>{resumoAvaliacoes.media.toLocaleString('pt-BR', { minimumFractionDigits: 1, maximumFractionDigits: 1 })}</b>
                    <span>({resumoAvaliacoes.total} avaliaç{resumoAvaliacoes.total === 1 ? 'ão' : 'ões'})</span>
                  </>
                )}
              </div>
              {enderecoResumo && (
                <div className="inst-header-end">
                  <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z" />
                    <circle cx="12" cy="10" r="3" />
                  </svg>
                  <span>{enderecoResumo}</span>
                </div>
              )}
            </div>
          </div>

          <div className="inst-header-stats">
            {instituicao.dataFundacao && (
              <div>
                <div className="inst-stat-num">{formatarDataCompleta(instituicao.dataFundacao)}</div>
                <div className="inst-stat-lbl">data de início</div>
              </div>
            )}
            <div>
              <div className="inst-stat-num">{campanhas.length}</div>
              <div className="inst-stat-lbl">campanhas</div>
            </div>
            <div>
              <div className="inst-stat-num">{vagas.length}</div>
              <div className="inst-stat-lbl">voluntariados</div>
            </div>
          </div>
        </div>

        <div className="inst-layout">
          <div className="inst-main">
            {instituicao.descricao && (
              <div className="card inst-box">
                <h3 className="inst-box-title">Sobre a instituição</h3>
                <p className="inst-about">{instituicao.descricao}</p>
              </div>
            )}

            <div className="card inst-box inst-fotos-box">
                <div className="inst-box-head">
                  <h3 className="inst-box-title">Fotos</h3>
                  {totalFotos > 5 && (
                    <button type="button" className="inst-link-btn" onClick={() => setTodasFotos((v) => !v)}>
                      {todasFotos ? 'Mostrar menos' : `Ver todas (${totalFotos})`}
                    </button>
                  )}
                </div>
                {totalFotos === 0 && <div className="muted inst-empty-fotos">Nenhuma foto anexada pela instituição</div>}
                {totalFotos > 0 && <div className={`inst-mosaic${todasFotos ? ' inst-mosaic-all' : ''}${totalFotos === 1 ? ' inst-mosaic-one' : ''}`}>
                  {fotosVisiveis.map((url, i) => {
                    const ultimaComResto = !todasFotos && i === 4 && totalFotos > 5;
                    return (
                      <div
                        key={i}
                        className={`inst-photo${ultimaComResto ? ' inst-photo-more' : ''}`}
                        role="button"
                        tabIndex={0}
                        aria-label={ultimaComResto ? 'Ver todas as fotos' : 'Ampliar foto'}
                        onClick={() => (ultimaComResto ? setTodasFotos(true) : setFotoExpandida(url))}
                        onKeyDown={(e) => { if (e.key === 'Enter') e.currentTarget.click(); }}
                      >
                        <img src={url} alt={`Foto ${i + 1} da instituição`} />
                        {ultimaComResto
                          ? <span>+{totalFotos - 4} fotos</span>
                          : (
                            <button
                              type="button"
                              className="qr-expand-btn"
                              aria-label="Ampliar foto"
                              onClick={(e) => { e.stopPropagation(); setFotoExpandida(url); }}
                            >
                              <ExpandIcon />
                            </button>
                          )}
                      </div>
                    );
                  })}
                </div>}
            </div>
          </div>

          <aside className="inst-side">
            <div className="card inst-box inst-data">
              <h3 className="inst-data-head">Dados da instituição</h3>
              <div className="inst-data-body">
              <LinhaDado rotulo="Responsável" valor={instituicao.responsavelNome} />
              <LinhaDado rotulo="Área de atuação" valor={instituicao.areaAtuacao} />
              <LinhaDado rotulo="CNPJ" valor={instituicao.cnpj} />
              <div className="inst-data-row">
                <span className="inst-data-lbl">Colaboradores oficiais</span>
                {colaboradores.length > 0 ? (
                  <ul className="inst-colabs">
                    {colaboradores.map((nome, indice) => (
                      <li key={indice}>{nome}</li>
                    ))}
                  </ul>
                ) : (
                  <span className="inst-data-vazio">{NAO_CADASTRADO}</span>
                )}
              </div>
              <div className="inst-data-row">
                <span className="inst-data-lbl">Instagram</span>
                {linkInstagram ? (
                  <a className="inst-data-link" href={linkInstagram} target="_blank" rel="noreferrer noopener">
                    {rotuloRede(instituicao.instagram)}
                  </a>
                ) : (
                  <span className="inst-data-vazio">{NAO_CADASTRADO}</span>
                )}
              </div>
              <div className="inst-data-row">
                <span className="inst-data-lbl">Facebook</span>
                {linkFacebook ? (
                  <a className="inst-data-link" href={linkFacebook} target="_blank" rel="noreferrer noopener">
                    {rotuloRede(instituicao.facebook)}
                  </a>
                ) : (
                  <span className="inst-data-vazio">{NAO_CADASTRADO}</span>
                )}
              </div>
              </div>
            </div>
          </aside>
        </div>

        <div className="card inst-box inst-tabs-box">
          <div className="inst-tabs" role="tablist">
            <button type="button" role="tab" aria-selected={aba === 'campanhas'}
              className={aba === 'campanhas' ? 'active' : ''} onClick={() => trocarAba('campanhas')}>
              Campanhas <span className="inst-count">{campanhas.length}</span>
            </button>
            <button type="button" role="tab" aria-selected={aba === 'vagas'}
              className={aba === 'vagas' ? 'active' : ''} onClick={() => trocarAba('vagas')}>
              Voluntariados <span className="inst-count">{vagas.length}</span>
            </button>
          </div>

          {itensAba.length === 0 && (
            <div className="muted inst-empty">
              {aba === 'campanhas' ? 'Nenhuma campanha cadastrada.' : 'Nenhum voluntariado cadastrado.'}
            </div>
          )}

          {aba === 'campanhas' && paginaItens.map((c) => {
            const pct = Number(c.metaValor) > 0
              ? Math.min(100, Math.round((Number(c.valorArrecadado) / Number(c.metaValor)) * 100))
              : 0;
            return (
              <Link key={c.id} to={`/campanhas/${c.codigo}`} className="inst-item">
                <div className="inst-item-info">
                  <span className="inst-item-title">{c.titulo}</span>
                  <span className="inst-item-sub">{formatarMoeda(c.valorArrecadado)} de {formatarMoeda(c.metaValor)}</span>
                </div>
                <div className="inst-progress"><div style={{ width: `${pct}%` }} /></div>
                <span className="inst-pct">{pct}%</span>
                <span className={`badge ${c.status === 'ATIVA' ? 'badge-fern' : 'badge-tea'}`}>
                  {c.status === 'ATIVA' ? 'Ativa' : 'Encerrada'}
                </span>
                <span className="inst-eye" title="Ver detalhes"><EyeIcon /></span>
              </Link>
            );
          })}

          {aba === 'vagas' && paginaItens.map((v) => {
            const total = v.totalVagas ?? 0;
            const preenchidas = v.vagasPreenchidas ?? 0;
            const pct = total > 0 ? Math.min(100, Math.round((preenchidas / total) * 100)) : 0;
            const realizada = v.periodoFim && new Date(v.periodoFim) <= agora;
            return (
              <Link key={v.id} to={`/voluntariado/${v.codigo}`} className="inst-item">
                <div className="inst-item-info">
                  <span className="inst-item-title">{v.titulo}</span>
                  <span className="inst-item-sub">
                    {[v.cidade, v.periodoInicio && formatarData(v.periodoInicio)].filter(Boolean).join(' · ')}
                    {total > 0 && ` · ${preenchidas} de ${total} vagas`}
                  </span>
                </div>
                <div className="inst-progress"><div style={{ width: `${pct}%` }} /></div>
                <span className="inst-pct">{pct}%</span>
                <span className={`badge ${realizada ? 'badge-tea' : 'badge-fern'}`}>
                  {realizada ? 'Realizado' : 'Aberto'}
                </span>
                <span className="inst-eye" title="Ver detalhes"><EyeIcon /></span>
              </Link>
            );
          })}

          {totalPaginas > 1 && (
            <div className="pagination inst-pagination">
              {Array.from({ length: totalPaginas }, (_, i) => i + 1).map((n) => (
                <button key={n} type="button" className={n === paginaAtual ? 'active' : ''}
                  aria-label={`Página ${n}`} aria-current={n === paginaAtual ? 'page' : undefined}
                  onClick={() => setPagina(n)}>
                  {n}
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="inst-reviews">
          <AvaliacoesInstituicao
            instituicaoId={instituicao.id}
            onExpandirFoto={setFotoExpandida}
            onResumo={setResumoAvaliacoes}
          />
        </div>
      </div>

      {fotoExpandida && (
        <div className="image-lightbox image-lightbox-lg" onClick={() => setFotoExpandida(null)}>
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
