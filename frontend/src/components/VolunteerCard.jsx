import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const CORES_THUMB = {
  'Educação': 'var(--tea-light)',
  'Saúde': '#EFE7DC',
  'Meio ambiente': 'var(--gold-light)',
  'Eventos': 'var(--gold-light)',
};

const CORES_BADGE = {
  'Educação': 'badge-fern',
  'Saúde': 'badge-tea',
  'Meio ambiente': 'badge-gold',
  'Eventos': 'badge-gold',
};



export default function VolunteerCard({ vaga }) {
  const { usuario } = useAuth();
  const navigate = useNavigate();

  function aoQuererAjudar() {
    if (usuario) {
      navigate('/voluntariado');
    } else {
      navigate('/entrar');
    }
  }

  return (
    <div className="campaign-card card">
      <div className="thumb" style={{ background: CORES_THUMB[vaga.categoria] || 'var(--tea-light)', fontSize: 28 }}>
        <span className={`badge ${CORES_BADGE[vaga.categoria] || 'badge-fern'}`}>{vaga.categoria}</span>
        <span style={{ marginLeft: 'auto' }}></span>
      </div>
      <div className="body">
        <div className="muted" style={{ fontSize: 11, fontWeight: 600 }}>{vaga.ongNome}</div>
        <h3>{vaga.titulo}</h3>
        <div className="muted" style={{ fontSize: 12, marginBottom: 16 }}>
          {vaga.modalidade === 'PRESENCIAL' ? 'Presencial' : 'Remoto'} · {vaga.horario}
        </div>
        <button className="btn btn-fill" onClick={aoQuererAjudar}>Quero ajudar</button>
      </div>
    </div>
  );
}
