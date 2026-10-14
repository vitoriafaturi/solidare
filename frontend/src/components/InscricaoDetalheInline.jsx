import { useState } from 'react';
import {
  analisarInscricao,
  atualizarStatusInscricao,
  avaliarInscricao,
  excluirAvaliacaoInscricao,
  listarAvaliacoesDoVoluntario,
} from '../api/voluntariadoApi';
import { formatarDataCompleta, formatarDataHora, rotuloStatusInscricao } from '../utils/format';
import { Estrelas, FormularioAvaliacao } from './AvaliacoesInstituicao';

// Média pública do voluntário, calculada com as notas que outras instituições deram a ele.
export function ReputacaoVoluntario({ reputacao, tamanho = 13, naoComparecimentos = 0 }) {
  const faltas = naoComparecimentos > 0 && (
    <span className="muted" style={{ fontSize: 12 }} title="Inscrições marcadas como não compareceu">
      · {naoComparecimentos} {naoComparecimentos === 1 ? 'não comparecimento' : 'não comparecimentos'}
    </span>
  );
  if (!reputacao || reputacao.total === 0) {
    return <><span className="muted" style={{ fontSize: 12 }}>Sem avaliações</span>{faltas}</>;
  }
  return (
    <>
      <span className="rep-voluntario">
        <b>{reputacao.media.toLocaleString('pt-BR', { minimumFractionDigits: 1, maximumFractionDigits: 1 })}</b>
        <Estrelas valor={reputacao.media} tamanho={tamanho} />
        <span className="muted">({reputacao.total})</span>
      </span>
      {faltas}
    </>
  );
}

export default function InscricaoDetalheInline({ inscricao, ehInstituicao, onAtualizado }) {
  const [mostrarRecusa, setMostrarRecusa] = useState(false);
  const [motivo, setMotivo] = useState('');
  const [erro, setErro] = useState('');
  const [enviando, setEnviando] = useState(false);
  const [editandoAvaliacao, setEditandoAvaliacao] = useState(false);
  const [historico, setHistorico] = useState(null);
  const [mostrarHistorico, setMostrarHistorico] = useState(false);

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

  async function definirStatus(novoStatus) {
    setEnviando(true);
    setErro('');
    try {
      await atualizarStatusInscricao(inscricao.id, novoStatus);
      onAtualizado();
    } catch (e) {
      setErro(e.message);
    } finally {
      setEnviando(false);
    }
  }

  async function salvarAvaliacao(payload) {
    await avaliarInscricao(inscricao.id, payload);
    setEditandoAvaliacao(false);
    onAtualizado();
  }

  async function excluirAvaliacao() {
    if (!window.confirm('Deseja excluir a avaliação deste voluntário?')) return;
    setErro('');
    try {
      await excluirAvaliacaoInscricao(inscricao.id);
      onAtualizado();
    } catch (e) {
      setErro(e.message);
    }
  }

  function alternarHistorico() {
    if (!mostrarHistorico && historico == null) {
      listarAvaliacoesDoVoluntario(inscricao.voluntarioId)
        .then(setHistorico)
        .catch(() => setHistorico({ avaliacoes: [] }));
    }
    setMostrarHistorico(!mostrarHistorico);
  }

  const avaliacao = inscricao.avaliacaoDaInstituicao;
  const horarioTerminou = !inscricao.horarioFim || new Date(inscricao.horarioFim) <= new Date();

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
        {ehInstituicao && (
          <div className="field" style={{ margin: 0 }}>
            <label>Avaliação como voluntário</label>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
              <ReputacaoVoluntario reputacao={inscricao.reputacaoVoluntario} naoComparecimentos={inscricao.naoComparecimentosVoluntario} />
              {inscricao.reputacaoVoluntario?.total > 0 && (
                <button type="button" className="link review-link-btn" onClick={alternarHistorico}>
                  {mostrarHistorico ? 'Ocultar histórico' : 'Ver histórico'}
                </button>
              )}
            </div>
          </div>
        )}
      </div>

      {ehInstituicao && mostrarHistorico && (
        <div className="field">
          <label>Experiências anteriores deste voluntário</label>
          {historico == null && <p className="muted" style={{ margin: 0 }}>Carregando...</p>}
          {historico?.avaliacoes.map((a) => (
            <div key={a.id} className="inscricao-avaliacao" style={{ background: 'var(--white)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                <b>{a.ongNome}</b>
                <Estrelas valor={a.nota} tamanho={12} />
                <span className="muted" style={{ fontSize: 11.5 }}>{a.vagaTitulo} · {formatarDataCompleta(a.criadaEm)}</span>
              </div>
              {a.comentario && <p className="review-comment">{a.comentario}</p>}
            </div>
          ))}
        </div>
      )}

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
        horarioTerminou ? (
          <div style={{ display: 'flex', gap: 8, marginTop: 8 }}>
            <button className="btn btn-fill btn-sm" disabled={enviando} onClick={() => definirStatus('CONCLUIDA')}>Concluir</button>
            <button className="btn btn-line btn-sm" disabled={enviando} onClick={() => definirStatus('NAO_COMPARECEU')}>Não compareceu</button>
          </div>
        ) : (
          <p className="muted" style={{ fontSize: 12.5, marginTop: 8 }}>
            Será possível concluir ou marcar não comparecimento após o fim da inscrição ({formatarDataHora(inscricao.horarioFim)}).
          </p>
        )
      )}

      {ehInstituicao && inscricao.avaliacaoLiberada && avaliacao && !editandoAvaliacao && (
        <div className="field" style={{ marginTop: 16, marginBottom: 0 }}>
          <label>Sua avaliação deste voluntário</label>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
            <Estrelas valor={avaliacao.nota} tamanho={14} />
            <button type="button" className="link review-link-btn" onClick={() => setEditandoAvaliacao(true)}>Editar</button>
            <button type="button" className="link review-link-btn" onClick={excluirAvaliacao}>Excluir</button>
          </div>
          {avaliacao.comentario && <p className="review-comment">{avaliacao.comentario}</p>}
        </div>
      )}

      {ehInstituicao && inscricao.avaliacaoLiberada && (!avaliacao || editandoAvaliacao) && (
        <div className="review-form-wrap" style={{ marginTop: 16 }}>
          <h4 style={{ margin: '0 0 4px', fontSize: 14 }}>
            {avaliacao ? 'Editar avaliação do voluntário' : `Avaliar ${inscricao.voluntarioNome}`}
          </h4>
          <p className="muted" style={{ fontSize: 12.5, margin: '0 0 12px' }}>
            A nota compõe a média pública do voluntário, consultada por outras instituições ao analisar candidaturas.
          </p>
          <FormularioAvaliacao
            inicial={avaliacao}
            onSalvar={salvarAvaliacao}
            onCancelar={avaliacao ? () => setEditandoAvaliacao(false) : null}
            placeholder="Conte como foi a participação: pontualidade, comprometimento, trabalho em equipe..."
            permitirFoto={false}
          />
        </div>
      )}
    </div>
  );
}
