import { useRef, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { arquivoParaImagemRedimensionada } from '../utils/image';
import { dataLocalIso } from '../utils/format';
import { mascaraCelular, mascaraCep, mascaraUf } from '../utils/mascaras';
import ConfirmPopup from './ConfirmPopup';

const PERGUNTAS_SEGURANCA = [
  'Qual era o nome do seu primeiro animal de estimação?',
  'Qual é o nome de solteira da sua mãe?',
  'Em que cidade você nasceu?',
  'Qual era o nome da sua primeira escola?',
  'Qual é o nome do seu melhor amigo de infância?',
  'Qual era o modelo do seu primeiro carro?',
  'Qual é o seu filme favorito?',
  'Qual é o nome da rua onde você cresceu?',
];

function CardTitulo({ children }) {
  return (
    <h3 className="card-titulo">
      {children}
    </h3>
  );
}

export default function DadosCadastroAba({ nomeLabel, documentoLabel, documentoValor, isInstituicao }) {
  const { usuario, atualizarEndereco, atualizarSenha, atualizarPerguntaSeguranca } = useAuth();

  const [endereco, setEndereco] = useState({
    cep: usuario.cep || '', endereco: usuario.endereco || '', bairro: usuario.bairro || '',
    numero: usuario.numero || '', complemento: usuario.complemento || '',
    cidade: usuario.cidade || '', estado: usuario.estado || '',
  });
  const [salvandoEndereco, setSalvandoEndereco] = useState(false);
  const [popupEndereco, setPopupEndereco] = useState(null);
  const [buscandoCep, setBuscandoCep] = useState(false);

  const [senhaAtual, setSenhaAtual] = useState('');
  const [senha, setSenha] = useState('');
  const [confirmacaoSenha, setConfirmacaoSenha] = useState('');
  const [salvandoSenha, setSalvandoSenha] = useState(false);
  const [popupSenha, setPopupSenha] = useState(null);
  const [pergunta, setPergunta] = useState(usuario.perguntaSeguranca || '');
  const [resposta, setResposta] = useState('');
  const [salvandoPergunta, setSalvandoPergunta] = useState(false);

  // Ao completar o CEP, preenche rua, bairro, cidade e estado pela BrasilAPI (numero e complemento continuam manuais).
  async function aoAlterarCep(valor) {
    const cep = mascaraCep(valor);
    atualizarCampoEndereco('cep', cep);
    const digitos = cep.replace(/\D/g, '');
    if (digitos.length !== 8) return;

    setBuscandoCep(true);
    try {
      const resposta = await fetch(`https://brasilapi.com.br/api/cep/v1/${digitos}`);
      if (!resposta.ok) throw new Error('CEP nao encontrado');
      const dados = await resposta.json();
      setEndereco((atual) => atual.cep.replace(/\D/g, '') !== digitos ? atual : {
        ...atual,
        endereco: dados.street || atual.endereco,
        bairro: dados.neighborhood || atual.bairro,
        cidade: dados.city || atual.cidade,
        estado: dados.state || atual.estado,
      });
    } catch {
      setPopupEndereco({ tipo: 'erro', mensagem: 'CEP não encontrado. Preencha o endereço manualmente.' });
    } finally {
      setBuscandoCep(false);
    }
  }

  async function aoSalvarPergunta() {
    if (!senhaAtual) {
      setPopupSenha({ tipo: 'erro', mensagem: 'Informe a senha atual para salvar a pergunta de segurança.' });
      return;
    }
    if (!pergunta || !resposta.trim()) {
      setPopupSenha({ tipo: 'erro', mensagem: 'Escolha uma pergunta e preencha a resposta.' });
      return;
    }
    setSalvandoPergunta(true);
    try {
      await atualizarPerguntaSeguranca({ senhaAtual, pergunta, resposta });
      setPopupSenha({ tipo: 'sucesso', mensagem: 'Pergunta de segurança atualizada com sucesso.' });
      setSenhaAtual('');
      setResposta('');
    } catch (e) {
      setPopupSenha({ tipo: 'erro', mensagem: e.message });
    } finally {
      setSalvandoPergunta(false);
    }
  }

  function atualizarCampoEndereco(campo, valor) {
    setEndereco((atual) => ({ ...atual, [campo]: valor }));
  }

  async function aoSalvarEndereco(evento) {
    evento.preventDefault();
    setSalvandoEndereco(true);
    try {
      await atualizarEndereco(endereco);
      setPopupEndereco({ tipo: 'sucesso', mensagem: 'Endereço atualizado com sucesso.' });
    } catch (e) {
      setPopupEndereco({ tipo: 'erro', mensagem: e.message });
    } finally {
      setSalvandoEndereco(false);
    }
  }

  async function aoSalvarSenha(evento) {
    evento.preventDefault();
    if (!senhaAtual) {
      setPopupSenha({ tipo: 'erro', mensagem: 'Informe a senha atual.' });
      return;
    }
    if (senha.length < 8) {
      setPopupSenha({ tipo: 'erro', mensagem: 'A senha deve ter ao menos 8 caracteres.' });
      return;
    }
    if (senha !== confirmacaoSenha) {
      setPopupSenha({ tipo: 'erro', mensagem: 'As senhas não coincidem.' });
      return;
    }
    setSalvandoSenha(true);
    try {
      await atualizarSenha({ senhaAtual, senha, confirmacaoSenha });
      setPopupSenha({ tipo: 'sucesso', mensagem: 'Senha atualizada com sucesso.' });
      setSenhaAtual('');
      setSenha('');
      setConfirmacaoSenha('');
    } catch (e) {
      setPopupSenha({ tipo: 'erro', mensagem: e.message });
    } finally {
      setSalvandoSenha(false);
    }
  }

  const enderecoForm = (
    <form className="card dados-card endereco-card" style={{ padding: 22 }} onSubmit={aoSalvarEndereco}>
      <CardTitulo>Endereço</CardTitulo>
      {popupEndereco && (
        <ConfirmPopup tipo={popupEndereco.tipo} mensagem={popupEndereco.mensagem} onClose={() => setPopupEndereco(null)} />
      )}
      <div className="field-row">
        <div className="field">
          <label>CEP</label>
          <input value={endereco.cep} onChange={(e) => aoAlterarCep(e.target.value)} placeholder="00000-000" inputMode="numeric" />
          {buscandoCep && <span className="field-hint">Buscando endereço...</span>}
        </div>
        <div className="field">
          <label>Endereço</label>
          <input value={endereco.endereco} onChange={(e) => atualizarCampoEndereco('endereco', e.target.value)} placeholder="Rua, avenida..." />
        </div>
      </div>
      <div className="field-row field-row-3">
        <div className="field">
          <label>Bairro</label>
          <input value={endereco.bairro} onChange={(e) => atualizarCampoEndereco('bairro', e.target.value)} placeholder="Seu bairro" />
        </div>
        <div className="field">
          <label>Número</label>
          <input value={endereco.numero} onChange={(e) => atualizarCampoEndereco('numero', e.target.value)} placeholder="Nº" />
        </div>
        <div className="field">
          <label>Complemento</label>
          <input value={endereco.complemento} onChange={(e) => atualizarCampoEndereco('complemento', e.target.value)} placeholder="Apto, bloco..." />
        </div>
      </div>
      <div className="field-row field-row-city">
        <div className="field">
          <label>Cidade</label>
          <input value={endereco.cidade} onChange={(e) => atualizarCampoEndereco('cidade', e.target.value)} placeholder="Sua cidade" />
        </div>
        <div className="field">
          <label>Estado</label>
          <input value={endereco.estado} onChange={(e) => atualizarCampoEndereco('estado', mascaraUf(e.target.value))} placeholder="UF" maxLength={2} />
        </div>
      </div>
      <button className="btn btn-blush btn-sm" type="submit" disabled={salvandoEndereco}>
        {salvandoEndereco ? 'Salvando...' : 'Salvar endereço'}
      </button>
    </form>
  );

  const senhaForm = (
    <form className="card dados-card" style={{ padding: 22 }} onSubmit={aoSalvarSenha}>
      <CardTitulo>Alterar senha</CardTitulo>
      {popupSenha && (
        <ConfirmPopup tipo={popupSenha.tipo} mensagem={popupSenha.mensagem} onClose={() => setPopupSenha(null)} />
      )}
      <div className="field-row senha-row">
        <div className="field">
          <label>Senha atual</label>
          <input type="password" value={senhaAtual} onChange={(e) => setSenhaAtual(e.target.value)} placeholder="Sua senha atual" autoComplete="current-password" />
        </div>
        <div className="field">
          <label>Nova senha</label>
          <input type="password" value={senha} onChange={(e) => setSenha(e.target.value)} placeholder="Mínimo 8 caracteres" autoComplete="new-password" />
        </div>
        <div className="field">
          <label>Confirmação de senha</label>
          <input type="password" value={confirmacaoSenha} onChange={(e) => setConfirmacaoSenha(e.target.value)} placeholder="Repita a senha" autoComplete="new-password" />
        </div>
      </div>
      <div className="field-row pergunta-row">
        <div className="field">
          <label>Pergunta de segurança (recuperação de senha)</label>
          <select value={pergunta} onChange={(e) => setPergunta(e.target.value)}>
            <option value="">Selecione uma pergunta</option>
            {PERGUNTAS_SEGURANCA.map((p) => <option key={p} value={p}>{p}</option>)}
          </select>
        </div>
        <div className="field">
          <label>Resposta</label>
          <input type="text" value={resposta} onChange={(e) => setResposta(e.target.value)} placeholder={usuario.perguntaSeguranca ? 'Informe para redefinir a resposta' : 'Sua resposta'} maxLength={100} autoComplete="off" />
        </div>
      </div>
      <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
        <button className="btn btn-blush btn-sm" type="submit" disabled={salvandoSenha}>
          {salvandoSenha ? 'Salvando...' : 'Alterar senha'}
        </button>
        <button className="btn btn-line btn-sm" type="button" disabled={salvandoPergunta} onClick={aoSalvarPergunta}>
          {salvandoPergunta ? 'Salvando...' : 'Salvar pergunta de segurança'}
        </button>
      </div>
    </form>
  );

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      {isInstituicao ? (
        // Coluna esquerda: dados de cadastro e endereço. Coluna direita: sobre a instituição, com a altura
        // do conjunto (termina alinhado ao card de endereço). A senha fica na linha de baixo.
        <>
          <div className="dados-grid">
            <div className="dados-col">
              <DadosCadastroCard
                nomeLabel={nomeLabel}
                documentoLabel={documentoLabel}
                documentoValor={documentoValor}
                isInstituicao={isInstituicao}
              />
              {enderecoForm}
            </div>
            <SobreInstituicaoCard />
          </div>
          {senhaForm}
        </>
      ) : (
        <>
          <div className="dados-grid">
            <DadosCadastroCard
              nomeLabel={nomeLabel}
              documentoLabel={documentoLabel}
              documentoValor={documentoValor}
              isInstituicao={isInstituicao}
            />
            {enderecoForm}
          </div>
          {senhaForm}
        </>
      )}
    </div>
  );
}

// Nome e documentos ficam bloqueados; somente celular e e-mail podem ser alterados.
function DadosCadastroCard({ nomeLabel, documentoLabel, documentoValor, isInstituicao }) {
  const { usuario, atualizarContato } = useAuth();
  const [celular, setCelular] = useState(mascaraCelular(usuario.celular || ''));
  const [email, setEmail] = useState(usuario.email || '');
  const [salvando, setSalvando] = useState(false);
  const [popup, setPopup] = useState(null);

  async function aoSalvar(evento) {
    evento.preventDefault();
    if (!email.trim()) {
      setPopup({ tipo: 'erro', mensagem: 'Informe o e-mail.' });
      return;
    }
    setSalvando(true);
    try {
      await atualizarContato({ celular: celular.trim(), email: email.trim() });
      setPopup({ tipo: 'sucesso', mensagem: 'Dados de cadastro atualizados com sucesso.' });
    } catch (e) {
      setPopup({ tipo: 'erro', mensagem: e.message });
    } finally {
      setSalvando(false);
    }
  }

  const campoCelular = (
    <div className="field">
      <label>Celular</label>
      <input value={celular} onChange={(e) => setCelular(mascaraCelular(e.target.value))} placeholder="(00) 00000-0000" inputMode="tel" maxLength={20} />
    </div>
  );
  const campoEmail = (
    <div className="field">
      <label>E-mail</label>
      <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="voce@email.com" maxLength={180} />
    </div>
  );

  return (
    <form className="card dados-card" style={{ padding: 22 }} onSubmit={aoSalvar}>
      <CardTitulo>Dados de cadastro</CardTitulo>
      {popup && <ConfirmPopup tipo={popup.tipo} mensagem={popup.mensagem} onClose={() => setPopup(null)} />}
      <div className="field"><label>{nomeLabel}</label><input value={usuario.nome} disabled /></div>
      {!isInstituicao && (
        <>
          <div className="field"><label>{documentoLabel}</label><input value={documentoValor || ''} disabled /></div>
          <div className="field-row">
            {campoEmail}
            {campoCelular}
          </div>
        </>
      )}
      {isInstituicao && (
        <div className="field"><label>{documentoLabel}</label><input value={documentoValor || ''} disabled /></div>
      )}
      {isInstituicao && (
        <>
          <div className="field-row field-row-cpf">
            <div className="field"><label>Nome do responsável</label><input value={usuario.responsavelNome || ''} disabled /></div>
            <div className="field"><label>CPF do responsável</label><input value={usuario.responsavelCpf || ''} disabled /></div>
          </div>
          {campoCelular}
          {campoEmail}
        </>
      )}
      <button className="btn btn-blush btn-sm" type="submit" disabled={salvando}>
        {salvando ? 'Salvando...' : 'Salvar contato'}
      </button>
    </form>
  );
}

const TAMANHO_MAXIMO_COLABORADORES = 1000;
const MAX_FOTOS = 10;

// Colaboradores ficam salvos em um unico texto separado por ";" (formato lido pela pagina publica da instituicao).
function listarColaboradores(valor) {
  return (valor || '').split(';').map((nome) => nome.trim()).filter(Boolean);
}

// Entrada em "chips": digita o nome, Enter adiciona, o x remove (Backspace com o campo vazio remove o ultimo).
function ColaboradoresInput({ valor, onChange }) {
  const [rascunho, setRascunho] = useState('');
  const nomes = listarColaboradores(valor);

  function adicionar() {
    const nome = rascunho.replace(/;/g, ' ').trim().slice(0, 100);
    if (!nome) return;
    const jaExiste = nomes.some((n) => n.toLowerCase() === nome.toLowerCase());
    const novos = jaExiste ? nomes : [...nomes, nome];
    if (novos.join(';').length <= TAMANHO_MAXIMO_COLABORADORES) onChange(novos.join(';'));
    setRascunho('');
  }

  function remover(indice) {
    onChange(nomes.filter((_, i) => i !== indice).join(';'));
  }

  function aoTeclar(evento) {
    if (evento.key === 'Enter' || evento.key === ';') {
      evento.preventDefault();
      adicionar();
    } else if (evento.key === 'Backspace' && !rascunho && nomes.length > 0) {
      remover(nomes.length - 1);
    }
  }

  return (
    <div className="chips-box">
      {nomes.map((nome, indice) => (
        <span key={`${nome}-${indice}`} className="chip-colab">
          {nome}
          <button type="button" aria-label={`Remover ${nome}`} onClick={() => remover(indice)}>×</button>
        </span>
      ))}
      <input
        value={rascunho}
        onChange={(e) => setRascunho(e.target.value)}
        onKeyDown={aoTeclar}
        onBlur={adicionar}
        placeholder="Digite um nome e tecle Enter"
        maxLength={100}
      />
    </div>
  );
}

function SobreInstituicaoCard() {
  const { usuario, atualizarInstituicao } = useAuth();

  const [dados, setDados] = useState({
    areaAtuacao: usuario.areaAtuacao || '',
    descricao: usuario.descricao || '',
    dataFundacao: usuario.dataFundacao || '',
    colaboradores: usuario.colaboradores || '',
    fotosComplementares: usuario.fotosComplementares || [],
    instagram: usuario.instagram || '',
    facebook: usuario.facebook || '',
  });
  const [salvando, setSalvando] = useState(false);
  const [popup, setPopup] = useState(null);
  const inputFotosRef = useRef(null);

  function atualizarCampo(campo, valor) {
    setDados((atual) => ({ ...atual, [campo]: valor }));
  }

  // Redes sociais aceitam somente o usuário: link colado é recusado e caracteres inválidos (espaços etc.) são removidos.
  function atualizarRede(campo, valor, invalidos) {
    if (/[/:]/.test(valor)) {
      setPopup({ tipo: 'erro', mensagem: 'Digite apenas o usuário da rede social, sem o link.' });
      return;
    }
    atualizarCampo(campo, valor.replace(invalidos, ''));
  }

  async function aoSelecionarFotos(evento) {
    let arquivos = Array.from(evento.target.files || []);
    evento.target.value = '';
    if (arquivos.length === 0) return;
    const vagas = MAX_FOTOS - dados.fotosComplementares.length;
    if (arquivos.length > vagas) {
      setPopup({ tipo: 'erro', mensagem: `Você pode ter no máximo ${MAX_FOTOS} fotos.` });
      arquivos = arquivos.slice(0, Math.max(0, vagas));
      if (arquivos.length === 0) return;
    }
    try {
      const novasImagens = await Promise.all(
        arquivos.map((arquivo) => arquivoParaImagemRedimensionada(arquivo, { dimensaoMaxima: 900 }))
      );
      setDados((atual) => ({ ...atual, fotosComplementares: [...atual.fotosComplementares, ...novasImagens] }));
    } catch {
      // seleção inválida: mantém as fotos atuais
    }
  }

  function removerFoto(indice) {
    setDados((atual) => ({
      ...atual,
      fotosComplementares: atual.fotosComplementares.filter((_, i) => i !== indice),
    }));
  }

  async function aoSalvar(evento) {
    evento.preventDefault();
    if (dados.dataFundacao && dados.dataFundacao > dataLocalIso()) {
      setPopup({ tipo: 'erro', mensagem: 'A data de início não pode ser futura.' });
      return;
    }
    setSalvando(true);
    try {
      await atualizarInstituicao({ ...dados, dataFundacao: dados.dataFundacao || null });
      setPopup({ tipo: 'sucesso', mensagem: 'Dados da instituição atualizados com sucesso.' });
    } catch (e) {
      setPopup({ tipo: 'erro', mensagem: e.message });
    } finally {
      setSalvando(false);
    }
  }

  return (
    <form className="card dados-card sobre-card" style={{ padding: 22 }} onSubmit={aoSalvar}>
      <CardTitulo>Sobre a instituição</CardTitulo>
      {popup && <ConfirmPopup tipo={popup.tipo} mensagem={popup.mensagem} onClose={() => setPopup(null)} />}
      <div className="field">
        <label>Área de atuação</label>
        <input
          value={dados.areaAtuacao}
          onChange={(e) => atualizarCampo('areaAtuacao', e.target.value)}
          placeholder="Resumo curto exibido no card da instituição"
          maxLength={150}
        />
      </div>
      <div className="field">
        <label>Sobre a instituição</label>
        <textarea
          rows={9}
          className="sobre-textarea"
          value={dados.descricao}
          onChange={(e) => atualizarCampo('descricao', e.target.value)}
          placeholder="Conte a história e a missão da instituição"
          maxLength={2000}
        />
      </div>
      <div className="field" style={{ maxWidth: 260 }}>
        <label>Data de início</label>
        <input
          type="date"
          value={dados.dataFundacao}
          max={dataLocalIso()}
          onChange={(e) => atualizarCampo('dataFundacao', e.target.value)}
        />
      </div>
      <div className="field">
        <label>Colaboradores oficiais</label>
        <ColaboradoresInput valor={dados.colaboradores} onChange={(v) => atualizarCampo('colaboradores', v)} />
      </div>

      <div className="field-row">
        <div className="field">
          <label>Instagram</label>
          <input
            value={dados.instagram}
            onChange={(e) => atualizarRede('instagram', e.target.value, /[^A-Za-z0-9._@]/g)}
            placeholder="@usuario"
            maxLength={200}
          />
        </div>
        <div className="field">
          <label>Facebook</label>
          <input
            value={dados.facebook}
            onChange={(e) => atualizarRede('facebook', e.target.value, /[^A-Za-z0-9.@]/g)}
            placeholder="usuario"
            maxLength={200}
          />
        </div>
      </div>

      <div className="field fotos-field">
        <label>
          Fotos complementares
          <span className="fotos-contagem"> · {dados.fotosComplementares.length} {dados.fotosComplementares.length === 1 ? 'foto' : 'fotos'}</span>
        </label>
        <div className="fotos-grid">
          {dados.fotosComplementares.map((foto, indice) => (
            <div key={indice} className="foto-tile">
              <img src={foto} alt={`Foto complementar ${indice + 1}`} />
              <button type="button" className="foto-remover" onClick={() => removerFoto(indice)} aria-label="Remover foto">✕</button>
            </div>
          ))}
          {dados.fotosComplementares.length < MAX_FOTOS && (
            <button type="button" className="foto-adicionar" onClick={() => inputFotosRef.current?.click()}>
              <span className="foto-adicionar-mais">+</span>
              Adicionar
            </button>
          )}
        </div>
        <input ref={inputFotosRef} type="file" accept="image/*" multiple hidden onChange={aoSelecionarFotos} />
      </div>

      <button className="btn btn-blush btn-sm" type="submit" disabled={salvando}>
        {salvando ? 'Salvando...' : 'Salvar dados da instituição'}
      </button>
    </form>
  );
}
