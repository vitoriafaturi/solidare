import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { formatarPeriodo } from '../utils/format';

const CORES_BADGE = {
  'Educação': 'badge-fern',
  'Saúde': 'badge-blush',
  'Meio ambiente': 'badge-gold',
  'Eventos': 'badge-gold',
};

const CORES_AVATAR = ['var(--tea)', 'var(--gold)', 'var(--fern-dark)', 'var(--blush-mid)'];

function ClockIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="10" />
      <polyline points="12 6 12 12 16 14" />
    </svg>
  );
}

export default function VolunteerCard({ vaga }) {
  const { usuario } = useAuth();
  const navigate = useNavigate();

  const totalVagas = vaga.totalVagas ?? 0;
  const vagasPreenchidas = vaga.vagasPreenchidas ?? 0;
  const avatares = vaga.avataresIniciais ?? [];
  const avataresFotos = vaga.avataresFotos ?? [];
  const restantes = Math.max(0, vagasPreenchidas - avatares.length);
  const percentual = totalVagas > 0 ? Math.min(100, Math.round((vagasPreenchidas / totalVagas) * 100)) : 0;
  const ehInstituicao = usuario?.tipo === 'ONG';

  function aoQuererAjudar() {
    const destino = `/voluntariado/${vaga.id}`;
    if (usuario) {
      navigate(destino);
    } else {
      navigate('/entrar', { state: { from: destino } });
    }
  }

  return (
    <div className="campaign-card card">
      <div className="vol-card-top">
        <div className="vol-card-heading">
          <span className={`badge ${CORES_BADGE[vaga.categoria] || 'badge-fern'}`}>{vaga.categoria}</span>
          <h3>{vaga.titulo}</h3>
        </div>
        {avatares.length > 0 && (
          <div className="vol-avatars">
            {avatares.map((letra, i) => (
              avataresFotos[i]
                ? <img key={i} src={avataresFotos[i]} alt="" />
                : <span key={i} style={{ background: CORES_AVATAR[i % CORES_AVATAR.length] }}>{letra}</span>
            ))}
            {restantes > 0 && <span className="more">+{restantes}</span>}
          </div>
        )}
      </div>
      <div className="body">
        <div className="muted" style={{ fontSize: 11, fontWeight: 600 }}>{vaga.ongNome}</div>
        <div className="muted vol-meta">
          <ClockIcon />
          <span>{vaga.modalidade === 'PRESENCIAL' ? 'Presencial' : 'Remoto'} · {formatarPeriodo(vaga.periodoInicio, vaga.periodoFim)}</span>
        </div>
        <div className="progress-wrap"><div className="progress-fill" style={{ width: `${percentual}%` }} /></div>
        <div className="muted" style={{ fontSize: 12, margin: '8px 0 16px' }}>
          {vagasPreenchidas} de {totalVagas} vagas preenchidas
        </div>
        <button className="btn btn-fill" onClick={aoQuererAjudar} disabled={ehInstituicao} title={ehInstituicao ? 'Perfis de instituição não podem se inscrever em vagas de voluntariado' : undefined}>
          {ehInstituicao ? 'Somente doadores' : 'Quero ajudar'}
        </button>
      </div>
    </div>
  );
}
