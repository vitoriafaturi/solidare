import apiClient from './client';

export function listarNotificacoes(categoria = 'VOLUNTARIADO', pagina = 0, tamanho = 5) {
  return apiClient.get('/notificacoes', { params: { categoria, pagina, tamanho } }).then((res) => res.data);
}

export function contarNaoLidas() {
  return apiClient.get('/notificacoes/nao-lidas').then((res) => res.data);
}

export function marcarNotificacoesComoLidas(categoria = 'VOLUNTARIADO') {
  return apiClient.patch('/notificacoes/lidas', null, { params: { categoria } });
}

export function limparNotificacoes(categoria = 'VOLUNTARIADO') {
  return apiClient.delete('/notificacoes', { params: { categoria } });
}

export function marcarNotificacaoComoLida(id) {
  return apiClient.patch(`/notificacoes/${id}/lida`);
}
