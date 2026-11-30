const CHAVE = 'solidare_token';

// "Lembrar de mim" marcado: o token fica no localStorage e a sessão sobrevive ao fechamento do navegador.
// Sem marcar: fica no sessionStorage e a sessão termina ao fechar a aba ou o navegador.
export function lerToken() {
  return localStorage.getItem(CHAVE) || sessionStorage.getItem(CHAVE);
}

export function salvarToken(token, lembrar = true) {
  removerToken();
  (lembrar ? localStorage : sessionStorage).setItem(CHAVE, token);
}

// Troca de e-mail ou de senha gera um token novo: ele continua no mesmo lugar em que o anterior estava.
export function renovarToken(token) {
  salvarToken(token, !sessionStorage.getItem(CHAVE));
}

export function removerToken() {
  localStorage.removeItem(CHAVE);
  sessionStorage.removeItem(CHAVE);
}
