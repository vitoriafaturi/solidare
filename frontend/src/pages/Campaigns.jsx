import { useEffect, useState } from 'react';
import Header from '../components/Header';
import Footer from '../components/Footer';
import CampaignCard from '../components/CampaignCard';
import { listarCampanhas } from '../api/campanhaApi';

const CATEGORIAS = ['Todas', 'Educação', 'Bem-estar animal', 'Capacitação', 'Alimentação'];

export default function Campaigns() {
  const [campanhas, setCampanhas] = useState([]);
  const [categoria, setCategoria] = useState('Todas');
  const [carregando, setCarregando] = useState(true);

  useEffect(() => {
    setCarregando(true);
    listarCampanhas(categoria === 'Todas' ? null : categoria)
      .then(setCampanhas)
      .catch(() => setCampanhas([]))
      .finally(() => setCarregando(false));
  }, [categoria]);

  return (
    <div>
      <Header active="campanhas" />
      <div className="vol-head">
        <h2 style={{ fontSize: 22 }}>Campanhas</h2>
        <div className="chips2" style={{ marginTop: 14 }}>
          {CATEGORIAS.map((c) => (
            <button key={c} className={categoria === c ? 'active' : ''} onClick={() => setCategoria(c)}>
              {c}
            </button>
          ))}
        </div>
      </div>
      <div className="section" style={{ paddingBottom: 40 }}>
        {carregando && <div className="page-loading">Carregando campanhas...</div>}
        {!carregando && campanhas.length === 0 && <div className="page-empty">Nenhuma campanha encontrada.</div>}
        {!carregando && campanhas.length > 0 && (
          <div className="campaign-grid">
            {campanhas.map((c) => <CampaignCard key={c.id} campanha={c} />)}
          </div>
        )}
      </div>
      <Footer />
    </div>
  );
}
