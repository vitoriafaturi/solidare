import apiClient from './client';

export function listarInstituicoes() {
  return apiClient.get('/instituicoes').then((res) => res.data);
}

export function buscarInstituicao(id) {
  return apiClient.get(`/instituicoes/${id}`).then((res) => res.data);
}

export function listarAvaliacoes(id) {
  return apiClient.get(`/instituicoes/${id}/avaliacoes`).then((res) => res.data);
}

export function salvarAvaliacao(id, payload) {
  return apiClient.put(`/instituicoes/${id}/avaliacoes/minha`, payload).then((res) => res.data);
}

export function excluirAvaliacao(id) {
  return apiClient.delete(`/instituicoes/${id}/avaliacoes/minha`);
}
