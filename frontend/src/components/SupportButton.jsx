import { useState } from 'react';
import { enviarSuporte } from '../api/suporteApi';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function AgentIcon() {
  return (
    <svg viewBox="0 0 512 512" width="21" height="21" fill="currentColor" aria-hidden="true">
      <path d="M256 48C141.1 48 48 141.1 48 256v40c0 13.3-10.7 24-24 24s-24-10.7-24-24V256C0 114.6 114.6 0 256 0
        S512 114.6 512 256v144.1c0 48.6-39.4 88-88.1 88L313.6 488c-8.3 14.3-23.8 24-41.6 24H240c-26.5 0-48-21.5-48-48
        s21.5-48 48-48h32c17.8 0 33.3 9.7 41.6 24l110.4.1c22.1 0 39.9-17.9 39.9-40V256c0-114.9-93.1-208-208-208z
        M144 208h16c17.7 0 32 14.3 32 32V352c0 17.7-14.3 32-32 32H144c-35.3 0-64-28.7-64-64V272c0-35.3 28.7-64 64-64z
        m224 0c35.3 0 64 28.7 64 64v48c0 35.3-28.7 64-64 64H352c-17.7 0-32-14.3-32-32V240c0-17.7 14.3-32 32-32h16z" />
    </svg>
  );
}

export default function SupportButton() {
  const [aberto, setAberto] = useState(false);
  const [email, setEmail] = useState('');
  const [mensagem, setMensagem] = useState('');
  const [erro, setErro] = useState('');
  const [enviado, setEnviado] = useState(false);
  const [enviando, setEnviando] = useState(false);

  function fechar() {
    setAberto(false);
    setErro('');
    setEnviado(false);
    setEmail('');
    setMensagem('');
  }

  async function aoEnviar(e) {
    e.preventDefault();
    if (!EMAIL_RE.test(email)) {
      setErro('Informe um e-mail válido.');
      return;
    }
    setErro('');
    setEnviando(true);
    try {
      await enviarSuporte(email.trim(), mensagem.trim() || null);
      setEnviado(true);
    } catch (err) {
      setErro(err.message);
    } finally {
      setEnviando(false);
    }
  }

  return (
    <>
      <button
        className="support-fab"
        aria-label="Falar com o suporte"
        onClick={() => setAberto(true)}
      >
        <AgentIcon />
      </button>

      {aberto && (
        <div className="support-overlay" onClick={fechar}>
          <div className="support-modal card" onClick={(e) => e.stopPropagation()}>
            <div className="support-modal-head">
              <h3>Precisa de ajuda?</h3>
              <button className="support-close" aria-label="Fechar" onClick={fechar}>✕</button>
            </div>

            {enviado ? (
              <div className="alert alert-success">
                Recebemos sua solicitação! Nossa equipe de suporte vai entrar em contato em {email} em breve.
              </div>
            ) : (
              <form onSubmit={aoEnviar}>
                <p className="muted" style={{ fontSize: 13, marginTop: 0, marginBottom: 16 }}>
                  Deixe seu e-mail que nossa equipe de suporte entra em contato com você.
                </p>
                {erro && <div className="alert alert-error">{erro}</div>}
                <div className="field">
                  <label>E-mail</label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="voce@email.com"
                    autoFocus
                  />
                </div>
                <div className="field">
                  <label>Mensagem (opcional)</label>
                  <textarea
                    rows={4}
                    value={mensagem}
                    onChange={(e) => setMensagem(e.target.value)}
                    placeholder="Descreva sua solicitação"
                    maxLength={2000}
                  />
                </div>
                <button className="btn btn-fill" type="submit" style={{ width: '100%' }} disabled={enviando}>
                  {enviando ? 'Enviando...' : 'Solicitar suporte'}
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </>
  );
}
