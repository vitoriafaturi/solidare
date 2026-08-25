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

export function formatarDataHora(dataHora) {
  if (!dataHora) return '';
  const d = new Date(dataHora);
  return d.toLocaleString('pt-BR', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' });
}

export function formatarPeriodo(inicio, fim) {
  if (!inicio || !fim) return '';
  const dataInicio = formatarData(inicio);
  const dataFim = formatarData(fim);
  return dataInicio === dataFim ? dataInicio : `${dataInicio} – ${dataFim}`;
}

export function formatarEndereco({ rua, numero, complemento, bairro, cidade, estado } = {}) {
  const linha1 = [rua, numero].filter(Boolean).join(', ');
  const linha2 = [complemento, bairro].filter(Boolean).join(' - ');
  const linha3 = [cidade, estado].filter(Boolean).join(' - ');
  return [linha1, linha2, linha3].filter(Boolean).join(' · ');
}

export function formatarDataCompleta(data) {
  if (!data) return '';
  const somenteData = /^(\d{4})-(\d{2})-(\d{2})$/.exec(data);
  const d = somenteData
    ? new Date(Number(somenteData[1]), Number(somenteData[2]) - 1, Number(somenteData[3]))
    : new Date(data);
  return d.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit', year: 'numeric' });
}
