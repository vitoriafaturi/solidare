import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { arquivoParaImagemRedimensionada } from '../utils/image';
import { dataLocalIso } from '../utils/format';
import { mascaraCep, mascaraUf } from '../utils/mascaras';
import ConfirmPopup from './ConfirmPopup';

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
  const [salvandoEndereco, setSalvandoEndereco] = useState(false);
  const [popupEndereco, setPopupEndereco] = useState(null);

  const [senhaAtual, setSenhaAtual] = useState('');
  const [senha, setSenha] = useState('');
  const [confirmacaoSenha, setConfirmacaoSenha] = useState('');
  const [salvandoSenha, setSalvandoSenha] = useState(false);
  const [popupSenha, setPopupSenha] = useState(null);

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
    <form className="card dados-card" style={{ padding: 22 }} onSubmit={aoSalvarEndereco}>
      <CardTitulo numero={isInstituicao ? 3 : 2}>Endereço</CardTitulo>
      {popupEndereco && (
        <ConfirmPopup tipo={popupEndereco.tipo} mensagem={popupEndereco.mensagem} onClose={() => setPopupEndereco(null)} />
      )}
      <div className="field-row">
        <div className="field">
          <label>CEP</label>
          <input value={endereco.cep} onChange={(e) => atualizarCampoEndereco('cep', mascaraCep(e.target.value))} placeholder="00000-000" inputMode="numeric" />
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
      <CardTitulo numero={isInstituicao ? 4 : 3}>Alterar senha</CardTitulo>
      {popupSenha && (
        <ConfirmPopup tipo={popupSenha.tipo} mensagem={popupSenha.mensagem} onClose={() => setPopupSenha(null)} />
      )}
      <div className="field">
        <label>Senha atual</label>
        <input type="password" value={senhaAtual} onChange={(e) => setSenhaAtual(e.target.value)} placeholder="Sua senha atual" autoComplete="current-password" />
      </div>
      {isInstituicao ? (
        <>
          <div className="field">
            <label>Nova senha</label>
            <input type="password" value={senha} onChange={(e) => setSenha(e.target.value)} placeholder="Mínimo 8 caracteres" />
          </div>
          <div className="field">
            <label>Confirmação de senha</label>
            <input type="password" value={confirmacaoSenha} onChange={(e) => setConfirmacaoSenha(e.target.value)} placeholder="Repita a senha" />
          </div>
        </>
      ) : (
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
      )}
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
          {!isInstituicao && (
            <>
              <div className="field"><label>Celular</label><input value={usuario.celular || ''} disabled /></div>
              <div className="field"><label>E-mail</label><input value={usuario.email} disabled /></div>
            </>
          )}
          <div className="field"><label>{documentoLabel}</label><input value={documentoValor || ''} disabled /></div>
          {isInstituicao && (
            <>
              <div className="field-row field-row-cpf">
                <div className="field"><label>Nome do responsável</label><input value={usuario.responsavelNome || ''} disabled /></div>
                <div className="field"><label>CPF do responsável</label><input value={usuario.responsavelCpf || ''} disabled /></div>
              </div>
              <div className="field"><label>Celular</label><input value={usuario.celular || ''} disabled /></div>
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
    fotosComplementares: usuario.fotosComplementares || [],
  });
  const [salvando, setSalvando] = useState(false);
  const [popup, setPopup] = useState(null);

  function atualizarCampo(campo, valor) {
    setDados((atual) => ({ ...atual, [campo]: valor }));
  }

  async function aoSelecionarFotos(evento) {
    const arquivos = Array.from(evento.target.files || []);
    evento.target.value = '';
    if (arquivos.length === 0) return;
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
    <form className="card dados-card" style={{ padding: 22 }} onSubmit={aoSalvar}>
      <CardTitulo numero={numero}>Sobre a instituição</CardTitulo>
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
            max={dataLocalIso()}
            onChange={(e) => atualizarCampo('dataFundacao', e.target.value)}
          />
        </div>
        <div className="field">
          <label>Fotos complementares</label>
          <input type="file" accept="image/*" multiple onChange={aoSelecionarFotos} />
        </div>
      </div>
      <div className="field">
        <label>Colaboradores oficiais</label>
        <textarea
          rows={2}
          value={dados.colaboradores}
          onChange={(e) => atualizarCampo('colaboradores', e.target.value)}
          placeholder="Nomes dos colaboradores oficiais, separados por vírgula"
        />
      </div>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}>
        <button className="btn btn-blush btn-sm" type="submit" disabled={salvando}>
          {salvando ? 'Salvando...' : 'Salvar dados da instituição'}
        </button>
        {dados.fotosComplementares.length > 0 && (
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, justifyContent: 'flex-end' }}>
            {dados.fotosComplementares.map((foto, indice) => (
              <div key={indice} style={{ position: 'relative' }}>
                <img
                  src={foto}
                  alt={`Prévia da foto complementar ${indice + 1}`}
                  style={{
                    width: 56,
                    height: 56,
                    objectFit: 'cover',
                    borderRadius: 10,
                    border: '1px solid rgba(0,0,0,0.1)',
                    boxShadow: '0 2px 6px rgba(0,0,0,0.15)',
                  }}
                />
                <button
                  type="button"
                  onClick={() => removerFoto(indice)}
                  aria-label="Remover foto"
                  style={{
                    position: 'absolute',
                    top: -6,
                    right: -6,
                    width: 18,
                    height: 18,
                    borderRadius: '50%',
                    border: 'none',
                    background: '#c0392b',
                    color: '#fff',
                    fontSize: 11,
                    lineHeight: '18px',
                    padding: 0,
                    cursor: 'pointer',
                  }}
                >
                  ×
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </form>
  );
}
