import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Header from '../components/Header';
import Footer from '../components/Footer';
import ConfirmPopup from '../components/ConfirmPopup';
import { criarCampanha } from '../api/campanhaApi';
import { arquivoParaImagemRedimensionada } from '../utils/image';
import { hojeMaisDias } from '../utils/format';
import { mascaraMoeda, moedaParaNumero } from '../utils/mascaras';

const CATEGORIAS = ['Educação', 'Bem-estar animal', 'Capacitação', 'Alimentação', 'Vestuário', 'Saúde', 'Higiene', 'Assistência social', 'Meio ambiente', 'Emergências', 'Arrecadação financeira'];

function IconeImagem({ qr }) {
  return qr ? (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect x="3" y="3" width="7" height="7" rx="1" /><rect x="14" y="3" width="7" height="7" rx="1" />
      <rect x="3" y="14" width="7" height="7" rx="1" /><path d="M14 14h3v3h-3zM20 14v1M14 20h1M18 20h3v-3" />
    </svg>
  ) : (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect x="3" y="3" width="18" height="18" rx="2" /><circle cx="8.5" cy="8.5" r="1.5" /><path d="m21 15-5-5L5 21" />
    </svg>
  );
}

function CampoImagem({ titulo, dica, valor, onSelecionar, onErro, obrigatorio, qr }) {
  const [arrastando, setArrastando] = useState(false);

  async function processar(arquivo) {
    if (!arquivo) return;
    try {
      onSelecionar(await arquivoParaImagemRedimensionada(arquivo));
    } catch (e) {
      onErro(e.message);
    }
  }

  return (
    <label
      className={`img-card${arrastando ? ' drag' : ''}`}
      onDragOver={(e) => { e.preventDefault(); setArrastando(true); }}
      onDragLeave={() => setArrastando(false)}
      onDrop={(e) => {
        e.preventDefault();
        setArrastando(false);
        processar(e.dataTransfer.files?.[0]);
      }}
    >
      <span className={`img-card-tag${obrigatorio ? ' required' : ''}`}>{obrigatorio ? 'Obrigatório' : 'Opcional'}</span>
      {valor ? (
        <img src={valor} alt="Pré-visualização" className="img-card-preview" />
      ) : (
        <span className="img-card-icon"><IconeImagem qr={qr} /></span>
      )}
      <strong>{titulo}</strong>
      <p>
        {dica}{' '}
        <span className="browse">{valor ? 'Trocar imagem' : qr ? 'Enviar imagem' : 'Arraste ou escolha um arquivo'}</span>.
      </p>
      <input
        type="file"
        accept="image/*"
        onChange={(e) => { processar(e.target.files?.[0]); e.target.value = ''; }}
      />
    </label>
  );
}

export default function NewCampaign() {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    titulo: '', descricao: '', categoria: CATEGORIAS[0], metaValor: '', prazo: '', imagemUrl: '', qrCodePixUrl: '',
  });
  const [enviando, setEnviando] = useState(false);
  const [popup, setPopup] = useState(null);

  function atualizarCampo(campo, valor) {
    setForm((atual) => ({ ...atual, [campo]: valor }));
  }

  function aoErroImagem(mensagem) {
    setPopup({ tipo: 'erro', mensagem });
  }

  async function aoCriar(evento) {
    evento.preventDefault();
    if (!form.qrCodePixUrl) {
      setPopup({ tipo: 'erro', mensagem: 'Anexe o QR Code Pix da instituição.' });
      return;
    }
    const meta = moedaParaNumero(form.metaValor);
    if (meta < 1) {
      setPopup({ tipo: 'erro', mensagem: 'Informe uma meta a partir de R$ 1,00.' });
      return;
    }
    if (form.prazo && form.prazo < hojeMaisDias(1)) {
      setPopup({ tipo: 'erro', mensagem: 'O prazo da campanha deve ser uma data futura.' });
      return;
    }
    setEnviando(true);
    try {
      await criarCampanha({ ...form, metaValor: meta, prazo: form.prazo || null });
      setPopup({ tipo: 'sucesso', mensagem: 'Campanha publicada com sucesso!' });
    } catch (e) {
      setPopup({ tipo: 'erro', mensagem: e.message });
    } finally {
      setEnviando(false);
    }
  }

  function aoFecharPopup() {
    const eraSucesso = popup?.tipo === 'sucesso';
    setPopup(null);
    if (eraSucesso) navigate('/campanhas');
  }

  return (
    <div>
      <Header active="campanhas" />
      <div className="section" style={{ maxWidth: 980, margin: '0 auto', paddingBottom: 60 }}>
        <div className="section-head">
          <h2>Nova campanha</h2>
        </div>
        <div className="card" style={{ padding: 28 }}>
          <form onSubmit={aoCriar}>
            <div className="field">
              <label>Título</label>
              <input required value={form.titulo} onChange={(e) => atualizarCampo('titulo', e.target.value)} />
            </div>
            <div className="field">
              <label>Descrição</label>
              <textarea required rows={4} value={form.descricao} onChange={(e) => atualizarCampo('descricao', e.target.value)} />
            </div>
            <div className="field-row">
              <div className="field">
                <label>Categoria</label>
                <select value={form.categoria} onChange={(e) => atualizarCampo('categoria', e.target.value)}>
                  {CATEGORIAS.map((c) => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>
              <div className="field">
                <label>Meta (R$)</label>
                <input required inputMode="numeric" placeholder="R$ 0,00" value={form.metaValor} onChange={(e) => atualizarCampo('metaValor', mascaraMoeda(e.target.value))} />
              </div>
            </div>
            <div className="field">
              <label style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                Prazo para encerramento (opcional)
                <span className="info-tip info-tip-inline" tabIndex={0}>
                  <span className="info-tip-icon" aria-hidden="true">i</span>
                  <span className="info-tip-bubble" role="tooltip">
                    A campanha é encerrada automaticamente ao atingir a meta ou ao chegar na data do prazo, o que ocorrer primeiro. Doações pendentes ainda podem ser analisadas e somam ao total.
                  </span>
                </span>
              </label>
              <input type="date" min={hojeMaisDias(1)} value={form.prazo} onChange={(e) => atualizarCampo('prazo', e.target.value)} />
            </div>
            <div className="field-row">
              <CampoImagem
                titulo="Imagem de capa"
                dica="Aparece no card da campanha."
                valor={form.imagemUrl}
                onSelecionar={(dataUrl) => atualizarCampo('imagemUrl', dataUrl)}
                onErro={aoErroImagem}
              />
              <CampoImagem
                titulo="QR Code Pix da instituição"
                dica="QR Code fixo usado para receber as doações desta campanha."
                valor={form.qrCodePixUrl}
                onSelecionar={(dataUrl) => atualizarCampo('qrCodePixUrl', dataUrl)}
                onErro={aoErroImagem}
                obrigatorio
                qr
              />
            </div>
            <div style={{ display: 'flex', gap: 10, marginTop: 8 }}>
              <button className="btn btn-fill" type="submit" disabled={enviando}>
                {enviando ? 'Publicando...' : 'Publicar campanha'}
              </button>
              <Link className="btn btn-line" to="/campanhas">Cancelar</Link>
            </div>
          </form>
        </div>
      </div>
      <Footer />
      {popup && <ConfirmPopup tipo={popup.tipo} mensagem={popup.mensagem} onClose={aoFecharPopup} />}
    </div>
  );
}
