import { useEffect, useMemo, useState } from 'react';
import { listarConversas, apagarConversa } from '../api/conversaApi';
import { useAuth } from '../context/AuthContext';
import ChatThread from './ChatThread';
import ChatAvatar from './ChatAvatar';
import ContadorMensagens from './ContadorMensagens';
import { formatarHoraOuDia } from '../utils/format';

function mesmoDia(a, b) {
  return a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();
}

function agruparPorData(conversas) {
  const agora = new Date();
  const ontem = new Date(agora);
  ontem.setDate(agora.getDate() - 1);

  const grupos = { hoje: [], ontem: [], anteriores: [] };
  conversas.forEach((c) => {
    if (!c.ultimaMensagemEm) { grupos.anteriores.push(c); return; }
    const data = new Date(c.ultimaMensagemEm);
    if (mesmoDia(data, agora)) grupos.hoje.push(c);
    else if (mesmoDia(data, ontem)) grupos.ontem.push(c);
    else grupos.anteriores.push(c);
  });
  return [
    { titulo: 'Hoje', itens: grupos.hoje },
    { titulo: 'Ontem', itens: grupos.ontem },
    { titulo: 'Anteriores', itens: grupos.anteriores },
  ].filter((g) => g.itens.length > 0);
}

export default function ConversasAba() {
  const { usuario } = useAuth();
  const ehOng = usuario.tipo === 'ONG';
  const [conversas, setConversas] = useState([]);
  const [carregando, setCarregando] = useState(true);
  const [conversaSelecionadaId, setConversaSelecionadaId] = useState(null);
  const [busca, setBusca] = useState('');
  const [mostrarConversaMobile, setMostrarConversaMobile] = useState(false);

  useEffect(() => {
    listarConversas()
      .then((dados) => {
        setConversas(dados);
        if (dados.length > 0) setConversaSelecionadaId((atual) => atual ?? dados[0].id);
      })
      .catch(() => setConversas([]))
      .finally(() => setCarregando(false));
    // Mantém a lista (prévia e contadores) em dia enquanto a aba está aberta.
    const timer = setInterval(() => {
      listarConversas().then(setConversas).catch(() => {});
    }, 15000);
    return () => clearInterval(timer);
  }, []);

  const conversasFiltradas = useMemo(() => {
    const termo = busca.trim().toLowerCase();
    if (!termo) return conversas;
    return conversas.filter((c) => (ehOng ? c.doadorNome : c.ongNome)?.toLowerCase().includes(termo));
  }, [conversas, busca, ehOng]);

  const grupos = useMemo(() => agruparPorData(conversasFiltradas), [conversasFiltradas]);
  const conversaSelecionada = conversas.find((c) => c.id === conversaSelecionadaId);
  const nomeSelecionada = conversaSelecionada && (ehOng ? conversaSelecionada.doadorNome : conversaSelecionada.ongNome);
  const fotoSelecionada = conversaSelecionada && (ehOng ? conversaSelecionada.doadorFotoUrl : conversaSelecionada.ongFotoUrl);

  async function aoApagar() {
    if (!conversaSelecionada) return;
    if (!window.confirm(`Apagar a conversa com ${nomeSelecionada}? O histórico some só para você.`)) return;
    try {
      await apagarConversa(conversaSelecionada.id);
      const restantes = conversas.filter((c) => c.id !== conversaSelecionada.id);
      setConversas(restantes);
      setConversaSelecionadaId(restantes[0]?.id ?? null);
      setMostrarConversaMobile(false);
    } catch (e) {
      window.alert(e.message || 'Não foi possível apagar a conversa.');
    }
  }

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
    <div className={`chat-page${mostrarConversaMobile ? ' mobile-thread' : ''}`}>
      <div className="chat-list-card">
        <div className="chat-list-head">
          <h3>Conversas</h3>
        </div>
        <div className="chat-search-wrap">
          <input
            value={busca}
            onChange={(e) => setBusca(e.target.value)}
            placeholder="Buscar"
            aria-label="Buscar conversas"
          />
        </div>
        <div className="chat-groups">
          {grupos.map((grupo) => (
            <div key={grupo.titulo}>
              <div className="chat-group-label">{grupo.titulo}</div>
              {grupo.itens.map((c) => {
                const nome = ehOng ? c.doadorNome : c.ongNome;
                const foto = ehOng ? c.doadorFotoUrl : c.ongFotoUrl;
                return (
                  <div
                    key={c.id}
                    className={`chat-conversa-item${c.id === conversaSelecionadaId ? ' sel' : ''}`}
                    onClick={() => { setConversaSelecionadaId(c.id); setMostrarConversaMobile(true); }}
                  >
                    <ChatAvatar nome={nome} fotoUrl={foto} />
                    <div className="chat-conversa-info">
                      <div className="chat-conversa-row">
                        <span className="chat-conversa-nome">{nome}</span>
                        <span className="chat-conversa-hora">{formatarHoraOuDia(c.ultimaMensagemEm)}</span>
                      </div>
                      <div className="chat-conversa-row">
                        <span className="chat-conversa-preview">{c.ultimaMensagem || 'Sem mensagens ainda'}</span>
                        {c.id !== conversaSelecionadaId && <ContadorMensagens total={c.naoLidas} />}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          ))}
          {conversasFiltradas.length === 0 && (
            <p className="muted" style={{ padding: '4px 16px 16px', fontSize: 12.5 }}>Nenhuma conversa encontrada.</p>
          )}
        </div>
      </div>

      {conversaSelecionada && (
        <div className="chat-floating-card">
          <div className="chat-floating-header">
            <div className="chat-floating-header-left">
              <button
                type="button"
                className="chat-back-btn"
                aria-label="Voltar para conversas"
                onClick={() => setMostrarConversaMobile(false)}
              >
                ‹
              </button>
              <ChatAvatar nome={nomeSelecionada} fotoUrl={fotoSelecionada} />
              <span className="chat-floating-nome">{nomeSelecionada}</span>
            </div>
            <button type="button" className="chat-delete-btn" aria-label="Apagar conversa" title="Apagar conversa"
              onClick={aoApagar}>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M3 6h18" /><path d="M8 6V4h8v2" /><path d="M19 6l-1 14H6L5 6" /><path d="M10 11v6M14 11v6" />
              </svg>
            </button>
          </div>
          <ChatThread conversaId={conversaSelecionada.id} contraparteNome={nomeSelecionada} contraparteFotoUrl={fotoSelecionada} />
        </div>
      )}
    </div>
  );
}
