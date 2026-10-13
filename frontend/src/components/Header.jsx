import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import LogoMark from './Logo';
import { useAuth } from '../context/AuthContext';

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
              onClick={() => setNotifAberta((o) => !o)}
            >
              <BellIcon />
            </button>
            {notifAberta && (
              <div className="notif-panel">
                <div className="notif-panel-head">Notificações</div>
                <div className="notif-tabs" role="tablist">
                  <button type="button" role="tab" aria-selected={notifAba === 'campanhas'}
                    className={notifAba === 'campanhas' ? 'active' : ''} onClick={() => setNotifAba('campanhas')}>
                    Campanhas
                  </button>
                  <button type="button" role="tab" aria-selected={notifAba === 'voluntariado'}
                    className={notifAba === 'voluntariado' ? 'active' : ''} onClick={() => setNotifAba('voluntariado')}>
                    Voluntariado
                  </button>
                </div>
                <div className="notif-panel-empty">
                  {notifAba === 'campanhas'
                    ? 'Você não tem notificações de campanhas no momento.'
                    : 'Você não tem notificações de voluntariado no momento.'}
                </div>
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
