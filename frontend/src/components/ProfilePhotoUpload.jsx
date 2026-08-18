import { useAuth } from '../context/AuthContext';
import { arquivoParaImagemRedimensionada } from '../utils/image';

function PencilIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 20h9" />
      <path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4Z" />
    </svg>
  );
}

export default function ProfilePhotoUpload() {
  const { usuario, atualizarFoto } = useAuth();
  const iniciais = usuario.nome.split(' ').map((p) => p[0]).slice(0, 2).join('').toUpperCase();

  async function aoSelecionarFoto(evento) {
    const arquivo = evento.target.files?.[0];
    if (!arquivo) return;
    try {
      const dataUrl = await arquivoParaImagemRedimensionada(arquivo, { dimensaoMaxima: 300 });
      await atualizarFoto(dataUrl);
    } catch {
      // seleção inválida: mantém a foto atual
    }
  }

  return (
    <label className="dash-profile-photo" title="Alterar foto do perfil">
      <input type="file" accept="image/*" onChange={aoSelecionarFoto} hidden />
      {usuario.fotoUrl ? <img src={usuario.fotoUrl} alt={usuario.nome} /> : <span>{iniciais}</span>}
      <span className="dash-profile-photo-hover"><PencilIcon /></span>
    </label>
  );
}
