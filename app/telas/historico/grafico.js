// O gráfico dos últimos dez registros do exercício.
import { diaEMes } from '../../nucleo/datas.js';
import { numero } from '../../nucleo/numeros.js';
import { textoDaCarga } from '../../nucleo/progresso.js';
import { html } from '../../pecas/html.js';

const LARGURA = 340, ALTURA = 170, LADO = 20, TOPO = 30, PE = 40;

/** Onde cada registro cai no desenho. */
function lugares(registros) {
  const totais = registros.map(({ total }) => +total || 0), menor = Math.min(...totais);
  const folga = Math.max(1, Math.max(...totais) - menor), passo = (LARGURA - 2 * LADO) / (registros.length - 1);
  return totais.map((total, i) => ({ x: LADO + i * passo, y: TOPO + (1 - (total - menor) / folga) * (ALTURA - TOPO - PE) }));
}

function embaixoDoPonto(registro, cardio) {
  if (!cardio) return `${textoDaCarga(registro) ?? '—'}kg`;
  return registro.km != null ? `${numero(registro.km)}km` : '';
}

/** registros tem pelo menos dois. */
export function grafico(registros, cardio) {
  const ultimos = registros.slice(-10), pontos = lugares(ultimos);
  const linha = pontos.map(({ x, y }, i) => `${i ? 'L' : 'M'}${x.toFixed(1)} ${y.toFixed(1)}`).join('');
  const marcas = ultimos.map((registro, i) => {
    const x = pontos[i].x.toFixed(1), { y } = pontos[i];
    return html`<circle class="pt ${registro.verdict}" cx="${x}" cy="${y.toFixed(1)}" r="5.5"/>
    <text class="v" x="${x}" y="${(y - 12).toFixed(1)}">${numero(registro.total)}</text>
    <text class="kg" x="${x}" y="${ALTURA - 20}">${embaixoDoPonto(registro, cardio)}</text>
    <text class="kg" x="${x}" y="${ALTURA - 6}">${diaEMes(registro.ts)}</text>`;
  });
  return html`<figure class="chart">
    <svg viewBox="0 0 ${LARGURA} ${ALTURA}" role="img" aria-label="${cardio ? 'Minutos' : 'Total de reps'} nos últimos ${ultimos.length} treinos"><path class="ln" d="${linha}"/>${marcas}</svg>
    <figcaption class="t-note">${cardio ? 'Minutos por treino. Verde: bateu a meta.' : 'Total de reps por treino. Verde: subiu a carga. Roxo: manteve. Laranja: baixou.'}</figcaption>
  </figure>`;
}
