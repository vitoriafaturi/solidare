import { useState } from 'react';
import { iniciais } from '../utils/format';

export default function InstitutionAvatarItem({ instituicao }) {
  const [fotoComErro, setFotoComErro] = useState(false);
  const foto = instituicao.fotoUrl;

  return (
    <div className="institution-marquee-item">
      <div className="institution-photo">
        {foto && !fotoComErro
          ? <img src={foto} alt={instituicao.nome} onError={() => setFotoComErro(true)} />
          : <span>{iniciais(instituicao.nome)}</span>}
      </div>
      <span className="institution-marquee-name">{instituicao.nome}</span>
    </div>
  );
}
