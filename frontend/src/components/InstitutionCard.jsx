import { useNavigate } from 'react-router-dom';
import { useState } from 'react';
import { iniciais } from '../utils/format';

export default function InstitutionCard({ instituicao }) {
  const navigate = useNavigate();
  const [fotoComErro, setFotoComErro] = useState(false);
  const foto = instituicao.fotoCapaUrl || instituicao.fotoUrl;
  const localizacao = [instituicao.cidade, instituicao.estado].filter(Boolean).join(', ');

  return (
    <div className="institution-card card">
      <div className="institution-card-header">
        <div className="institution-photo">
          {foto && !fotoComErro
            ? <img src={foto} alt={instituicao.nome} onError={() => setFotoComErro(true)} />
            : <span>{iniciais(instituicao.nome)}</span>}
        </div>
      </div>
      <div className="institution-card-body">
        <h3>{instituicao.nome}</h3>
        <div className="muted institution-card-cnpj">{instituicao.cnpj}</div>
        {instituicao.areaAtuacao && <p className="institution-card-area">{instituicao.areaAtuacao}</p>}
        <div className="institution-card-divider" />
        <div className="institution-card-footer">
          <span className="muted">{localizacao}</span>
          <button className="institution-card-link" onClick={() => navigate(`/instituicoes/${instituicao.id}`)}>
            Ver detalhes →
          </button>
        </div>
      </div>
    </div>
  );
}
