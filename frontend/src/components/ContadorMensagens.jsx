// Selo com a quantidade de mensagens não lidas (some quando é zero).
export default function ContadorMensagens({ total }) {
  if (!total || total <= 0) return null;
  return <span className="msg-badge">{total > 99 ? '99+' : total}</span>;
}
