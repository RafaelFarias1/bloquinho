// O gráfico dos últimos dez treinos: a linha se desenha e os pontos carimbam. O último é o maior.
import { diaEMes } from '../../nucleo/datas.js';
import { numero } from '../../nucleo/numeros.js';
import { html } from '../../pecas/html.js';
import { legenda } from '../../pecas/legenda.js';

const LARGURA = 346, ALTURA = 226, LADO = 30, CIMA = 57, BAIXO = 156, DATAS = 205;
/** Até seis treinos cabe tudo em cima dos pontos. Com mais, um número vai em cima e o outro embaixo, e só os de cima têm data. */
const CABEM = 6;

export const MEDIDAS = {
  peso: { titulo: 'O peso mais alto de cada treino, em kg', unidade: 'kg', cores: { up: 'Sobe na próxima', keep: 'Repete o peso', down: 'Baixa' } },
  reps: { titulo: 'As repetições de cada treino', unidade: 'reps', cores: { up: 'Fechou tudo', keep: 'Quase', down: 'Pesou' } },
  minutos: { titulo: 'Os minutos de cada treino', unidade: 'min', cores: { up: 'Meta batida', keep: 'Meta não batida' } },
};

/** Onde cada ponto cai no desenho. Se todos são iguais, a linha fica no meio. */
function lugares(pontos) {
  const valores = pontos.map(({ valor }) => valor), menor = Math.min(...valores), folga = Math.max(...valores) - menor;
  const passo = (LARGURA - 2 * LADO - 1) / (pontos.length - 1);
  return valores.map((valor, i) => ({ x: Math.round(LADO + i * passo), y: Math.round(BAIXO - (folga ? (valor - menor) / folga : 0.5) * (BAIXO - CIMA)) }));
}

function marca({ ts, valor, resultado }, { x, y }, i, quantos) {
  const ultimo = i === quantos - 1, emCima = quantos <= CABEM || (quantos - 1 - i) % 2 === 0, escrito = numero(valor);
  const letra = ultimo ? (escrito.length > 4 ? 24 : 30) : quantos <= CABEM ? 20 : 17, espera = (0.35 + (i * 0.95) / (quantos - 1)).toFixed(2);
  return html`<g class="ponto cor-${resultado}" style="animation-delay:${espera}s;transform-origin:${x}px ${y}px"><circle cx="${x}" cy="${y}" r="${ultimo ? 13 : 9}"/><text x="${x}" y="${emCima ? y - 20 : y + 28}" font-size="${letra}">${escrito}</text></g>
      ${emCima ? html`<text class="data" x="${x}" y="${DATAS}">${diaEMes(ts)}</text>` : ''}`;
}

/** pontos tem pelo menos dois. */
export function grafico({ medida, pontos }) {
  const { titulo, unidade, cores } = MEDIDAS[medida], onde = lugares(pontos);
  const falado = pontos.map(({ ts, valor }) => `${numero(valor)} ${unidade} em ${diaEMes(ts)}`).join(', ');
  return html`<figure class="cartao grafico entra">
      <svg viewBox="0 0 ${LARGURA} ${ALTURA}" role="img" aria-label="${titulo}: ${falado}"><polyline class="linha-do-grafico" pathLength="1" points="${onde.map(({ x, y }) => `${x},${y}`).join(' ')}"/>
      ${pontos.map((ponto, i) => marca(ponto, onde[i], i, pontos.length))}</svg>
      <figcaption>${legenda(Object.entries(cores))}</figcaption>
    </figure>`;
}
