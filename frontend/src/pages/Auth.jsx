import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import LogoMark from '../components/Logo';
import { useAuth } from '../context/AuthContext';

export default function Auth() {
  const [modo, setModo] = useState('entrar');
  const [tipo, setTipo] = useState('DOADOR');
  const [form, setForm] = useState({ nome: '', email: '', senha: '', cidade: '', estado: '', cnpj: '', descricao: '' });
  const [erro, setErro] = useState('');
  const [enviando, setEnviando] = useState(false);
  const { entrar, cadastrar } = useAuth();
  const navigate = useNavigate();

  function atualizarCampo(campo, valor) {
    setForm((atual) => ({ ...atual, [campo]: valor }));
  }

  async function aoSubmeter(evento) {
    evento.preventDefault();
    setErro('');
    setEnviando(true);
    try {
      let usuarioLogado;
      if (modo === 'entrar') {
        usuarioLogado = await entrar({ email: form.email, senha: form.senha });
      } else {
        usuarioLogado = await cadastrar({ ...form, tipo });
      }
      navigate(usuarioLogado.tipo === 'ONG' ? '/painel' : '/perfil');
    } catch (e) {
      setErro(e.message);
    } finally {
      setEnviando(false);
    }
  }

  return (
    <div>
      <div className="auth-wrap">
        <div className="auth-brand">
          <div>
            <div className="mark" style={{ background: 'rgba(236,245,226,.9)' }}><LogoMark /></div>
            <blockquote>“Ainda a ser alterado”</blockquote>
            <cite> Ainda a ser alterado </cite>
          </div>
        </div>

        <div className="auth-form-side">
          <form className="auth-card" onSubmit={aoSubmeter}>
            <div className="auth-toggle">
              <button type="button" className={modo === 'entrar' ? 'active' : ''} onClick={() => setModo('entrar')}>Entrar</button>
              <button type="button" className={modo === 'cadastro' ? 'active' : ''} onClick={() => setModo('cadastro')}>Criar conta</button>
            </div>

            {erro && <div className="alert alert-error">{erro}</div>}

            {modo === 'cadastro' && (
              <>
                <div className="eyebrow" style={{ marginBottom: 14 }}>Quero me cadastrar como</div>
                <div className="user-type">
                  <label className={tipo === 'DOADOR' ? 'sel' : ''}>
                    <input type="radio" name="tp" checked={tipo === 'DOADOR'} onChange={() => setTipo('DOADOR')} />Doador
                  </label>
                  <label className={tipo === 'ONG' ? 'sel' : ''}>
                    <input type="radio" name="tp" checked={tipo === 'ONG'} onChange={() => setTipo('ONG')} />Instituição
                  </label>
                </div>
                <div className="field">
                  <label>{tipo === 'ONG' ? 'Nome da instituição' : 'Nome completo'}</label>
                  <input value={form.nome} onChange={(e) => atualizarCampo('nome', e.target.value)}
                    placeholder="Como você quer ser chamado" required />
                </div>
                <div className="field">
                  <label>Cidade</label>
                  <input value={form.cidade} onChange={(e) => atualizarCampo('cidade', e.target.value)} placeholder="Sua cidade" />
                </div>
                {tipo === 'ONG' && (
                  <div className="field">
                    <label>CNPJ</label>
                    <input value={form.cnpj} onChange={(e) => atualizarCampo('cnpj', e.target.value)} placeholder="00.000.000/0000-00" />
                  </div>
                )}
              </>
            )}

            <div className="field">
              <label>E-mail</label>
              <input type="email" value={form.email} onChange={(e) => atualizarCampo('email', e.target.value)}
                placeholder="voce@email.com" required />
            </div>
            <div className="field">
              <label>Senha</label>
              <input type="password" value={form.senha} onChange={(e) => atualizarCampo('senha', e.target.value)}
                placeholder="Mínimo 8 caracteres" required />
            </div>

            <button className="btn btn-fill" type="submit" disabled={enviando}>
              {enviando ? 'Enviando...' : modo === 'entrar' ? 'Entrar' : 'Criar minha conta'}
            </button>
            <p className="fine">
              {modo === 'entrar' ? (
                <>Ainda não tem conta? <b onClick={() => setModo('cadastro')}>Criar conta</b></>
              ) : (
                <>Já tem conta? <b onClick={() => setModo('entrar')}>Entrar</b></>
              )}
              {' '}· Ao continuar você aceita os Termos e a Política de Privacidade.
            </p>
          </form>
        </div>
      </div>
    </div>
  );
}
