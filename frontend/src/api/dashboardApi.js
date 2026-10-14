import apiClient from './client';

export function buscarEstatisticas() {
  return apiClient.get('/dashboard').then((res) => res.data);
}

export function buscarEstatisticasPublicas() {
  return apiClient.get('/dashboard/publico').then((res) => res.data);
}
