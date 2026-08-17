import { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import Header from '../components/Header';
import { buscarCampanha } from '../api/campanhaApi';
import { doar } from '../api/doacaoApi';
import { useAuth } from '../context/AuthContext';
import { formatarMoeda, formatarData } from '../utils/format';
import { arquivoParaImagemRedimensionada } from '../utils/image';

const VALORES_SUGERIDOS = [20, 50, 100];

export default function CampaignDetail() {
  const { id } = useParams();
  const { usuario } = useAuth();
  const navigate = useNavigate();

  const [campanha, setCampanha] = useState(null);
  const [carregando, setCarregando] = useState(true);
  const [valorSel, setValorSel] = useState(50);
  const [valorCustom, setValorCustom] = useState('');
  const [comprovanteUrl, setComprovanteUrl] = useState('');
  const [status, setStatus] = useState('');
  const [enviando, setEnviando] = useState(false);

  function carregar() {
    setCarregando(true);
    buscarCampanha(id).then(setCampanha).catch(() => setCampanha(null)).finally(() => setCarregando(false));
  }

  useEffect(() => { carregar(); }, [id]);

  async function aoEscolherComprovante(evento) {
    const arquivo = evento.target.files?.[0];
    if (!arquivo) return;
    try {
      setComprovanteUrl(await arquivoParaImagemRedimensionada(arquivo));
    } catch (e) {
      setStatus(e.message);
    }
  }

  async function aoDoar() {
    if (!usuario) {
      navigate('/entrar');
      return;
    }
    const valor = valorCustom ? Number(valorCustom) : valorSel;
    if (!valor || valor <= 0) {
      setStatus('Informe um valor válido.');
      return;
    }
    if (!comprovanteUrl) {
      setStatus('Anexe o comprovante do banco para enviar a doação.');
      return;
    }
    setEnviando(true);
    setStatus('');
    try {
      await doar({ campanhaId: Number(id), valor, frequencia: 'UNICA', comprovanteUrl });
      setStatus('Doação enviada! Obrigado por apoiar essa causa.');
      setComprovanteUrl('');
      carregar();
    } catch (e) {
      setStatus(e.message);
    } finally {
      setEnviando(false);
    }
  }

  if (carregando) return <div className="page-loading">Carregando campanha...</div>;
  if (!campanha) return <div className="page-empty">Campanha não encontrada.</div>;

  const percentual = Math.min(100, Math.round((campanha.valorArrecadado / campanha.metaValor) * 100));
  const valorAtual = valorCustom ? Number(valorCustom) : valorSel;

  return (
    <div>
      <Header active="campanhas" />
      <div className="crumb-row">
        <Link to="/campanhas" className="back-btn">← Voltar</Link>
        <div className="crumb">Campanhas &nbsp;›&nbsp; {campanha.titulo}</div>
      </div>
      <div className="campaign-layout">
        <div className="campaign-main">
          <div className="gallery">
            {campanha.imagemUrl && <img src={campanha.imagemUrl} alt={campanha.titulo} className="gallery-image" />}
          </div>
          <h1>{campanha.titulo}</h1>
          <div className="org-line">
            por <b>{campanha.ongNome}</b> · {campanha.ongCidade}
          </div>
          <p>{campanha.descricao}</p>

          {campanha.atualizacoes?.length > 0 && (
            <div className="timeline">
              <div className="eyebrow">Atualizações</div>
              {campanha.atualizacoes.map((a) => (
                <div key={a.id} className="tl-item">
                  <div className="tl-date">{formatarData(a.data)}</div>
                  <div className="tl-body">{a.texto}</div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="donate-card card">
          <div className="goal"><span className="muted" style={{ fontSize: 13 }}>Arrecadado</span>
            <span className="val">{formatarMoeda(campanha.valorArrecadado)}</span></div>
          <div className="progress-wrap"><div className="progress-fill" style={{ width: `${percentual}%` }} /></div>
          <div className="figures2">
            <span>Meta: {formatarMoeda(campanha.metaValor)}</span>
            <span>{campanha.totalDoadores} doadores</span>
          </div>

          <div className="eyebrow" style={{ marginBottom: 8 }}>Escolha um valor</div>
          <div className="chip-row">
            {VALORES_SUGERIDOS.map((v) => (
              <button key={v} className={`chip ${!valorCustom && valorSel === v ? 'sel' : ''}`}
                onClick={() => { setValorSel(v); setValorCustom(''); }}>R$ {v}</button>
            ))}
            <input
              className="chip"
              style={{ width: 90 }}
              placeholder="Outro"
              value={valorCustom}
              onChange={(e) => setValorCustom(e.target.value.replace(/[^0-9]/g, ''))}
            />
          </div>

          <div className="qr-box">
            {campanha.qrCodePixUrl ? (
              <img src={campanha.qrCodePixUrl} alt="QR Code Pix" className="qr-image" />
            ) : (
              <p className="muted" style={{ fontSize: 12.5 }}>QR Code Pix ainda não cadastrado pela instituição.</p>
            )}
          </div>

          <div className="field">
            <label>Comprovante do banco</label>
            <input type="file" accept="image/*" required onChange={aoEscolherComprovante} />
            {comprovanteUrl && <img src={comprovanteUrl} alt="Comprovante" className="image-field-preview" />}
          </div>

          {status && <div className={`alert ${status.startsWith('Doação enviada') ? 'alert-success' : 'alert-error'}`}>{status}</div>}

          <button className="btn btn-fill" style={{ width: '100%', marginBottom: 14 }} onClick={aoDoar} disabled={enviando}>
            {enviando ? 'Enviando...' : `Submeter doação · ${formatarMoeda(valorAtual)}`}
          </button>
        </div>
      </div>

      {campanha.documentos?.length > 0 && (
        <div className="accountability">
          <div className="eyebrow" style={{ marginBottom: 12 }}>Prestação de contas</div>
          {campanha.documentos.map((d) => (
            <div key={d.id} className="doc-row">
              <span>🧾 {d.descricao} ({formatarMoeda(d.valor)})</span>
              <span className="muted">{formatarData(d.data)}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
