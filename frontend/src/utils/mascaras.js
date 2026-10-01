// Mascaras de digitacao. Cada funcao recebe o texto digitado e devolve o texto formatado.

const somenteDigitos = (texto) => String(texto ?? '').replace(/\D/g, '');

// Valor em reais no estilo de aplicativo de banco: os digitos entram pela casa dos centavos.
// Ex.: "5" -> "R$ 0,05", "50" -> "R$ 0,50", "5000" -> "R$ 50,00".
export function mascaraMoeda(texto) {
  const digitos = somenteDigitos(texto).replace(/^0+/, '').slice(0, 12);
  if (!digitos) return '';
  return (Number(digitos) / 100).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
}

export function moedaParaNumero(texto) {
  const digitos = somenteDigitos(texto);
  return digitos ? Number(digitos) / 100 : 0;
}

export function mascaraCep(texto) {
  const d = somenteDigitos(texto).slice(0, 8);
  return d.length > 5 ? `${d.slice(0, 5)}-${d.slice(5)}` : d;
}

export function mascaraCpf(texto) {
  const d = somenteDigitos(texto).slice(0, 11);
  if (d.length > 9) return `${d.slice(0, 3)}.${d.slice(3, 6)}.${d.slice(6, 9)}-${d.slice(9)}`;
  if (d.length > 6) return `${d.slice(0, 3)}.${d.slice(3, 6)}.${d.slice(6)}`;
  if (d.length > 3) return `${d.slice(0, 3)}.${d.slice(3)}`;
  return d;
}

export function mascaraCnpj(texto) {
  const d = somenteDigitos(texto).slice(0, 14);
  if (d.length > 12) return `${d.slice(0, 2)}.${d.slice(2, 5)}.${d.slice(5, 8)}/${d.slice(8, 12)}-${d.slice(12)}`;
  if (d.length > 8) return `${d.slice(0, 2)}.${d.slice(2, 5)}.${d.slice(5, 8)}/${d.slice(8)}`;
  if (d.length > 5) return `${d.slice(0, 2)}.${d.slice(2, 5)}.${d.slice(5)}`;
  if (d.length > 2) return `${d.slice(0, 2)}.${d.slice(2)}`;
  return d;
}

export function mascaraCelular(texto) {
  const d = somenteDigitos(texto).slice(0, 11);
  if (d.length > 7) return `(${d.slice(0, 2)}) ${d.slice(2, 7)}-${d.slice(7)}`;
  if (d.length > 2) return `(${d.slice(0, 2)}) ${d.slice(2)}`;
  return d;
}

export function mascaraUf(texto) {
  return String(texto ?? '').replace(/[^a-zA-Z]/g, '').slice(0, 2).toUpperCase();
}

export function mascaraInteiro(texto, maximoDigitos = 6) {
  return somenteDigitos(texto).slice(0, maximoDigitos);
}
