import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import LogoMark from './Logo';
import { useAuth } from '../context/AuthContext';
import {
  contarNaoLidas,
  limparNotificacoes,
  listarNotificacoes,
  marcarNotificacaoComoLida,
} from '../api/notificacaoApi';

function EyeIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M1 12s4-7 11-7 11 7 11 7-4 7-11 7S1 12 1 12z" />
      <circle cx="12" cy="12" r="3" />
    </svg>
  );
}

function BellIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9" />
      <path d="M13.73 21a2 2 0 0 1-3.46 0" />
    </svg>
  );
}

export default function Header({ active }) {
  const { usuario, sair } = useAuth();
  const navigate = useNavigate();
  const [menuAberto, setMenuAberto] = useState(false);
  const [notifAberta, setNotifAberta] = useState(false);
  const [notifAba, setNotifAba] = useState('campanhas');
  const notifRef = useRef(null);
  const [contagem, setContagem] = useState({ voluntariado: 0, campanhas: 0 });
  const [notifs, setNotifs] = useState([]);
  const [notifPagina, setNotifPagina] = useState(0);
  const [notifTotalPaginas, setNotifTotalPaginas] = useState(0);
  const categoriaAtual = notifAba === 'campanhas' ? 'CAMPANHAS' : 'VOLUNTARIADO';
  const totalNaoLidas = contagem.voluntariado + contagem.campanhas;

  // Contador do sino: atualiza ao montar e a cada minuto enquanto houver usuario logado.
  useEffect(() => {
    if (!usuario) return undefined;
    let ativo = true;
    function atualizar() {
      contarNaoLidas()
        .then((d) => ativo && setContagem({ voluntariado: d.voluntariado ?? 0, campanhas: d.campanhas ?? 0 }))
        .catch(() => {});
    }
    atualizar();
    const timer = setInterval(atualizar, 60000);
    return () => { ativo = false; clearInterval(timer); };
  }, [usuario]);

  // Carrega a pagina da aba selecionada com o painel aberto.
  useEffect(() => {
    if (!notifAberta) return;
    listarNotificacoes(categoriaAtual, notifPagina, 5)
      .then((d) => {
        setNotifs(d.itens);
        setNotifTotalPaginas(d.totalPaginas);
      })
      .catch(() => setNotifs([]));
  }, [notifAberta, categoriaAtual, notifPagina]);

  function abrirPainel() {
    setNotifAberta((o) => !o);
    setNotifPagina(0);
  }

  function selecionarAba(aba) {
    setNotifAba(aba);
    setNotifPagina(0);
    setNotifs([]);
  }

  function aoLimpar() {
    limparNotificacoes(categoriaAtual).then(() => {
      setNotifs([]);
      setNotifPagina(0);
      setNotifTotalPaginas(0);
      setContagem((c) => ({ ...c, [notifAba]: 0 }));
    }).catch(() => {});
  }

  function aoVer(n) {
    // A notificação só conta como lida depois de clicar em visualizar.
    if (!n.lida) {
      const chave = n.categoria === 'CAMPANHAS' ? 'campanhas' : 'voluntariado';
      marcarNotificacaoComoLida(n.id)
        .then(() => setContagem((c) => ({ ...c, [chave]: Math.max(0, c[chave] - 1) })))
        .catch(() => {});
    }
    setNotifAberta(false);
    const ehOng = usuario?.tipo === 'ONG';

    if (n.categoria === 'CAMPANHAS') {
      if (!n.campanhaCodigo) return;
      if (ehOng) {
        navigate('/painel', { state: { aba: 'campanhas', campanhaCodigo: n.campanhaCodigo } });
      } else if (n.tipo === 'DOACAO_STATUS') {
        navigate('/perfil', { state: { aba: 'doacoes' } });
      } else {
        navigate(`/campanhas/${n.campanhaCodigo}`);
      }
      return;
    }

    const codigo = n.vagaCodigo;
    if (!codigo) return;
    // Avaliacao recebida: abre a vaga publica, ja na secao onde a avaliacao esta publicada.
    if (n.tipo === 'AVALIACAO_RECEBIDA') {
      navigate(`/voluntariado/${codigo}#avaliacoes`);
      return;
    }
    // Instituicao vai para a vaga no painel (onde analisa as inscricoes); doador vai para a inscricao no perfil.
    if (ehOng) {
      navigate('/painel', { state: { aba: 'voluntarios', vagaCodigo: codigo } });
    } else {
      navigate('/perfil', { state: { aba: 'voluntariado', vagaCodigo: codigo } });
    }
  }

  useEffect(() => {
    if (!notifAberta) return;
    function aoClicarFora(evento) {
      if (notifRef.current && !notifRef.current.contains(evento.target)) {
        setNotifAberta(false);
      }
    }
    document.addEventListener('mousedown', aoClicarFora);
    return () => document.removeEventListener('mousedown', aoClicarFora);
  }, [notifAberta]);

  function aoSair() {
    sair();
    navigate('/');
  }

  return (
    <header className="site-header">
      <div className="site-header-inner">
        <Link to="/" className="site-logo">
          <span className="mark"><LogoMark /></span> Solidare
        </Link>
        <button
          className="nav-toggle"
          aria-label={menuAberto ? 'Fechar menu' : 'Abrir menu'}
          aria-expanded={menuAberto}
          onClick={() => setMenuAberto((o) => !o)}
        >
          {menuAberto ? '✕' : '☰'}
        </button>
        <nav className={`site-nav${menuAberto ? ' open' : ''}`} onClick={() => setMenuAberto(false)}>
          <Link to="/" className={active === 'home' ? 'on' : ''}>Início</Link>
          <Link to="/campanhas" className={active === 'campanhas' ? 'on' : ''}>Campanhas</Link>
          <Link to="/voluntariado" className={active === 'voluntariado' ? 'on' : ''}>Voluntariado</Link>
          <Link to="/instituicoes" className={active === 'instituicoes' ? 'on' : ''}>Instituições</Link>
          <Link to="/sobre" className={active === 'sobre' ? 'on' : ''}>Sobre</Link>
        </nav>
        {usuario ? (
          <div style={{ display: 'flex', gap: 10, alignItems: 'center', position: 'relative' }} ref={notifRef}>
            <button
              className="header-bell-btn"
              aria-label="Notificações"
              type="button"
              aria-expanded={notifAberta}
              onClick={abrirPainel}
            >
              <BellIcon />
              {totalNaoLidas > 0 && (
                <span className="header-bell-badge">{totalNaoLidas > 99 ? '99+' : totalNaoLidas}</span>
              )}
            </button>
            {notifAberta && (
              <div className="notif-panel">
                <div className="notif-panel-head">Notificações</div>
                <div className="notif-tabs" role="tablist">
                  <button type="button" role="tab" aria-selected={notifAba === 'campanhas'}
                    className={notifAba === 'campanhas' ? 'active' : ''} onClick={() => selecionarAba('campanhas')}>
                    Campanhas
                    <span className="notif-tab-count">{contagem.campanhas}</span>
                  </button>
                  <button type="button" role="tab" aria-selected={notifAba === 'voluntariado'}
                    className={notifAba === 'voluntariado' ? 'active' : ''} onClick={() => selecionarAba('voluntariado')}>
                    Voluntariado
                    <span className="notif-tab-count">{contagem.voluntariado}</span>
                  </button>
                </div>
                {notifs.length === 0 ? (
                  <div className="notif-panel-empty">
                    {notifAba === 'campanhas'
                      ? 'Você não tem notificações de campanhas no momento.'
                      : 'Você não tem notificações de voluntariado no momento.'}
                  </div>
                ) : (
                  <>
                    <ul className="notif-list">
                      {notifs.map((n) => (
                        <li key={n.id} className={n.lida ? '' : 'unread'}>
                          <div className="notif-item-text">
                            <span>{n.mensagem}</span>
                            <small>{new Date(n.criadaEm).toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short' })}</small>
                          </div>
                          {(n.vagaCodigo || n.campanhaCodigo) && (
                            <button type="button" className="notif-eye" aria-label="Visualizar" title="Visualizar"
                              onClick={() => aoVer(n)}>
                              <EyeIcon />
                            </button>
                          )}
                        </li>
                      ))}
                    </ul>
                    <div className="notif-footer">
                      <div className="notif-pager">
                        <button type="button" disabled={notifPagina === 0}
                          onClick={() => setNotifPagina((p) => p - 1)}>‹</button>
                        <span>{notifPagina + 1} / {Math.max(notifTotalPaginas, 1)}</span>
                        <button type="button" disabled={notifPagina + 1 >= notifTotalPaginas}
                          onClick={() => setNotifPagina((p) => p + 1)}>›</button>
                      </div>
                      <button type="button" className="notif-clear" onClick={aoLimpar}>Limpar notificações</button>
                    </div>
                  </>
                )}
              </div>
            )}
            <Link
              className="btn btn-line btn-sm"
              to={usuario.tipo === 'ONG' ? '/painel' : '/perfil'}
            >
              Minha conta
            </Link>
            <button className="btn btn-fill btn-sm" onClick={aoSair}>Sair</button>
          </div>
        ) : (
          <Link className="btn btn-fill btn-sm" to="/entrar">Quero ajudar</Link>
        )}
      </div>
    </header>
  );
}
