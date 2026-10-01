import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Header from '../components/Header';
import Footer from '../components/Footer';
import ConfirmPopup from '../components/ConfirmPopup';
import { criarCampanha } from '../api/campanhaApi';
import { arquivoParaImagemRedimensionada } from '../utils/image';
import { hojeMaisDias } from '../utils/format';
import { mascaraMoeda, moedaParaNumero } from '../utils/mascaras';

const CATEGORIAS = ['Educação', 'Bem-estar animal', 'Capacitação', 'Alimentação'];

function CampoImagem({ label, dica, valor, onSelecionar, onErro, required }) {
  async function aoEscolherArquivo(evento) {
    const arquivo = evento.target.files?.[0];
    if (!arquivo) return;
    try {
      const dataUrl = await arquivoParaImagemRedimensionada(arquivo);
      onSelecionar(dataUrl);
    } catch (e) {
      onErro(e.message);
    }
  }

  return (
    <div className="field">
      <label>{label}</label>
      {dica && <span className="field-hint" style={{ marginTop: 0, marginBottom: 8, fontWeight: 400 }}>{dica}</span>}
      <input type="file" accept="image/*" required={required} onChange={aoEscolherArquivo} />
      {valor && <img src={valor} alt="Pré-visualização" className="image-field-preview" />}
    </div>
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
      <div className="section" style={{ maxWidth: 820, margin: '0 auto', paddingBottom: 60 }}>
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
              <label>Prazo para encerramento (opcional)</label>
              <input type="date" min={hojeMaisDias(1)} value={form.prazo} onChange={(e) => atualizarCampo('prazo', e.target.value)} />
            </div>
            <div className="field-row">
              <CampoImagem
                label="Imagem da campanha (opcional)"
                dica="Aparece no card da campanha."
                valor={form.imagemUrl}
                onSelecionar={(dataUrl) => atualizarCampo('imagemUrl', dataUrl)}
                onErro={aoErroImagem}
              />
              <CampoImagem
                label="QR Code Pix da instituição"
                dica="QR Code fixo usado para receber as doações desta campanha."
                valor={form.qrCodePixUrl}
                onSelecionar={(dataUrl) => atualizarCampo('qrCodePixUrl', dataUrl)}
                onErro={aoErroImagem}
                required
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
