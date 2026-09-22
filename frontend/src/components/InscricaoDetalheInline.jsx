import { useState } from 'react';
import { analisarInscricao, atualizarStatusInscricao } from '../api/voluntariadoApi';
import { formatarDataHora, rotuloStatusInscricao } from '../utils/format';

export default function InscricaoDetalheInline({ inscricao, ehInstituicao, onAtualizado }) {
  const [mostrarRecusa, setMostrarRecusa] = useState(false);
  const [motivo, setMotivo] = useState('');
  const [erro, setErro] = useState('');
  const [enviando, setEnviando] = useState(false);

  const rotulo = rotuloStatusInscricao(inscricao.status);

  async function aprovar() {
    setEnviando(true);
    setErro('');
    try {
      await analisarInscricao(inscricao.id, 'APROVAR');
      onAtualizado();
    } catch (e) {
      setErro(e.message);
    } finally {
      setEnviando(false);
    }
  }

  async function confirmarRecusa() {
    if (!motivo.trim()) {
      setErro('Informe o motivo da recusa.');
      return;
    }
    setEnviando(true);
    setErro('');
    try {
      await analisarInscricao(inscricao.id, 'RECUSAR', motivo.trim());
      onAtualizado();
    } catch (e) {
      setErro(e.message);
    } finally {
      setEnviando(false);
    }
  }

  async function concluir() {
    setEnviando(true);
    setErro('');
    try {
      await atualizarStatusInscricao(inscricao.id, 'CONCLUIDA');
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
          <label>Voluntário</label>
          <p style={{ margin: 0 }}>{inscricao.voluntarioNome}</p>
        </div>
        <div className="field" style={{ margin: 0 }}>
          <label>E-mail</label>
          <p style={{ margin: 0 }}>{inscricao.voluntarioEmail || '—'}</p>
        </div>
        <div className="field" style={{ margin: 0 }}>
          <label>Celular</label>
          <p style={{ margin: 0 }}>{inscricao.voluntarioCelular || '—'}</p>
        </div>
        <div className="field" style={{ margin: 0 }}>
          <label>Horário</label>
          <p style={{ margin: 0 }}>{formatarDataHora(inscricao.horarioInicio)} até {formatarDataHora(inscricao.horarioFim)}</p>
        </div>
        <div className="field" style={{ margin: 0 }}>
          <label>Inscrito em</label>
          <p style={{ margin: 0 }}>{formatarDataHora(inscricao.criadaEm)}</p>
        </div>
        <div className="field" style={{ margin: 0 }}>
          <label>Status</label>
          <span className={`status ${rotulo.classe}`}>{rotulo.texto}</span>
        </div>
      </div>

      {inscricao.observacoes && (
        <div className="field">
          <label>Observações do voluntário</label>
          <p style={{ margin: 0 }}>{inscricao.observacoes}</p>
        </div>
      )}

      {inscricao.status === 'CANCELADA' && inscricao.motivoRecusa && (
        <div className="field">
          <label>Motivo da recusa</label>
          <p style={{ margin: 0 }}>{inscricao.motivoRecusa}</p>
        </div>
      )}

      {ehInstituicao && inscricao.status === 'PENDENTE' && !mostrarRecusa && (
        <div style={{ display: 'flex', gap: 8, marginTop: 8 }}>
          <button className="btn btn-fill btn-sm" disabled={enviando} onClick={aprovar}>Aprovar</button>
          <button className="btn btn-line btn-sm" disabled={enviando} onClick={() => setMostrarRecusa(true)}>Recusar</button>
        </div>
      )}

      {ehInstituicao && inscricao.status === 'PENDENTE' && mostrarRecusa && (
        <div className="field">
          <label>Motivo da recusa</label>
          <textarea rows={3} value={motivo} onChange={(e) => setMotivo(e.target.value)}
            placeholder="Explique por que a inscrição está sendo recusada" />
          <div style={{ display: 'flex', gap: 8, marginTop: 10 }}>
            <button className="btn btn-blush btn-sm" disabled={enviando} onClick={confirmarRecusa}>Confirmar recusa</button>
            <button className="btn btn-line btn-sm" disabled={enviando} onClick={() => setMostrarRecusa(false)}>Cancelar</button>
          </div>
        </div>
      )}

      {ehInstituicao && inscricao.status === 'CONFIRMADA' && (
        <div style={{ display: 'flex', gap: 8, marginTop: 8 }}>
          <button className="btn btn-gold btn-sm" disabled={enviando} onClick={concluir}>Concluir</button>
        </div>
      )}
    </div>
  );
}
