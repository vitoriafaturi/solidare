import { useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { listarAvaliacoes, salvarAvaliacao, excluirAvaliacao } from '../api/instituicaoApi';
import { arquivoParaImagemRedimensionada } from '../utils/image';
import { iniciais, formatarDataCompleta } from '../utils/format';
import ConfirmPopup from './ConfirmPopup';

const NOTAS = [5, 4, 3, 2, 1];
const AVALIACOES_POR_PAGINA = 5;

export function Estrelas({ valor, tamanho = 14 }) {
  const percentual = Math.max(0, Math.min(5, valor ?? 0)) / 5 * 100;
  return (
    <span className="review-stars" style={{ fontSize: tamanho }} aria-label={`${(valor ?? 0).toLocaleString('pt-BR', { maximumFractionDigits: 1 })} de 5 estrelas`}>
      <span className="review-stars-bg">★★★★★</span>
      <span className="review-stars-fill" style={{ width: `${percentual}%` }}>★★★★★</span>
    </span>
  );
}

export function SeletorNota({ valor, onChange }) {
  const [hover, setHover] = useState(null);
  const exibido = hover ?? valor ?? 0;
  return (
    <div className="review-picker">
      <div className="review-picker-stars" onMouseLeave={() => setHover(null)}>
        {[1, 2, 3, 4, 5].map((n) => (
          <button
            key={n}
            type="button"
            className={n <= exibido ? 'on' : ''}
            onMouseEnter={() => setHover(n)}
            onClick={() => onChange(n)}
            aria-label={`Nota ${n}`}
          >
            ★
          </button>
        ))}
      </div>
      <span className="muted" style={{ fontSize: 12.5, fontWeight: 700 }}>
        {valor == null ? 'Selecione de 1 a 5' : `${valor} de 5`}
      </span>
    </div>
  );
}

export function AvatarAutor({ nome, fotoUrl }) {
  const [erro, setErro] = useState(false);
  return (
    <div className="review-avatar">
      {fotoUrl && !erro
        ? <img src={fotoUrl} alt="" onError={() => setErro(true)} />
        : <span>{iniciais(nome)}</span>}
    </div>
  );
}

export function FormularioAvaliacao({
  inicial,
  onSalvar,
  onCancelar,
  placeholder = 'Conte como foi sua experiência com esta instituição',
  permitirFoto = true,
}) {
  const [nota, setNota] = useState(inicial?.nota ?? null);
  const [comentario, setComentario] = useState(inicial?.comentario ?? '');
  const [foto, setFoto] = useState(inicial?.fotoUrl ?? null);
  const [erro, setErro] = useState('');
  const [enviando, setEnviando] = useState(false);

  async function aoEscolherFoto(e) {
    const arquivo = e.target.files?.[0];
    e.target.value = '';
    if (!arquivo) return;
    try {
      setFoto(await arquivoParaImagemRedimensionada(arquivo));
      setErro('');
    } catch (err) {
      setErro(err.message);
    }
  }

  async function aoEnviar(e) {
    e.preventDefault();
    if (nota == null) {
      setErro('Selecione uma nota de 1 a 5.');
      return;
    }
    setEnviando(true);
    setErro('');
    try {
      await onSalvar({ nota, comentario, fotoUrl: foto });
    } catch (err) {
      setErro(err.message);
    } finally {
      setEnviando(false);
    }
  }

  return (
    <form className="review-form" onSubmit={aoEnviar}>
      <div className="field">
        <label>Sua nota</label>
        <SeletorNota valor={nota} onChange={setNota} />
      </div>
      <div className="field">
        <label htmlFor="review-comentario">Comentário</label>
        <textarea
          id="review-comentario"
          rows={3}
          maxLength={1000}
          placeholder={placeholder}
          value={comentario}
          onChange={(e) => setComentario(e.target.value)}
        />
      </div>
      {permitirFoto && (
        <div className="field">
          <label>Foto (opcional)</label>
          {foto ? (
            <div className="review-photo-preview">
              <img src={foto} alt="Pré-visualização da foto da avaliação" />
              <button type="button" className="link" onClick={() => setFoto(null)}>Remover foto</button>
            </div>
          ) : (
            <input type="file" accept="image/*" onChange={aoEscolherFoto} />
          )}
        </div>
      )}
      {erro && <p className="field-hint field-hint-erro" style={{ marginTop: 0, marginBottom: 12 }}>{erro}</p>}
      <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
        <button type="submit" className="btn btn-fill btn-sm" disabled={enviando}>
          {enviando ? 'Enviando...' : inicial ? 'Salvar alterações' : 'Publicar avaliação'}
        </button>
        {onCancelar && (
          <button type="button" className="btn btn-line btn-sm" onClick={onCancelar}>Cancelar</button>
        )}
      </div>
    </form>
  );
}

export function ResumoNotas({ media, total, avaliacoes }) {
  const contagem = Object.fromEntries(NOTAS.map((n) => [n, avaliacoes.filter((a) => a.nota === n).length]));
  return (
    <div className="review-summary">
      <div className="review-summary-score">
        <div className="review-summary-number">
          {media != null ? media.toLocaleString('pt-BR', { minimumFractionDigits: 1, maximumFractionDigits: 1 }) : '–'}
        </div>
        <Estrelas valor={media ?? 0} tamanho={18} />
        <div className="muted" style={{ fontSize: 12.5, marginTop: 4 }}>
          {total === 1 ? '1 avaliação' : `${total} avaliações`}
        </div>
      </div>
      <div className="review-bars">
        {NOTAS.map((n) => (
          <div key={n} className="review-bar-row">
            <span>{n}</span>
            <div className="review-bar">
              <div style={{ width: total ? `${(contagem[n] / total) * 100}%` : 0 }} />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// Item da lista de avaliações. Mostra de onde veio: "Voluntariado · vaga" (fim de um voluntariado) ou "Avaliação direta".
// Começa recolhida (só autor, nota e uma linha do comentário); a seta mostra o comentário completo e a foto.
export function ItemAvaliacao({ avaliacao: a, propria = false, acoes, mostrarOrigem = true, onExpandirFoto }) {
  const [expandida, setExpandida] = useState(false);
  const temConteudo = Boolean(a.comentario || a.fotoUrl);
  return (
    <div className="review-item">
      <div className="review-item-head">
        <AvatarAutor nome={a.autorNome} fotoUrl={a.autorFotoUrl} />
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ fontWeight: 700, fontSize: 14 }}>
            {a.autorNome}
            {propria && <span className="badge badge-blush" style={{ marginLeft: 8, padding: '3px 10px', fontSize: 11 }}>Sua avaliação</span>}
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 2, flexWrap: 'wrap' }}>
            <Estrelas valor={a.nota} tamanho={13} />
            <span className="muted" style={{ fontSize: 12 }}>{formatarDataCompleta(a.criadaEm)}</span>
            {a.vagaId && mostrarOrigem && (
              <span className="badge badge-fern review-origem" title="Avaliação feita ao fim de um voluntariado">
                Voluntariado · <Link to={`/voluntariado/${a.vagaCodigo}`}>{a.vagaTitulo}</Link>
              </span>
            )}
            {!a.vagaId && mostrarOrigem && (
              <span className="badge badge-tea review-origem" title="Avaliação feita na página da instituição">
                Avaliação pelo perfil da instituição
              </span>
            )}
          </div>
        </div>
        {acoes}
        {temConteudo && (
          <button type="button" className="chevron-toggle-btn" aria-expanded={expandida}
            aria-label={expandida ? 'Recolher avaliação' : 'Ver avaliação completa'}
            onClick={() => setExpandida(!expandida)}>
            {expandida ? '▼' : '▲'}
          </button>
        )}
      </div>
      {a.comentario && (
        <p className={`review-comment${expandida ? '' : ' review-comment-resumo'}`}>{a.comentario}</p>
      )}
      {expandida && a.fotoUrl && (
        <button type="button" className="review-photo-thumb" onClick={() => onExpandirFoto?.(a.fotoUrl)} aria-label="Ampliar foto da avaliação">
          <img src={a.fotoUrl} alt={`Foto enviada por ${a.autorNome}`} />
        </button>
      )}
    </div>
  );
}

// Lista de avaliações dividida em páginas; a paginação só aparece quando há mais de uma página.
export function ListaAvaliacoesPaginada({ avaliacoes, renderItem, porPagina = AVALIACOES_POR_PAGINA }) {
  const [pagina, setPagina] = useState(1);
  const topoRef = useRef(null);
  const totalPaginas = Math.max(1, Math.ceil(avaliacoes.length / porPagina));

  // Se a lista encolher (ex.: avaliação excluída), não deixa a página atual ficar vazia.
  useEffect(() => {
    if (pagina > totalPaginas) setPagina(totalPaginas);
  }, [pagina, totalPaginas]);

  function irPara(p) {
    setPagina(p);
    topoRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }

  const paginaAtual = Math.min(pagina, totalPaginas);
  const itens = avaliacoes.slice((paginaAtual - 1) * porPagina, paginaAtual * porPagina);

  return (
    <div ref={topoRef}>
      <div className="review-list">{itens.map(renderItem)}</div>
      {totalPaginas > 1 && (
        <div className="pagination review-pagination">
          {Array.from({ length: totalPaginas }, (_, i) => i + 1).map((p) => (
            <button key={p} type="button" className={p === paginaAtual ? 'active' : ''}
              aria-label={`Página ${p}`} aria-current={p === paginaAtual ? 'page' : undefined}
              onClick={() => irPara(p)}>
              {p}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

export default function AvaliacoesInstituicao({ instituicaoId, onExpandirFoto, onResumo }) {
  const { usuario } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [dados, setDados] = useState({ media: null, total: 0, avaliacoes: [] });
  const [carregando, setCarregando] = useState(true);
  const [editando, setEditando] = useState(false);
  const [popup, setPopup] = useState(null);

  function carregar() {
    return listarAvaliacoes(instituicaoId)
      .then((resposta) => {
        setDados(resposta);
        onResumo?.({ media: resposta.media, total: resposta.total });
      })
      .catch(() => setDados({ media: null, total: 0, avaliacoes: [] }))
      .finally(() => setCarregando(false));
  }

  useEffect(() => {
    setCarregando(true);
    carregar();
  }, [instituicaoId]);

  const ehDoador = usuario?.tipo === 'DOADOR';
  // Avaliações de voluntariado são editadas na página da vaga; aqui só a avaliação direta é editável.
  const minhaAvaliacao = ehDoador ? dados.avaliacoes.find((a) => a.autorId === usuario.id && !a.inscricaoId) : null;
  const outras = dados.avaliacoes.filter((a) => a !== minhaAvaliacao);

  async function aoSalvar(payload) {
    await salvarAvaliacao(instituicaoId, payload);
    await carregar();
    setEditando(false);
    setPopup({ tipo: 'sucesso', mensagem: 'Avaliação publicada com sucesso.' });
  }

  async function aoExcluir() {
    if (!window.confirm('Deseja excluir sua avaliação?')) return;
    try {
      await excluirAvaliacao(instituicaoId);
      await carregar();
      setPopup({ tipo: 'sucesso', mensagem: 'Avaliação excluída.' });
    } catch (err) {
      setPopup({ tipo: 'erro', mensagem: err.message });
    }
  }

  function renderAvaliacao(a, propria = false) {
    return (
      <ItemAvaliacao
        key={`${a.inscricaoId ? 'voluntariado' : 'direta'}-${a.id}`}
        avaliacao={a}
        propria={propria || (ehDoador && a.autorId === usuario.id)}
        onExpandirFoto={onExpandirFoto}
        acoes={propria && (
          <div style={{ display: 'flex', gap: 12 }}>
            <button type="button" className="link review-link-btn" onClick={() => setEditando(true)}>Editar</button>
            <button type="button" className="link review-link-btn" onClick={aoExcluir}>Excluir</button>
          </div>
        )}
      />
    );
  }

  function renderAreaDoUsuario() {
    if (!usuario) {
      return (
        <div className="review-cta">
          <span>Já ajudou esta instituição? Compartilhe sua experiência.</span>
          <button
            type="button"
            className="btn btn-fill btn-sm"
            onClick={() => navigate('/entrar', { state: { from: location.pathname } })}
          >
            Entrar para avaliar
          </button>
        </div>
      );
    }
    if (!ehDoador) {
      return <p className="muted" style={{ fontSize: 13, margin: 0 }}>Apenas doadores podem avaliar instituições.</p>;
    }
    if (minhaAvaliacao && !editando) {
      return renderAvaliacao(minhaAvaliacao, true);
    }
    return (
      <div className="review-form-wrap">
        <h4 style={{ margin: '0 0 12px', fontSize: 14 }}>{minhaAvaliacao ? 'Editar sua avaliação' : 'Avaliar esta instituição'}</h4>
        <FormularioAvaliacao
          key={minhaAvaliacao?.id ?? 'nova'}
          inicial={minhaAvaliacao}
          onSalvar={aoSalvar}
          onCancelar={minhaAvaliacao ? () => setEditando(false) : null}
        />
      </div>
    );
  }

  return (
    <div className="card" style={{ padding: 22 }}>
      {popup && <ConfirmPopup tipo={popup.tipo} mensagem={popup.mensagem} onClose={() => setPopup(null)} />}
      <h3 style={{ fontSize: 14, margin: '0 0 14px' }}>Avaliações</h3>

      {carregando ? (
        <div className="page-loading" style={{ padding: 30 }}>Carregando avaliações...</div>
      ) : (
        <>
          <ResumoNotas media={dados.media} total={dados.total} avaliacoes={dados.avaliacoes} />

          <div className="review-user-area">{renderAreaDoUsuario()}</div>

          {outras.length === 0 && !minhaAvaliacao && (
            <p className="muted" style={{ fontSize: 13, margin: '18px 0 0' }}>Esta instituição ainda não recebeu avaliações.</p>
          )}
          {outras.length > 0 && <ListaAvaliacoesPaginada avaliacoes={outras} renderItem={(a) => renderAvaliacao(a)} />}
        </>
      )}
    </div>
  );
}
