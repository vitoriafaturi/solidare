export default function ConfirmPopup({ tipo = 'sucesso', mensagem, onClose }) {
  const ehErro = tipo === 'erro';
  return (
    <div className="confirm-popup-overlay" onClick={onClose}>
      <div className="confirm-popup" onClick={(e) => e.stopPropagation()}>
        <div className={`confirm-popup-icon${ehErro ? ' confirm-popup-icon-erro' : ''}`}>{ehErro ? '✕' : '✓'}</div>
        <p>{mensagem}</p>
        <button className={`btn btn-sm ${ehErro ? 'btn-line' : 'btn-blush'}`} type="button" onClick={onClose}>Ok</button>
      </div>
    </div>
  );
}
