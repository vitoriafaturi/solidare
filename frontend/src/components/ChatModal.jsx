import { useEffect, useState } from 'react';
import { obterOuCriarConversaComOng, obterOuCriarConversaComVoluntario } from '../api/conversaApi';
import ChatThread from './ChatThread';

// Conversa com uma instituicao (ongId) ou, vista pela instituicao, com um voluntario (voluntarioId).
export default function ChatModal({ aberto, onFechar, ongId, ongNome, voluntarioId, voluntarioNome }) {
  const [conversa, setConversa] = useState(null);
  const [erro, setErro] = useState('');

  useEffect(() => {
    if (!aberto) return;
    setConversa(null);
    setErro('');
    const abrir = voluntarioId != null ? obterOuCriarConversaComVoluntario(voluntarioId) : obterOuCriarConversaComOng(ongId);
    abrir
      .then(setConversa)
      .catch((e) => setErro(e.message));
  }, [aberto, ongId, voluntarioId]);

  const nome = voluntarioId != null ? voluntarioNome : ongNome;

  if (!aberto) return null;

  return (
    <div className="support-overlay" onClick={onFechar}>
      <div className="support-modal chat-modal card" onClick={(e) => e.stopPropagation()}>
        <div className="support-modal-head">
          <h3>Conversa com {nome || (voluntarioId != null ? 'o voluntário' : 'a instituição')}</h3>
          <button className="support-close" aria-label="Fechar" onClick={onFechar}>✕</button>
        </div>

        {erro && <div className="alert alert-error">{erro}</div>}
        {!erro && !conversa && <div className="page-loading">Abrindo conversa...</div>}
        {!erro && conversa && (
          <ChatThread
            conversaId={conversa.id}
            contraparteNome={nome}
            contraparteFotoUrl={voluntarioId != null ? conversa.doadorFotoUrl : conversa.ongFotoUrl}
          />
        )}
      </div>
    </div>
  );
}
