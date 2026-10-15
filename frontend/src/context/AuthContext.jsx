import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import * as authApi from '../api/authApi';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [usuario, setUsuario] = useState(null);
  const [carregando, setCarregando] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('solidare_token');
    if (!token) {
      setCarregando(false);
      return;
    }
    authApi
      .buscarUsuarioLogado()
      .then(setUsuario)
      .catch(() => {
        localStorage.removeItem('solidare_token');
      })
      .finally(() => setCarregando(false));
  }, []);

  useEffect(() => {
    const aoExpirar = () => setUsuario(null);
    window.addEventListener('solidare:sessao-expirada', aoExpirar);
    return () => window.removeEventListener('solidare:sessao-expirada', aoExpirar);
  }, []);

  const entrar = useCallback(async (credenciais) => {
    const { token, usuario: usuarioLogado } = await authApi.login(credenciais);
    localStorage.setItem('solidare_token', token);
    setUsuario(usuarioLogado);
    return usuarioLogado;
  }, []);

  const cadastrar = useCallback(async (dados) => {
    const { token, usuario: usuarioCriado } = await authApi.cadastrar(dados);
    localStorage.setItem('solidare_token', token);
    setUsuario(usuarioCriado);
    return usuarioCriado;
  }, []);

  const sair = useCallback(() => {
    localStorage.removeItem('solidare_token');
    setUsuario(null);
  }, []);

  const atualizarFoto = useCallback(async (fotoUrl) => {
    const usuarioAtualizado = await authApi.atualizarFoto(fotoUrl);
    setUsuario(usuarioAtualizado);
    return usuarioAtualizado;
  }, []);

  // Trocar o e-mail muda o "assunto" do token: o backend devolve um token novo junto com o usuario.
  const atualizarContato = useCallback(async (payload) => {
    const { token, usuario: usuarioAtualizado } = await authApi.atualizarContato(payload);
    localStorage.setItem('solidare_token', token);
    setUsuario(usuarioAtualizado);
    return usuarioAtualizado;
  }, []);

  const atualizarEndereco = useCallback(async (payload) => {
    const usuarioAtualizado = await authApi.atualizarEndereco(payload);
    setUsuario(usuarioAtualizado);
    return usuarioAtualizado;
  }, []);

  const atualizarSenha = useCallback(async (payload) => {
    // A troca de senha invalida o token anterior: o backend devolve um token novo junto com o usuario.
    const { token, usuario: usuarioAtualizado } = await authApi.atualizarSenha(payload);
    localStorage.setItem('solidare_token', token);
    setUsuario(usuarioAtualizado);
    return usuarioAtualizado;
  }, []);

  const atualizarPerguntaSeguranca = useCallback(async (payload) => {
    const usuarioAtualizado = await authApi.atualizarPerguntaSeguranca(payload);
    setUsuario(usuarioAtualizado);
    return usuarioAtualizado;
  }, []);

  const atualizarInstituicao = useCallback(async (payload) => {
    const usuarioAtualizado = await authApi.atualizarInstituicao(payload);
    setUsuario(usuarioAtualizado);
    return usuarioAtualizado;
  }, []);

  const value = useMemo(
    () => ({ usuario, carregando, entrar, cadastrar, sair, atualizarFoto, atualizarContato, atualizarEndereco, atualizarSenha, atualizarPerguntaSeguranca, atualizarInstituicao }),
    [usuario, carregando, entrar, cadastrar, sair, atualizarFoto, atualizarContato, atualizarEndereco, atualizarSenha, atualizarPerguntaSeguranca, atualizarInstituicao]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth deve ser usado dentro de um AuthProvider');
  }
  return context;
}
