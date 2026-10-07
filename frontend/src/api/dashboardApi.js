import apiClient from './client';

export function buscarEstatisticas(inicio, fim) {
  return apiClient.get('/dashboard', { params: { inicio, fim } }).then((res) => res.data);
}

export function buscarEstatisticasPublicas() {
  return apiClient.get('/dashboard/publico').then((res) => res.data);
}
