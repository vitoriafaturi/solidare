import BackLink from '../components/BackLink';
import { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import LogoMark from '../components/Logo';
import Footer from '../components/Footer';
import { useAuth } from '../context/AuthContext';
import { mascaraCelular, mascaraCep, mascaraCnpj, mascaraCpf, mascaraUf } from '../utils/mascaras';
import { buscarPerguntaRecuperacao, redefinirSenha } from '../api/authApi';

// Recuperacao de senha em duas etapas: 1) e-mail -> mostra a pergunta de seguranca; 2) resposta + nova senha.
function RecuperarSenha({ emailInicial, onVoltar }) {
  const [etapa, setEtapa] = useState(1);
  const [email, setEmail] = useState(emailInicial || '');
  const [pergunta, setPergunta] = useState('');
  const [resposta, setResposta] = useState('');
  const [senha, setSenha] = useState('');
  const [confirmacao, setConfirmacao] = useState('');
  const [erro, setErro] = useState('');
  const [enviando, setEnviando] = useState(false);
  const [concluido, setConcluido] = useState(false);

  async function buscarPergunta(evento) {
    evento.preventDefault();
    setErro('');
    setEnviando(true);
    try {
      setPergunta(await buscarPerguntaRecuperacao(email));
      setEtapa(2);
    } catch (e) {
      setErro(e.message);
    } finally {
      setEnviando(false);
    }
  }

  async function redefinir(evento) {
    evento.preventDefault();
    setErro('');
    if (senha.length < 8) {
      setErro('A senha deve ter ao menos 8 caracteres.');
      return;
    }
    if (senha !== confirmacao) {
      setErro('As senhas não coincidem.');
      return;
    }
    setEnviando(true);
    try {
      await redefinirSenha({ email, resposta, senha, confirmacaoSenha: confirmacao });
      setConcluido(true);
    } catch (e) {
      setErro(e.message);
    } finally {
      setEnviando(false);
    }
  }

  if (concluido) {
    return (
      <div className="auth-card">
        <h3 style={{ marginBottom: 10 }}>Senha redefinida</h3>
        <div className="alert alert-success">Sua senha foi alterada com sucesso.</div>
        <button className="btn btn-fill" type="button" onClick={onVoltar}>Ir para o login</button>
      </div>
    );
  }

  return (
    <form className="auth-card" onSubmit={etapa === 1 ? buscarPergunta : redefinir}>
      <h3 style={{ marginBottom: 6 }}>Recuperar senha</h3>
      <p className="muted" style={{ fontSize: 13, marginBottom: 14 }}>
        {etapa === 1
          ? 'Informe o e-mail da sua conta para responder à pergunta de segurança.'
          : 'Responda à pergunta de segurança cadastrada e defina uma nova senha.'}
      </p>
      {erro && <div className="alert alert-error">{erro}</div>}

      <div className="field">
        <label>E-mail</label>
        <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="voce@email.com"
          required readOnly={etapa === 2} />
      </div>

      {etapa === 2 && (
        <>
          <div className="field">
            <label>Pergunta de segurança</label>
            <input value={pergunta} readOnly />
          </div>
          <div className="field">
            <label>Resposta</label>
            <input value={resposta} onChange={(e) => setResposta(e.target.value)} placeholder="Sua resposta" maxLength={100} required autoComplete="off" />
          </div>
          <div className="field-row">
            <div className="field">
              <label>Nova senha</label>
              <input type="password" value={senha} onChange={(e) => setSenha(e.target.value)} placeholder="Mínimo 8 caracteres" required autoComplete="new-password" />
            </div>
            <div className="field">
              <label>Confirmação de senha</label>
              <input type="password" value={confirmacao} onChange={(e) => setConfirmacao(e.target.value)} placeholder="Repita a senha" required autoComplete="new-password" />
            </div>
          </div>
        </>
      )}

      <button className="btn btn-fill" type="submit" disabled={enviando}>
        {enviando ? 'Enviando...' : etapa === 1 ? 'Continuar' : 'Redefinir senha'}
      </button>
      <p className="fine"><b onClick={onVoltar}>Voltar para o login</b></p>
    </form>
  );
}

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
  const [mostrarSenha, setMostrarSenha] = useState(false);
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
    setErro('');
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
    atualizarCampo('cpf', mascaraCpf(valor));
    setStatusCpf(digitos.length === 11 ? (cpfValido(digitos) ? 'valido' : 'invalido') : '');
  }

  function atualizarCelular(valor) {
    atualizarCampo('celular', mascaraCelular(valor));
  }

  function atualizarResponsavelCpf(valor) {
    const digitos = valor.replace(/\D/g, '').slice(0, 11);
    atualizarCampo('responsavelCpf', mascaraCpf(valor));
    setStatusResponsavelCpf(digitos.length === 11 ? (cpfValido(digitos) ? 'valido' : 'invalido') : '');
  }

  async function atualizarCnpj(valor) {
    const digitos = valor.replace(/\D/g, '').slice(0, 14);
    atualizarCampo('cnpj', mascaraCnpj(valor));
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
    atualizarCampo('cep', mascaraCep(valor));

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
      if (modo === 'entrar') {
        await entrar({ email: form.email, senha: form.senha }, lembrar);
      } else {
        const { confirmacaoSenha, ...dadosCadastro } = form;
        await cadastrar({ ...dadosCadastro, tipo });
      }
      // Veio de uma tela de detalhes (aviso): volta no histórico para não deixar o login como "página anterior".
      if (location.state?.aviso && window.history.state?.idx > 0) navigate(-1);
      else navigate(destinoOrigem || '/', { replace: true });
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
        <BackLink fallback="/" className="back-btn auth-back-btn" />
        <div className="auth-brand">
          <div className="auth-logo">
            <span className="auth-logo-mark"><LogoMark colorA="#E4D5C3" colorB="#FFFFFF" /></span>
            <span className="auth-logo-text">Solidare</span>
          </div>

          <p className="auth-brand-tagline">Acesse sua conta para continuar</p>

          <div className="auth-brand-copy">
            <h2>Sua plataforma de doações e voluntariado</h2>
            <p>Para OSCs: Crie campanhas de doação e voluntariado, acompanhe doadores e publique resultados com transparência total.</p>
            <div className="auth-brand-divider" />
            <p>Para Contribuidores: Apoie campanhas, increva-se em projetos de voluntariado e veja o resultado em causas reais.</p>
          </div>

          <div className="auth-watermark">© 2026 Solidare</div>
        </div>

        <div className="auth-form-side">
          {modo === 'recuperar' ? (
            <RecuperarSenha emailInicial={form.email} onVoltar={() => setModo('entrar')} />
          ) : (
          <form className="auth-card" onSubmit={aoSubmeter}>
            <div className="auth-toggle">
              <button type="button" className={modo === 'entrar' ? 'active' : ''} onClick={() => setModo('entrar')}>Entrar</button>
              <button type="button" className={modo === 'cadastro' ? 'active' : ''} onClick={() => setModo('cadastro')}>Criar conta</button>
            </div>

            {location.state?.aviso && !erro && <div className="alert alert-success">{location.state.aviso}</div>}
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
                      <input value={form.cpf} onChange={(e) => atualizarCpf(e.target.value)} placeholder="000.000.000-00" inputMode="numeric" />
                      {statusCpf === 'invalido' && <span className="field-hint field-hint-erro">CPF inválido</span>}
                      {statusCpf === 'valido' && <span className="field-hint field-hint-ok">CPF válido</span>}
                    </div>
                  )}
                  {tipo === 'ONG' && (
                    <div className="field">
                      <label>CNPJ {statusCnpj === 'verificando' && <span className="muted">(verificando...)</span>}</label>
                      <input value={form.cnpj} onChange={(e) => atualizarCnpj(e.target.value)} placeholder="00.000.000/0000-00" inputMode="numeric" />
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
                      <input value={form.responsavelCpf} onChange={(e) => atualizarResponsavelCpf(e.target.value)} placeholder="000.000.000-00" inputMode="numeric" required />
                      {statusResponsavelCpf === 'invalido' && <span className="field-hint field-hint-erro">CPF inválido</span>}
                      {statusResponsavelCpf === 'valido' && <span className="field-hint field-hint-ok">CPF válido</span>}
                    </div>
                  </div>
                )}
                <div className="field-row">
                  <div className="field">
                    <label>CEP {buscandoCep && <span className="muted">(buscando...)</span>}</label>
                    <input value={form.cep} onChange={(e) => atualizarCep(e.target.value)} placeholder="00000-000" inputMode="numeric" required />
                  </div>
                  <div className="field">
                    <label>Endereço</label>
                    <input value={form.endereco} onChange={(e) => atualizarCampo('endereco', e.target.value)} placeholder="Rua, avenida..." required />
                  </div>
                </div>
                <div className="field-row field-row-3">
                  <div className="field">
                    <label>Bairro</label>
                    <input value={form.bairro} onChange={(e) => atualizarCampo('bairro', e.target.value)} placeholder="Seu bairro" required />
                  </div>
                  <div className="field">
                    <label>Número</label>
                    <input value={form.numero} onChange={(e) => atualizarCampo('numero', e.target.value)} placeholder="Nº" required />
                  </div>
                  <div className="field">
                    <label>Complemento</label>
                    <input value={form.complemento} onChange={(e) => atualizarCampo('complemento', e.target.value)} placeholder="Apto, bloco..." />
                  </div>
                </div>
                <div className="field-row field-row-city">
                  <div className="field">
                    <label>Cidade</label>
                    <input value={form.cidade} onChange={(e) => atualizarCampo('cidade', e.target.value)} placeholder="Sua cidade" required />
                  </div>
                  <div className="field">
                    <label>Estado</label>
                    <input value={form.estado} onChange={(e) => atualizarCampo('estado', mascaraUf(e.target.value))} placeholder="UF" maxLength={2} required />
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
                <div className="password-wrap">
                  <input type={mostrarSenha ? 'text' : 'password'} value={form.senha} onChange={(e) => atualizarCampo('senha', e.target.value)}
                    placeholder="Mínimo 8 caracteres" required />
                  <button type="button" className="password-toggle" onClick={() => setMostrarSenha((v) => !v)}
                    aria-label={mostrarSenha ? 'Ocultar senha' : 'Mostrar senha'} title={mostrarSenha ? 'Ocultar senha' : 'Mostrar senha'}>
                    {mostrarSenha ? (
                      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"/><line x1="1" y1="1" x2="23" y2="23"/></svg>
                    ) : (
                      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>
                    )}
                  </button>
                </div>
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
                <button type="button" className="link-forgot" onClick={() => { setErro(''); setModo('recuperar'); }}>Esqueci minha senha</button>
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
            </p>
          </form>
          )}
        </div>
      </div>
      </div>

      <Footer />
    </div>
  );
}
