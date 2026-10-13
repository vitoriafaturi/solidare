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
