import apiClient from './client';

export function cadastrar(payload) {
  return apiClient.post('/auth/cadastro', payload).then((res) => res.data);
}

export function login(payload) {
  return apiClient.post('/auth/login', payload).then((res) => res.data);
}

export function buscarUsuarioLogado() {
  return apiClient.get('/usuarios/me').then((res) => res.data);
}
