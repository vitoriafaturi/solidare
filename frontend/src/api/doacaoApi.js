import apiClient from './client';

export function doar(payload) {
  return apiClient.post('/doacoes', payload).then((res) => res.data);
}

export function minhasDoacoes() {
  return apiClient.get('/doacoes/minhas').then((res) => res.data);
}

export function meuImpacto(inicio, fim) {
  return apiClient.get('/doacoes/meu-impacto', { params: { inicio, fim } }).then((res) => res.data);
}

export function doacoesPorCampanha(campanhaId) {
  return apiClient.get(`/doacoes/campanha/${campanhaId}`).then((res) => res.data);
}

export function analisarDoacao(id, decisao, justificativa) {
  return apiClient.patch(`/doacoes/${id}/analise`, { decisao, justificativa }).then((res) => res.data);
}
