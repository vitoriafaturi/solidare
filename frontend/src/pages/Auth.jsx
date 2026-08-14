import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import LogoMark from '../components/Logo';
import Footer from '../components/Footer';
import { useAuth } from '../context/AuthContext';

export default function Auth() {
  const [modo, setModo] = useState('entrar');
  const [tipo, setTipo] = useState('DOADOR');
  const [form, setForm] = useState({
    nome: '', email: '', senha: '', confirmacaoSenha: '',
    cep: '', endereco: '', cidade: '', estado: '', cnpj: '', cpf: '', descricao: '',
  });
  const [erro, setErro] = useState('');
  const [enviando, setEnviando] = useState(false);
  const [lembrar, setLembrar] = useState(false);
  const [buscandoCep, setBuscandoCep] = useState(false);
  const { entrar, cadastrar } = useAuth();
  const navigate = useNavigate();

  function atualizarCampo(campo, valor) {
    setForm((atual) => ({ ...atual, [campo]: valor }));
  }

  function atualizarCpf(valor) {
    const digitos = valor.replace(/\D/g, '').slice(0, 11);
    let formatado = digitos;
    if (digitos.length > 9) formatado = `${digitos.slice(0, 3)}.${digitos.slice(3, 6)}.${digitos.slice(6, 9)}-${digitos.slice(9)}`;
    else if (digitos.length > 6) formatado = `${digitos.slice(0, 3)}.${digitos.slice(3, 6)}.${digitos.slice(6)}`;
    else if (digitos.length > 3) formatado = `${digitos.slice(0, 3)}.${digitos.slice(3)}`;
    atualizarCampo('cpf', formatado);
  }

  async function atualizarCep(valor) {
    const digitos = valor.replace(/\D/g, '').slice(0, 8);
    const formatado = digitos.length > 5 ? `${digitos.slice(0, 5)}-${digitos.slice(5)}` : digitos;
    atualizarCampo('cep', formatado);

    if (digitos.length !== 8) return;

    setBuscandoCep(true);
    try {
      const resposta = await fetch(`https://brasilapi.com.br/api/cep/v1/${digitos}`);
      if (!resposta.ok) throw new Error('CEP nao encontrado');
      const dados = await resposta.json();
      setForm((atual) => ({
        ...atual,
        endereco: dados.street || atual.endereco,
        cidade: dados.city || atual.cidade,
        estado: dados.state || atual.estado,
      }));
    } catch {
      setErro('CEP não encontrado. Preencha o endereço manualmente.');
    } finally {
      setBuscandoCep(false);
    }
  }

  async function aoSubmeter(evento) {
    evento.preventDefault();
    setErro('');

    if (modo === 'cadastro' && form.senha !== form.confirmacaoSenha) {
      setErro('As senhas não coincidem.');
      return;
    }

    setEnviando(true);
    try {
      let usuarioLogado;
      if (modo === 'entrar') {
        usuarioLogado = await entrar({ email: form.email, senha: form.senha });
      } else {
        const { confirmacaoSenha, ...dadosCadastro } = form;
        usuarioLogado = await cadastrar({ ...dadosCadastro, tipo });
      }
      navigate(usuarioLogado.tipo === 'ONG' ? '/painel' : '/perfil');
    } catch (e) {
      setErro(e.message);
    } finally {
      setEnviando(false);
    }
  }

  return (
    <div className="auth-page">
      <div className="auth-page-body">
      <div className="auth-wrap">
        <div className="auth-brand">
          <div className="auth-logo">
            <span className="auth-logo-mark"><LogoMark colorA="#E4D5C3" colorB="#FFFFFF" /></span>
            <span className="auth-logo-text">Solidare</span>
          </div>

          <div className="auth-brand-copy">
            <h2>Sua plataforma de doações e voluntariado</h2>
            <p>Para ONGs: Crie campanhas de doação e voluntariado, acompanhe doadores e publique resultados com transparência total.</p>
            <div className="auth-brand-divider" />
            <p>Para Contribuidores: Apoie campanhas, increva-se em projetos de voluntariado e veja o resultado em causas reais.</p>
          </div>

          <div className="auth-watermark">© 2026 Solidare</div>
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
                    placeholder="Preencha seu nome completo" required />
                </div>
                <div className="field-row">
                  {tipo === 'DOADOR' && (
                    <div className="field">
                      <label>CPF</label>
                      <input value={form.cpf} onChange={(e) => atualizarCpf(e.target.value)} placeholder="000.000.000-00" />
                    </div>
                  )}
                  {tipo === 'ONG' && (
                    <div className="field">
                      <label>CNPJ</label>
                      <input value={form.cnpj} onChange={(e) => atualizarCampo('cnpj', e.target.value)} placeholder="00.000.000/0000-00" />
                    </div>
                  )}
                  <div className="field">
                    <label>CEP {buscandoCep && <span className="muted">(buscando...)</span>}</label>
                    <input value={form.cep} onChange={(e) => atualizarCep(e.target.value)} placeholder="00000-000" inputMode="numeric" />
                  </div>
                </div>
                <div className="field">
                  <label>Endereço</label>
                  <input value={form.endereco} onChange={(e) => atualizarCampo('endereco', e.target.value)} placeholder="Rua, avenida..." />
                </div>
                <div className="field-row field-row-city">
                  <div className="field">
                    <label>Cidade</label>
                    <input value={form.cidade} onChange={(e) => atualizarCampo('cidade', e.target.value)} placeholder="Sua cidade" />
                  </div>
                  <div className="field">
                    <label>Estado</label>
                    <input value={form.estado} onChange={(e) => atualizarCampo('estado', e.target.value)} placeholder="UF" maxLength={2} />
                  </div>
                </div>
              </>
            )}

            <div className="field">
              <label>E-mail</label>
              <input type="email" value={form.email} onChange={(e) => atualizarCampo('email', e.target.value)}
                placeholder="voce@email.com" required />
            </div>
            <div className={modo === 'cadastro' ? 'field-row' : undefined}>
              <div className="field">
                <label>Senha</label>
                <input type="password" value={form.senha} onChange={(e) => atualizarCampo('senha', e.target.value)}
                  placeholder="Mínimo 8 caracteres" required />
              </div>

              {modo === 'cadastro' && (
                <div className="field">
                  <label>Confirmação de senha</label>
                  <input type="password" value={form.confirmacaoSenha} onChange={(e) => atualizarCampo('confirmacaoSenha', e.target.value)}
                    placeholder="Repita a senha" required />
                </div>
              )}
            </div>

            {modo === 'entrar' && (
              <div className="auth-row">
                <label className="checkbox-label">
                  <input type="checkbox" checked={lembrar} onChange={(e) => setLembrar(e.target.checked)} />
                  Lembrar de mim
                </label>
                <button type="button" className="link-forgot">Esqueci minha senha</button>
              </div>
            )}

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

      <Footer />
    </div>
  );
}
