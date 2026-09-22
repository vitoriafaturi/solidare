import axios from 'axios';

const apiClient = axios.create({
  baseURL: '/api',
});

apiClient.interceptors.request.use((config) => {
  const token = localStorage.getItem('solidare_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    const dados = error.response?.data;
    const campos = dados?.campos && Object.values(dados.campos).filter(Boolean);
    const message = (campos?.length ? campos.join(' ') : dados?.message) || 'Nao foi possivel completar a acao. Tente novamente.';
    return Promise.reject(new Error(message));
  }
);

export default apiClient;
