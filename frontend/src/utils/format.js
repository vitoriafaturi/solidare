export function formatarMoeda(valor) {
  const numero = Number(valor ?? 0);
  return numero.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
}

export function formatarMoedaCompacta(valor) {
  const numero = Number(valor ?? 0);
  if (numero >= 1_000_000) return `R$ ${(numero / 1_000_000).toLocaleString('pt-BR', { maximumFractionDigits: 1 })} mi`;
  if (numero >= 1_000) return `R$ ${Math.round(numero / 1_000)} mil`;
  return formatarMoeda(numero);
}

export function formatarData(data) {
  if (!data) return '';
  const d = new Date(data);
  return d.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' });
}

export function formatarDataCompleta(data) {
  if (!data) return '';
  const somenteData = /^(\d{4})-(\d{2})-(\d{2})$/.exec(data);
  const d = somenteData
    ? new Date(Number(somenteData[1]), Number(somenteData[2]) - 1, Number(somenteData[3]))
    : new Date(data);
  return d.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit', year: 'numeric' });
}
