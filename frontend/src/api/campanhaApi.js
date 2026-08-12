import apiClient from './client';

export function listarCampanhas(categoria) {
  return apiClient.get('/campanhas', { params: categoria ? { categoria } : {} }).then((res) => res.data);
}

export function listarDestaques() {
  return apiClient.get('/campanhas/destaques').then((res) => res.data);
}

export function buscarCampanha(id) {
  return apiClient.get(`/campanhas/${id}`).then((res) => res.data);
}

export function listarCampanhasDaOng(ongId) {
  return apiClient.get(`/campanhas/ong/${ongId}`).then((res) => res.data);
}

export function criarCampanha(payload) {
  return apiClient.post('/campanhas', payload).then((res) => res.data);
}

export function adicionarAtualizacao(campanhaId, payload) {
  return apiClient.post(`/campanhas/${campanhaId}/atualizacoes`, payload).then((res) => res.data);
}

export function adicionarDocumento(campanhaId, payload) {
  return apiClient.post(`/campanhas/${campanhaId}/documentos`, payload).then((res) => res.data);
}
