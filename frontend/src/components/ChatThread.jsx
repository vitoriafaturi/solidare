import { Fragment, useEffect, useRef, useState } from 'react';
import { listarMensagens, enviarMensagem } from '../api/conversaApi';
import { useAuth } from '../context/AuthContext';
import { formatarRotuloDiaMensagens } from '../utils/format';
import { arquivoParaImagemRedimensionada } from '../utils/image';
import ChatAvatar from './ChatAvatar';

const INTERVALO_ATUALIZACAO = 4000;

function ImagemIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect x="3" y="3" width="18" height="18" rx="3" />
      <circle cx="8.5" cy="8.5" r="1.5" />
      <path d="M21 15l-5-5L5 21" />
    </svg>
  );
}

export default function ChatThread({ conversaId, contraparteNome, contraparteFotoUrl }) {
  const { usuario } = useAuth();
  const [mensagens, setMensagens] = useState([]);
  const [carregando, setCarregando] = useState(true);
  const [texto, setTexto] = useState('');
  const [imagem, setImagem] = useState(null);
  const [enviando, setEnviando] = useState(false);
  const [erro, setErro] = useState('');
  const [imagemAmpliada, setImagemAmpliada] = useState(null);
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

  async function aoSelecionarImagem(evento) {
    const arquivo = evento.target.files?.[0];
    evento.target.value = '';
    if (!arquivo) return;
    try {
      const dataUrl = await arquivoParaImagemRedimensionada(arquivo, { dimensaoMaxima: 800, qualidade: 0.7 });
      setImagem(dataUrl);
    } catch (e) {
      setErro(e.message);
    }
  }

  async function aoEnviar(evento) {
    evento.preventDefault();
    const conteudo = texto.trim();
    if (!conteudo && !imagem) return;
    setEnviando(true);
    setErro('');
    try {
      const mensagem = await enviarMensagem(conversaId, conteudo, imagem);
      setMensagens((atual) => [...atual, mensagem]);
      setTexto('');
      setImagem(null);
    } catch (e) {
      setErro(e.message);
    } finally {
      setEnviando(false);
    }
  }

  let ultimoRotuloDia = null;

  return (
    <div className="chat-thread">
      <div className="chat-messages">
        {carregando && <div className="page-loading">Carregando conversa...</div>}
        {!carregando && mensagens.length === 0 && (
          <p className="muted chat-empty">Envie uma mensagem para iniciar a conversa.</p>
        )}
        {!carregando && mensagens.map((m) => {
          const minha = m.autorId === usuario.id;
          const rotuloDia = formatarRotuloDiaMensagens(m.enviadaEm);
          const mostrarDivisor = rotuloDia !== ultimoRotuloDia;
          ultimoRotuloDia = rotuloDia;
          return (
            <Fragment key={m.id}>
              {mostrarDivisor && (
                <div className="chat-date-divider"><span>{rotuloDia}</span></div>
              )}
              <div className={`chat-msg-row${minha ? ' mine' : ''}`}>
                {!minha && <ChatAvatar nome={contraparteNome} fotoUrl={contraparteFotoUrl} pequeno />}
                <div className="chat-bubble">
                  {m.imagemUrl && (
                    <img
                      src={m.imagemUrl}
                      alt="Imagem enviada"
                      className="chat-bubble-imagem"
                      onClick={() => setImagemAmpliada(m.imagemUrl)}
                    />
                  )}
                  {m.texto && <span className="chat-bubble-texto">{m.texto}</span>}
                  <span className="chat-bubble-hora">
                    {new Date(m.enviadaEm).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}
                  </span>
                </div>
              </div>
            </Fragment>
          );
        })}
        <div ref={fimRef} />
      </div>
      {erro && <div className="alert alert-error" style={{ margin: '0 16px 10px' }}>{erro}</div>}
      {imagem && (
        <div className="chat-imagem-preview">
          <img src={imagem} alt="Pré-visualização" />
          <button type="button" onClick={() => setImagem(null)} aria-label="Remover imagem">✕</button>
        </div>
      )}
      <form className="chat-input-row" onSubmit={aoEnviar}>
        <label className="chat-attach-btn" title="Enviar imagem">
          <input type="file" accept="image/*" onChange={aoSelecionarImagem} hidden />
          <ImagemIcon />
        </label>
        <input
          value={texto}
          onChange={(e) => setTexto(e.target.value)}
          placeholder="Escreva sua mensagem..."
          maxLength={2000}
        />
        <button className="btn btn-blush btn-sm chat-send-btn" type="submit" disabled={enviando || (!texto.trim() && !imagem)} aria-label="Enviar">
          ➤
        </button>
      </form>

      {imagemAmpliada && (
        <div className="image-lightbox" onClick={() => setImagemAmpliada(null)}>
          <div className="image-lightbox-inner" onClick={(e) => e.stopPropagation()}>
            <img src={imagemAmpliada} alt="Imagem enviada" />
            <button className="image-lightbox-close" onClick={() => setImagemAmpliada(null)} aria-label="Fechar">✕</button>
          </div>
        </div>
      )}
    </div>
  );
}
