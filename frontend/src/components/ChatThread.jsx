import { useEffect, useRef, useState } from 'react';
import { listarMensagens, enviarMensagem } from '../api/conversaApi';
import { useAuth } from '../context/AuthContext';

const INTERVALO_ATUALIZACAO = 4000;

export default function ChatThread({ conversaId }) {
  const { usuario } = useAuth();
  const [mensagens, setMensagens] = useState([]);
  const [carregando, setCarregando] = useState(true);
  const [texto, setTexto] = useState('');
  const [enviando, setEnviando] = useState(false);
  const [erro, setErro] = useState('');
  const fimRef = useRef(null);

  useEffect(() => {
    let ativo = true;
    setCarregando(true);
    function carregar() {
      listarMensagens(conversaId)
        .then((dados) => { if (ativo) setMensagens(dados); })
        .catch(() => {})
        .finally(() => { if (ativo) setCarregando(false); });
    }
    carregar();
    const intervalo = setInterval(carregar, INTERVALO_ATUALIZACAO);
    return () => { ativo = false; clearInterval(intervalo); };
  }, [conversaId]);

  useEffect(() => {
    fimRef.current?.scrollIntoView({ block: 'end' });
  }, [mensagens]);

  async function aoEnviar(evento) {
    evento.preventDefault();
    const conteudo = texto.trim();
    if (!conteudo) return;
    setEnviando(true);
    setErro('');
    try {
      const mensagem = await enviarMensagem(conversaId, conteudo);
      setMensagens((atual) => [...atual, mensagem]);
      setTexto('');
    } catch (e) {
      setErro(e.message);
    } finally {
      setEnviando(false);
    }
  }

  return (
    <div className="chat-thread">
      <div className="chat-messages">
        {carregando && <div className="page-loading">Carregando conversa...</div>}
        {!carregando && mensagens.length === 0 && (
          <p className="muted chat-empty">Envie uma mensagem para iniciar a conversa.</p>
        )}
        {!carregando && mensagens.map((m) => (
          <div key={m.id} className={`chat-bubble${m.autorId === usuario.id ? ' mine' : ''}`}>
            <span className="chat-bubble-texto">{m.texto}</span>
            <span className="chat-bubble-hora">
              {new Date(m.enviadaEm).toLocaleString('pt-BR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' })}
            </span>
          </div>
        ))}
        <div ref={fimRef} />
      </div>
      {erro && <div className="alert alert-error" style={{ margin: '0 16px 10px' }}>{erro}</div>}
      <form className="chat-input-row" onSubmit={aoEnviar}>
        <input
          value={texto}
          onChange={(e) => setTexto(e.target.value)}
          placeholder="Escreva sua mensagem..."
          maxLength={2000}
        />
        <button className="btn btn-fill btn-sm" type="submit" disabled={enviando || !texto.trim()}>Enviar</button>
      </form>
    </div>
  );
}
