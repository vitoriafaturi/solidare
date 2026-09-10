import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { arquivoParaImagemRedimensionada } from '../utils/image';

function CardTitulo({ numero, children }) {
  return (
    <h3 className="card-titulo">
      <span className="card-titulo-numero">{numero}</span>
      {children}
    </h3>
  );
}

export default function DadosCadastroAba({ nomeLabel, documentoLabel, documentoValor, isInstituicao }) {
  const { usuario, atualizarEndereco, atualizarSenha } = useAuth();

  const [endereco, setEndereco] = useState({
    cep: usuario.cep || '', endereco: usuario.endereco || '', bairro: usuario.bairro || '',
    numero: usuario.numero || '', complemento: usuario.complemento || '',
    cidade: usuario.cidade || '', estado: usuario.estado || '',
  });
  const [statusEndereco, setStatusEndereco] = useState('');
  const [salvandoEndereco, setSalvandoEndereco] = useState(false);

  const [senha, setSenha] = useState('');
  const [confirmacaoSenha, setConfirmacaoSenha] = useState('');
  const [statusSenha, setStatusSenha] = useState('');
  const [salvandoSenha, setSalvandoSenha] = useState(false);

  function atualizarCampoEndereco(campo, valor) {
    setEndereco((atual) => ({ ...atual, [campo]: valor }));
  }

  async function aoSalvarEndereco(evento) {
    evento.preventDefault();
    setStatusEndereco('');
    setSalvandoEndereco(true);
    try {
      await atualizarEndereco(endereco);
      setStatusEndereco('Endereço atualizado com sucesso.');
    } catch (e) {
      setStatusEndereco(e.message);
    } finally {
      setSalvandoEndereco(false);
    }
  }

  async function aoSalvarSenha(evento) {
    evento.preventDefault();
    setStatusSenha('');
    if (senha.length < 8) {
      setStatusSenha('A senha deve ter ao menos 8 caracteres.');
      return;
    }
    if (senha !== confirmacaoSenha) {
      setStatusSenha('As senhas não coincidem.');
      return;
    }
    setSalvandoSenha(true);
    try {
      await atualizarSenha({ senha, confirmacaoSenha });
      setStatusSenha('Senha atualizada com sucesso.');
      setSenha('');
      setConfirmacaoSenha('');
    } catch (e) {
      setStatusSenha(e.message);
    } finally {
      setSalvandoSenha(false);
    }
  }

  const enderecoForm = (
    <form className="card dados-card" style={{ padding: 22 }} onSubmit={aoSalvarEndereco}>
      <CardTitulo numero={isInstituicao ? 3 : 2}>Endereço</CardTitulo>
      {statusEndereco && (
        <div className={`alert ${statusEndereco.includes('sucesso') ? 'alert-success' : 'alert-error'}`}>{statusEndereco}</div>
      )}
      <div className="field-row">
        <div className="field">
          <label>CEP</label>
          <input value={endereco.cep} onChange={(e) => atualizarCampoEndereco('cep', e.target.value)} placeholder="00000-000" />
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
          <input value={endereco.estado} onChange={(e) => atualizarCampoEndereco('estado', e.target.value)} placeholder="UF" maxLength={2} />
        </div>
      </div>
      <button className="btn btn-blush btn-sm" type="submit" disabled={salvandoEndereco}>
        {salvandoEndereco ? 'Salvando...' : 'Salvar endereço'}
      </button>
    </form>
  );

  const senhaForm = (
    <form className="card dados-card" style={{ padding: 22 }} onSubmit={aoSalvarSenha}>
      <CardTitulo numero={isInstituicao ? 4 : 3}>Alterar senha</CardTitulo>
      {statusSenha && (
        <div className={`alert ${statusSenha.includes('sucesso') ? 'alert-success' : 'alert-error'}`}>{statusSenha}</div>
      )}
      <div className="field-row">
        <div className="field">
          <label>Nova senha</label>
          <input type="password" value={senha} onChange={(e) => setSenha(e.target.value)} placeholder="Mínimo 8 caracteres" />
        </div>
        <div className="field">
          <label>Confirmação de senha</label>
          <input type="password" value={confirmacaoSenha} onChange={(e) => setConfirmacaoSenha(e.target.value)} placeholder="Repita a senha" />
        </div>
      </div>
      <button className="btn btn-blush btn-sm" type="submit" disabled={salvandoSenha}>
        {salvandoSenha ? 'Salvando...' : 'Alterar senha'}
      </button>
    </form>
  );

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      <div className="dados-grid">
        <div className="card dados-card" style={{ padding: 22 }}>
          <CardTitulo numero={1}>Dados de cadastro</CardTitulo>
          <div className="field"><label>{nomeLabel}</label><input value={usuario.nome} disabled /></div>
          {!isInstituicao && <div className="field"><label>E-mail</label><input value={usuario.email} disabled /></div>}
          <div className="field"><label>{documentoLabel}</label><input value={documentoValor || ''} disabled /></div>
          {isInstituicao && (
            <>
              <div className="field-row field-row-cpf">
                <div className="field"><label>Nome do responsável</label><input value={usuario.responsavelNome || ''} disabled /></div>
                <div className="field"><label>CPF do responsável</label><input value={usuario.responsavelCpf || ''} disabled /></div>
              </div>
              <div className="field"><label>E-mail</label><input value={usuario.email} disabled /></div>
            </>
          )}
        </div>

        {isInstituicao ? <SobreInstituicaoCard numero={2} /> : enderecoForm}
      </div>

      {isInstituicao ? (
        <div className="dados-grid">
          {enderecoForm}
          {senhaForm}
        </div>
      ) : (
        <div className="dados-grid">
          {senhaForm}
        </div>
      )}
    </div>
  );
}

function SobreInstituicaoCard({ numero }) {
  const { usuario, atualizarInstituicao } = useAuth();

  const [dados, setDados] = useState({
    areaAtuacao: usuario.areaAtuacao || '',
    descricao: usuario.descricao || '',
    dataFundacao: usuario.dataFundacao || '',
    colaboradores: usuario.colaboradores || '',
    fotoCapaUrl: usuario.fotoCapaUrl || '',
  });
  const [status, setStatus] = useState('');
  const [salvando, setSalvando] = useState(false);

  function atualizarCampo(campo, valor) {
    setDados((atual) => ({ ...atual, [campo]: valor }));
  }

  async function aoSelecionarFoto(evento) {
    const arquivo = evento.target.files?.[0];
    if (!arquivo) return;
    try {
      const dataUrl = await arquivoParaImagemRedimensionada(arquivo, { dimensaoMaxima: 900 });
      atualizarCampo('fotoCapaUrl', dataUrl);
    } catch {
      // seleção inválida: mantém a foto atual
    }
  }

  async function aoSalvar(evento) {
    evento.preventDefault();
    setStatus('');
    setSalvando(true);
    try {
      await atualizarInstituicao(dados);
      setStatus('Dados da instituição atualizados com sucesso.');
    } catch (e) {
      setStatus(e.message);
    } finally {
      setSalvando(false);
    }
  }

  return (
    <form className="card dados-card" style={{ padding: 22 }} onSubmit={aoSalvar}>
      <CardTitulo numero={numero}>Sobre a instituição</CardTitulo>
      {status && (
        <div className={`alert ${status.includes('sucesso') ? 'alert-success' : 'alert-error'}`}>{status}</div>
      )}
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
          rows={3}
          value={dados.descricao}
          onChange={(e) => atualizarCampo('descricao', e.target.value)}
          placeholder="Conte a história e a missão da instituição"
        />
      </div>
      <div className="field-row">
        <div className="field">
          <label>Data de início</label>
          <input
            type="date"
            value={dados.dataFundacao}
            onChange={(e) => atualizarCampo('dataFundacao', e.target.value)}
          />
        </div>
        <div className="field">
          <label>Foto da instituição</label>
          <input type="file" accept="image/*" onChange={aoSelecionarFoto} />
        </div>
      </div>
      {dados.fotoCapaUrl && (
        <img
          src={dados.fotoCapaUrl}
          alt="Prévia da foto da instituição"
          style={{ width: '100%', maxHeight: 140, objectFit: 'cover', borderRadius: 12, marginBottom: 16 }}
        />
      )}
      <div className="field">
        <label>Colaboradores oficiais</label>
        <textarea
          rows={2}
          value={dados.colaboradores}
          onChange={(e) => atualizarCampo('colaboradores', e.target.value)}
          placeholder="Nomes dos colaboradores oficiais, separados por vírgula"
        />
      </div>
      <button className="btn btn-blush btn-sm" type="submit" disabled={salvando}>
        {salvando ? 'Salvando...' : 'Salvar dados da instituição'}
      </button>
    </form>
  );
}
