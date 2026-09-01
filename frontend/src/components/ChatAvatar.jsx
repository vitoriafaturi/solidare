import { iniciais } from '../utils/format';

export default function ChatAvatar({ nome, fotoUrl, pequeno }) {
  const classe = `chat-avatar${pequeno ? ' chat-avatar-sm' : ''}`;
  if (fotoUrl) return <img src={fotoUrl} alt={nome} className={classe} />;
  return <span className={classe}>{iniciais(nome)}</span>;
}
