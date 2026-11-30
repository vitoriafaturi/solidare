import axios from 'axios';
import { lerToken, removerToken } from '../utils/sessao';

const apiClient = axios.create({
  baseURL: '/api',
});

apiClient.interceptors.request.use((config) => {
  const token = lerToken();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    // Token expirado ou invalido: encerra a sessao local para o usuario entrar de novo.
    if (error.response?.status === 401 && error.config?.headers?.Authorization) {
      removerToken();
      window.dispatchEvent(new Event('solidare:sessao-expirada'));
    }
    const dados = error.response?.data;
    const campos = dados?.campos && Object.values(dados.campos).filter(Boolean);
    const message = (campos?.length ? campos.join(' ') : dados?.message) || 'Não foi possível completar a ação. Tente novamente.';
    return Promise.reject(new Error(message));
  }
);

export default apiClient;
