import { useEffect, useState } from 'react';
import Header from '../components/Header';
import SupportButton from '../components/SupportButton';
import DadosCadastroAba from '../components/DadosCadastroAba';
import ProfilePhotoUpload from '../components/ProfilePhotoUpload';
import ConversasAba from '../components/ConversasAba';
import { useAuth } from '../context/AuthContext';
import { minhasDoacoes, meuImpacto } from '../api/doacaoApi';
import { minhasInscricoes, avaliarInscricao } from '../api/voluntariadoApi';
import { formatarMoeda, formatarData, formatarDataHora } from '../utils/format';

export default function Profile() {
  const { usuario } = useAuth();
  const [aba, setAba] = useState('painel');

  return (
    <div>
      <Header active="perfil" />
      <div className="dash">
        <aside className="dash-side">
          <ProfilePhotoUpload />
          <div className="dash-profile-nome">{usuario.nome}</div>
          {usuario.cpf && <div className="dash-profile-doc">{usuario.cpf}</div>}
          <a className={aba === 'painel' ? 'active' : ''} onClick={() => setAba('painel')}> Painel</a>
          <a className={aba === 'doacoes' ? 'active' : ''} onClick={() => setAba('doacoes')}> Doações</a>
          <a className={aba === 'voluntariado' ? 'active' : ''} onClick={() => setAba('voluntariado')}> Voluntariado</a>
          <a className={aba === 'mensagens' ? 'active' : ''} onClick={() => setAba('mensagens')}> Mensagens</a>
          <a className={aba === 'dados' ? 'active' : ''} onClick={() => setAba('dados')}> Meus dados</a>
        </aside>
        <div className="dash-main">
          <div className="dash-top">
            <h2>Olá, {usuario.nome}</h2>
            {aba !== 'dados' && (
              <span className="period-select">Últimos 30 dias <span className="chevron">⌄</span></span>
            )}
          </div>
          {aba === 'painel' && <PainelDoadorAba />}
          {aba === 'doacoes' && <DoacoesAba />}
          {aba === 'voluntariado' && <VoluntariadoAba />}
          {aba === 'mensagens' && <ConversasAba />}
          {aba === 'dados' && <DadosCadastroAba nomeLabel="Nome completo" documentoLabel="CPF" documentoValor={usuario.cpf} />}
        </div>
      </div>
      <SupportButton />
    </div>
  );
}

function PainelDoadorAba() {
  const [impacto, setImpacto] = useState(null);
  const [doacoes, setDoacoes] = useState([]);
  const [carregando, setCarregando] = useState(true);

  useEffect(() => {
    Promise.all([meuImpacto(), minhasDoacoes()])
      .then(([i, d]) => { setImpacto(i); setDoacoes(d); })
      .catch(() => { setImpacto(null); setDoacoes([]); })
      .finally(() => setCarregando(false));
  }, []);

  if (carregando) return <div className="page-loading">Carregando painel...</div>;

  const recentes = doacoes.slice(0, 5);

  return (
    <>
      <div className="kpis">
        <div className="kpi kpi-primary">
          <div className="lbl">Total doado</div><div className="val">{formatarMoeda(impacto?.totalDoado ?? 0)}</div></div>
        <div className="kpi card">
          <div className="lbl">Campanhas apoiadas</div><div className="val">{impacto?.campanhasApoiadas ?? 0}</div></div>
        <div className="kpi card">
          <div className="lbl">Voluntariados concluídos</div><div className="val">{impacto?.voluntariadosConcluidos ?? 0}</div></div>
        <div className="kpi kpi-dark">
          <div className="lbl">Doações realizadas</div><div className="val">{doacoes.length}</div></div>
      </div>

      <div className="table-card card">
        <table>
          <thead><tr><th>Campanha</th><th>Valor</th><th>Data</th><th>Status</th></tr></thead>
          <tbody>
            {recentes.map((d) => (
              <tr key={d.id}>
                <td>{d.campanhaTitulo}</td><td>{formatarMoeda(d.valor)}</td><td>{formatarData(d.criadaEm)}</td>
                <td><span className={`status ${d.status === 'CONFIRMADA' ? 'ok' : 'pend'}`}>
                  {d.status === 'CONFIRMADA' ? 'Confirmado' : 'Processando'}
                </span></td>
              </tr>
            ))}
            {recentes.length === 0 && (
              <tr><td colSpan={4} className="muted">Você ainda não fez nenhuma doação.</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </>
  );
}

function DoacoesAba() {
  const [doacoes, setDoacoes] = useState([]);
  const [carregando, setCarregando] = useState(true);

  useEffect(() => {
    minhasDoacoes().then(setDoacoes).catch(() => setDoacoes([])).finally(() => setCarregando(false));
  }, []);

  return (
    <div className="table-card card">
      {carregando && <div className="page-loading">Carregando...</div>}
      {!carregando && (
        <table>
          <thead><tr><th>Campanha</th><th>Valor</th><th>Data</th><th>Status</th><th>Comprovante</th></tr></thead>
          <tbody>
            {doacoes.map((d) => (
              <tr key={d.id}>
                <td>{d.campanhaTitulo}</td><td>{formatarMoeda(d.valor)}</td><td>{formatarData(d.criadaEm)}</td>
                <td><span className={`status ${d.status === 'CONFIRMADA' ? 'ok' : 'pend'}`}>
                  {d.status === 'CONFIRMADA' ? 'Confirmado' : 'Processando'}
                </span></td>
                <td>
                  {d.comprovanteUrl
                    ? <a className="link" href={d.comprovanteUrl} target="_blank" rel="noreferrer">Ver comprovante</a>
                    : <span className="muted">—</span>}
                </td>
              </tr>
            ))}
            {doacoes.length === 0 && (
              <tr><td colSpan={5} className="muted">Você ainda não fez nenhuma doação.</td></tr>
            )}
          </tbody>
        </table>
      )}
    </div>
  );
}

function EstrelasAvaliacao({ valor, editavel, onAvaliar }) {
  return (
    <span className="stars">
      {[1, 2, 3, 4, 5].map((n) => (
        <span
          key={n}
          style={{ cursor: editavel ? 'pointer' : 'default' }}
          onClick={editavel ? () => onAvaliar(n) : undefined}
        >
          {n <= valor ? '★' : '☆'}
        </span>
      ))}
    </span>
  );
}

function VoluntariadoAba() {
  const [inscricoes, setInscricoes] = useState([]);
  const [carregando, setCarregando] = useState(true);

  function carregar() {
    setCarregando(true);
    minhasInscricoes().then(setInscricoes).catch(() => setInscricoes([])).finally(() => setCarregando(false));
  }

  useEffect(() => { carregar(); }, []);

  async function aoAvaliar(id, nota) {
    await avaliarInscricao(id, nota);
    carregar();
  }

  return (
    <div className="card" style={{ padding: 22 }}>
      <h3 style={{ fontFamily: 'var(--font-display)', fontSize: 16, marginBottom: 18 }}>Minhas inscrições</h3>
      {carregando && <div className="page-loading">Carregando...</div>}
      {!carregando && inscricoes.length === 0 && <p className="muted">Você ainda não se inscreveu em nenhuma vaga.</p>}
      {!carregando && inscricoes.map((i) => (
        <div key={i.id} className="my-item">
          <span>{i.vagaTitulo}<br /><span className="muted" style={{ fontSize: 11 }}>{i.ongNome} · {formatarDataHora(i.horarioInicio)} até {formatarDataHora(i.horarioFim)}</span></span>
          {i.status === 'PENDENTE' && <span className="status pend">Aguardando confirmação</span>}
          {i.status === 'CONFIRMADA' && <span className="status ok">Confirmado</span>}
          {i.status === 'CANCELADA' && <span className="status pend">Recusado</span>}
          {i.status === 'CONCLUIDA' && (
            i.avaliacao
              ? <EstrelasAvaliacao valor={i.avaliacao} editavel={false} />
              : <EstrelasAvaliacao valor={0} editavel onAvaliar={(nota) => aoAvaliar(i.id, nota)} />
          )}
        </div>
      ))}
    </div>
  );
}
