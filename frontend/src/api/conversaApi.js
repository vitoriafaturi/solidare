import apiClient from './client';

export function listarConversas() {
  return apiClient.get('/conversas').then((res) => res.data);
}

export function obterOuCriarConversaComOng(ongId) {
  return apiClient.get(`/conversas/com/${ongId}`).then((res) => res.data);
}

export function obterOuCriarConversaComVoluntario(doadorId) {
  return apiClient.get(`/conversas/com-voluntario/${doadorId}`).then((res) => res.data);
}

export function listarMensagens(conversaId) {
  return apiClient.get(`/conversas/${conversaId}/mensagens`).then((res) => res.data);
}

export function enviarMensagem(conversaId, texto, imagemUrl) {
  return apiClient.post(`/conversas/${conversaId}/mensagens`, { texto, imagemUrl }).then((res) => res.data);
}

export function contarMensagensNaoLidas() {
  return apiClient.get('/conversas/nao-lidas').then((res) => res.data.total ?? 0);
}

export function apagarConversa(conversaId) {
  return apiClient.delete(`/conversas/${conversaId}`);
}
