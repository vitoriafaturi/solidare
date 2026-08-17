import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const CORES_ICON_BG = {
  'Educação': 'var(--tea-light)',
  'Saúde': 'var(--blush)',
  'Meio ambiente': 'var(--gold-light)',
  'Eventos': 'var(--gold-light)',
};

const CORES_ICON_FG = {
  'Educação': 'var(--fern-dark)',
  'Saúde': 'var(--blush-dark)',
  'Meio ambiente': 'var(--fern)',
  'Eventos': 'var(--gold-dark)',
};

const CORES_BADGE = {
  'Educação': 'badge-fern',
  'Saúde': 'badge-blush',
  'Meio ambiente': 'badge-gold',
  'Eventos': 'badge-gold',
};

const CORES_AVATAR = ['var(--tea)', 'var(--gold)', 'var(--fern-dark)', 'var(--blush-mid)'];

function CalendarIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect x="3" y="4" width="18" height="18" rx="3" />
      <line x1="16" y1="2" x2="16" y2="6" />
      <line x1="8" y1="2" x2="8" y2="6" />
      <line x1="3" y1="10" x2="21" y2="10" />
    </svg>
  );
}

function ClockIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="10" />
      <polyline points="12 6 12 12 16 14" />
    </svg>
  );
}

export default function VolunteerCard({ vaga, onQuerAjudar }) {
  const { usuario } = useAuth();
  const navigate = useNavigate();

  const totalVagas = vaga.totalVagas ?? 0;
  const vagasPreenchidas = vaga.vagasPreenchidas ?? 0;
  const avatares = vaga.avataresIniciais ?? [];
  const restantes = Math.max(0, vagasPreenchidas - avatares.length);
  const percentual = totalVagas > 0 ? Math.min(100, Math.round((vagasPreenchidas / totalVagas) * 100)) : 0;

  function aoQuererAjudar() {
    if (onQuerAjudar) {
      onQuerAjudar();
    } else if (usuario) {
      navigate('/voluntariado');
    } else {
      navigate('/entrar');
    }
  }

  return (
    <div className="campaign-card card">
      <div className="vol-card-top">
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div className="vol-icon" style={{ background: CORES_ICON_BG[vaga.categoria] || 'var(--tea-light)', color: CORES_ICON_FG[vaga.categoria] || 'var(--fern-dark)' }}>
            <CalendarIcon />
          </div>
          <span className={`badge ${CORES_BADGE[vaga.categoria] || 'badge-fern'}`}>{vaga.categoria}</span>
        </div>
        {avatares.length > 0 && (
          <div className="vol-avatars">
            {avatares.map((letra, i) => (
              <span key={i} style={{ background: CORES_AVATAR[i % CORES_AVATAR.length] }}>{letra}</span>
            ))}
            {restantes > 0 && <span className="more">+{restantes}</span>}
          </div>
        )}
      </div>
      <div className="body">
        <div className="muted" style={{ fontSize: 11, fontWeight: 600 }}>{vaga.ongNome}</div>
        <h3>{vaga.titulo}</h3>
        <div className="muted vol-meta">
          <ClockIcon />
          <span>{vaga.modalidade === 'PRESENCIAL' ? 'Presencial' : 'Remoto'} · {vaga.horario}</span>
        </div>
        <div className="progress-wrap"><div className="progress-fill" style={{ width: `${percentual}%` }} /></div>
        <div className="muted" style={{ fontSize: 12, margin: '8px 0 16px' }}>
          {vagasPreenchidas} de {totalVagas} vagas preenchidas
        </div>
        <button className="btn btn-fill" onClick={aoQuererAjudar}>Quero ajudar</button>
      </div>
    </div>
  );
}
