import { useLocation, useNavigate } from 'react-router-dom';
import { formatarMoeda, dataLocalIso } from '../utils/format';
import { useAuth } from '../context/AuthContext';

const CORES_THUMB = {
  'Educação': 'var(--tea-light)',
  'Bem-estar animal': 'var(--blush)',
  'Capacitação': 'var(--gold-light)',
  'Alimentação': 'var(--gold-light)',
};

const CORES_BADGE = {
  'Educação': 'badge-fern',
  'Bem-estar animal': 'badge-blush',
  'Capacitação': 'badge-gold',
  'Alimentação': 'badge-gold',
};

export default function CampaignCard({ campanha }) {
  const percentual = Math.min(100, Math.round((campanha.valorArrecadado / campanha.metaValor) * 100));
  // Meta atingida ou prazo vencido bloqueiam doações mesmo enquanto há pendentes a analisar.
  const prazoVencido = Boolean(campanha.prazo) && campanha.prazo < dataLocalIso();
  const metaAtingida = Number(campanha.valorArrecadado) >= Number(campanha.metaValor);
  const encerrada = campanha.status === 'ENCERRADA' || prazoVencido || metaAtingida;
  const aguardandoAnalise = encerrada && campanha.status !== 'ENCERRADA';
  const { usuario } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  function aoApoiar() {
    const destino = `/campanhas/${campanha.codigo}`;
    if (usuario) {
      // O detalhe usa voltarPara para retornar à mesma página/filtros da listagem de origem.
      navigate(destino, { state: { voltarPara: location.pathname + location.search } });
    } else {
      navigate('/entrar', { state: { from: destino } });
    }
  }

  return (
    <div className="campaign-card card">
      <div
        className="thumb"
        style={campanha.imagemUrl
          ? { backgroundImage: `url(${campanha.imagemUrl})`, backgroundSize: 'cover', backgroundPosition: 'center' }
          : { background: CORES_THUMB[campanha.categoria] || 'var(--tea-light)' }}
      >
        <span className={`badge ${CORES_BADGE[campanha.categoria] || 'badge-fern'}`}>{campanha.categoria}</span>
      </div>
      <div className="body">
        <div className="muted" style={{ fontSize: 11, fontWeight: 600 }}>{campanha.ongNome}</div>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
          <h3>{campanha.titulo}</h3>
          {encerrada && <span className="status finalizada">{aguardandoAnalise ? 'Finalizando' : 'Encerrada'}</span>}
        </div>
        <div className="progress-wrap"><div className="progress-fill" style={{ width: `${percentual}%` }} /></div>
        <div className="figures">
          <span><b>{formatarMoeda(campanha.valorArrecadado)}</b> de {formatarMoeda(campanha.metaValor)}</span>
          <span>{campanha.totalDoadores} doadores</span>
        </div>
        <button className="btn btn-fill" onClick={aoApoiar}>{encerrada ? 'Visualizar campanha' : 'Apoiar campanha'}</button>
      </div>
    </div>
  );
}
