import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Header from '../components/Header';
import { listarVagas, inscrever, minhasInscricoes, avaliarInscricao } from '../api/voluntariadoApi';
import { useAuth } from '../context/AuthContext';

const CATEGORIAS = ['Todas', 'Educação', 'Saúde', 'Meio ambiente', 'Eventos'];
const ICONES = { 'Educação': '📚', 'Saúde': '🐾', 'Meio ambiente': '🌱', 'Eventos': '🎉' };
const CORES = { 'Educação': 'var(--tea-light)', 'Saúde': 'var(--blush)', 'Meio ambiente': 'var(--gold-light)' };

export default function Volunteer() {
  const { usuario } = useAuth();
  const navigate = useNavigate();
  const [busca, setBusca] = useState('');
  const [categoria, setCategoria] = useState('Todas');
  const [vagas, setVagas] = useState([]);
  const [inscricoes, setInscricoes] = useState([]);
  const [carregando, setCarregando] = useState(true);
  const [mensagem, setMensagem] = useState('');

  function carregarVagas() {
    setCarregando(true);
    listarVagas(categoria === 'Todas' ? null : categoria).then(setVagas).catch(() => setVagas([])).finally(() => setCarregando(false));
  }

  function carregarInscricoes() {
    if (usuario?.tipo === 'DOADOR') {
      minhasInscricoes().then(setInscricoes).catch(() => setInscricoes([]));
    }
  }

  useEffect(() => { carregarVagas(); }, [categoria]);
  useEffect(() => { carregarInscricoes(); }, [usuario]);

  const vagasFiltradas = vagas.filter((v) =>
    !busca || v.titulo.toLowerCase().includes(busca.toLowerCase()) || v.ongNome.toLowerCase().includes(busca.toLowerCase())
  );

  async function aoInscrever(vagaId) {
    if (!usuario) {
      navigate('/entrar');
      return;
    }
    setMensagem('');
    try {
      await inscrever(vagaId);
      setMensagem('Inscrição enviada! Aguarde a confirmação da instituição.');
      carregarInscricoes();
    } catch (e) {
      setMensagem(e.message);
    }
  }

  async function aoAvaliar(inscricaoId) {
    await avaliarInscricao(inscricaoId, 5);
    carregarInscricoes();
  }

  return (
    <div>
      <Header active="voluntariado" />
      <div className="vol-head">
        <h2 style={{ fontSize: 22 }}>Oportunidades de voluntariado</h2>
        <div className="search-row">
          <input placeholder="Buscar por causa, ONG ou cidade..." value={busca} onChange={(e) => setBusca(e.target.value)} />
          <button className="btn btn-fill">Buscar</button>
        </div>
        <div className="chips2">
          {CATEGORIAS.map((c) => (
            <button key={c} className={categoria === c ? 'active' : ''} onClick={() => setCategoria(c)}>{c}</button>
          ))}
        </div>
      </div>

      {mensagem && <div style={{ margin: '0 40px' }} className="alert alert-success">{mensagem}</div>}

      <div className="vol-body">
        <div className="vol-grid">
          {carregando && <div className="page-loading">Carregando vagas...</div>}
          {!carregando && vagasFiltradas.length === 0 && <div className="page-empty">Nenhuma vaga encontrada.</div>}
          {!carregando && vagasFiltradas.map((v) => (
            <div key={v.id} className="vol-card card">
              <div className="icon-circle" style={{ background: CORES[v.categoria] || 'var(--tea-light)' }}>
                {ICONES[v.categoria] || '🤝'}
              </div>
              <h3>{v.titulo}</h3>
              <div className="meta">{v.ongNome} · {v.modalidade === 'PRESENCIAL' ? 'Presencial' : 'Remoto'} · {v.horario}</div>
              <button className="btn btn-fill btn-sm" onClick={() => aoInscrever(v.id)}>Quero ajudar</button>
            </div>
          ))}
        </div>

        {usuario?.tipo === 'DOADOR' && (
          <div className="vol-side card">
            <h3>Minhas inscrições</h3>
            {inscricoes.length === 0 && <p className="muted" style={{ fontSize: 13 }}>Você ainda não se inscreveu em nenhuma vaga.</p>}
            {inscricoes.map((i) => (
              <div key={i.id} className="my-item">
                <span>{i.vagaTitulo}<br /><span className="muted" style={{ fontSize: 11 }}>{i.vagaHorario}</span></span>
                {i.status === 'CONFIRMADA' && <span className="status ok">Confirmado</span>}
                {i.status === 'PENDENTE' && <span className="status pend">Pendente</span>}
                {i.status === 'CANCELADA' && <span className="status pend">Recusado</span>}
                {i.status === 'CONCLUIDA' && (
                  i.avaliacao
                    ? <span className="stars">{'★'.repeat(i.avaliacao)}{'☆'.repeat(5 - i.avaliacao)}</span>
                    : <button className="btn btn-line btn-sm" onClick={() => aoAvaliar(i.id)}>Avaliar</button>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
