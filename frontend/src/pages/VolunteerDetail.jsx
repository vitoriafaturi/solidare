import { useEffect, useState } from 'react';
import { useParams, useNavigate, useLocation, Link } from 'react-router-dom';
import Header from '../components/Header';
import Footer from '../components/Footer';
import { buscarVaga, inscrever } from '../api/voluntariadoApi';
import { useAuth } from '../context/AuthContext';
import { formatarDataHora, formatarDataCompleta, formatarEndereco, formatarPeriodo, iniciais, dataHoraLocalIso, dataLocalIso } from '../utils/format';
import ChatModal from '../components/ChatModal';
import ConfirmPopup from '../components/ConfirmPopup';
import AvaliacoesVaga from '../components/AvaliacoesVaga';

function ClockIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="10" />
      <polyline points="12 6 12 12 16 14" />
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

function paraInputDataHora(dataHoraIso) {
  return dataHoraIso ? dataHoraIso.slice(0, 16) : '';
}

export default function VolunteerDetail() {
  const { codigo } = useParams();
  const { usuario } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [vaga, setVaga] = useState(null);
  const [carregando, setCarregando] = useState(true);
  const [horarioInicio, setHorarioInicio] = useState('');
  const [horarioFim, setHorarioFim] = useState('');
  const [observacoes, setObservacoes] = useState('');
  const [popup, setPopup] = useState(null);
  const [enviando, setEnviando] = useState(false);
  const [chatAberto, setChatAberto] = useState(false);
  const [fotoExpandida, setFotoExpandida] = useState(null);

  useEffect(() => {
    setCarregando(true);
    buscarVaga(codigo).then(setVaga).catch(() => setVaga(null)).finally(() => setCarregando(false));
  }, [codigo]);

  // Links do perfil ("Avaliar instituição") abrem a página já na seção de avaliações.
  useEffect(() => {
    if (!carregando && vaga && location.hash === '#avaliacoes') {
      document.getElementById('avaliacoes')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, [carregando, vaga, location.hash]);

  const ehInstituicao = usuario?.tipo === 'ONG';
  const agora = dataHoraLocalIso();
  const inicioVaga = paraInputDataHora(vaga?.periodoInicio);
  const minHorario = inicioVaga && inicioVaga > agora ? inicioVaga : agora;
  const maxHorario = paraInputDataHora(vaga?.periodoFim);
  const lotada = (vaga?.vagasPreenchidas ?? 0) >= (vaga?.totalVagas ?? 0);
  const inscricoesEncerradas = Boolean(vaga?.inscricoesAte) && vaga.inscricoesAte < dataLocalIso();
  const vagaTerminou = Boolean(maxHorario) && maxHorario <= agora;
  const motivoBloqueio = vagaTerminou
    ? 'Este voluntariado já foi realizado.'
    : inscricoesEncerradas
      ? 'As inscrições para esta vaga foram encerradas.'
      : lotada
        ? 'Todas as vagas já foram preenchidas.'
        : null;

  async function aoInscrever(evento) {
    evento.preventDefault();
    if (!usuario) {
      navigate('/entrar', { state: { from: location.pathname } });
      return;
    }
    if (!horarioInicio || !horarioFim) {
      setPopup({ tipo: 'erro', mensagem: 'Escolha o horário inicial e final dentro do período disponível.' });
      return;
    }
    if (new Date(horarioInicio) <= new Date()) {
      setPopup({ tipo: 'erro', mensagem: 'Escolha um horário futuro para participar.' });
      return;
    }
    if (new Date(horarioFim) <= new Date(horarioInicio)) {
      setPopup({ tipo: 'erro', mensagem: 'O horário final deve ser posterior ao horário inicial.' });
      return;
    }
    setEnviando(true);
    try {
      await inscrever(vaga.id, horarioInicio, horarioFim, observacoes.trim() || null);
      setPopup({ tipo: 'sucesso', mensagem: 'Inscrição enviada! Aguarde a confirmação da instituição.' });
    } catch (e) {
      setPopup({ tipo: 'erro', mensagem: e.message });
    } finally {
      setEnviando(false);
    }
  }

  function aoTirarDuvida() {
    if (!usuario) {
      navigate('/entrar', { state: { from: location.pathname } });
      return;
    }
    setChatAberto(true);
  }

  if (carregando) return <div className="page-loading">Carregando vaga...</div>;
  if (!vaga) return <div className="page-empty">Vaga não encontrada.</div>;

  const totalVagas = vaga.totalVagas ?? 0;
  const vagasPreenchidas = vaga.vagasPreenchidas ?? 0;
  const percentual = totalVagas > 0 ? Math.min(100, Math.round((vagasPreenchidas / totalVagas) * 100)) : 0;
  const endereco = formatarEndereco(vaga);

  return (
    <div>
      <Header active="voluntariado" />
      <div className="crumb-row">
        <Link to="/voluntariado" className="back-btn">← Voltar</Link>
        <div className="crumb">Voluntariado &nbsp;›&nbsp; {vaga.titulo}</div>
      </div>
      <div className="campaign-layout">
        <div className="campaign-main">
          <span className="badge badge-fern">{vaga.categoria}</span>
          <h1>{vaga.titulo}</h1>
          <div className="org-line">por <b>{vaga.ongNome}</b></div>
          <div className="muted vol-meta">
            <ClockIcon />
            <span>{formatarPeriodo(vaga.periodoInicio, vaga.periodoFim)}</span>
          </div>
          {endereco && (
            <p className="muted" style={{ fontSize: 13.5, marginTop: 4 }}>{endereco}</p>
          )}

          {vaga.imagens?.length > 0 && (
            <div className="vol-gallery">
              {vaga.imagens.map((url, i) => (
                <img key={i} src={url} alt={`${vaga.titulo} — foto ${i + 1}`} />
              ))}
            </div>
          )}

          {vaga.descricao && <p style={{ marginTop: 14 }}>{vaga.descricao}</p>}
          {vaga.requisitos && (
            <p className="muted" style={{ fontSize: 13.5 }}><b>Requisitos:</b> {vaga.requisitos}</p>
          )}
          {vaga.periodoInicio && vaga.periodoFim && (
            <p className="muted" style={{ fontSize: 13.5 }}>
              Período disponível para participação: {formatarDataHora(vaga.periodoInicio)} até {formatarDataHora(vaga.periodoFim)}
            </p>
          )}
          {vaga.inscricoesAte && (
            <p className="muted" style={{ fontSize: 13.5 }}>Inscrições até {formatarDataCompleta(vaga.inscricoesAte)}</p>
          )}
          {usuario?.tipo !== 'ONG' && (
            <button type="button" className="btn btn-line btn-sm" style={{ marginTop: 14 }} onClick={aoTirarDuvida}>
              <ChatIcon />
              Tirar dúvidas com a instituição
            </button>
          )}
        </div>

        <div className="campaign-side">
        <div className="card side-card">
          <div className="eyebrow">Instituição</div>
          <div className="org-mini-card">
            <div className="org-mini-avatar">
              {vaga.ongFotoUrl
                ? <img src={vaga.ongFotoUrl} alt={vaga.ongNome} />
                : iniciais(vaga.ongNome)}
            </div>
            <div>
              <div className="org-mini-name">{vaga.ongNome}</div>
              {vaga.ongCnpj && <div className="org-mini-cnpj">{vaga.ongCnpj}</div>}
            </div>
          </div>
          <button type="button" className="btn btn-line btn-sm" style={{ width: '100%' }}
            onClick={() => navigate(`/instituicoes/${vaga.ongCodigo}`)}>
            Ver instituição
          </button>
        </div>

        <div className="donate-card card">
          <div className="progress-wrap"><div className="progress-fill" style={{ width: `${percentual}%` }} /></div>
          <div className="figures2">
            <span>{vagasPreenchidas} de {totalVagas} vagas preenchidas</span>
          </div>

          {ehInstituicao ? (
            <p className="muted" style={{ fontSize: 13, margin: '18px 0 0' }}>
              {vaga.ongId === usuario.id
                ? 'Esta é uma vaga da sua instituição. As inscrições são gerenciadas no seu painel.'
                : 'Perfis de instituição podem apenas visualizar detalhes da vaga.'}
            </p>
          ) : motivoBloqueio ? (
            <p className="muted" style={{ fontSize: 13, margin: '18px 0 0' }}>{motivoBloqueio}</p>
          ) : (
          <form onSubmit={aoInscrever}>
            <div className="field-row" style={{ marginTop: 18 }}>
              <div className="field">
                <label>Horário inicial</label>
                <input
                  type="datetime-local"
                  value={horarioInicio}
                  min={minHorario}
                  max={maxHorario}
                  onChange={(e) => setHorarioInicio(e.target.value)}
                />
              </div>
              <div className="field">
                <label>Horário final</label>
                <input
                  type="datetime-local"
                  value={horarioFim}
                  min={horarioInicio || minHorario}
                  max={maxHorario}
                  onChange={(e) => setHorarioFim(e.target.value)}
                />
              </div>
            </div>

            <div className="field">
              <label>Observações (opcional)</label>
              <textarea
                rows={3}
                placeholder="Conte um pouco sobre você, experiência prévia ou outro detalhe relevante"
                value={observacoes}
                onChange={(e) => setObservacoes(e.target.value)}
              />
            </div>

            <button className="btn btn-blush" style={{ width: '100%' }} type="submit" disabled={enviando}>
              {enviando ? 'Enviando...' : 'Quero ajudar'}
            </button>
          </form>
          )}
        </div>
        </div>

        <div className="campaign-full">
          <AvaliacoesVaga vagaId={vaga.id} onExpandirFoto={setFotoExpandida} />
        </div>
      </div>
      <Footer />

      <ChatModal
        aberto={chatAberto}
        onFechar={() => setChatAberto(false)}
        ongId={vaga.ongId}
        ongNome={vaga.ongNome}
      />

      {popup && <ConfirmPopup tipo={popup.tipo} mensagem={popup.mensagem} onClose={() => setPopup(null)} />}

      {fotoExpandida && (
        <div className="image-lightbox" onClick={() => setFotoExpandida(null)}>
          <div className="image-lightbox-inner" onClick={(e) => e.stopPropagation()}>
            <button type="button" className="image-lightbox-close" aria-label="Fechar" onClick={() => setFotoExpandida(null)}>
              ✕
            </button>
            <img src={fotoExpandida} alt="Foto ampliada" />
          </div>
        </div>
      )}
    </div>
  );
}
