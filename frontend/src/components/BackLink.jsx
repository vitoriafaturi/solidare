import { useNavigate } from 'react-router-dom';

/** Botão "Voltar": retorna à página anterior do histórico; se a pessoa chegou direto pelo link, usa o destino padrão. */
export default function BackLink({ fallback = '/', className = 'back-btn', children = '← Voltar' }) {
  const navigate = useNavigate();

  function aoVoltar(evento) {
    evento.preventDefault();
    if (window.history.state?.idx > 0) {
      navigate(-1);
    } else {
      navigate(fallback);
    }
  }

  return (
    <a href={fallback} className={className} onClick={aoVoltar}>{children}</a>
  );
}
