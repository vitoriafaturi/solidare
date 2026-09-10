import apiClient from './client';

export function listarInstituicoes() {
  return apiClient.get('/instituicoes').then((res) => res.data);
}

export function buscarInstituicao(id) {
  return apiClient.get(`/instituicoes/${id}`).then((res) => res.data);
}
