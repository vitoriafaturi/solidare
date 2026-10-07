import { useEffect, useRef, useState } from 'react';

const TODO_PERIODO = { id: 'todo', rotulo: 'Todo o período', inicio: null, fim: null };

const PRESETS = [
  { id: '7', rotulo: 'Últimos 7 dias', dias: 7 },
  { id: '30', rotulo: 'Últimos 30 dias', dias: 30 },
  { id: '90', rotulo: 'Últimos 90 dias', dias: 90 },
  { id: '365', rotulo: 'Último ano', dias: 365 },
];

export function paraIso(data) {
  const m = String(data.getMonth() + 1).padStart(2, '0');
  const d = String(data.getDate()).padStart(2, '0');
  return `${data.getFullYear()}-${m}-${d}`;
}

export function periodoPreset(dias) {
  const fim = new Date();
  const inicio = new Date();
  inicio.setDate(inicio.getDate() - (dias - 1));
  return { inicio: paraIso(inicio), fim: paraIso(fim) };
}

export function periodoInicial() {
  return TODO_PERIODO;
}

// Mantém só os itens cuja data (campo `campo`, ISO) cai dentro do período; sem período, devolve tudo.
export function filtrarPorPeriodo(lista, periodo, campo = 'criadaEm') {
  if (!periodo?.inicio || !periodo?.fim) return lista;
  return lista.filter((x) => {
    const dia = (x[campo] ?? '').slice(0, 10);
    return !dia || (dia >= periodo.inicio && dia <= periodo.fim);
  });
}

function formatarIso(iso) {
  const [a, m, d] = iso.split('-');
  return `${d}/${m}/${a}`;
}

// Seletor de período: atalhos prontos + intervalo personalizado com calendário nativo.
export default function PeriodoFiltro({ valor, onChange }) {
  const [aberto, setAberto] = useState(false);
  const [inicio, setInicio] = useState(valor.inicio);
  const [fim, setFim] = useState(valor.fim);
  const ref = useRef(null);
  const hoje = paraIso(new Date());

  useEffect(() => {
    if (!aberto) return undefined;
    function fora(e) {
      if (ref.current && !ref.current.contains(e.target)) setAberto(false);
    }
    document.addEventListener('mousedown', fora);
    return () => document.removeEventListener('mousedown', fora);
  }, [aberto]);

  function abrir() {
    setInicio(valor.inicio ?? '');
    setFim(valor.fim ?? '');
    setAberto(!aberto);
  }

  function escolherPreset(p) {
    onChange({ id: p.id, rotulo: p.rotulo, ...periodoPreset(p.dias) });
    setAberto(false);
  }

  function escolherTodo() {
    onChange(TODO_PERIODO);
    setAberto(false);
  }

  function aplicarPersonalizado() {
    if (!inicio || !fim || inicio > fim) return;
    onChange({ id: 'custom', rotulo: `${formatarIso(inicio)} – ${formatarIso(fim)}`, inicio, fim });
    setAberto(false);
  }

  const invalido = !inicio || !fim || inicio > fim;

  return (
    <div className="period-wrap" ref={ref}>
      <button type="button" className="period-select" aria-haspopup="true" aria-expanded={aberto} onClick={abrir}>
        {valor.rotulo}
        <svg className="chevron" width="12" height="12" viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M2.5 4.5 6 8l3.5-3.5" /></svg>
      </button>
      {aberto && (
        <div className="period-pop card">
          <button type="button" className={`period-opt${valor.id === 'todo' ? ' active' : ''}`} onClick={escolherTodo}>
            {TODO_PERIODO.rotulo}
          </button>
          {PRESETS.map((p) => (
            <button key={p.id} type="button" className={`period-opt${valor.id === p.id ? ' active' : ''}`} onClick={() => escolherPreset(p)}>
              {p.rotulo}
            </button>
          ))}
          <div className="period-custom">
            <div className="period-custom-titulo">Personalizado</div>
            <label>De
              <input type="date" value={inicio} max={fim || hoje} onChange={(e) => setInicio(e.target.value)} />
            </label>
            <label>Até
              <input type="date" value={fim} min={inicio} max={hoje} onChange={(e) => setFim(e.target.value)} />
            </label>
            <button type="button" className="btn btn-fill btn-sm" disabled={invalido} onClick={aplicarPersonalizado}>Aplicar</button>
          </div>
        </div>
      )}
    </div>
  );
}
