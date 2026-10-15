import { useEffect, useState } from 'react';
import Header from '../components/Header';
import Footer from '../components/Footer';
import InstitutionCard from '../components/InstitutionCard';
import { listarInstituicoes } from '../api/instituicaoApi';

const POR_PAGINA = 9;

export default function Institutions() {
  const [instituicoes, setInstituicoes] = useState([]);
  const [carregando, setCarregando] = useState(true);
  const [busca, setBusca] = useState('');
  const [termoBusca, setTermoBusca] = useState('');
  const [pagina, setPagina] = useState(1);

  useEffect(() => {
    listarInstituicoes()
      .then(setInstituicoes)
      .catch(() => setInstituicoes([]))
      .finally(() => setCarregando(false));
  }, []);

  useEffect(() => { setPagina(1); }, [termoBusca]);

  function aoBuscar(evento) {
    evento.preventDefault();
    setTermoBusca(busca);
  }

  const termo = termoBusca.toLowerCase();
  const instituicoesFiltradas = instituicoes.filter((i) =>
    !termo
    || i.nome.toLowerCase().includes(termo)
    || i.areaAtuacao?.toLowerCase().includes(termo)
    || i.cidade?.toLowerCase().includes(termo)
  );

  const totalPaginas = Math.max(1, Math.ceil(instituicoesFiltradas.length / POR_PAGINA));
  const instituicoesPagina = instituicoesFiltradas.slice((pagina - 1) * POR_PAGINA, pagina * POR_PAGINA);

  return (
    <div>
      <Header active="instituicoes" />
      <div className="vol-head">
        <h2 style={{ fontSize: 22 }}>Instituições</h2>
        <form className="search-row" onSubmit={aoBuscar}>
          <input placeholder="Buscar por causa, OSC ou cidade..." value={busca} onChange={(e) => setBusca(e.target.value)} />
          <button className="btn btn-blush" type="submit">Buscar</button>
        </form>
      </div>
      <div className="section" style={{ paddingBottom: 40 }}>
        {carregando && <div className="page-loading">Carregando instituições...</div>}
        {!carregando && instituicoesFiltradas.length === 0 && <div className="page-empty">Nenhuma instituição encontrada.</div>}
        {!carregando && instituicoesFiltradas.length > 0 && (
          <div className="institution-grid">
            {instituicoesPagina.map((i) => <InstitutionCard key={i.id} instituicao={i} />)}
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
