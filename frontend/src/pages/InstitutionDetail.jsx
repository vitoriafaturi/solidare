import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import Header from '../components/Header';
import Footer from '../components/Footer';
import { buscarInstituicao } from '../api/instituicaoApi';
import { iniciais, formatarDataCompleta } from '../utils/format';

export default function InstitutionDetail() {
  const { id } = useParams();
  const [instituicao, setInstituicao] = useState(null);
  const [carregando, setCarregando] = useState(true);
  const [fotoComErro, setFotoComErro] = useState(false);

  useEffect(() => {
    setCarregando(true);
    buscarInstituicao(id).then(setInstituicao).catch(() => setInstituicao(null)).finally(() => setCarregando(false));
  }, [id]);

  if (carregando) return <div className="page-loading">Carregando instituição...</div>;
  if (!instituicao) return <div className="page-empty">Instituição não encontrada.</div>;

  const foto = instituicao.fotoCapaUrl || instituicao.fotoUrl;

  return (
    <div>
      <Header active="instituicoes" />
      <div className="crumb-row">
        <Link to="/instituicoes" className="back-btn">← Voltar</Link>
        <div className="crumb">Instituições &nbsp;›&nbsp; {instituicao.nome}</div>
      </div>
      <div className="section" style={{ paddingBottom: 40, maxWidth: 720 }}>
        <div className="card" style={{ padding: 26, display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center', marginBottom: 20 }}>
          <div className="institution-photo" style={{ width: 112, height: 112, marginBottom: 16 }}>
            {foto && !fotoComErro
              ? <img src={foto} alt={instituicao.nome} onError={() => setFotoComErro(true)} />
              : <span style={{ fontSize: 32 }}>{iniciais(instituicao.nome)}</span>}
          </div>
          <h1 style={{ fontSize: 22, marginBottom: 4 }}>{instituicao.nome}</h1>
          <div className="muted">{instituicao.cnpj}</div>
        </div>

        <div className="card" style={{ padding: 26 }}>
          {instituicao.responsavelNome && (
            <div className="field">
              <label>Nome do responsável</label>
              <input value={instituicao.responsavelNome} disabled />
            </div>
          )}
          {instituicao.areaAtuacao && (
            <div className="field">
              <label>Área de atuação</label>
              <input value={instituicao.areaAtuacao} disabled />
            </div>
          )}
          {instituicao.descricao && (
            <div className="field">
              <label>Sobre a instituição</label>
              <textarea rows={3} value={instituicao.descricao} disabled />
            </div>
          )}
          {instituicao.dataFundacao && (
            <div className="field">
              <label>Data de início</label>
              <input value={formatarDataCompleta(instituicao.dataFundacao)} disabled />
            </div>
          )}
          {instituicao.colaboradores && (
            <div className="field" style={{ marginBottom: 0 }}>
              <label>Colaboradores oficiais</label>
              <textarea rows={2} value={instituicao.colaboradores} disabled />
            </div>
          )}
        </div>
      </div>
      <Footer />
    </div>
  );
}
