import { Link } from 'react-router-dom';
import Header from '../components/Header';
import Footer from '../components/Footer';

export default function NotFound() {
  return (
    <div>
      <Header />
      <div className="page-empty">
        <h2 style={{ fontSize: 22, marginBottom: 8 }}>Página não encontrada</h2>
        <p style={{ marginBottom: 20 }}>O endereço que você acessou não existe ou foi removido.</p>
        <Link className="btn btn-fill btn-sm" to="/">Voltar para o início</Link>
      </div>
      <Footer />
    </div>
  );
}
