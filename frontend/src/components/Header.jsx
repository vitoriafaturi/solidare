import { Link, useNavigate } from 'react-router-dom';
import LogoMark from './Logo';
import { useAuth } from '../context/AuthContext';

export default function Header({ active }) {
  const { usuario, sair } = useAuth();
  const navigate = useNavigate();

  function aoSair() {
    sair();
    navigate('/');
  }

  return (
    <header className="site-header">
      <Link to="/" className="site-logo">
        <span className="mark"><LogoMark /></span> Solidare
      </Link>
      <nav className="site-nav">
        <Link to="/" className={active === 'home' ? 'on' : ''}>Início</Link>
        <Link to="/campanhas" className={active === 'campanhas' ? 'on' : ''}>Campanhas</Link>
        <Link to="/voluntariado" className={active === 'voluntariado' ? 'on' : ''}>Voluntariado</Link>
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
    </header>
  );
}
