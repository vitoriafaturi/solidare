import { useState } from 'react';
import { analisarDoacao } from '../api/doacaoApi';
import { urlImagemSegura } from '../utils/image';
import { formatarMoeda, formatarDataHora, rotuloStatusDoacao } from '../utils/format';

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

function DownloadIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 3v12" />
      <path d="M7 10l5 5 5-5" />
      <path d="M5 21h14" />
    </svg>
  );
}

export default function DoacaoDetalheInline({ doacao, ehInstituicao, onAtualizado }) {
  const [mostrarRecusa, setMostrarRecusa] = useState(false);
  const [justificativa, setJustificativa] = useState('');
  const [erro, setErro] = useState('');
  const [enviando, setEnviando] = useState(false);
  const [imagemExpandida, setImagemExpandida] = useState(false);

  const rotulo = rotuloStatusDoacao(doacao.status);

  async function aprovar() {
    setEnviando(true);
    setErro('');
    try {
      await analisarDoacao(doacao.id, 'APROVAR');
      onAtualizado();
    } catch (e) {
      setErro(e.message);
    } finally {
      setEnviando(false);
    }
  }

  async function confirmarRecusa() {
    if (!justificativa.trim()) {
      setErro('Informe o motivo da recusa.');
      return;
    }
    setEnviando(true);
    setErro('');
    try {
      await analisarDoacao(doacao.id, 'RECUSAR', justificativa.trim());
      onAtualizado();
    } catch (e) {
      setErro(e.message);
    } finally {
      setEnviando(false);
    }
  }

  return (
    <div className="doacao-detalhe">
      {erro && <div className="alert alert-error">{erro}</div>}

      <div style={{ display: 'flex', gap: 24, flexWrap: 'wrap', marginBottom: 16 }}>
        <div className="field" style={{ margin: 0 }}>
          <label>Campanha</label>
          <p style={{ margin: 0 }}>{doacao.campanhaTitulo}</p>
        </div>
        <div className="field" style={{ margin: 0 }}>
          <label>Doador</label>
          <p style={{ margin: 0 }}>{doacao.doadorNome}</p>
        </div>
        <div className="field" style={{ margin: 0 }}>
          <label>Valor</label>
          <p style={{ margin: 0 }}>{formatarMoeda(doacao.valor)}</p>
        </div>
        <div className="field" style={{ margin: 0 }}>
          <label>Data</label>
          <p style={{ margin: 0 }}>{formatarDataHora(doacao.criadaEm)}</p>
        </div>
        <div className="field" style={{ margin: 0 }}>
          <label>Status</label>
          <span className={`status ${rotulo.classe}`}>{rotulo.texto}</span>
        </div>
      </div>

      {doacao.comprovanteUrl && (
        <div className="field">
          <label>Comprovante</label>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <div className="qr-image-wrap">
              <img src={doacao.comprovanteUrl} alt="Comprovante da doação"
                style={{ maxWidth: 220, maxHeight: 220, objectFit: 'contain', borderRadius: 12, background: 'var(--bg)', display: 'block' }} />
              <button type="button" className="qr-expand-btn" aria-label="Ampliar comprovante" onClick={() => setImagemExpandida(true)}>
                <ExpandIcon />
              </button>
            </div>
            <a className="icon-btn" href={urlImagemSegura(doacao.comprovanteUrl)} download={`comprovante-doacao-${doacao.id}.jpg`}
              aria-label="Baixar comprovante" title="Baixar comprovante">
              <DownloadIcon />
              <span className="icon-btn-tooltip">Baixar comprovante</span>
            </a>
          </div>

          {doacao.verificacaoIaStatus === 'PARECE_VALIDO' && (
            <div className="alert alert-success" style={{ fontSize: 12.5, marginTop: 10, marginBottom: 0 }}>
              <strong>Análise automática:</strong> a imagem parece um comprovante de pagamento.
              {doacao.verificacaoIaMotivo && ` ${doacao.verificacaoIaMotivo}`}
              {' '}Ainda assim, confira os dados antes de aprovar.
            </div>
          )}
          {doacao.verificacaoIaStatus !== 'PARECE_VALIDO' && doacao.verificacaoIaStatus !== 'SUSPEITO' && (
            <div className="muted" style={{ fontSize: 12.5, marginTop: 10, marginBottom: 0, padding: 0 }}>
              <strong>Análise automática indisponível:</strong> não foi possível verificar este comprovante.
              Confira os dados com atenção antes de decidir.
            </div>
          )}
          {doacao.verificacaoIaStatus === 'SUSPEITO' && (
            <div className="alert alert-error" style={{ fontSize: 12.5, marginTop: 10, marginBottom: 0 }}>
              <strong>Análise automática:</strong> a imagem não parece um comprovante de pagamento típico, revise com atenção antes de decidir.
              {doacao.verificacaoIaMotivo && ` ${doacao.verificacaoIaMotivo}`}
            </div>
          )}
        </div>
      )}

      {doacao.status === 'RECUSADA' && doacao.justificativaRecusa && (
        <div className="field">
          <label>Motivo da recusa</label>
          <p style={{ margin: 0 }}>{doacao.justificativaRecusa}</p>
        </div>
      )}

      {ehInstituicao && doacao.status === 'PENDENTE' && !mostrarRecusa && (
        <div style={{ display: 'flex', gap: 8, marginTop: 8 }}>
          <button className="btn btn-fill btn-sm" disabled={enviando} onClick={aprovar}>Aprovar</button>
          <button className="btn btn-line btn-sm" disabled={enviando} onClick={() => setMostrarRecusa(true)}>Recusar</button>
        </div>
      )}

      {ehInstituicao && doacao.status === 'PENDENTE' && mostrarRecusa && (
        <div className="field">
          <label>Motivo da recusa</label>
          <textarea rows={3} value={justificativa} onChange={(e) => setJustificativa(e.target.value)}
            placeholder="Explique por que a doação está sendo recusada" />
          <div style={{ display: 'flex', gap: 8, marginTop: 10 }}>
            <button className="btn btn-blush btn-sm" disabled={enviando} onClick={confirmarRecusa}>Confirmar recusa</button>
            <button className="btn btn-line btn-sm" disabled={enviando} onClick={() => setMostrarRecusa(false)}>Cancelar</button>
          </div>
        </div>
      )}

      {imagemExpandida && (
        <div className="image-lightbox" onClick={() => setImagemExpandida(false)}>
          <div className="image-lightbox-inner" onClick={(e) => e.stopPropagation()}>
            <button type="button" className="image-lightbox-close" aria-label="Fechar" onClick={() => setImagemExpandida(false)}>✕</button>
            <img src={doacao.comprovanteUrl} alt="Comprovante ampliado" />
          </div>
        </div>
      )}
    </div>
  );
}
