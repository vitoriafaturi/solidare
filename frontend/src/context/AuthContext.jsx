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

  const value = useMemo(
    () => ({ usuario, carregando, entrar, cadastrar, sair }),
    [usuario, carregando, entrar, cadastrar, sair]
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
