import apiClient from './client';

export function enviarSuporte(email, mensagem) {
  return apiClient.post('/suporte', { email, mensagem });
}
