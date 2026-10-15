import apiClient from './client';

export function cadastrar(payload) {
  return apiClient.post('/auth/cadastro', payload).then((res) => res.data);
}

export function login(payload) {
  return apiClient.post('/auth/login', payload).then((res) => res.data);
}

export function buscarPerguntaRecuperacao(email) {
  return apiClient.post('/auth/recuperar/pergunta', { email }).then((res) => res.data.pergunta);
}

export function redefinirSenha(payload) {
  return apiClient.post('/auth/recuperar/redefinir', payload).then((res) => res.data);
}

export function buscarUsuarioLogado() {
  return apiClient.get('/usuarios/me').then((res) => res.data);
}

export function atualizarFoto(fotoUrl) {
  return apiClient.patch('/usuarios/me/foto', { fotoUrl }).then((res) => res.data);
}

export function atualizarContato(payload) {
  return apiClient.patch('/usuarios/me/contato', payload).then((res) => res.data);
}

export function atualizarEndereco(payload) {
  return apiClient.patch('/usuarios/me/endereco', payload).then((res) => res.data);
}

export function atualizarSenha(payload) {
  return apiClient.patch('/usuarios/me/senha', payload).then((res) => res.data);
}

export function atualizarPerguntaSeguranca(payload) {
  return apiClient.patch('/usuarios/me/pergunta-seguranca', payload).then((res) => res.data);
}

export function atualizarInstituicao(payload) {
  return apiClient.patch('/usuarios/me/instituicao', payload).then((res) => res.data);
}
