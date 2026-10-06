import { formatarMoeda, formatarMoedaCompacta, formatarData, rotuloStatusDoacao, rotuloStatusInscricao } from '../utils/format';

export const CORES = ['var(--fern)', 'var(--gold)', 'var(--blush-mid)', 'var(--tea)', 'var(--blush-dark)'];

const ROTULO_FREQUENCIA = { UNICA: 'Única', MENSAL: 'Mensal' };

function Variacao({ valor }) {
  if (valor == null) return <span className="trend flat">sem base de comparação</span>;
  const classe = valor > 0 ? 'up' : valor < 0 ? 'down' : 'flat';
  const seta = valor > 0 ? '▲' : valor < 0 ? '▼' : '■';
  return <span className={`trend ${classe}`}>{seta} {Math.abs(valor).toFixed(1)}% vs. mês anterior</span>;
}

function BarrasHorizontais({ itens, vazio }) {
  const total = itens.reduce((s, i) => s + i.valor, 0);
  if (total === 0) return <p className="muted" style={{ fontSize: 13 }}>{vazio}</p>;
  return (
    <div className="hbars">
      {itens.map((item, i) => (
        <div key={item.rotulo} className="hbar-row">
          <div className="hbar-head"><span>{item.rotulo}</span><strong>{item.valor} ({((item.valor / total) * 100).toFixed(0)}%)</strong></div>
          <div className="hbar-track"><div className="hbar-fill" style={{ width: `${(item.valor / total) * 100}%`, background: item.cor ?? CORES[i % CORES.length] }} /></div>
        </div>
      ))}
    </div>
  );
}

export function GraficoMensal({ stats }) {
  const valores = stats.arrecadacaoMensal.map(Number);
  const max = Math.max(1, ...valores);
  return (
    <div className="chart-card card">
      <div className="chart-head">
        <h3>Arrecadação nos últimos 6 meses</h3>
        <Variacao valor={stats.variacaoMensal} />
      </div>
      <div className="bars bars-valued">
        {valores.map((valor, i) => (
          <div key={i} className="bar-col" title={`${stats.mesesLabel[i]}: ${formatarMoeda(valor)} em ${stats.doacoesPorMes[i]} doação(ões)`}>
            <span className="bar-val">{valor > 0 ? formatarMoedaCompacta(valor).replace('R$ ', '') : '–'}</span>
            <div className="bar" style={{ height: `${Math.max(4, (valor / max) * 100)}%` }} />
          </div>
        ))}
      </div>
      <div className="bar-axis">
        {stats.mesesLabel.map((mes, i) => (
          <div key={i} className="bar-lbl">{mes}<small>{stats.doacoesPorMes[i]} doaç.</small></div>
        ))}
      </div>
    </div>
  );
}

export function GraficoCategorias({ stats }) {
  const categorias = Object.entries(stats.doacoesPorCategoria);
  let acumulado = 0;
  const fatias = categorias.map(([, pct], i) => {
    const inicio = acumulado;
    acumulado += pct;
    return `${CORES[i % CORES.length]} ${inicio}% ${acumulado}%`;
  });
  return (
    <div className="chart-card card chart-card-dark">
      <h3>Doações por categoria</h3>
      {categorias.length > 0 ? (
        <>
          <div className="donut" style={{ background: `conic-gradient(${fatias.join(', ')})` }} />
          <div className="legend">
            {categorias.map(([nome, pct], i) => (
              <div key={nome}><span style={{ background: CORES[i % CORES.length] }} />{nome} — {pct.toFixed(0)}%</div>
            ))}
          </div>
        </>
      ) : <p className="muted" style={{ fontSize: 13 }}>Ainda sem doações registradas.</p>}
    </div>
  );
}

export function GraficoStatusDoacoes({ stats }) {
  const cores = { CONFIRMADA: 'var(--fern)', PENDENTE: 'var(--gold)', RECUSADA: 'var(--blush-dark)' };
  const itens = Object.entries(stats.doacoesPorStatus).map(([status, valor]) => ({
    rotulo: rotuloStatusDoacao(status).texto, valor, cor: cores[status],
  }));
  const freq = Object.entries(stats.doacoesPorFrequencia).map(([f, valor]) => ({ rotulo: ROTULO_FREQUENCIA[f] ?? f, valor }));
  return (
    <div className="chart-card card">
      <h3>Situação das doações</h3>
      <BarrasHorizontais itens={itens} vazio="Ainda sem doações registradas." />
      {freq.length > 0 && (
        <>
          <h3 style={{ marginTop: 20 }}>Frequência</h3>
          <BarrasHorizontais itens={freq} vazio="" />
        </>
      )}
    </div>
  );
}

export function TopCampanhas({ stats }) {
  return (
    <div className="chart-card card">
      <h3>Desempenho das campanhas (top 5 por arrecadação)</h3>
      {stats.topCampanhas.length === 0 && <p className="muted" style={{ fontSize: 13 }}>Nenhuma campanha criada.</p>}
      <div className="hbars">
        {stats.topCampanhas.map((c) => (
          <div key={c.codigo ?? c.titulo} className="hbar-row">
            <div className="hbar-head">
              <span>{c.titulo}</span>
              <strong>{formatarMoeda(c.arrecadado)} / {formatarMoeda(c.meta)}</strong>
            </div>
            <div className="hbar-track"><div className="hbar-fill" style={{ width: `${Math.min(100, c.percentualMeta)}%`, background: 'var(--fern)' }} /></div>
            <small className="muted">{c.percentualMeta.toFixed(0)}% da meta · {c.doacoes} doação(ões)</small>
          </div>
        ))}
      </div>
    </div>
  );
}

export function GraficoVoluntariado({ stats }) {
  const itens = Object.entries(stats.inscricoesPorStatus).map(([status, valor]) => ({
    rotulo: rotuloStatusInscricao(status).texto, valor,
  }));
  return (
    <div className="chart-card card">
      <h3>Voluntariado</h3>
      <div className="mini-kpis">
        <div><strong>{stats.vagasPublicadas}</strong><span>vagas publicadas</span></div>
        <div><strong>{stats.totalInscricoes}</strong><span>inscrições</span></div>
      </div>
      <BarrasHorizontais itens={itens} vazio="Ainda sem inscrições de voluntários." />
    </div>
  );
}

export function Relatorio({ stats, nomeOng }) {
  const emitido = new Date();
  const categorias = Object.entries(stats.doacoesPorCategoria);
  return (
    <div className="relatorio">
      <h1>Relatório de desempenho — {nomeOng}</h1>
      <p>Emitido em {emitido.toLocaleDateString('pt-BR')} às {emitido.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })} · Solidare</p>

      <h2>Indicadores gerais</h2>
      <table>
        <tbody>
          <tr><td>Total arrecadado</td><td>{formatarMoeda(stats.totalArrecadado)}</td></tr>
          <tr><td>Doadores ativos</td><td>{stats.doadoresAtivos} ({stats.doadoresRecorrentes} recorrentes)</td></tr>
          <tr><td>Campanhas ativas / encerradas</td><td>{stats.campanhasAtivas} / {stats.campanhasEncerradas}</td></tr>
          <tr><td>Vagas de voluntariado (publicadas / encerradas)</td><td>{stats.vagasPublicadas} / {stats.vagasEncerradas}</td></tr>
          <tr><td>Inscrições de voluntários</td><td>{stats.totalInscricoes}</td></tr>
        </tbody>
      </table>

      <h2>Arrecadação mensal</h2>
      <table>
        <thead><tr><th>Mês</th><th>Valor</th><th>Doações</th></tr></thead>
        <tbody>
          {stats.mesesLabel.map((mes, i) => (
            <tr key={i}><td>{mes}</td><td>{formatarMoeda(stats.arrecadacaoMensal[i])}</td><td>{stats.doacoesPorMes[i]}</td></tr>
          ))}
        </tbody>
      </table>

      <h2>Doações por categoria</h2>
      <table>
        <thead><tr><th>Categoria</th><th>Participação</th></tr></thead>
        <tbody>
          {categorias.map(([nome, pct]) => <tr key={nome}><td>{nome}</td><td>{pct.toFixed(1)}%</td></tr>)}
          {categorias.length === 0 && <tr><td colSpan={2}>Sem doações.</td></tr>}
        </tbody>
      </table>

      <h2>Situação das doações</h2>
      <table>
        <tbody>
          {Object.entries(stats.doacoesPorStatus).map(([s, n]) => <tr key={s}><td>{rotuloStatusDoacao(s).texto}</td><td>{n}</td></tr>)}
        </tbody>
      </table>

      <h2>Campanhas com maior arrecadação</h2>
      <table>
        <thead><tr><th>Campanha</th><th>Arrecadado</th><th>Meta</th><th>% da meta</th><th>Doações</th></tr></thead>
        <tbody>
          {stats.topCampanhas.map((c) => (
            <tr key={c.codigo ?? c.titulo}><td>{c.titulo}</td><td>{formatarMoeda(c.arrecadado)}</td><td>{formatarMoeda(c.meta)}</td><td>{c.percentualMeta.toFixed(0)}%</td><td>{c.doacoes}</td></tr>
          ))}
        </tbody>
      </table>

      <h2>Voluntariado</h2>
      <table>
        <tbody>
          {Object.entries(stats.inscricoesPorStatus).map(([s, n]) => <tr key={s}><td>{rotuloStatusInscricao(s).texto}</td><td>{n}</td></tr>)}
          {Object.keys(stats.inscricoesPorStatus).length === 0 && <tr><td>Sem inscrições.</td><td>0</td></tr>}
        </tbody>
      </table>

      <h2>Últimas doações</h2>
      <table>
        <thead><tr><th>Doador</th><th>Campanha</th><th>Valor</th><th>Data</th><th>Status</th></tr></thead>
        <tbody>
          {stats.doacoesRecentes.map((d) => (
            <tr key={d.id}><td>{d.doadorNome}</td><td>{d.campanhaTitulo}</td><td>{formatarMoeda(d.valor)}</td><td>{formatarData(d.criadaEm)}</td><td>{rotuloStatusDoacao(d.status).texto}</td></tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function exportarCsv(stats, nomeOng) {
  const linhas = [
    ['Relatório', nomeOng],
    [],
    ['Indicador', 'Valor'],
    ['Total arrecadado', stats.totalArrecadado],
    ['Doadores ativos', stats.doadoresAtivos],
    ['Doadores recorrentes', stats.doadoresRecorrentes],
    ['Campanhas ativas', stats.campanhasAtivas],
    ['Campanhas encerradas', stats.campanhasEncerradas],
    ['Vagas publicadas', stats.vagasPublicadas],
    ['Vagas encerradas', stats.vagasEncerradas],
    ['Inscrições', stats.totalInscricoes],
    [],
    ['Mês', 'Valor arrecadado', 'Doações'],
    ...stats.mesesLabel.map((m, i) => [m, stats.arrecadacaoMensal[i], stats.doacoesPorMes[i]]),
    [],
    ['Categoria', 'Participação (%)'],
    ...Object.entries(stats.doacoesPorCategoria).map(([n, p]) => [n, p.toFixed(1)]),
    [],
    ['Campanha', 'Arrecadado', 'Meta', '% da meta', 'Doações'],
    ...stats.topCampanhas.map((c) => [c.titulo, c.arrecadado, c.meta, c.percentualMeta.toFixed(1), c.doacoes]),
    [],
    ['Doador', 'Campanha', 'Valor', 'Data', 'Status'],
    ...stats.doacoesRecentes.map((d) => [d.doadorNome, d.campanhaTitulo, d.valor, formatarData(d.criadaEm), rotuloStatusDoacao(d.status).texto]),
  ];
  const escapar = (c) => {
    let t = String(c ?? '');
    if (/^[=+\-@]/.test(t) && Number.isNaN(Number(t))) t = `'${t}`; // evita injeção de fórmula no Excel
    return `"${t.replace(/"/g, '""')}"`;
  };
  const csv = '﻿' + linhas.map((l) => l.map(escapar).join(';')).join('\r\n');
  const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }));
  const a = document.createElement('a');
  a.href = url;
  a.download = `relatorio-solidare-${new Date().toISOString().slice(0, 10)}.csv`;
  a.click();
  URL.revokeObjectURL(url);
}
