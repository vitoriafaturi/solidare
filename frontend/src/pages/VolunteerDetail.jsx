import BackLink from '../components/BackLink';
import { useEffect, useState } from 'react';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import Header from '../components/Header';
import Footer from '../components/Footer';
import { buscarVaga, inscrever, minhasInscricoes } from '../api/voluntariadoApi';
import { useAuth } from '../context/AuthContext';
import { formatarDataHora, formatarEndereco, formatarPeriodo, iniciais, dataHoraLocalIso } from '../utils/format';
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

function CheckIcon() {
  return (
    <svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="20 6 9 17 4 12" />
    </svg>
  );
}

function PinIcon() {
  return (
    <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z" />
      <circle cx="12" cy="10" r="3" />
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

const STATUS_INSCRICAO = {
  PENDENTE: 'aguardando confirmação da instituição',
  CONFIRMADA: 'confirmada',
  CONCLUIDA: 'concluída',
  CANCELADA: 'cancelada',
  NAO_COMPARECEU: 'não compareceu',
};

function paraInputDataHora(dataHoraIso) {
  return dataHoraIso ? dataHoraIso.slice(0, 16) : '';
}

export default function VolunteerDetail() {
  const { codigo } = useParams();
  const { usuario } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [vaga, setVaga] = useState(null);
  const [minhaInscricao, setMinhaInscricao] = useState(null);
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

  // Uma pessoa so pode se inscrever uma vez na mesma vaga: se ja existe inscricao, o formulario some.
  useEffect(() => {
    setMinhaInscricao(null);
    if (!vaga || !usuario || usuario.tipo === 'ONG') return;
    minhasInscricoes()
      .then((lista) => setMinhaInscricao(lista.find((i) => i.vagaId === vaga.id) ?? null))
      .catch(() => {});
  }, [vaga, usuario]);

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
  const vagaTerminou = Boolean(maxHorario) && maxHorario <= agora;
  const diaVaga = inicioVaga.slice(0, 10);
  const mesmoDia = Boolean(diaVaga) && diaVaga === maxHorario.slice(0, 10);
  const motivoBloqueio = vagaTerminou
    ? 'Este voluntariado já foi realizado.'
    : lotada
        ? 'Todas as vagas já foram preenchidas.'
        : null;

  // O seletor de hora do navegador deixa rolar para qualquer horario; aqui recusamos o que esta fora da vaga.
  function escolherHorario(campo, hora) {
    const definir = campo === 'inicio' ? setHorarioInicio : setHorarioFim;
    if (!hora) {
      definir('');
      return;
    }
    const valor = `${diaVaga}T${hora}`;
    const janela = `${inicioVaga.slice(11, 16)} e ${maxHorario.slice(11, 16)}`;
    let erro = null;
    if (valor < inicioVaga || valor > maxHorario) {
      erro = `Escolha um horário entre ${janela}.`;
    } else if (valor <= dataHoraLocalIso()) {
      erro = 'Esse horário já passou. Escolha um horário futuro.';
    } else if (campo === 'fim' && horarioInicio && valor <= horarioInicio) {
      erro = 'O horário de saída deve ser depois da chegada.';
    }
    if (erro) {
      definir('');
      setPopup({ tipo: 'erro', mensagem: erro });
      return;
    }
    if (campo === 'inicio' && horarioFim && horarioFim <= valor) setHorarioFim('');
    definir(valor);
  }

  async function aoInscrever(evento) {
    evento.preventDefault();
    if (!usuario) {
      navigate('/entrar', { state: { from: location.pathname, aviso: 'Para se inscrever na vaga, entre na sua conta ou crie uma gratuitamente.' } });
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
      const nova = await inscrever(vaga.id, horarioInicio, horarioFim, observacoes.trim() || null);
      setMinhaInscricao(nova);
      setPopup({ tipo: 'sucesso', mensagem: 'Inscrição enviada! Aguarde a confirmação da instituição.' });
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

  if (carregando) return <div className="page-loading">Carregando vaga...</div>;
  if (!vaga) return <div className="page-empty">Vaga não encontrada.</div>;

  const totalVagas = vaga.totalVagas ?? 0;
  const vagasPreenchidas = vaga.vagasPreenchidas ?? 0;
  const vagasRestantes = Math.max(0, totalVagas - vagasPreenchidas);
  const percentual = totalVagas > 0 ? Math.min(100, Math.round((vagasPreenchidas / totalVagas) * 100)) : 0;
  const endereco = formatarEndereco(vaga);
  const requisitos = (vaga.requisitos || '').split(';').map((r) => r.trim()).filter(Boolean);

  return (
    <div>
      <Header active="voluntariado" />
      <div className="crumb-row">
        <BackLink fallback="/voluntariado" />
        <div className="crumb">Voluntariado &nbsp;›&nbsp; {vaga.titulo}</div>
      </div>
      <div className="campaign-layout vol-layout">
        <div className="gallery campaign-full">
          {vaga.imagens?.[0] && <img src={vaga.imagens[0]} alt={vaga.titulo} className="gallery-image" />}
        </div>
        <div className="campaign-full campaign-main">
          <span className="badge badge-fern">{vaga.categoria}</span>
          <h1 style={{ marginBottom: 0 }}>{vaga.titulo}</h1>
        </div>
        <div className="campaign-main">
          <div className="vol-details">
            <div className="vol-info-title"><h3>Informações do voluntariado</h3></div>
            {vaga.descricao && (
              <section className="vol-block">
                <h3>Atividades da vaga</h3>
                <p className="vol-desc">{vaga.descricao}</p>
              </section>
            )}
            {requisitos.length > 0 && (
              <section className="vol-block">
                <h3>Requisitos</h3>
                <ul className="vol-checks">
                  {requisitos.map((r, i) => (
                    <li key={i}><span className="vol-check"><CheckIcon /></span>{r}</li>
                  ))}
                </ul>
              </section>
            )}
            {endereco && (
              <section className="vol-block">
                <h3>Local</h3>
                <div className="vol-local">
                  <div className="vol-map"><PinIcon /></div>
                  <div>
                    <div className="vol-local-rua">{[vaga.rua, vaga.numero].filter(Boolean).join(', ')}</div>
                    <div className="vol-local-bairro">
                      {[vaga.bairro, [vaga.cidade, vaga.estado].filter(Boolean).join(' – ')].filter(Boolean).join(' · ')}
                    </div>
                    <a className="vol-local-link" target="_blank" rel="noreferrer"
                      href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(endereco)}`}>
                      Abrir no mapa ↗
                    </a>
                  </div>
                </div>
              </section>
            )}
            {vaga.periodoInicio && vaga.periodoFim && (
              <section className="vol-block">
                <h3>Período disponível para participação</h3>
                <p className="vol-periodo"><ClockIcon />
                  <span>{formatarDataHora(vaga.periodoInicio)} até {formatarDataHora(vaga.periodoFim)}</span>
                </p>
              </section>
            )}
            {usuario?.tipo !== 'ONG' && (
              <section className="vol-block">
                <button type="button" className="btn btn-fern btn-sm" onClick={aoTirarDuvida}>
                  <ChatIcon />
                  Tirar dúvidas com a instituição
                </button>
              </section>
            )}
          </div>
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

        <div className="donate-card card inscr-card">
          <div className="inscr-head">
            <div className="inscr-head-row">
              <h3>Inscreva-se</h3>
              <span><b>{vagasRestantes}</b> {vagasRestantes === 1 ? 'vaga restante' : 'vagas restantes'}</span>
            </div>
            <div className="inscr-bar"><div style={{ width: `${percentual}%` }} /></div>
            <div className="inscr-filled">{vagasPreenchidas} de {totalVagas} vagas preenchidas</div>
          </div>

          <div className="inscr-body">
          {ehInstituicao ? (
            <p className="muted" style={{ fontSize: 13, margin: 0 }}>
              {vaga.ongId === usuario.id
                ? 'Esta é uma vaga da sua instituição. As inscrições são gerenciadas no seu painel.'
                : 'Perfis de instituição podem apenas visualizar detalhes da vaga.'}
            </p>
          ) : minhaInscricao ? (
            <div className="inscr-ja">
              <strong>Você já está inscrito nesta vaga.</strong>
              <p>
                Situação: {STATUS_INSCRICAO[minhaInscricao.status] ?? minhaInscricao.status.toLowerCase()}.<br />
                Horário: {formatarDataHora(minhaInscricao.horarioInicio)} até {formatarDataHora(minhaInscricao.horarioFim).slice(-5)}
              </p>
            </div>
          ) : motivoBloqueio ? (
            <p className="muted" style={{ fontSize: 13, margin: 0 }}>{motivoBloqueio}</p>
          ) : (
          <form onSubmit={aoInscrever} noValidate={!usuario}>
            <h4 className="inscr-title">Quando você pode ajudar?</h4>
            <p className="inscr-hint">
              {mesmoDia
                ? `Escolha um intervalo entre ${inicioVaga.slice(11, 16)} e ${maxHorario.slice(11, 16)}.`
                : 'Escolha o horário inicial e final dentro do período disponível.'}
            </p>
            <div className="field-row">
              <div className="field">
                <label>{mesmoDia ? 'Chegada' : 'Horário inicial'}</label>
                {mesmoDia ? (
                  <input
                    type="time"
                    value={horarioInicio.slice(11, 16)}
                    min={minHorario.slice(11, 16)}
                    max={maxHorario.slice(11, 16)}
                    onChange={(e) => escolherHorario('inicio', e.target.value)}
                  />
                ) : (
                  <input
                    type="datetime-local"
                    value={horarioInicio}
                    min={minHorario}
                    max={maxHorario}
                    onChange={(e) => setHorarioInicio(e.target.value)}
                  />
                )}
              </div>
              <div className="field">
                <label>{mesmoDia ? 'Saída' : 'Horário final'}</label>
                {mesmoDia ? (
                  <input
                    type="time"
                    value={horarioFim.slice(11, 16)}
                    min={(horarioInicio || minHorario).slice(11, 16)}
                    max={maxHorario.slice(11, 16)}
                    onChange={(e) => escolherHorario('fim', e.target.value)}
                  />
                ) : (
                  <input
                    type="datetime-local"
                    value={horarioFim}
                    min={horarioInicio || minHorario}
                    max={maxHorario}
                    onChange={(e) => setHorarioFim(e.target.value)}
                  />
                )}
              </div>
            </div>

            <div className="field vol-obs">
              <label><b>Observações</b> <span className="inscr-opt">(opcional)</span></label>
              <textarea
                rows={3}
                placeholder="Conte um pouco sobre você, experiência prévia ou outro detalhe relevante"
                value={observacoes}
                onChange={(e) => setObservacoes(e.target.value)}
              />
            </div>

            <button className="btn btn-blush inscr-submit" type="submit" disabled={enviando}>
              {enviando ? 'Enviando...' : 'Enviar inscrição →'}
            </button>
          </form>
          )}
          </div>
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
        <div className="image-lightbox image-lightbox-lg" onClick={() => setFotoExpandida(null)}>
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
