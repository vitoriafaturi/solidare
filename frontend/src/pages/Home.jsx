import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import Header from '../components/Header';
import Footer from '../components/Footer';
import CampaignCard from '../components/CampaignCard';
import { listarDestaques } from '../api/campanhaApi';

export default function Home() {
  const [campanhas, setCampanhas] = useState([]);
  const [carregando, setCarregando] = useState(true);

  useEffect(() => {
    listarDestaques()
      .then(setCampanhas)
      .catch(() => setCampanhas([]))
      .finally(() => setCarregando(false));
  }, []);

  return (
    <div>
      <Header active="home" />

      <div className="hero">
        <div>
          <div className="eyebrow">Confiança · Tranparência · Soliedariedade</div>
          <h1>Pequenas ações movem <span>grandes transformações</span></h1>
          <p className="lead">
            Conectamos doadores a ONGs verificadas. Acompanhe o impacto e faça parte de causas reais.
          </p>
          <div className="hero-actions">
            <Link className="btn btn-fill" to="/campanhas">Fazer uma doação</Link>
            <Link className="btn btn-line" to="/voluntariado">Quero ser voluntário</Link>
          </div>
        </div>
      </div>

      <div className="feature-grid">
        <div className="card">
          <div className="icon-circle" style={{ background: 'var(--tea-light)' }}>❤️</div>
          <h3>Doe</h3><p>Sua doação ajuda ONGs a continuarem seu trabalho incrível.</p>
        </div>
        <div className="card">
          <div className="icon-circle" style={{ background: 'var(--gold-light)' }}>🤝</div>
          <h3>Participe</h3><p>Seja voluntário e doe seu tempo para quem mais precisa.</p>
        </div>
        <div className="card">
          <div className="icon-circle" style={{ background: '#EFE7DC' }}>🌱</div>
          <h3>Transforme</h3><p>Juntos, geramos impacto positivo e construímos um mundo melhor.</p>
        </div>
      </div>

      <div className="section">
        <div className="section-head">
          <h2>Campanhas em destaque</h2>
          <Link className="muted" style={{ fontSize: 13, fontWeight: 700 }} to="/campanhas">Ver todas →</Link>
        </div>
        {carregando && <div className="page-loading">Carregando campanhas...</div>}
        {!carregando && campanhas.length === 0 && <div className="page-empty">Nenhuma campanha disponível no momento.</div>}
        {!carregando && campanhas.length > 0 && (
          <div className="campaign-grid">
            {campanhas.map((c) => <CampaignCard key={c.id} campanha={c} />)}
          </div>
        )}
      </div>

      <div className="stats-row" style={{ marginLeft: 40, marginRight: 40 }}>
        <div className="stat-card card"><div className="num">128</div><div className="lbl">Campanhas ativas</div></div>
        <div className="stat-card card"><div className="num">R$ 386 mil</div><div className="lbl">Quantidade captada</div></div>
        <div className="stat-card card"><div className="num">41</div><div className="lbl">ONGs cadastradas na plataforma</div></div>
      </div>

      <Footer />
    </div>
  );
}
