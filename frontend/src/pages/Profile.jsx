import { useEffect, useState } from 'react';
import Header from '../components/Header';
import { useAuth } from '../context/AuthContext';
import { minhasDoacoes, meuImpacto } from '../api/doacaoApi';
import { formatarMoeda, formatarData } from '../utils/format';

export default function Profile() {
  const { usuario } = useAuth();
  const [doacoes, setDoacoes] = useState([]);
  const [impacto, setImpacto] = useState(null);
  const [carregando, setCarregando] = useState(true);

  useEffect(() => {
    Promise.all([minhasDoacoes(), meuImpacto()])
      .then(([d, i]) => { setDoacoes(d); setImpacto(i); })
      .catch(() => { setDoacoes([]); setImpacto(null); })
      .finally(() => setCarregando(false));
  }, []);

  const iniciais = usuario.nome.split(' ').map((p) => p[0]).slice(0, 2).join('').toUpperCase();

  return (
    <div>
      <Header active="perfil" />
      <div className="profile-layout">
        <aside className="profile-side card">
          <div className="avatar">{iniciais}</div>
          <h3>{usuario.nome}</h3>
          <span className="badge badge-fern">Doador(a) Solidare</span>
          <div className="impact-card">
            <div className="eyebrow" style={{ marginBottom: 8 }}>Meu impacto</div>
            <div className="row"><span>Total doado</span><b>{formatarMoeda(impacto?.totalDoado ?? 0)}</b></div>
            <div className="row"><span>Campanhas apoiadas</span><b>{impacto?.campanhasApoiadas ?? 0}</b></div>
            <div className="row"><span>Voluntariados concluídos</span><b>{impacto?.voluntariadosConcluidos ?? 0}</b></div>
            <div style={{ marginTop: 12 }}><span className="badge badge-gold">🏅 Doador(a) fiel</span></div>
          </div>
        </aside>

        <div className="profile-main card">
          <div className="tabs2">
            <button className="active">Histórico de doações</button>
          </div>

          <div className="hist-row" style={{ fontWeight: 700, color: 'var(--ink-soft)', fontSize: 11, textTransform: 'uppercase' }}>
            <span>Data</span><span>Campanha</span><span>Valor</span><span>Status</span><span></span>
          </div>

          {carregando && <div className="page-loading">Carregando histórico...</div>}
          {!carregando && doacoes.length === 0 && <p className="muted" style={{ padding: '14px 0' }}>Você ainda não fez nenhuma doação.</p>}
          {!carregando && doacoes.map((d) => (
            <div key={d.id} className="hist-row">
              <span>{formatarData(d.criadaEm)}</span><span>{d.campanhaTitulo}</span><span>{formatarMoeda(d.valor)}</span>
              <span className={`status ${d.status === 'CONFIRMADA' ? 'ok' : 'pend'}`}>
                {d.status === 'CONFIRMADA' ? 'Confirmado' : 'Processando'}
              </span>
              <span className="link">Baixar comprovante</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
