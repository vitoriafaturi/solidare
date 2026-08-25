import { useEffect, useState } from 'react';
import { obterOuCriarConversaComOng } from '../api/conversaApi';
import ChatThread from './ChatThread';

export default function ChatModal({ aberto, onFechar, ongId, ongNome }) {
  const [conversaId, setConversaId] = useState(null);
  const [erro, setErro] = useState('');

  useEffect(() => {
    if (!aberto) return;
    setConversaId(null);
    setErro('');
    obterOuCriarConversaComOng(ongId)
      .then((conversa) => setConversaId(conversa.id))
      .catch((e) => setErro(e.message));
  }, [aberto, ongId]);

  if (!aberto) return null;

  return (
    <div className="support-overlay" onClick={onFechar}>
      <div className="support-modal chat-modal card" onClick={(e) => e.stopPropagation()}>
        <div className="support-modal-head">
          <h3>Conversa com {ongNome || 'a instituição'}</h3>
          <button className="support-close" aria-label="Fechar" onClick={onFechar}>✕</button>
        </div>

        {erro && <div className="alert alert-error">{erro}</div>}
        {!erro && !conversaId && <div className="page-loading">Abrindo conversa...</div>}
        {!erro && conversaId && <ChatThread conversaId={conversaId} />}
      </div>
    </div>
  );
}
