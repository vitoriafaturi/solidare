import { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { listarAvaliacoes, salvarAvaliacao, excluirAvaliacao } from '../api/instituicaoApi';
import { arquivoParaImagemRedimensionada } from '../utils/image';
import { iniciais, formatarDataCompleta } from '../utils/format';
import ConfirmPopup from './ConfirmPopup';

const NOTAS = [5, 4, 3, 2, 1];

export function Estrelas({ valor, tamanho = 14 }) {
  const percentual = Math.max(0, Math.min(5, valor ?? 0)) / 5 * 100;
  return (
    <span className="review-stars" style={{ fontSize: tamanho }} aria-label={`${(valor ?? 0).toLocaleString('pt-BR', { maximumFractionDigits: 1 })} de 5 estrelas`}>
      <span className="review-stars-bg">★★★★★</span>
      <span className="review-stars-fill" style={{ width: `${percentual}%` }}>★★★★★</span>
    </span>
  );
}

function SeletorNota({ valor, onChange }) {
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

function AvatarAutor({ nome, fotoUrl }) {
  const [erro, setErro] = useState(false);
  return (
    <div className="review-avatar">
      {fotoUrl && !erro
        ? <img src={fotoUrl} alt="" onError={() => setErro(true)} />
        : <span>{iniciais(nome)}</span>}
    </div>
  );
}

function FormularioAvaliacao({ inicial, onSalvar, onCancelar }) {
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
          placeholder="Conte como foi sua experiência com esta instituição"
          value={comentario}
          onChange={(e) => setComentario(e.target.value)}
        />
      </div>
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
  const minhaAvaliacao = ehDoador ? dados.avaliacoes.find((a) => a.autorId === usuario.id) : null;
  const outras = dados.avaliacoes.filter((a) => a !== minhaAvaliacao);
  const contagem = Object.fromEntries(NOTAS.map((n) => [n, dados.avaliacoes.filter((a) => a.nota === n).length]));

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
      <div key={a.id} className="review-item">
        <div className="review-item-head">
          <AvatarAutor nome={a.autorNome} fotoUrl={a.autorFotoUrl} />
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ fontWeight: 700, fontSize: 14 }}>
              {a.autorNome}
              {propria && <span className="badge badge-tea" style={{ marginLeft: 8, padding: '3px 10px', fontSize: 11 }}>Sua avaliação</span>}
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 2 }}>
              <Estrelas valor={a.nota} tamanho={13} />
              <span className="muted" style={{ fontSize: 12 }}>{formatarDataCompleta(a.criadaEm)}</span>
            </div>
          </div>
          {propria && (
            <div style={{ display: 'flex', gap: 12 }}>
              <button type="button" className="link review-link-btn" onClick={() => setEditando(true)}>Editar</button>
              <button type="button" className="link review-link-btn" onClick={aoExcluir}>Excluir</button>
            </div>
          )}
        </div>
        {a.comentario && <p className="review-comment">{a.comentario}</p>}
        {a.fotoUrl && (
          <button type="button" className="review-photo-thumb" onClick={() => onExpandirFoto?.(a.fotoUrl)} aria-label="Ampliar foto da avaliação">
            <img src={a.fotoUrl} alt={`Foto enviada por ${a.autorNome}`} />
          </button>
        )}
      </div>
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
    <div className="card" style={{ padding: 26 }}>
      {popup && <ConfirmPopup tipo={popup.tipo} mensagem={popup.mensagem} onClose={() => setPopup(null)} />}
      <h3 style={{ fontSize: 15, margin: '0 0 18px' }}>Avaliações</h3>

      {carregando ? (
        <div className="page-loading" style={{ padding: 30 }}>Carregando avaliações...</div>
      ) : (
        <>
          <div className="review-summary">
            <div className="review-summary-score">
              <div className="review-summary-number">
                {dados.media != null ? dados.media.toLocaleString('pt-BR', { minimumFractionDigits: 1, maximumFractionDigits: 1 }) : '–'}
              </div>
              <Estrelas valor={dados.media ?? 0} tamanho={18} />
              <div className="muted" style={{ fontSize: 12.5, marginTop: 4 }}>
                {dados.total === 1 ? '1 avaliação' : `${dados.total} avaliações`}
              </div>
            </div>
            <div className="review-bars">
              {NOTAS.map((n) => (
                <div key={n} className="review-bar-row">
                  <span>{n}</span>
                  <div className="review-bar">
                    <div style={{ width: dados.total ? `${(contagem[n] / dados.total) * 100}%` : 0 }} />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="review-user-area">{renderAreaDoUsuario()}</div>

          {outras.length === 0 && !minhaAvaliacao && (
            <p className="muted" style={{ fontSize: 13, margin: '18px 0 0' }}>Esta instituição ainda não recebeu avaliações.</p>
          )}
          {outras.length > 0 && <div className="review-list">{outras.map((a) => renderAvaliacao(a))}</div>}
        </>
      )}
    </div>
  );
}
