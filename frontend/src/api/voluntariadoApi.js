import apiClient from './client';

export function listarVagas(categoria) {
  return apiClient.get('/vagas', { params: categoria ? { categoria } : {} }).then((res) => res.data);
}

export function buscarVaga(id) {
  return apiClient.get(`/vagas/${id}`).then((res) => res.data);
}

export function listarVagasDaOng(ongId) {
  return apiClient.get(`/vagas/ong/${ongId}`).then((res) => res.data);
}

export function criarVaga(payload) {
  return apiClient.post('/vagas', payload).then((res) => res.data);
}

export function inscrever(vagaId, horarioInicio, horarioFim, observacoes) {
  return apiClient.post(`/vagas/${vagaId}/inscricoes`, { horarioInicio, horarioFim, observacoes }).then((res) => res.data);
}

export function inscricoesPorVaga(vagaId) {
  return apiClient.get(`/vagas/${vagaId}/inscricoes`).then((res) => res.data);
}

export function minhasInscricoes() {
  return apiClient.get('/inscricoes/minhas').then((res) => res.data);
}

export function inscricoesDaOng() {
  return apiClient.get('/inscricoes/ong').then((res) => res.data);
}

export function atualizarStatusInscricao(id, status) {
  return apiClient.patch(`/inscricoes/${id}/status`, { status }).then((res) => res.data);
}

export function analisarInscricao(id, decisao, motivo) {
  return apiClient.patch(`/inscricoes/${id}/analise`, { decisao, motivo }).then((res) => res.data);
}

export function avaliarInscricao(id, payload) {
  return apiClient.put(`/inscricoes/${id}/avaliacao`, payload).then((res) => res.data);
}

export function excluirAvaliacaoInscricao(id) {
  return apiClient.delete(`/inscricoes/${id}/avaliacao`).then((res) => res.data);
}

export function listarAvaliacoesDaVaga(vagaId) {
  return apiClient.get(`/vagas/${vagaId}/avaliacoes`).then((res) => res.data);
}

export function listarAvaliacoesDoVoluntario(voluntarioId) {
  return apiClient.get(`/voluntarios/${voluntarioId}/avaliacoes`).then((res) => res.data);
}
