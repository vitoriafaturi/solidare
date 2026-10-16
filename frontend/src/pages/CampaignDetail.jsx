import BackLink from '../components/BackLink';
import { useEffect, useState } from 'react';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import Header from '../components/Header';
import Footer from '../components/Footer';
import { buscarCampanha } from '../api/campanhaApi';
import { doar } from '../api/doacaoApi';
import { useAuth } from '../context/AuthContext';
import { formatarMoeda, formatarData, formatarDataCompleta, iniciais, dataLocalIso } from '../utils/format';
import { arquivoParaImagemRedimensionada } from '../utils/image';
import { mascaraMoeda, moedaParaNumero } from '../utils/mascaras';
import ChatModal from '../components/ChatModal';
import ConfirmPopup from '../components/ConfirmPopup';
import AtualizacoesCard from '../components/AtualizacoesCard';
import PrestacaoContasCard from '../components/PrestacaoContasCard';

const VALORES_SUGERIDOS = [20, 50, 100];

function ExpandIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M8 3H5a2 2 0 0 0-2 2v3" />
      <path d="M16 3h3a2 2 0 0 1 2 2v3" />
      <path d="M21 16v3a2 2 0 0 1-2 2h-3" />
      <path d="M8 21H5a2 2 0 0 1-2-2v-3" />
    </svg>
  );
}

function ChatIcon() {
  return (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M4 4h16a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H9l-5 4v-4H4a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2z" />
    </svg>
  );
}

export default function CampaignDetail() {
  const { codigo } = useParams();
  const { usuario } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [campanha, setCampanha] = useState(null);
  const [carregando, setCarregando] = useState(true);
  const [valorSel, setValorSel] = useState(50);
  const [valorCustom, setValorCustom] = useState('');
  const [comprovanteUrl, setComprovanteUrl] = useState('');
  const [popup, setPopup] = useState(null);
  const [enviando, setEnviando] = useState(false);
  const [qrExpandido, setQrExpandido] = useState(false);
  const [chatAberto, setChatAberto] = useState(false);

  function carregar() {
    setCarregando(true);
    buscarCampanha(codigo).then(setCampanha).catch(() => setCampanha(null)).finally(() => setCarregando(false));
  }

  useEffect(() => { carregar(); }, [codigo]);

  useEffect(() => {
    if (!qrExpandido) return;
    function aoTeclar(evento) {
      if (evento.key === 'Escape') setQrExpandido(false);
    }
    window.addEventListener('keydown', aoTeclar);
    return () => window.removeEventListener('keydown', aoTeclar);
  }, [qrExpandido]);

  async function aoEscolherComprovante(evento) {
    const arquivo = evento.target.files?.[0];
    if (!arquivo) return;
    try {
      setComprovanteUrl(await arquivoParaImagemRedimensionada(arquivo));
    } catch (e) {
      setPopup({ tipo: 'erro', mensagem: e.message });
    }
  }

  async function aoDoar() {
    if (!usuario) {
      navigate('/entrar', { state: { from: location.pathname, aviso: 'Para enviar uma doação, entre na sua conta ou crie uma gratuitamente.' } });
      return;
    }
    if (usuario.id === campanha.ongId) {
      setPopup({ tipo: 'erro', mensagem: 'Sua instituição não pode doar para a própria campanha.' });
      return;
    }
    const valor = valorCustom ? moedaParaNumero(valorCustom) : valorSel;
    if (!valor || valor < 1) {
      setPopup({ tipo: 'erro', mensagem: 'O valor mínimo de doação é R$ 1,00.' });
      return;
    }
    if (!comprovanteUrl) {
      setPopup({ tipo: 'erro', mensagem: 'Anexe o comprovante do banco para enviar a doação.' });
      return;
    }
    setEnviando(true);
    try {
      await doar({ campanhaId: campanha.id, valor, comprovanteUrl });
      setPopup({ tipo: 'sucesso', mensagem: 'Doação enviada! Assim que a instituição confirmar o recebimento, será somado o valor para o total arrecadado.' });
      setComprovanteUrl('');
      carregar();
    } catch (e) {
      setPopup({ tipo: 'erro', mensagem: e.message });
    } finally {
      setEnviando(false);
    }
  }

  function aoTirarDuvida() {
    if (!usuario) {
      navigate('/entrar', { state: { from: location.pathname, aviso: 'Para conversar com a instituição, entre na sua conta ou crie uma gratuitamente.' } });
      return;
    }
    setChatAberto(true);
  }

  if (carregando) return <div className="page-loading">Carregando campanha...</div>;
  if (!campanha) return <div className="page-empty">Campanha não encontrada.</div>;

  const percentual = Math.min(100, Math.round((campanha.valorArrecadado / campanha.metaValor) * 100));
  const valorAtual = valorCustom ? moedaParaNumero(valorCustom) : valorSel;
  const ehPropriaCampanha = usuario?.id === campanha.ongId;
  const prazoVencido = Boolean(campanha.prazo) && campanha.prazo < dataLocalIso();
  const metaAtingida = Number(campanha.valorArrecadado) >= Number(campanha.metaValor);
  // Com prazo vencido ou meta atingida a campanha não recebe doações, mesmo que ainda aguarde análise de pendentes.
  const encerrada = campanha.status === 'ENCERRADA' || prazoVencido || metaAtingida;
  const aguardandoAnalise = encerrada && campanha.status !== 'ENCERRADA';

  return (
    <div>
      <Header active="campanhas" />
      <div className="crumb-row">
        <BackLink fallback={location.state?.voltarPara || '/campanhas'} />
        <div className="crumb">Campanhas &nbsp;›&nbsp; {campanha.titulo}</div>
      </div>
      <div className="campaign-layout">
        <div className="gallery campaign-full">
          {campanha.imagemUrl && <img src={campanha.imagemUrl} alt={campanha.titulo} className="gallery-image" />}
        </div>
        <div className="campaign-full campaign-main">
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
            <h1>{campanha.titulo}</h1>
            {encerrada && <span className="status finalizada">{aguardandoAnalise ? 'Finalizando' : 'Encerrada'}</span>}
          </div>
          <div className="org-line" style={{ marginBottom: 0 }}>
            por <b>{campanha.ongNome}</b> · {campanha.ongCidade} · criada em {formatarData(campanha.criadaEm)}
          </div>
        </div>
        <div className="campaign-main">
          <div className="vol-details">
            <div className="vol-info-title"><h3>Informações da campanha</h3></div>
            <section className="vol-block">
              <h3>Sobre a campanha</h3>
              <p className="vol-desc">{campanha.descricao}</p>
            </section>
            {campanha.categoria && (
              <section className="vol-block">
                <h3>Categoria</h3>
                <p className="vol-desc">{campanha.categoria}</p>
              </section>
            )}
            <section className="vol-block">
              <h3>Prazo para encerramento</h3>
              <p className="vol-desc">
                {campanha.prazo
                  ? formatarData(campanha.prazo)
                  : 'Sem prazo definido: encerra automaticamente ao atingir a meta.'}
              </p>
            </section>
            {usuario?.tipo !== 'ONG' && (
              <section className="vol-block">
                <button type="button" className="btn btn-fern btn-sm" onClick={aoTirarDuvida}>
                  <ChatIcon />
                  Tirar dúvidas com a instituição
                </button>
              </section>
            )}
          </div>

          <AtualizacoesCard campanha={campanha} onAtualizado={carregar} podeEditar={ehPropriaCampanha} />
          <PrestacaoContasCard campanha={campanha} onAtualizado={carregar} podeEditar={ehPropriaCampanha} />

        </div>

        <div className="campaign-side">
        <div className="card side-card">
          <div className="eyebrow">Instituição</div>
          <div className="org-mini-card">
            <div className="org-mini-avatar">
              {campanha.ongFotoUrl
                ? <img src={campanha.ongFotoUrl} alt={campanha.ongNome} />
                : iniciais(campanha.ongNome)}
            </div>
            <div>
              <div className="org-mini-name">{campanha.ongNome}</div>
              {campanha.ongCnpj && <div className="org-mini-cnpj">{campanha.ongCnpj}</div>}
            </div>
          </div>
          <button type="button" className="btn btn-line btn-sm" style={{ width: '100%' }}
            onClick={() => navigate(`/instituicoes/${campanha.ongCodigo}`)}>
            Ver instituição
          </button>
        </div>

        <div className="donate-card card inscr-card">
          <div className="inscr-head">
            <div className="inscr-head-row">
              <h3>Arrecadado</h3>
              <span className="inscr-valor">{formatarMoeda(campanha.valorArrecadado)}</span>
            </div>
            <div className="inscr-bar"><div style={{ width: `${percentual}%` }} /></div>
            <div className="inscr-filled">Meta {formatarMoeda(campanha.metaValor)} · {percentual}% da meta</div>
          </div>

          <div className="inscr-body">
          {encerrada && (
            <div className="mini-stats">
              <div>
                <div className="num">{campanha.totalDoadores}</div>
                <div className="lbl">doador{campanha.totalDoadores === 1 ? '' : 'es'}</div>
              </div>
              <div>
                <div className="num">{campanha.documentos?.length ?? 0}</div>
                <div className="lbl">nota{(campanha.documentos?.length ?? 0) === 1 ? '' : 's'}</div>
              </div>
              {(campanha.encerradaEm || prazoVencido) && (
                <div>
                  <div className="num">{formatarDataCompleta(campanha.encerradaEm || campanha.prazo).slice(0, 5)}</div>
                  <div className="lbl">encerrada</div>
                </div>
              )}
            </div>
          )}

          {encerrada ? (
            <div className="alert alert-success" style={{ marginTop: 4 }}>
              {metaAtingida ? (
                <>
                  <strong>Meta atingida</strong><br />
                  {aguardandoAnalise
                    ? 'Esta campanha atingiu a meta e não recebe novas doações. Será encerrada após a análise das doações pendentes.'
                    : 'Esta campanha já atingiu a meta e está encerrada. Obrigado a todos que contribuíram!'}
                </>
              ) : (
                <>
                  <strong>Prazo encerrado</strong><br />
                  {aguardandoAnalise
                    ? 'O prazo desta campanha terminou e ela não recebe novas doações. Será encerrada após a análise das doações pendentes.'
                    : 'O prazo desta campanha terminou e ela não recebe mais doações. Obrigado a todos que contribuíram!'}
                </>
              )}
            </div>
          ) : (
            <>
              <div className="eyebrow" style={{ marginBottom: 8 }}>Escolha um valor</div>
              <div className="chip-row">
                {VALORES_SUGERIDOS.map((v) => (
                  <button key={v} className={`chip ${!valorCustom && valorSel === v ? 'sel' : ''}`}
                    onClick={() => { setValorSel(v); setValorCustom(''); }}>R$ {v}</button>
                ))}
                <input
                  className="chip"
                  style={{ width: 120 }}
                  placeholder="Outro"
                  value={valorCustom}
                  inputMode="numeric"
                  onChange={(e) => setValorCustom(mascaraMoeda(e.target.value))}
                />
              </div>

              <div className="qr-box">
                {campanha.qrCodePixUrl ? (
                  <div className="qr-image-wrap">
                    <img src={campanha.qrCodePixUrl} alt="QR Code Pix" className="qr-image" />
                    <button
                      type="button"
                      className="qr-expand-btn"
                      aria-label="Ampliar QR Code Pix"
                      onClick={() => setQrExpandido(true)}
                    >
                      <ExpandIcon />
                    </button>
                  </div>
                ) : (
                  <p className="muted" style={{ fontSize: 12.5 }}>QR Code Pix ainda não cadastrado pela instituição.</p>
                )}
              </div>

              <div className="field">
                <label>Comprovante do banco</label>
                <input type="file" accept="image/*" required onChange={aoEscolherComprovante} />
                {comprovanteUrl && <img src={comprovanteUrl} alt="Comprovante" className="image-field-preview" />}
              </div>

              {ehPropriaCampanha && (
                <div className="alert alert-error">Sua instituição não pode doar para a própria campanha.</div>
              )}

              <button className="btn btn-fill" style={{ width: '100%', marginBottom: 14 }} onClick={aoDoar} disabled={enviando || ehPropriaCampanha}>
                {enviando ? 'Enviando...' : `Submeter doação · ${formatarMoeda(valorAtual)}`}
              </button>
            </>
          )}
          </div>
        </div>
        </div>
      </div>

      {qrExpandido && campanha.qrCodePixUrl && (
        <div className="image-lightbox" onClick={() => setQrExpandido(false)}>
          <div className="image-lightbox-inner" onClick={(e) => e.stopPropagation()}>
            <button
              type="button"
              className="image-lightbox-close"
              aria-label="Fechar"
              onClick={() => setQrExpandido(false)}
            >
              ✕
            </button>
            <img src={campanha.qrCodePixUrl} alt="QR Code Pix ampliado" />
          </div>
        </div>
      )}

      <Footer />

      <ChatModal
        aberto={chatAberto}
        onFechar={() => setChatAberto(false)}
        ongId={campanha.ongId}
        ongNome={campanha.ongNome}
      />

      {popup && <ConfirmPopup tipo={popup.tipo} mensagem={popup.mensagem} onClose={() => setPopup(null)} />}
    </div>
  );
}
