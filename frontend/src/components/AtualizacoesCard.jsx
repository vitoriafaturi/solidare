import { useState } from 'react';
import { adicionarAtualizacao } from '../api/campanhaApi';
import { formatarData, dataLocalIso } from '../utils/format';
import { arquivoParaImagemRedimensionada } from '../utils/image';

export default function AtualizacoesCard({ campanha, onAtualizado, podeEditar = true, embutido = false }) {
  const [mostrarForm, setMostrarForm] = useState(false);
  const [data, setData] = useState(() => dataLocalIso());
  const [texto, setTexto] = useState('');
  const [imagemUrl, setImagemUrl] = useState('');
  const [erro, setErro] = useState('');
  const [enviando, setEnviando] = useState(false);
  const [fotoAmpliada, setFotoAmpliada] = useState(null);

  const atualizacoes = campanha.atualizacoes ?? [];

  async function aoSelecionarImagem(evento) {
    const arquivo = evento.target.files?.[0];
    if (!arquivo) return;
    try {
      setImagemUrl(await arquivoParaImagemRedimensionada(arquivo));
    } catch (e) {
      setErro(e.message);
    }
  }

  const dataCriacao = campanha.criadaEm ? campanha.criadaEm.slice(0, 10) : undefined;

  async function enviar() {
    if (!data || !texto.trim()) {
      setErro('Preencha a data e o texto da atualização.');
      return;
    }
    if (data < dataCriacao || data > dataLocalIso()) {
      setErro('A data da atualização deve estar entre a criação da campanha e hoje.');
      return;
    }
    setEnviando(true);
    setErro('');
    try {
      await adicionarAtualizacao(campanha.id, { data, texto: texto.trim(), imagemUrl: imagemUrl || null });
      setTexto('');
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
        <div className="eyebrow">Atualizações</div>
        {podeEditar && !mostrarForm && (
          <button type="button" className="btn btn-fill btn-sm" onClick={() => setMostrarForm(true)}>
            Adicionar atualização
          </button>
        )}
        {(!podeEditar || mostrarForm) && atualizacoes.length > 0 && (
          <span className="count">{atualizacoes.length} {atualizacoes.length > 1 ? 'publicações' : 'publicação'}</span>
        )}
      </div>

      {atualizacoes.length > 0 && (
        <div className="media-list">
          {atualizacoes.map((a) => (
            <div key={a.id} className="media-row">
              {a.imagemUrl
                ? <img src={a.imagemUrl} alt="Anexo da atualização" className="media-thumb" />
                : <div className="media-thumb-empty">Foto</div>}
              <div className="media-row-body">
                <div className="media-row-date">{formatarData(a.data)}</div>
                <div className="media-row-text">{a.texto}</div>
              </div>
              {a.imagemUrl && (
                <button type="button" className="btn btn-line btn-sm media-row-actions" onClick={() => setFotoAmpliada(a)}>
                  Ver foto
                </button>
              )}
            </div>
          ))}
        </div>
      )}
      {atualizacoes.length === 0 && !mostrarForm && (
        <p className="muted" style={{ fontSize: 13, marginTop: 12 }}>Esta campanha ainda não possui atualizações.</p>
      )}

      {podeEditar && mostrarForm && (
        <div className="field" style={{ marginTop: 16 }}>
          {erro && <div className="alert alert-error">{erro}</div>}
          <label>Data</label>
          <input type="date" value={data} min={dataCriacao} max={dataLocalIso()} onChange={(e) => setData(e.target.value)} />
          <label style={{ marginTop: 10 }}>Texto</label>
          <textarea rows={3} value={texto} onChange={(e) => setTexto(e.target.value)}
            placeholder="Conte aos doadores como as doações estão sendo utilizadas" />
          <label style={{ marginTop: 10 }}>Anexar imagem (opcional)</label>
          <input type="file" accept="image/*" onChange={aoSelecionarImagem} />
          {imagemUrl && <img src={imagemUrl} alt="Prévia do anexo" className="image-field-preview" />}
          <div style={{ display: 'flex', gap: 8, marginTop: 10 }}>
            <button className="btn btn-fill btn-sm" disabled={enviando} onClick={enviar}>Publicar atualização</button>
            <button className="btn btn-line btn-sm" disabled={enviando} onClick={() => { setMostrarForm(false); setErro(''); setImagemUrl(''); }}>Cancelar</button>
          </div>
        </div>
      )}

      {fotoAmpliada && (
        <div className="image-lightbox" onClick={() => setFotoAmpliada(null)}>
          <div className="image-lightbox-inner" onClick={(e) => e.stopPropagation()}>
            <button type="button" className="image-lightbox-close" aria-label="Fechar" onClick={() => setFotoAmpliada(null)}>✕</button>
            <img src={fotoAmpliada.imagemUrl} alt="Anexo da atualização" />
          </div>
        </div>
      )}
    </div>
  );
}
