import { useEffect, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import Header from '../components/Header';
import VolunteerCard from '../components/VolunteerCard';
import { listarVagas, inscrever } from '../api/voluntariadoApi';
import { useAuth } from '../context/AuthContext';

const CATEGORIAS = ['Todas', 'Educação', 'Saúde', 'Meio ambiente', 'Eventos'];

export default function Volunteer() {
  const { usuario } = useAuth();
  const navigate = useNavigate();
  const [busca, setBusca] = useState('');
  const [termoBusca, setTermoBusca] = useState('');
  const [categoria, setCategoria] = useState('Todas');
  const [vagas, setVagas] = useState([]);
  const [carregando, setCarregando] = useState(true);
  const [mensagem, setMensagem] = useState('');

  function carregarVagas() {
    setCarregando(true);
    listarVagas(categoria === 'Todas' ? null : categoria).then(setVagas).catch(() => setVagas([])).finally(() => setCarregando(false));
  }

  useEffect(() => { carregarVagas(); }, [categoria]);

  function aoBuscar(evento) {
    evento.preventDefault();
    setTermoBusca(busca);
  }

  const vagasFiltradas = vagas.filter((v) =>
    !termoBusca || v.titulo.toLowerCase().includes(termoBusca.toLowerCase()) || v.ongNome.toLowerCase().includes(termoBusca.toLowerCase())
  );

  async function aoInscrever(vagaId, ongId) {
    if (!usuario) {
      navigate('/entrar');
      return;
    }
    if (usuario.id === ongId) {
      setMensagem('Sua instituição não pode se inscrever na própria vaga.');
      return;
    }
    setMensagem('');
    try {
      await inscrever(vagaId);
      setMensagem('Inscrição enviada! Aguarde a confirmação da instituição.');
    } catch (e) {
      setMensagem(e.message);
    }
  }

  return (
    <div>
      <Header active="voluntariado" />
      <div className="vol-head">
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}>
          <h2 style={{ fontSize: 22 }}>Oportunidades de voluntariado</h2>
          {usuario?.tipo === 'ONG' && (
            <Link className="btn btn-fill btn-sm" to="/voluntariado/nova">+ Nova vaga</Link>
          )}
        </div>
        <form className="search-row" onSubmit={aoBuscar}>
          <input placeholder="Buscar por causa, ONG ou cidade..." value={busca} onChange={(e) => setBusca(e.target.value)} />
          <button className="btn btn-blush" type="submit">Buscar</button>
        </form>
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
            <VolunteerCard key={v.id} vaga={v} onQuerAjudar={() => aoInscrever(v.id, v.ongId)} />
          ))}
        </div>
      </div>
    </div>
  );
}
