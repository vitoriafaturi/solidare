import apiClient from './client';

export function listarConversas() {
  return apiClient.get('/conversas').then((res) => res.data);
}

export function obterOuCriarConversaComOng(ongId) {
  return apiClient.get(`/conversas/com/${ongId}`).then((res) => res.data);
}

export function listarMensagens(conversaId) {
  return apiClient.get(`/conversas/${conversaId}/mensagens`).then((res) => res.data);
}

export function enviarMensagem(conversaId, texto) {
  return apiClient.post(`/conversas/${conversaId}/mensagens`, { texto }).then((res) => res.data);
}
