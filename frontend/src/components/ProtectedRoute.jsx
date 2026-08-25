import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function ProtectedRoute({ tipo, children }) {
  const { usuario, carregando } = useAuth();
  const location = useLocation();

  if (carregando) {
    return <div className="page-loading">Carregando...</div>;
  }

  if (!usuario) {
    return <Navigate to="/entrar" state={{ from: location.pathname }} replace />;
  }

  if (tipo && usuario.tipo !== tipo) {
    return <Navigate to="/" replace />;
  }

  return children;
}
