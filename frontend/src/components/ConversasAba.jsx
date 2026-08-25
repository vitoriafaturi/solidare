import { useEffect, useState } from 'react';
import { listarConversas } from '../api/conversaApi';
import { useAuth } from '../context/AuthContext';
import ChatThread from './ChatThread';

export default function ConversasAba() {
  const { usuario } = useAuth();
  const ehOng = usuario.tipo === 'ONG';
  const [conversas, setConversas] = useState([]);
  const [carregando, setCarregando] = useState(true);
  const [conversaSelecionadaId, setConversaSelecionadaId] = useState(null);

  useEffect(() => {
    listarConversas()
      .then((dados) => {
        setConversas(dados);
        if (dados.length > 0) setConversaSelecionadaId((atual) => atual ?? dados[0].id);
      })
      .catch(() => setConversas([]))
      .finally(() => setCarregando(false));
  }, []);

  if (carregando) return <div className="page-loading">Carregando conversas...</div>;

  if (conversas.length === 0) {
    return (
      <div className="card" style={{ padding: 22 }}>
        <p className="muted">
          {ehOng ? 'Nenhuma conversa iniciada por doadores ainda.' : 'Você ainda não iniciou nenhuma conversa com uma instituição.'}
        </p>
      </div>
    );
  }

  return (
    <div className="card chat-inline">
      <div className="chat-conversas">
        {conversas.map((c) => (
          <div
            key={c.id}
            className={`chat-conversa-item${c.id === conversaSelecionadaId ? ' sel' : ''}`}
            onClick={() => setConversaSelecionadaId(c.id)}
          >
            <span className="chat-conversa-nome">{ehOng ? c.doadorNome : c.ongNome}</span>
            <span className="chat-conversa-preview">{c.ultimaMensagem || 'Sem mensagens ainda'}</span>
          </div>
        ))}
      </div>
      {conversaSelecionadaId && <ChatThread conversaId={conversaSelecionadaId} />}
    </div>
  );
}
