import { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import LogoMark from '../components/Logo';
import Footer from '../components/Footer';
import { useAuth } from '../context/AuthContext';

export default function Auth() {
  const [modo, setModo] = useState('entrar');
  const [tipo, setTipo] = useState('DOADOR');
  const [form, setForm] = useState({
    nome: '', email: '', celular: '', senha: '', confirmacaoSenha: '',
    cep: '', endereco: '', bairro: '', numero: '', complemento: '', cidade: '', estado: '', cnpj: '', cpf: '',
    responsavelNome: '', responsavelCpf: '', descricao: '',
  });
  const [erro, setErro] = useState('');
  const [enviando, setEnviando] = useState(false);
  const [lembrar, setLembrar] = useState(false);
  const [buscandoCep, setBuscandoCep] = useState(false);
  const [statusCpf, setStatusCpf] = useState('');
  const [statusCnpj, setStatusCnpj] = useState('');
  const [statusResponsavelCpf, setStatusResponsavelCpf] = useState('');
  const { entrar, cadastrar } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const destinoOrigem = location.state?.from;

  function atualizarCampo(campo, valor) {
    setForm((atual) => ({ ...atual, [campo]: valor }));
  }

  function cpfValido(digitos) {
    if (digitos.length !== 11 || /^(\d)\1{10}$/.test(digitos)) return false;
    const calcularDigito = (tamanho) => {
      let soma = 0;
      for (let i = 0; i < tamanho; i++) soma += parseInt(digitos[i], 10) * (tamanho + 1 - i);
      const resto = (soma * 10) % 11;
      return resto === 10 ? 0 : resto;
    };
    return calcularDigito(9) === parseInt(digitos[9], 10) && calcularDigito(10) === parseInt(digitos[10], 10);
  }

  function atualizarCpf(valor) {
    const digitos = valor.replace(/\D/g, '').slice(0, 11);
    let formatado = digitos;
    if (digitos.length > 9) formatado = `${digitos.slice(0, 3)}.${digitos.slice(3, 6)}.${digitos.slice(6, 9)}-${digitos.slice(9)}`;
    else if (digitos.length > 6) formatado = `${digitos.slice(0, 3)}.${digitos.slice(3, 6)}.${digitos.slice(6)}`;
    else if (digitos.length > 3) formatado = `${digitos.slice(0, 3)}.${digitos.slice(3)}`;
    atualizarCampo('cpf', formatado);
    setStatusCpf(digitos.length === 11 ? (cpfValido(digitos) ? 'valido' : 'invalido') : '');
  }

  function atualizarCelular(valor) {
    const digitos = valor.replace(/\D/g, '').slice(0, 11);
    let formatado = digitos;
    if (digitos.length > 7) formatado = `(${digitos.slice(0, 2)}) ${digitos.slice(2, 7)}-${digitos.slice(7)}`;
    else if (digitos.length > 2) formatado = `(${digitos.slice(0, 2)}) ${digitos.slice(2)}`;
    atualizarCampo('celular', formatado);
  }

  function atualizarResponsavelCpf(valor) {
    const digitos = valor.replace(/\D/g, '').slice(0, 11);
    let formatado = digitos;
    if (digitos.length > 9) formatado = `${digitos.slice(0, 3)}.${digitos.slice(3, 6)}.${digitos.slice(6, 9)}-${digitos.slice(9)}`;
    else if (digitos.length > 6) formatado = `${digitos.slice(0, 3)}.${digitos.slice(3, 6)}.${digitos.slice(6)}`;
    else if (digitos.length > 3) formatado = `${digitos.slice(0, 3)}.${digitos.slice(3)}`;
    atualizarCampo('responsavelCpf', formatado);
    setStatusResponsavelCpf(digitos.length === 11 ? (cpfValido(digitos) ? 'valido' : 'invalido') : '');
  }

  async function atualizarCnpj(valor) {
    const digitos = valor.replace(/\D/g, '').slice(0, 14);
    let formatado = digitos;
    if (digitos.length > 12) formatado = `${digitos.slice(0, 2)}.${digitos.slice(2, 5)}.${digitos.slice(5, 8)}/${digitos.slice(8, 12)}-${digitos.slice(12)}`;
    else if (digitos.length > 8) formatado = `${digitos.slice(0, 2)}.${digitos.slice(2, 5)}.${digitos.slice(5, 8)}/${digitos.slice(8)}`;
    else if (digitos.length > 5) formatado = `${digitos.slice(0, 2)}.${digitos.slice(2, 5)}.${digitos.slice(5)}`;
    else if (digitos.length > 2) formatado = `${digitos.slice(0, 2)}.${digitos.slice(2)}`;
    atualizarCampo('cnpj', formatado);
    setStatusCnpj('');

    if (digitos.length !== 14) return;

    setStatusCnpj('verificando');
    try {
      const resposta = await fetch(`https://brasilapi.com.br/api/cnpj/v1/${digitos}`);
      if (resposta.ok) {
        setStatusCnpj('valido');
      } else if (resposta.status === 400 || resposta.status === 404) {
        setStatusCnpj('invalido');
      } else {
        setStatusCnpj('');
      }
    } catch {
      setStatusCnpj('');
    }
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

  async function aoSubmeter(evento) {
    evento.preventDefault();
    setErro('');

    if (modo === 'cadastro' && form.senha !== form.confirmacaoSenha) {
      setErro('As senhas não coincidem.');
      return;
    }
    if (modo === 'cadastro' && tipo === 'DOADOR' && form.cpf && statusCpf === 'invalido') {
      setErro('CPF inválido.');
      return;
    }
    if (modo === 'cadastro' && tipo === 'ONG' && form.cnpj && statusCnpj === 'invalido') {
      setErro('CNPJ inválido ou não encontrado.');
      return;
    }
    if (modo === 'cadastro' && tipo === 'ONG' && form.responsavelCpf && statusResponsavelCpf === 'invalido') {
      setErro('CPF do responsável inválido.');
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
      navigate(destinoOrigem || (usuarioLogado.tipo === 'ONG' ? '/painel' : '/perfil'));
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
        <Link to="/" className="back-btn auth-back-btn">← Voltar</Link>
        <div className="auth-brand">
          <div className="auth-logo">
            <span className="auth-logo-mark"><LogoMark colorA="#E4D5C3" colorB="#FFFFFF" /></span>
            <span className="auth-logo-text">Solidare</span>
          </div>

          <p className="auth-brand-tagline">Acesse sua conta para continuar</p>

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
                <div className={`field-row ${tipo === 'ONG' ? 'field-row-cnpj' : 'field-row-cpf'}`}>
                  <div className="field">
                    <label>{tipo === 'ONG' ? 'Nome da instituição' : 'Nome completo'}</label>
                    <input value={form.nome} onChange={(e) => atualizarCampo('nome', e.target.value)}
                      placeholder="Preencha seu nome completo" required />
                  </div>
                  {tipo === 'DOADOR' && (
                    <div className="field">
                      <label>CPF</label>
                      <input value={form.cpf} onChange={(e) => atualizarCpf(e.target.value)} placeholder="000.000.000-00" />
                      {statusCpf === 'invalido' && <span className="field-hint field-hint-erro">CPF inválido</span>}
                      {statusCpf === 'valido' && <span className="field-hint field-hint-ok">CPF válido</span>}
                    </div>
                  )}
                  {tipo === 'ONG' && (
                    <div className="field">
                      <label>CNPJ {statusCnpj === 'verificando' && <span className="muted">(verificando...)</span>}</label>
                      <input value={form.cnpj} onChange={(e) => atualizarCnpj(e.target.value)} placeholder="00.000.000/0000-00" />
                      {statusCnpj === 'invalido' && <span className="field-hint field-hint-erro">CNPJ não encontrado</span>}
                      {statusCnpj === 'valido' && <span className="field-hint field-hint-ok">CNPJ válido</span>}
                    </div>
                  )}
                </div>
                {tipo === 'ONG' && (
                  <div className="field-row field-row-cpf">
                    <div className="field">
                      <label>Nome do responsável</label>
                      <input value={form.responsavelNome} onChange={(e) => atualizarCampo('responsavelNome', e.target.value)}
                        placeholder="Nome completo do responsável" required />
                    </div>
                    <div className="field">
                      <label>CPF do responsável</label>
                      <input value={form.responsavelCpf} onChange={(e) => atualizarResponsavelCpf(e.target.value)} placeholder="000.000.000-00" required />
                      {statusResponsavelCpf === 'invalido' && <span className="field-hint field-hint-erro">CPF inválido</span>}
                      {statusResponsavelCpf === 'valido' && <span className="field-hint field-hint-ok">CPF válido</span>}
                    </div>
                  </div>
                )}
                <div className="field-row">
                  <div className="field">
                    <label>CEP {buscandoCep && <span className="muted">(buscando...)</span>}</label>
                    <input value={form.cep} onChange={(e) => atualizarCep(e.target.value)} placeholder="00000-000" inputMode="numeric" />
                  </div>
                  <div className="field">
                    <label>Endereço</label>
                    <input value={form.endereco} onChange={(e) => atualizarCampo('endereco', e.target.value)} placeholder="Rua, avenida..." />
                  </div>
                </div>
                <div className="field-row field-row-3">
                  <div className="field">
                    <label>Bairro</label>
                    <input value={form.bairro} onChange={(e) => atualizarCampo('bairro', e.target.value)} placeholder="Seu bairro" />
                  </div>
                  <div className="field">
                    <label>Número</label>
                    <input value={form.numero} onChange={(e) => atualizarCampo('numero', e.target.value)} placeholder="Nº" />
                  </div>
                  <div className="field">
                    <label>Complemento</label>
                    <input value={form.complemento} onChange={(e) => atualizarCampo('complemento', e.target.value)} placeholder="Apto, bloco..." />
                  </div>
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

            {modo === 'cadastro' && (
              <div className="field">
                <label>Celular</label>
                <input value={form.celular} onChange={(e) => atualizarCelular(e.target.value)}
                  placeholder="(00) 00000-0000" inputMode="numeric" required />
              </div>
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
