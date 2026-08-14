import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import LogoMark from './Logo';
import { useAuth } from '../context/AuthContext';

export default function Header({ active }) {
  const { usuario, sair } = useAuth();
  const navigate = useNavigate();
  const [menuAberto, setMenuAberto] = useState(false);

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
          <Link to="/sobre" className={active === 'sobre' ? 'on' : ''}>Sobre</Link>
          <Link to="/contato" className={active === 'contato' ? 'on' : ''}>Contato</Link>
        </nav>
        {usuario ? (
          <div style={{ display: 'flex', gap: 10 }}>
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
