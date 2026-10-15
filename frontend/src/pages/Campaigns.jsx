import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import Header from '../components/Header';
import Footer from '../components/Footer';
import CampaignCard from '../components/CampaignCard';
import { listarCampanhas } from '../api/campanhaApi';
import { useAuth } from '../context/AuthContext';

const CATEGORIAS = ['Todas', 'Educação', 'Bem-estar animal', 'Capacitação', 'Alimentação', 'Vestuário', 'Saúde', 'Higiene', 'Assistência social', 'Meio ambiente', 'Emergências', 'Arrecadação financeira'];
const POR_PAGINA = 9;

export default function Campaigns() {
  const { usuario } = useAuth();
  const [campanhas, setCampanhas] = useState([]);
  // Filtros e página ficam na URL para que o "Voltar" do detalhe retorne exatamente à mesma listagem.
  const [params, setParams] = useSearchParams();
  const categoria = CATEGORIAS.includes(params.get('categoria')) ? params.get('categoria') : 'Todas';
  const termoBusca = params.get('busca') || '';
  const pagina = Math.max(1, Number(params.get('pagina')) || 1);
  const [busca, setBusca] = useState(termoBusca);
  const [carregando, setCarregando] = useState(true);

  function atualizarFiltros({ categoria: novaCategoria = categoria, busca: novaBusca = termoBusca, pagina: novaPagina = 1 }) {
    const proximo = {};
    if (novaCategoria !== 'Todas') proximo.categoria = novaCategoria;
    if (novaBusca) proximo.busca = novaBusca;
    if (novaPagina > 1) proximo.pagina = String(novaPagina);
    setParams(proximo, { replace: true });
  }

  useEffect(() => {
    setCarregando(true);
    listarCampanhas(categoria === 'Todas' ? null : categoria)
      .then(setCampanhas)
      .catch(() => setCampanhas([]))
      .finally(() => setCarregando(false));
  }, [categoria]);

  function aoBuscar(evento) {
    evento.preventDefault();
    atualizarFiltros({ busca });
  }

  const campanhasFiltradas = campanhas.filter((c) =>
    !termoBusca || c.titulo.toLowerCase().includes(termoBusca.toLowerCase()) || c.ongNome.toLowerCase().includes(termoBusca.toLowerCase())
  );

  const totalPaginas = Math.max(1, Math.ceil(campanhasFiltradas.length / POR_PAGINA));
  const paginaAtual = Math.min(pagina, totalPaginas);
  const campanhasPagina = campanhasFiltradas.slice((paginaAtual - 1) * POR_PAGINA, paginaAtual * POR_PAGINA);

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
          <input placeholder="Buscar por campanha ou OSC..." value={busca} onChange={(e) => setBusca(e.target.value)} />
          <button className="btn btn-blush" type="submit">Buscar</button>
        </form>
        <div className="chips2">
          {CATEGORIAS.map((c) => (
            <button key={c} className={categoria === c ? 'active' : ''} onClick={() => atualizarFiltros({ categoria: c })}>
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
              <button key={p} className={p === paginaAtual ? 'active' : ''} onClick={() => atualizarFiltros({ pagina: p })}>{p}</button>
            ))}
          </div>
        )}
      </div>
      <Footer />
    </div>
  );
}
