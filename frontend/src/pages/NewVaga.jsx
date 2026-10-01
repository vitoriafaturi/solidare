import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Header from '../components/Header';
import Footer from '../components/Footer';
import ConfirmPopup from '../components/ConfirmPopup';
import { criarVaga } from '../api/voluntariadoApi';
import { arquivoParaImagemRedimensionada } from '../utils/image';
import { dataHoraLocalIso, dataLocalIso } from '../utils/format';
import { mascaraCep, mascaraInteiro, mascaraUf } from '../utils/mascaras';

const CATEGORIAS = ['Educação', 'Saúde', 'Meio ambiente', 'Eventos'];

function ImageIcon() {
  return (
    <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect x="3" y="3" width="18" height="18" rx="3" />
      <circle cx="8.5" cy="8.5" r="1.5" />
      <path d="M21 15l-5-5L5 21" />
    </svg>
  );
}

function InfoIcon() {
  return (
    <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="10" />
      <path d="M12 16v-4" />
      <path d="M12 8h.01" />
    </svg>
  );
}

function UsersIcon() {
  return (
    <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
      <circle cx="9" cy="7" r="4" />
      <path d="M22 21v-2a4 4 0 0 0-3-3.87" />
      <path d="M16 3.13a4 4 0 0 1 0 7.75" />
    </svg>
  );
}

function ClockIcon() {
  return (
    <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="10" />
      <polyline points="12 6 12 12 16 14" />
    </svg>
  );
}

function MapPinIcon() {
  return (
    <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z" />
      <circle cx="12" cy="10" r="3" />
    </svg>
  );
}

function InfoTip({ texto }) {
  return (
    <span className="info-tip" tabIndex={0}>
      <span className="info-tip-icon" aria-hidden="true">i</span>
      <span className="info-tip-bubble" role="tooltip">{texto}</span>
    </span>
  );
}

function SecaoTitulo({ icon, children, info }) {
  return (
    <div className="form-section-title">
      <span className="form-section-icon">{icon}</span>
      <h3>{children}</h3>
      {info && <InfoTip texto={info} />}
    </div>
  );
}

function DropzoneImagens({ imagens, onAdicionar, onRemover, erro }) {
  const [arrastando, setArrastando] = useState(false);

  async function processarArquivos(arquivos) {
    for (const arquivo of Array.from(arquivos)) {
      try {
        const dataUrl = await arquivoParaImagemRedimensionada(arquivo);
        onAdicionar(dataUrl);
      } catch (e) {
        erro(e.message);
      }
    }
  }

  return (
    <div className="field">
      <label>Imagens do local</label>
      <label
        className={`dropzone${arrastando ? ' drag' : ''}`}
        onDragOver={(e) => { e.preventDefault(); setArrastando(true); }}
        onDragLeave={() => setArrastando(false)}
        onDrop={(e) => {
          e.preventDefault();
          setArrastando(false);
          if (e.dataTransfer.files?.length) processarArquivos(e.dataTransfer.files);
        }}
      >
        <span className="dropzone-icon"><ImageIcon /></span>
        <p>
          Arraste imagens do local do voluntariado para enviar<br />
          ou <span className="browse">busque os arquivos</span>
        </p>
        <input
          type="file"
          accept="image/*"
          multiple
          onChange={(e) => { if (e.target.files?.length) processarArquivos(e.target.files); e.target.value = ''; }}
        />
      </label>
      {imagens.length > 0 && (
        <div className="upload-thumb-grid">
          {imagens.map((url, i) => (
            <div key={i} className="upload-thumb">
              <img src={url} alt={`Local ${i + 1}`} />
              <button type="button" aria-label="Remover imagem" onClick={() => onRemover(i)}>✕</button>
            </div>
          ))}
        </div>
      )}
     
    </div>
  );
}

function adicionarDias(dataHoraStr, dias) {
  if (!dataHoraStr) return undefined;
  const [dataParte, horaParte] = dataHoraStr.split('T');
  const [ano, mes, dia] = dataParte.split('-').map(Number);
  const data = new Date(ano, mes - 1, dia);
  data.setDate(data.getDate() + dias);
  const pad = (n) => String(n).padStart(2, '0');
  return `${data.getFullYear()}-${pad(data.getMonth() + 1)}-${pad(data.getDate())}T${horaParte}`;
}

export default function NewVaga() {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    titulo: '', categoria: CATEGORIAS[0], totalVagas: '10', inscricoesAte: '',
    periodoInicio: '', periodoFim: '',
    cep: '', rua: '', numero: '', complemento: '', bairro: '', cidade: '', estado: '',
    requisitos: '', descricao: '',
  });
  const [imagens, setImagens] = useState([]);
  const [erro, setErro] = useState('');
  const [enviando, setEnviando] = useState(false);
  const [buscandoCep, setBuscandoCep] = useState(false);
  const [popup, setPopup] = useState(null);

  function atualizarCampo(campo, valor) {
    setForm((atual) => ({ ...atual, [campo]: valor }));
  }

  async function atualizarCep(valor) {
    const digitos = valor.replace(/\D/g, '').slice(0, 8);
    atualizarCampo('cep', mascaraCep(valor));

    if (digitos.length !== 8) return;

    setBuscandoCep(true);
    try {
      const resposta = await fetch(`https://brasilapi.com.br/api/cep/v1/${digitos}`);
      if (!resposta.ok) throw new Error('CEP nao encontrado');
      const dados = await resposta.json();
      setForm((atual) => ({
        ...atual,
        rua: dados.street || atual.rua,
        bairro: dados.neighborhood || atual.bairro,
        cidade: dados.city || atual.cidade,
        estado: dados.state || atual.estado,
      }));
    } catch {
      setErro('CEP não encontrado. Preencha o endereço manualmente.');
    } finally {
      setBuscandoCep(false);
    }
  }

  async function aoCriar(evento) {
    evento.preventDefault();
    if (!form.periodoInicio || !form.periodoFim) {
      setPopup({ tipo: 'erro', mensagem: 'Informe o período em que a vaga estará disponível.' });
      return;
    }
    if (new Date(form.periodoInicio) <= new Date()) {
      setPopup({ tipo: 'erro', mensagem: 'O início do período deve ser uma data futura.' });
      return;
    }
    if (new Date(form.periodoFim) <= new Date(form.periodoInicio)) {
      setPopup({ tipo: 'erro', mensagem: 'O fim do período deve ser depois do início.' });
      return;
    }
    const dias = (new Date(form.periodoFim) - new Date(form.periodoInicio)) / (1000 * 60 * 60 * 24);
    if (dias > 7) {
      setPopup({ tipo: 'erro', mensagem: 'O período da vaga deve ser de no máximo 7 dias. Ex.: do dia 15 ao dia 17.' });
      return;
    }
    if (form.inscricoesAte && form.inscricoesAte < dataLocalIso()) {
      setPopup({ tipo: 'erro', mensagem: 'A data limite de inscrições não pode estar no passado.' });
      return;
    }
    if (form.inscricoesAte && form.inscricoesAte > form.periodoFim.slice(0, 10)) {
      setPopup({ tipo: 'erro', mensagem: 'A data limite de inscrições não pode ser posterior ao fim do voluntariado.' });
      return;
    }
    const totalVagas = Number(form.totalVagas);
    if (form.totalVagas && (!Number.isInteger(totalVagas) || totalVagas < 1 || totalVagas > 1000)) {
      setPopup({ tipo: 'erro', mensagem: 'Informe entre 1 e 1000 vagas.' });
      return;
    }
    if (imagens.length === 0) {
      setPopup({ tipo: 'erro', mensagem: 'Adicione ao menos uma imagem do local.' });
      return;
    }
    if (!form.requisitos.trim()) {
      setPopup({ tipo: 'erro', mensagem: 'Informe os requisitos para participar.' });
      return;
    }
    setEnviando(true);
    try {
      await criarVaga({
        ...form,
        totalVagas: form.totalVagas ? Number(form.totalVagas) : null,
        inscricoesAte: form.inscricoesAte || null,
        imagens,
      });
      setPopup({ tipo: 'sucesso', mensagem: 'Vaga publicada com sucesso!' });
    } catch (e) {
      setPopup({ tipo: 'erro', mensagem: e.message });
    } finally {
      setEnviando(false);
    }
  }

  function aoFecharPopup() {
    const eraSucesso = popup?.tipo === 'sucesso';
    setPopup(null);
    if (eraSucesso) navigate('/voluntariado');
  }

  const agora = dataHoraLocalIso();
  const maxPeriodoFim = adicionarDias(form.periodoInicio, 7);

  return (
    <div>
      <Header active="voluntariado" />
      <div className="section" style={{ paddingBottom: 60 }}>
        <div className="section-head" style={{ maxWidth: 1080, margin: '0 auto 22px' }}>
          <h2>Nova vaga de voluntariado</h2>
        </div>

        {erro && <div className="alert alert-error" style={{ maxWidth: 1080, margin: '0 auto 16px' }}>{erro}</div>}

        <form onSubmit={aoCriar}>
          <div style={{ display: 'grid', gridTemplateColumns: '1.7fr 1fr', gap: 24, maxWidth: 1080, margin: '0 auto', alignItems: 'stretch' }}>
            <div className="card" style={{ padding: 28 }}>
              <SecaoTitulo icon={<InfoIcon />}>Sobre a vaga</SecaoTitulo>
              <div className="field" style={{ marginBottom: 0 }}>
                <label>Título</label>
                <input required value={form.titulo} onChange={(e) => atualizarCampo('titulo', e.target.value)}
                  placeholder="Ex.: Apoio em oficina de leitura para crianças" />
              </div>

              <hr className="form-divider" />

              <SecaoTitulo icon={<UsersIcon />}>Vagas e inscrições</SecaoTitulo>
              <div className="field-row" style={{ gridTemplateColumns: '1fr 1fr 1fr' }}>
                <div className="field">
                  <label>Categoria</label>
                  <select value={form.categoria} onChange={(e) => atualizarCampo('categoria', e.target.value)}>
                    {CATEGORIAS.map((c) => <option key={c} value={c}>{c}</option>)}
                  </select>
                </div>
                <div className="field">
                  <label>Vagas necessárias</label>
                  <input inputMode="numeric" placeholder="Ex.: 5" value={form.totalVagas}
                    onChange={(e) => atualizarCampo('totalVagas', mascaraInteiro(e.target.value, 4))} />
                </div>
                <div className="field">
                  <label>Inscrições até</label>
                  <input type="date" value={form.inscricoesAte}
                    min={dataLocalIso()}
                    max={form.periodoFim ? form.periodoFim.slice(0, 10) : undefined}
                    onChange={(e) => atualizarCampo('inscricoesAte', e.target.value)} />
                </div>
              </div>

              <hr className="form-divider" />

              <SecaoTitulo
                icon={<ClockIcon />}
                info="Informe uma data e horário específicos para a vaga, com no máximo 7 dias de duração (ex.: do dia 15 ao dia 17). O voluntário escolherá o horário exato de participação dentro desse período."
              >
                Data e horário
              </SecaoTitulo>
              <div className="field-row" style={{ gridTemplateColumns: '1fr 1fr' }}>
                <div className="field">
                  <label>Data — início</label>
                  <input
                    required
                    type="datetime-local"
                    value={form.periodoInicio}
                    min={agora}
                    onChange={(e) => atualizarCampo('periodoInicio', e.target.value)}
                  />
                </div>
                <div className="field">
                  <label>Data — fim</label>
                  <input
                    required
                    type="datetime-local"
                    value={form.periodoFim}
                    min={form.periodoInicio || agora}
                    max={maxPeriodoFim}
                    onChange={(e) => atualizarCampo('periodoFim', e.target.value)}
                  />
                  <span className="field-hint" style={{ textAlign: 'right' }}>Máximo de 7 dias após o início</span>
                </div>
              </div>

              <hr className="form-divider" />

              <SecaoTitulo icon={<MapPinIcon />}>Localização</SecaoTitulo>
              <div className="field-row" style={{ gridTemplateColumns: '140px 1fr 90px 1fr' }}>
                <div className="field">
                  <label>CEP {buscandoCep && <span className="muted">(buscando...)</span>}</label>
                  <input value={form.cep} onChange={(e) => atualizarCep(e.target.value)} placeholder="00000-000" inputMode="numeric" />
                </div>
                <div className="field">
                  <label>Rua</label>
                  <input value={form.rua} onChange={(e) => atualizarCampo('rua', e.target.value)} placeholder="Rua, avenida..." />
                </div>
                <div className="field">
                  <label>Número</label>
                  <input value={form.numero} onChange={(e) => atualizarCampo('numero', e.target.value)} placeholder="Nº" />
                </div>
                <div className="field">
                  <label>Complemento</label>
                  <input value={form.complemento} onChange={(e) => atualizarCampo('complemento', e.target.value)} placeholder="Opcional" />
                </div>
              </div>
              <div className="field-row" style={{ gridTemplateColumns: '1fr 1fr 90px' }}>
                <div className="field">
                  <label>Bairro</label>
                  <input value={form.bairro} onChange={(e) => atualizarCampo('bairro', e.target.value)} placeholder="Bairro" />
                </div>
                <div className="field">
                  <label>Cidade</label>
                  <input value={form.cidade} onChange={(e) => atualizarCampo('cidade', e.target.value)} placeholder="Cidade" />
                </div>
                <div className="field">
                  <label>Estado</label>
                  <input value={form.estado} onChange={(e) => atualizarCampo('estado', mascaraUf(e.target.value))} placeholder="UF" maxLength={2} />
                </div>
              </div>
            </div>

            <div className="card" style={{ padding: 28, display: 'flex', flexDirection: 'column' }}>
              <SecaoTitulo icon={<ImageIcon />}>Fotos e detalhes</SecaoTitulo>
              <DropzoneImagens
                imagens={imagens}
                onAdicionar={(url) => setImagens((atual) => [...atual, url])}
                onRemover={(i) => setImagens((atual) => atual.filter((_, idx) => idx !== i))}
                erro={(mensagem) => setPopup({ tipo: 'erro', mensagem })}
              />
              <div className="field">
                <label>Requisitos</label>
                <input required placeholder="Ex.: idade mínima 18 anos" value={form.requisitos}
                  onChange={(e) => atualizarCampo('requisitos', e.target.value)} />
              </div>
              <div className="field" style={{ marginBottom: 0, flex: 1, display: 'flex', flexDirection: 'column' }}>
                <label>Detalhes das funções a serem realizadas</label>
                <textarea required style={{ resize: 'none', flex: 1, minHeight: 120 }} placeholder="Conte mais sobre a atividade e como o voluntário pode ajudar."
                  value={form.descricao} onChange={(e) => atualizarCampo('descricao', e.target.value)} />
              </div>
            </div>
          </div>

          <div style={{ display: 'flex', gap: 10, marginTop: 20, maxWidth: 1080, margin: '20px auto 0' }}>
            <button className="btn btn-fill" type="submit" disabled={enviando}>
              {enviando ? 'Publicando...' : 'Publicar vaga'}
            </button>
            <Link className="btn btn-line" to="/voluntariado">Cancelar</Link>
          </div>
        </form>
      </div>
      <Footer />
      {popup && <ConfirmPopup tipo={popup.tipo} mensagem={popup.mensagem} onClose={aoFecharPopup} />}
    </div>
  );
}
