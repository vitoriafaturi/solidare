import { useState } from 'react';
import { adicionarDocumento } from '../api/campanhaApi';
import { formatarData, formatarMoeda, dataLocalIso } from '../utils/format';
import { arquivoParaImagemRedimensionada } from '../utils/image';
import { mascaraMoeda, moedaParaNumero } from '../utils/mascaras';

export default function PrestacaoContasCard({ campanha, onAtualizado, podeEditar = true, embutido = false }) {
  const [mostrarForm, setMostrarForm] = useState(false);
  const [descricao, setDescricao] = useState('');
  const [valor, setValor] = useState('');
  const [data, setData] = useState(() => dataLocalIso());
  const [imagemUrl, setImagemUrl] = useState('');
  const [erro, setErro] = useState('');
  const [enviando, setEnviando] = useState(false);
  const [notaAmpliada, setNotaAmpliada] = useState(null);

  const documentos = campanha.documentos ?? [];
  const totalComprovado = documentos.reduce((soma, d) => soma + Number(d.valor ?? 0), 0);

  async function aoSelecionarImagem(evento) {
    const arquivo = evento.target.files?.[0];
    if (!arquivo) return;
    try {
      setImagemUrl(await arquivoParaImagemRedimensionada(arquivo));
    } catch (e) {
      setErro(e.message);
    }
  }

  async function enviar() {
    const valorNumerico = moedaParaNumero(valor);
    if (!descricao.trim() || valorNumerico <= 0 || !data) {
      setErro('Preencha a descrição, o valor e a data do documento.');
      return;
    }
    if (data > dataLocalIso()) {
      setErro('A data do documento não pode ser futura.');
      return;
    }
    setEnviando(true);
    setErro('');
    try {
      await adicionarDocumento(campanha.id, { descricao: descricao.trim(), valor: valorNumerico, data, imagemUrl: imagemUrl || null });
      setDescricao('');
      setValor('');
      setImagemUrl('');
      setMostrarForm(false);
      onAtualizado();
    } catch (e) {
      setErro(e.message);
    } finally {
      setEnviando(false);
    }
  }

  return (
    <div className={embutido ? undefined : 'card content-card'}>
      <div className="content-card-head">
        <div className="eyebrow">Prestação de contas</div>
        {podeEditar && !mostrarForm && (
          <button type="button" className="btn btn-fill btn-sm" onClick={() => setMostrarForm(true)}>
            Adicionar comprovante
          </button>
        )}
        {(!podeEditar || mostrarForm) && documentos.length > 0 && (
          <span className="count">{formatarMoeda(totalComprovado)} comprovado de {formatarMoeda(campanha.valorArrecadado)}</span>
        )}
      </div>

      {documentos.length > 0 && (
        <div className="media-list">
          {documentos.map((d) => (
            <div key={d.id} className="media-row">
              {d.imagemUrl
                ? <img src={d.imagemUrl} alt={`Comprovante: ${d.descricao}`} className="media-thumb" />
                : <div className="media-thumb-empty">Nota</div>}
              <div className="media-row-body">
                <div className="media-row-doc-title">{d.descricao}</div>
                <div className="media-row-doc-meta">{formatarData(d.data)} · {formatarMoeda(d.valor)}</div>
              </div>
              {d.imagemUrl && (
                <button type="button" className="btn btn-line btn-sm media-row-actions" onClick={() => setNotaAmpliada(d)}>
                  Ver nota
                </button>
              )}
            </div>
          ))}
        </div>
      )}
      {documentos.length === 0 && !mostrarForm && (
        <p className="muted" style={{ fontSize: 13 }}>Esta campanha ainda não possui prestação de contas.</p>
      )}

      {podeEditar && mostrarForm && (
        <div className="field" style={{ marginTop: 16 }}>
          {erro && <div className="alert alert-error">{erro}</div>}
          <label>Descrição</label>
          <input value={descricao} onChange={(e) => setDescricao(e.target.value)}
            placeholder="Ex: Nota fiscal — telhas e estrutura" />
          <label style={{ marginTop: 10 }}>Valor (R$)</label>
          <input inputMode="numeric" placeholder="R$ 0,00" value={valor} onChange={(e) => setValor(mascaraMoeda(e.target.value))} />
          <label style={{ marginTop: 10 }}>Data</label>
          <input type="date" value={data} max={dataLocalIso()} onChange={(e) => setData(e.target.value)} />
          <label style={{ marginTop: 10 }}>Anexar imagem (opcional)</label>
          <input type="file" accept="image/*" onChange={aoSelecionarImagem} />
          {imagemUrl && <img src={imagemUrl} alt="Prévia do anexo" className="image-field-preview" />}
          <div style={{ display: 'flex', gap: 8, marginTop: 10 }}>
            <button className="btn btn-fill btn-sm" disabled={enviando} onClick={enviar}>Adicionar comprovante</button>
            <button className="btn btn-line btn-sm" disabled={enviando} onClick={() => { setMostrarForm(false); setErro(''); setImagemUrl(''); }}>Cancelar</button>
          </div>
        </div>
      )}

      {notaAmpliada && (
        <div className="image-lightbox" onClick={() => setNotaAmpliada(null)}>
          <div className="image-lightbox-inner" onClick={(e) => e.stopPropagation()}>
            <button type="button" className="image-lightbox-close" aria-label="Fechar" onClick={() => setNotaAmpliada(null)}>✕</button>
            <img src={notaAmpliada.imagemUrl} alt={`Comprovante: ${notaAmpliada.descricao}`} />
          </div>
        </div>
      )}
    </div>
  );
}
