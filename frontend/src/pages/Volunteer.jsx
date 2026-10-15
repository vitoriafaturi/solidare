import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import Header from '../components/Header';
import Footer from '../components/Footer';
import VolunteerCard from '../components/VolunteerCard';
import { listarVagas } from '../api/voluntariadoApi';
import { useAuth } from '../context/AuthContext';

const CATEGORIAS = ['Todas', 'Educação', 'Saúde', 'Meio ambiente', 'Eventos', 'Assistência social', 'Arrecadação', 'Tecnologia e comunicação', 'Administração e apoio operacional'];
const POR_PAGINA = 9;

export default function Volunteer() {
  const { usuario } = useAuth();
  const [busca, setBusca] = useState('');
  const [termoBusca, setTermoBusca] = useState('');
  const [categoria, setCategoria] = useState('Todas');
  const [vagas, setVagas] = useState([]);
  const [carregando, setCarregando] = useState(true);
  const [pagina, setPagina] = useState(1);

  function carregarVagas() {
    setCarregando(true);
    listarVagas(categoria === 'Todas' ? null : categoria).then(setVagas).catch(() => setVagas([])).finally(() => setCarregando(false));
  }

  useEffect(() => { carregarVagas(); }, [categoria]);

  useEffect(() => { setPagina(1); }, [categoria, termoBusca]);

  function aoBuscar(evento) {
    evento.preventDefault();
    setTermoBusca(busca);
  }

  const vagasFiltradas = vagas.filter((v) =>
    !termoBusca || v.titulo.toLowerCase().includes(termoBusca.toLowerCase()) || v.ongNome.toLowerCase().includes(termoBusca.toLowerCase())
  );

  const totalPaginas = Math.max(1, Math.ceil(vagasFiltradas.length / POR_PAGINA));
  const vagasPagina = vagasFiltradas.slice((pagina - 1) * POR_PAGINA, pagina * POR_PAGINA);

  return (
    <div>
      <Header active="voluntariado" />
      <div className="vol-head">
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}>
          <h2 style={{ fontSize: 22 }}>Vagas de voluntariado</h2>
          {usuario?.tipo === 'ONG' && (
            <Link className="btn btn-fill btn-sm" to="/voluntariado/nova">+ Nova vaga</Link>
          )}
        </div>
        <form className="search-row" onSubmit={aoBuscar}>
          <input placeholder="Buscar por causa, OSC ou cidade..." value={busca} onChange={(e) => setBusca(e.target.value)} />
          <button className="btn btn-blush" type="submit">Buscar</button>
        </form>
        <div className="chips2">
          {CATEGORIAS.map((c) => (
            <button key={c} className={categoria === c ? 'active' : ''} onClick={() => setCategoria(c)}>{c}</button>
          ))}
        </div>
      </div>

      <div className="vol-body">
        <div className="vol-grid">
          {carregando && <div className="page-loading">Carregando vagas...</div>}
          {!carregando && vagasFiltradas.length === 0 && <div className="page-empty">Nenhuma vaga encontrada.</div>}
          {!carregando && vagasPagina.map((v) => (
            <VolunteerCard key={v.id} vaga={v} />
          ))}
        </div>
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
