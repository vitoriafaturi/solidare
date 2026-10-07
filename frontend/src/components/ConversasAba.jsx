import { useEffect, useMemo, useState } from 'react';
import { listarConversas } from '../api/conversaApi';
import { useAuth } from '../context/AuthContext';
import ChatThread from './ChatThread';
import ChatAvatar from './ChatAvatar';
import { filtrarPorPeriodo } from './PeriodoFiltro';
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

export default function ConversasAba({ periodo }) {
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
  }, []);

  const conversasFiltradas = useMemo(() => {
    const doPeriodo = filtrarPorPeriodo(conversas, periodo, 'ultimaMensagemEm');
    const termo = busca.trim().toLowerCase();
    if (!termo) return doPeriodo;
    return doPeriodo.filter((c) => (ehOng ? c.doadorNome : c.ongNome)?.toLowerCase().includes(termo));
  }, [conversas, busca, ehOng, periodo]);

  const grupos = useMemo(() => agruparPorData(conversasFiltradas), [conversasFiltradas]);
  const conversaSelecionada = conversas.find((c) => c.id === conversaSelecionadaId);
  const nomeSelecionada = conversaSelecionada && (ehOng ? conversaSelecionada.doadorNome : conversaSelecionada.ongNome);
  const fotoSelecionada = conversaSelecionada && (ehOng ? conversaSelecionada.doadorFotoUrl : conversaSelecionada.ongFotoUrl);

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
                      <span className="chat-conversa-preview">{c.ultimaMensagem || 'Sem mensagens ainda'}</span>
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
          </div>
          <ChatThread conversaId={conversaSelecionada.id} contraparteNome={nomeSelecionada} contraparteFotoUrl={fotoSelecionada} />
        </div>
      )}
    </div>
  );
}
