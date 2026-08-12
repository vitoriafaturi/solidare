import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function ProtectedRoute({ tipo, children }) {
  const { usuario, carregando } = useAuth();

  if (carregando) {
    return <div className="page-loading">Carregando...</div>;
  }

  if (!usuario) {
    return <Navigate to="/entrar" replace />;
  }

  if (tipo && usuario.tipo !== tipo) {
    return <Navigate to="/" replace />;
  }

  return children;
}
