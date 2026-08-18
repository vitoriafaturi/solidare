import { useState } from 'react';
import { useAuth } from '../context/AuthContext';

export default function DadosCadastroAba({ nomeLabel, documentoLabel, documentoValor }) {
  const { usuario, atualizarEndereco, atualizarSenha } = useAuth();

  const [endereco, setEndereco] = useState({
    cep: usuario.cep || '', endereco: usuario.endereco || '', numero: usuario.numero || '',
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

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      <div className="dados-grid">
        <div className="card" style={{ padding: 22 }}>
          <h3 style={{ fontFamily: 'var(--font-display)', fontSize: 16, marginBottom: 18 }}>Dados de cadastro</h3>
          <div className="field"><label>{nomeLabel}</label><input value={usuario.nome} disabled /></div>
          <div className="field"><label>E-mail</label><input value={usuario.email} disabled /></div>
          <div className="field"><label>{documentoLabel}</label><input value={documentoValor || ''} disabled /></div>
        </div>

        <form className="card" style={{ padding: 22 }} onSubmit={aoSalvarEndereco}>
          <h3 style={{ fontFamily: 'var(--font-display)', fontSize: 16, marginBottom: 18 }}>Endereço</h3>
          {statusEndereco && (
            <div className={`alert ${statusEndereco.includes('sucesso') ? 'alert-success' : 'alert-error'}`}>{statusEndereco}</div>
          )}
          <div className="field-row">
            <div className="field">
              <label>CEP</label>
              <input value={endereco.cep} onChange={(e) => atualizarCampoEndereco('cep', e.target.value)} placeholder="00000-000" />
            </div>
            <div className="field">
              <label>Número</label>
              <input value={endereco.numero} onChange={(e) => atualizarCampoEndereco('numero', e.target.value)} placeholder="Nº" />
            </div>
          </div>
          <div className="field">
            <label>Endereço</label>
            <input value={endereco.endereco} onChange={(e) => atualizarCampoEndereco('endereco', e.target.value)} placeholder="Rua, avenida..." />
          </div>
          <div className="field-row">
            <div className="field">
              <label>Cidade</label>
              <input value={endereco.cidade} onChange={(e) => atualizarCampoEndereco('cidade', e.target.value)} placeholder="Sua cidade" />
            </div>
            <div className="field">
              <label>Estado</label>
              <input value={endereco.estado} onChange={(e) => atualizarCampoEndereco('estado', e.target.value)} placeholder="UF" maxLength={2} />
            </div>
          </div>
          <button className="btn btn-fill btn-sm" type="submit" disabled={salvandoEndereco}>
            {salvandoEndereco ? 'Salvando...' : 'Salvar endereço'}
          </button>
        </form>
      </div>

      <form className="card" style={{ padding: 22 }} onSubmit={aoSalvarSenha}>
        <h3 style={{ fontFamily: 'var(--font-display)', fontSize: 16, marginBottom: 18 }}>Alterar senha</h3>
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
        <button className="btn btn-fill btn-sm" type="submit" disabled={salvandoSenha}>
          {salvandoSenha ? 'Salvando...' : 'Alterar senha'}
        </button>
      </form>
    </div>
  );
}
