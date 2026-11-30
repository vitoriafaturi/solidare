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

const DIAS_SEMANA = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];

export function mesmoDia(a, b) {
  return a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();
}

export function formatarHoraOuDia(data) {
  if (!data) return '';
  const d = new Date(data);
  const agora = new Date();
  if (mesmoDia(d, agora)) {
    return d.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
  }
  const ontem = new Date(agora);
  ontem.setDate(agora.getDate() - 1);
  if (mesmoDia(d, ontem)) return 'Ontem';
  const diffDias = Math.floor((agora - d) / 86400000);
  if (diffDias < 7) return DIAS_SEMANA[d.getDay()];
  return formatarData(d);
}

export function formatarRotuloDiaMensagens(data) {
  if (!data) return '';
  const d = new Date(data);
  const agora = new Date();
  if (mesmoDia(d, agora)) return `Hoje, ${d.toLocaleDateString('pt-BR', { day: '2-digit', month: 'long' })}`;
  const ontem = new Date(agora);
  ontem.setDate(agora.getDate() - 1);
  if (mesmoDia(d, ontem)) return `Ontem, ${d.toLocaleDateString('pt-BR', { day: '2-digit', month: 'long' })}`;
  return d.toLocaleDateString('pt-BR', { day: '2-digit', month: 'long', year: 'numeric' });
}

const ROTULOS_STATUS_DOACAO = {
  PENDENTE: { texto: 'Pendente', classe: 'pend' },
  CONFIRMADA: { texto: 'Aprovada', classe: 'ok' },
  RECUSADA: { texto: 'Recusada', classe: 'rec' },
};

export function rotuloStatusDoacao(status) {
  return ROTULOS_STATUS_DOACAO[status] ?? { texto: status, classe: 'pend' };
}

const ROTULOS_STATUS_INSCRICAO = {
  PENDENTE: { texto: 'Pendente', classe: 'pend' },
  CONFIRMADA: { texto: 'Aprovada', classe: 'ok' },
  CONCLUIDA: { texto: 'Concluída', classe: 'ok' },
  CANCELADA: { texto: 'Recusada', classe: 'rec' },
  NAO_COMPARECEU: { texto: 'Não compareceu', classe: 'rec' },
};

export function rotuloStatusInscricao(status) {
  return ROTULOS_STATUS_INSCRICAO[status] ?? { texto: status, classe: 'pend' };
}

export function iniciais(nome) {
  if (!nome) return '?';
  const partes = nome.trim().split(/\s+/).filter(Boolean);
  if (partes.length === 1) return partes[0].slice(0, 2).toUpperCase();
  return (partes[0][0] + partes[1][0]).toUpperCase();
}

export function formatarDataCompleta(data) {
  if (!data) return '';
  const somenteData = /^(\d{4})-(\d{2})-(\d{2})$/.exec(data);
  const d = somenteData
    ? new Date(Number(somenteData[1]), Number(somenteData[2]) - 1, Number(somenteData[3]))
    : new Date(data);
  return d.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit', year: 'numeric' });
}

const pad2 = (n) => String(n).padStart(2, '0');

// Data local no formato aceito por <input type="date"> (toISOString usaria UTC).
export function dataLocalIso(data = new Date()) {
  return `${data.getFullYear()}-${pad2(data.getMonth() + 1)}-${pad2(data.getDate())}`;
}

// Data e hora local no formato aceito por <input type="datetime-local">.
export function dataHoraLocalIso(data = new Date()) {
  return `${dataLocalIso(data)}T${pad2(data.getHours())}:${pad2(data.getMinutes())}`;
}

export function hojeMaisDias(dias) {
  const data = new Date();
  data.setDate(data.getDate() + dias);
  return dataLocalIso(data);
}
