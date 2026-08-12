import apiClient from './client';

export function buscarEstatisticas() {
  return apiClient.get('/dashboard').then((res) => res.data);
}
