import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import Header from '../components/Header';
import Footer from '../components/Footer';
import CampaignCard from '../components/CampaignCard';
import { listarCampanhas } from '../api/campanhaApi';
import { useAuth } from '../context/AuthContext';

const CATEGORIAS = ['Todas', 'Educação', 'Bem-estar animal', 'Capacitação', 'Alimentação'];
const POR_PAGINA = 9;

export default function Campaigns() {
  const { usuario } = useAuth();
  const [campanhas, setCampanhas] = useState([]);
  const [categoria, setCategoria] = useState('Todas');
  const [busca, setBusca] = useState('');
  const [termoBusca, setTermoBusca] = useState('');
  const [pagina, setPagina] = useState(1);
  const [carregando, setCarregando] = useState(true);

  useEffect(() => {
    setCarregando(true);
    listarCampanhas(categoria === 'Todas' ? null : categoria)
      .then(setCampanhas)
      .catch(() => setCampanhas([]))
      .finally(() => setCarregando(false));
  }, [categoria]);

  useEffect(() => { setPagina(1); }, [categoria, termoBusca]);

  function aoBuscar(evento) {
    evento.preventDefault();
    setTermoBusca(busca);
  }

  const campanhasFiltradas = campanhas.filter((c) =>
    !termoBusca || c.titulo.toLowerCase().includes(termoBusca.toLowerCase()) || c.ongNome.toLowerCase().includes(termoBusca.toLowerCase())
  );

  const totalPaginas = Math.max(1, Math.ceil(campanhasFiltradas.length / POR_PAGINA));
  const campanhasPagina = campanhasFiltradas.slice((pagina - 1) * POR_PAGINA, pagina * POR_PAGINA);

  return (
    <div>
      <Header active="campanhas" />
      <div className="vol-head">
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}>
          <h2 style={{ fontSize: 22 }}>Campanhas de doação</h2>
          {usuario?.tipo === 'ONG' && (
            <Link className="btn btn-fill btn-sm" to="/campanhas/nova">+ Nova campanha</Link>
          )}
        </div>
        <form className="search-row" onSubmit={aoBuscar}>
          <input placeholder="Buscar por campanha ou ONG..." value={busca} onChange={(e) => setBusca(e.target.value)} />
          <button className="btn btn-blush" type="submit">Buscar</button>
        </form>
        <div className="chips2">
          {CATEGORIAS.map((c) => (
            <button key={c} className={categoria === c ? 'active' : ''} onClick={() => setCategoria(c)}>
              {c}
            </button>
          ))}
        </div>
      </div>
      <div className="section" style={{ paddingBottom: 40 }}>
        {carregando && <div className="page-loading">Carregando campanhas...</div>}
        {!carregando && campanhasFiltradas.length === 0 && <div className="page-empty">Nenhuma campanha encontrada.</div>}
        {!carregando && campanhasFiltradas.length > 0 && (
          <div className="campaign-grid">
            {campanhasPagina.map((c) => <CampaignCard key={c.id} campanha={c} />)}
          </div>
        )}
        {!carregando && totalPaginas > 1 && (
          <div className="pagination">
            {Array.from({ length: totalPaginas }, (_, i) => i + 1).map((p) => (
              <button key={p} className={p === pagina ? 'active' : ''} onClick={() => setPagina(p)}>{p}</button>
            ))}
          </div>
        )}
      </div>
      <Footer />
    </div>
  );
}
